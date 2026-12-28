/**
 * Compiles and runs C# and Java with compilers on the machine, for proving draft courses. Node only,
 * and never part of the app: it runs trusted lesson files with no sandbox.
 */
import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { type Adapter, type Diagnostic, type Job, mainFile } from "../../runner/protocol";

const RUN_LIMIT_MS = 10_000;

type Done = { code: number; stdout: string; stderr: string; timedOut: boolean };

function start(file: string, args: string[], cwd: string, stdin = "", timeout = 60_000): Promise<Done> {
  return new Promise((resolve, reject) => {
    const env = { ...process.env, DOTNET_SYSTEM_GLOBALIZATION_INVARIANT: "1" };
    const child = execFile(file, args, { cwd, env, timeout, maxBuffer: 1024 * 1024 }, (error, stdout, stderr) => {
      // A string code means the program could not be started at all.
      if (typeof error?.code === "string" && error.code !== "ERR_CHILD_PROCESS_STDIO_MAXBUFFER") return reject(error);
      resolve({ code: error ? Number(error.code ?? 1) : 0, stdout, stderr, timedOut: Boolean(error?.killed) });
    });
    child.stdin?.on("error", () => {});
    child.stdin?.end(stdin);
  });
}

type Toolchain = {
  compile(main: string, directory: string): Promise<{ done: Done; command: [string, string[]] }>;
  diagnostic: RegExp;
};

function native(language: "csharp" | "java", toolchain: Toolchain): Adapter {
  const root = mkdtempSync(path.join(tmpdir(), `scs-${language}-`));
  const builds = new Map<string, ReturnType<Toolchain["compile"]>>();
  const main = mainFile(language);
  return {
    compiles: true,
    async execute(job: Job, write) {
      const source = job.files[main] ?? "";
      const directory = path.join(root, createHash("sha1").update(source).digest("hex"));
      let build = builds.get(directory);
      if (!build) {
        mkdirSync(directory, { recursive: true });
        writeFileSync(path.join(directory, main), source);
        builds.set(directory, (build = toolchain.compile(main, directory)));
      }
      const { done, command } = await build;
      if (done.code !== 0) {
        const log = done.stdout + done.stderr;
        const diagnostics: Diagnostic[] = [...log.matchAll(toolchain.diagnostic)].map(([, line, message]) => ({
          file: main,
          line: Number(line),
          severity: "error",
          message: message.trim(),
        }));
        write("stderr", log);
        return { status: "compile-error", diagnostics };
      }
      // A fresh folder each run, so a file one run writes is not there for the next.
      const ran = await start(command[0], command[1], mkdtempSync(path.join(root, "run-")), job.stdin, RUN_LIMIT_MS);
      write("stdout", ran.stdout.replace(/\r\n/g, "\n"));
      write("stderr", ran.stderr.replace(/\r\n/g, "\n"));
      return { status: ran.timedOut ? "timeout" : ran.code === 0 ? "ok" : "error", diagnostics: [] };
    },
  };
}

export function nativeCSharp(csc: string, refs: string): Adapter {
  const references = readdirSync(refs)
    .filter((name) => /^(System\..*|Microsoft\.CSharp|netstandard|mscorlib)\.dll$/.test(name) && !name.includes(".Native"))
    .map((name) => `-r:"${path.join(refs, name)}"`);
  const version = path.basename(refs);
  const config = JSON.stringify({
    runtimeOptions: { tfm: `net${version.split(".")[0]}.0`, framework: { name: "Microsoft.NETCore.App", version } },
  });
  return native("csharp", {
    diagnostic: /^Program\.cs\((\d+),\d+\): error (.*)$/gm,
    async compile(main, directory) {
      const options = ["-nologo", "-nostdlib", "-langversion:12", "-nullable:enable", "-utf8output", "-out:app.dll", ...references];
      writeFileSync(path.join(directory, "csc.rsp"), options.join("\n"));
      writeFileSync(path.join(directory, "app.runtimeconfig.json"), config);
      const done = await start(csc, ["-noconfig", "@csc.rsp", main], directory);
      return { done, command: ["dotnet", [path.join(directory, "app.dll")]] };
    },
  });
}

export function nativeJava(home: string): Adapter {
  const tool = (name: string) => {
    const file = path.join(home, "bin", name);
    return existsSync(`${file}.exe`) ? `${file}.exe` : file;
  };
  return native("java", {
    diagnostic: /^Main\.java:(\d+): error: (.*)$/gm,
    async compile(main, directory) {
      const done = await start(tool("javac"), ["-J-Duser.language=en", "-encoding", "UTF-8", "--release", "17", "-d", ".", main], directory);
      const options = ["-Xmx256m", "-Duser.language=en", "-Duser.country=US", "-Dstdout.encoding=UTF-8", "-Dfile.encoding=UTF-8"];
      return { done, command: [tool("java"), [...options, "-cp", directory, "Main"]] };
    },
  });
}
