import { expect, test } from "vitest";
import { createOutput } from "../output";
import type { Job } from "../protocol";
import { createCSharp, type CSharpHost } from "./csharp";

// The real host needs the browser build of .NET, so these check only what the adapter does around it.
const job: Job = { language: "csharp", files: { "Program.cs": "code" }, stdin: "5\n" };

test("hands over the source and input, streams the output and reports when the program starts", async () => {
  const events: string[] = [];
  const host: CSharpHost = async (source, stdin, write, started) => {
    started();
    write("stdout", `${source} ${stdin}`);
    return { status: "ok", diagnostics: [] };
  };
  const output = createOutput();
  const outcome = await createCSharp(host).execute(
    job,
    (stream, text) => {
      events.push("write");
      output.write(stream, text);
    },
    () => events.push("started"),
  );
  expect(outcome).toEqual({ status: "ok", diagnostics: [] });
  expect(output.read().stdout).toBe("code 5\n");
  expect(events).toEqual(["started", "write"]);
});

test("gives each diagnostic the learner's file name", async () => {
  const host: CSharpHost = async () => ({
    status: "compile-error",
    diagnostics: [{ line: 2, column: 9, severity: "error", message: "CS0029: no" }],
  });
  const outcome = await createCSharp(host).execute(job, () => {});
  expect(outcome.diagnostics).toEqual([{ file: "Program.cs", line: 2, column: 9, severity: "error", message: "CS0029: no" }]);
  expect(createCSharp(host).compiles).toBe(true);
});

test("asks for a fresh worker when the program takes the runtime down with it", async () => {
  const host: CSharpHost = async () => {
    throw new Error("memory access out of bounds");
  };
  const output = createOutput();
  const outcome = await createCSharp(host).execute(job, output.write);
  expect(outcome).toEqual({ status: "error", diagnostics: [], restart: true });
  expect(output.read().stderr).toBe("The program crashed: memory access out of bounds\n");
});

// .NET keeps the memory it grabbed, and a later, harmless program can then crash.
test("asks for a fresh worker after the program runs out of memory", async () => {
  const host: CSharpHost = async (_source, _stdin, write) => {
    write("stderr", "Unhandled exception. System.OutOfMemoryException: Out of memory\n");
    return { status: "error", diagnostics: [] };
  };
  const outcome = await createCSharp(host).execute(job, createOutput().write);
  expect(outcome).toEqual({ status: "error", diagnostics: [], restart: true });
});
