import { loadPyodide } from "pyodide";
import { beforeAll, describe, expect, test } from "vitest";
import { createOutput } from "../output";
import type { Adapter, Job } from "../protocol";
import { createPython } from "./python";

let python: Adapter;
beforeAll(async () => {
  python = createPython(await loadPyodide());
}, 60_000);

async function run(code: string, extra: Partial<Job> = {}, files: Record<string, string> = {}) {
  const output = createOutput();
  const outcome = await python.execute(
    { language: "python", files: { "main.py": code, ...files }, stdin: "", ...extra },
    (stream, text) => output.write(stream, text),
  );
  return { ...outcome, ...output.read() };
}

describe("running Python", () => {
  test("prints, keeping a missing final newline", async () => {
    const result = await run('print("héllo")\nprint("a", end="")');
    expect(result).toMatchObject({ status: "ok", stdout: "héllo\na" });
  });

  test("reads prepared input, and errors when it runs out", async () => {
    expect((await run("print(input() + input())", { stdin: "Sa\nm\n" })).stdout).toBe("Sam\n");
    expect((await run("input()")).stderr).toContain("EOFError");
  });

  test("does not carry variables or modules into the next run", async () => {
    await run("import helper\nx = 1", {}, { "helper.py": "value = 1" });
    expect((await run("print(x)")).stderr).toContain("NameError");
    const again = await run("import helper\nprint(helper.value)", {}, { "helper.py": "value = 2" });
    expect(again.stdout).toBe("2\n");
  });

  test("reports a syntax error with its line", async () => {
    const result = await run("x = 1\nif x\n  pass");
    expect(result.status).toBe("compile-error");
    expect(result.diagnostics[0]).toMatchObject({ file: "main.py", line: 2 });
  });

  test("reports an exception with the learner's line and no internal frames", async () => {
    const result = await run('print("before")\nraise ValueError("boom")');
    expect(result).toMatchObject({ status: "error", stdout: "before\n" });
    expect(result.diagnostics[0]).toMatchObject({ line: 2, message: "ValueError: boom" });
    expect(result.stderr).not.toContain("_scodes");
  });

  test("returns what a named function returns", async () => {
    const result = await run("def pair(a, b):\n    return (a, b)", { call: { function: "pair", args: [1, "x"] } });
    expect(result.value).toEqual([1, "x"]);
  });

  test("returns infinity as a value rather than failing to report it", async () => {
    const result = await run("def f():\n    return float('inf')", { call: { function: "f", args: [] } });
    expect(result).toMatchObject({ status: "ok", value: "inf" });
  });

  test("names the functions the source calls", async () => {
    const result = await run('def chorus():\n    print("La")\n\ndef verse():\n    pass\n\nchorus()', { inspect: true });
    expect(result.constructs).toContain("Call:chorus");
    expect(result.constructs).not.toContain("Call:verse");
  });

  test("lists the constructs the source uses", async () => {
    const result = await run('s = "while"\nfor i in s:\n    pass', { inspect: true });
    expect(result.constructs).toContain("For");
    expect(result.constructs).not.toContain("While");
  });
});
