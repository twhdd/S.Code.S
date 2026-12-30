import { ConsoleStdout, File, OpenFile, WASI } from "@bjorn3/browser_wasi_shim";
import type { Command, Tree } from "@yowasp/clang";
import { COMPILE_FLAGS } from "../../../tools/cpp-headers.mjs";
import { type Adapter, type Diagnostic, type Job, mainFile, type Outcome, type Stream, type Write } from "../protocol";

const LIBRARY = "/usr/lib/wasm32-wasip1";
const BUILTINS = "/usr/lib/wasm32-unknown-wasip1/libclang_rt.builtins.a";
/** The most memory a learner program may grow to. Without it wasm32 allows 4 GB, which a browser tab cannot hold. */
const MAX_MEMORY_BYTES = 256 * 1024 * 1024;

/** What a trap means in learner code: the null-pointer check, or code the compiler marked as unreachable. */
const UNREACHABLE = 'a null pointer was used, or code that cannot run was reached ("unreachable")';

/** The shape the WASI shim needs from a program: its memory and its entry point. */
type StartableInstance = { exports: { memory: WebAssembly.Memory; _start: () => unknown } };

/** The precompiled standard headers, built once by buildHeaders. */
export type StandardHeaders = { "all.h": Uint8Array; "all.pch": Uint8Array };

/** What differs between the C++ and the C compiler. Both use the clang the app ships; C has no precompiled header. */
type Dialect = {
  main: string;
  driver: string;
  flags: string[];
  /** Linked after the learner's object file, in this order. */
  libraries: string[];
  headers?: StandardHeaders;
};

const CPP: Dialect = {
  main: mainFile("cpp"),
  driver: "clang++",
  flags: COMPILE_FLAGS,
  libraries: ["-lc++", "-lc++abi", "-lc"],
};

// C17, at the same -O0 as C++. -fno-exceptions is C++ only, so C does not take it.
const C: Dialect = {
  main: mainFile("c"),
  driver: "clang",
  flags: ["-std=c17", "-O0", "-fsanitize=null", "-fsanitize-trap=null"],
  libraries: ["-lc"],
};

type Built = { module: WebAssembly.Module } | { diagnostics: Diagnostic[]; log: string };

const encode = (text: string) => new TextEncoder().encode(text);

function fileBytes(tree: Tree | undefined, name: string): Uint8Array<ArrayBuffer> {
  const file = tree?.[name];
  if (!(file instanceof Uint8Array)) throw new Error(`The toolchain did not produce ${name}.`);
  return file as Uint8Array<ArrayBuffer>;
}

/** Collects what the toolchain writes, so a failed step can be explained. */
function createLog() {
  const decoder = new TextDecoder();
  let text = "";
  const sink = (bytes: Uint8Array | null) => {
    if (bytes) text += decoder.decode(bytes, { stream: true });
  };
  // decode() with no input flushes a partial character left at the end, as a replacement character.
  const read = () => {
    text += decoder.decode();
    return text;
  };
  return { options: { stdout: sink, stderr: sink }, text: read };
}

function parseDiagnostics(text: string, main: string): Diagnostic[] {
  const pattern = new RegExp(`^${main.replace(".", "\\.")}:(\\d+):(\\d+): (?:fatal )?(error|warning):(.*)$`, "gm");
  return [...text.matchAll(pattern)].map(([, line, column, severity, message]) => ({
    file: main,
    line: Number(line),
    column: Number(column),
    severity: severity as Diagnostic["severity"],
    message,
  }));
}

