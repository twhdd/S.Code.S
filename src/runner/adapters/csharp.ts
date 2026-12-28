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
      try {
        const { status, diagnostics } = await host(job.files[MAIN] ?? "", job.stdin, write, () => started?.());
        return { status, diagnostics: diagnostics.map((item) => ({ file: MAIN, ...item })) };
      } catch (error) {
        // Endless recursion or Environment.Exit ends .NET itself, so this worker cannot run again.
        write("stderr", `The program crashed: ${(error as Error).message}\n`);
        return { status: "error", diagnostics: [], restart: true };
      }
    },
  };
}
