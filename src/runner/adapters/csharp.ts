import { type Adapter, type Diagnostic, type Job, mainFile, type Outcome, type Write } from "../protocol";

const MAIN = mainFile("csharp");

/** runtimes/csharp/Host.cs, as its browser binding will expose it. */
export type CSharpHost = (
  source: string,
  stdin: string,
  write: Write,
  started: () => void,
) => Promise<{ status: "ok" | "compile-error" | "error"; diagnostics: Omit<Diagnostic, "file">[] }>;

export function createCSharp(host: CSharpHost): Adapter {
  return {
    compiles: true,
    async execute(job: Job, write: Write, started?: () => void): Promise<Outcome> {
      // .NET keeps the memory it grabbed, so after running out it needs a new worker.
      let full = false;
      const watch: typeof write = (stream, text) => {
        full ||= stream === "stderr" && text.includes("System.OutOfMemoryException");
        write(stream, text);
      };
      try {
        const { status, diagnostics } = await host(job.files[MAIN] ?? "", job.stdin, watch, () => started?.());
        const outcome = { status, diagnostics: diagnostics.map((item) => ({ file: MAIN, ...item })) };
        return full ? { ...outcome, restart: true } : outcome;
      } catch (error) {
        // Endless recursion or Environment.Exit ends .NET itself, so this worker cannot run again.
        write("stderr", `The program crashed: ${(error as Error).message}\n`);
        return { status: "error", diagnostics: [], restart: true };
      }
    },
  };
}