/** Compiles and links the learner's file. A failed step with no line in its message is reported on line 1. */
async function build(runLLVM: Command, dialect: Dialect, source: string): Promise<Built> {
  const log = createLog();
  const { main, headers } = dialect;
  try {
    // -include-pch adds the headers without a line of its own, so the learner's line numbers hold.
    const precompiled = headers ? ["-include-pch", "all.pch"] : [];
    const objects = await runLLVM(
      [dialect.driver, ...dialect.flags, ...precompiled, "-c", main, "-o", "main.o"],
      { ...headers, [main]: encode(source) },
      log.options,
    );
    const linked = await runLLVM(
      ["wasm-ld", "-m", "wasm32", `-L${LIBRARY}`, `${LIBRARY}/crt1-command.o`, "main.o",
        ...dialect.libraries, BUILTINS, `--max-memory=${MAX_MEMORY_BYTES}`, "-o", "a.wasm"],
      { "main.o": fileBytes(objects, "main.o") },
      log.options,
    );
    return { module: await WebAssembly.compile(fileBytes(linked, "a.wasm")) };
  } catch (error) {
    const diagnostics = parseDiagnostics(log.text(), main);
    const message = log.text().trim() || (error as Error).message;
    return {
      log: log.text(),
      // A warning from compiling must not hide a link error, which has no line.
      diagnostics: diagnostics.some(({ severity }) => severity === "error")
        ? diagnostics
        : [{ file: main, line: 1, severity: "error", message }, ...diagnostics],
    };
  }
}

/** Runs the compiled module as a WASI program. Output is written as it arrives, with no line buffering. */
async function runProgram(module: WebAssembly.Module, stdin: string, write: Write): Promise<Outcome> {
  const decoders = { stdout: new TextDecoder(), stderr: new TextDecoder() };
  const toConsole = (stream: Stream) =>
    new ConsoleStdout((bytes) => write(stream, decoders[stream].decode(bytes, { stream: true })));
  // Writes out a character the program left half-written, before any message about how it ended.
  const flush = () => {
    for (const stream of ["stdout", "stderr"] as const) {
      const rest = decoders[stream].decode();
      if (rest) write(stream, rest);
    }
  };
  const wasi = new WASI([], [], [new OpenFile(new File(encode(stdin))), toConsole("stdout"), toConsole("stderr")]);
  let code: number;
  try {
    const instance = await WebAssembly.instantiate(module, { wasi_snapshot_preview1: wasi.wasiImport });
    code = wasi.start(instance as StartableInstance);
  } catch (error) {
    flush();
    // A trap, or a stack overflow that the engine reports as a RangeError.
    if (error instanceof RangeError || error instanceof WebAssembly.RuntimeError) {
      const reason = error instanceof WebAssembly.RuntimeError && error.message === "unreachable" ? UNREACHABLE : error.message;
      write("stderr", `The program crashed: ${reason}\n`);
      return { status: "error", diagnostics: [] };
    }
    throw error;
  }
  flush();
  if (code === 0) return { status: "ok", diagnostics: [] };
  write("stderr", `The program ended with code ${code}.\n`);
  return { status: "error", diagnostics: [] };
}

/** Compiles one language in the browser and runs it. Keeps the last build, so several inputs compile once. */
function compiledAdapter(runLLVM: Command, dialect: Dialect): Adapter {
  let last: { source: string; module: WebAssembly.Module } | undefined;

  return {
    compiles: true,
    async execute(job: Job, write: Write, started?: () => void): Promise<Outcome> {
      const source = job.files[dialect.main] ?? "";
      if (last?.source !== source) {
        const built = await build(runLLVM, dialect, source);
        if (!("module" in built)) {
          write("stderr", built.log);
          return { status: "compile-error", diagnostics: built.diagnostics };
        }
        last = { source, module: built.module };
      }
      started?.();
      return runProgram(last.module, job.stdin, write);
    },
  };
}

/** Compiles C++ in the browser and runs it. */
export function createCpp(runLLVM: Command, headers: StandardHeaders): Adapter {
  return compiledAdapter(runLLVM, { ...CPP, headers });
}

/** Compiles C in the browser and runs it, with the C headers and library the same clang bundles. */
export function createC(runLLVM: Command): Adapter {
  return compiledAdapter(runLLVM, C);
}
