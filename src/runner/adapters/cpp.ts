import { ConsoleStdout, File, OpenFile, WASI } from "@bjorn3/browser_wasi_shim";
import type { Command, Tree } from "@yowasp/clang";
import { COMPILE_FLAGS } from "../../../tools/cpp-headers.mjs";
import { type Adapter, type Diagnostic, type Job, mainFile, type Outcome, type Stream, type Write } from "../protocol";

const MAIN = mainFile("cpp");
const LIBRARY = "/usr/lib/wasm32-wasip1";
const BUILTINS = "/usr/lib/wasm32-unknown-wasip1/libclang_rt.builtins.a";
const DIAGNOSTIC = /^main\.cpp:(\d+):(\d+): (?:fatal )?(error|warning):(.*)$/gm;
/** The most memory a learner program may grow to. Without it wasm32 allows 4 GB, which a browser tab cannot hold. */
const MAX_MEMORY_BYTES = 256 * 1024 * 1024;

/** The shape the WASI shim needs from a program: its memory and its entry point. */
type StartableInstance = { exports: { memory: WebAssembly.Memory; _start: () => unknown } };

/** The precompiled standard headers, built once by buildHeaders. */
export type StandardHeaders = { "all.h": Uint8Array; "all.pch": Uint8Array };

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

function parseDiagnostics(text: string): Diagnostic[] {
  return [...text.matchAll(DIAGNOSTIC)].map(([, line, column, severity, message]) => ({
    file: MAIN,
    line: Number(line),
    column: Number(column),
    severity: severity as Diagnostic["severity"],
    message,
  }));
}

/** Compiles and links the learner's file. A failed step with no line in its message is reported on line 1. */
async function build(runLLVM: Command, headers: StandardHeaders, source: string): Promise<Built> {
  const log = createLog();
  try {
    // -include-pch adds the headers without a line of its own, so the learner's line numbers hold.
    const objects = await runLLVM(
      ["clang++", ...COMPILE_FLAGS, "-include-pch", "all.pch", "-c", MAIN, "-o", "main.o"],
      { ...headers, [MAIN]: encode(source) },
      log.options,
    );
    const linked = await runLLVM(
      ["wasm-ld", "-m", "wasm32", `-L${LIBRARY}`, `${LIBRARY}/crt1-command.o`, "main.o",
        "-lc++", "-lc++abi", "-lc", BUILTINS, `--max-memory=${MAX_MEMORY_BYTES}`, "-o", "a.wasm"],
      { "main.o": fileBytes(objects, "main.o") },
      log.options,
    );
    return { module: await WebAssembly.compile(fileBytes(linked, "a.wasm")) };
  } catch (error) {
    const diagnostics = parseDiagnostics(log.text());
    const message = log.text().trim() || (error as Error).message;
    return {
      log: log.text(),
      // A warning from compiling must not hide a link error, which has no line.
      diagnostics: diagnostics.some(({ severity }) => severity === "error")
        ? diagnostics
        : [{ file: MAIN, line: 1, severity: "error", message }, ...diagnostics],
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
      write("stderr", `The program crashed: ${error.message}\n`);
      return { status: "error", diagnostics: [] };
    }
    throw error;
  }
  flush();
  if (code === 0) return { status: "ok", diagnostics: [] };
  write("stderr", `The program ended with code ${code}.\n`);
  return { status: "error", diagnostics: [] };
}

/** Compiles C++ in the browser and runs it. Keeps the last build, so several inputs compile once. */
export function createCpp(runLLVM: Command, headers: StandardHeaders): Adapter {
  let last: { source: string; module: WebAssembly.Module } | undefined;

  return {
    compiles: true,
    async execute(job: Job, write: Write, started?: () => void): Promise<Outcome> {
      const source = job.files[MAIN] ?? "";
      if (last?.source !== source) {
        const built = await build(runLLVM, headers, source);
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
