// A stand-in language for tests: the "compiler" and the "program" are the probe, in the real sandbox.
import path from "node:path";

/** `compiler` is a folder holding probe.exe. A source file is the probe's arguments, one per line. */
export function probeToolchain(compiler) {
  const probe = path.join(compiler, "probe.exe");
  return {
    source: "main.txt",
    detect: async () => ({ found: true, version: "1.0", path: probe }),
    compile: () => ({ program: probe, args: ["compile", "main.txt", "built.txt"], read: [compiler] }),
    run: (folder) => ({ program: probe, args: ["script", path.join(folder, "built.txt")], read: [compiler] }),
    diagnostics: (text) =>
      [...text.matchAll(/^(.+):(\d+): (.+?)\r?$/gm)].map(([, file, line, message]) => ({
        file,
        line: Number(line),
        severity: "error",
        message,
      })),
  };
}
