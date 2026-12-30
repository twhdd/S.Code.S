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

  test("counts a clean exit as a pass, and a non-zero exit as an error", async () => {
    expect(await run("import sys\nprint('done')\nsys.exit(0)")).toMatchObject({ status: "ok", stdout: "done\n" });
    expect(await run("import sys\nsys.exit()")).toMatchObject({ status: "ok" });
    const failed = await run("import sys\nsys.exit(1)");
    expect(failed).toMatchObject({ status: "error", stderr: "The program ended with code 1.\n" });
    expect(failed.diagnostics[0]).toMatchObject({ line: 2, severity: "error" });
  });

  test("prints a text exit message, then fails with status 1, as CPython does", async () => {
    expect(await run('import sys\nsys.exit("bad input")')).toMatchObject({
      status: "error",
      stderr: "bad input\nThe program ended with code 1.\n",
    });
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

  test.each(["import sys, io\nsys.stdout = io.StringIO()", "import sys\nsys.stdout.close()"])(
    "prints again after a run that broke printing: %j",
    async (code) => {
      await run(code);
      expect(await run("print('hello')")).toMatchObject({ status: "ok", stdout: "hello\n" });
    },
  );

  test("still reports the error of a program that closed stderr", async () => {
    const result = await run("import sys\nsys.stderr.close()\nraise ValueError('boom')");
    expect(result).toMatchObject({ status: "error", diagnostics: [{ line: 3 }] });
    expect(result.stderr).toContain("boom");
  });

  test.each(["print = lambda *a, **k: None", "open = None", "isinstance = None"])(
    "is not affected by a run that replaced a built-in: %s",
    async (change) => {
      expect(await run(`import builtins\nbuiltins.${change}`)).toMatchObject({ status: "ok" });
      expect(await run("print(isinstance(1, int), callable(open))")).toMatchObject({ status: "ok", stdout: "True True\n" });
    },
  );

  test.each(["import sys\nsys.stderr.close()", "import sys\nsys.stderr.detach()"])(
    "reports a text exit even when the program closed or detached stderr: %j",
    async (code) => {
      const result = await run(`${code}\nsys.exit("bad input")`);
      expect(result).toMatchObject({ status: "error", diagnostics: [{ severity: "error" }] });
      expect(result.diagnostics[0].message).toBe("The program ended with code 1.");
    },
  );

  test("still reports the error of a program that detached stderr or broke open", async () => {
    for (const code of ["import sys\nsys.stderr.detach()", "import builtins, sys\nsys.stderr.close()\nbuiltins.open = None"]) {
      const result = await run(`${code}\nraise ValueError('boom')`);
      expect(result).toMatchObject({ status: "error" });
      expect(result.stderr).toContain("boom");
    }
  });

  test("does not keep a file that an earlier run wrote", async () => {
    await run("open('notes.txt', 'w').write('old')\nopen('made.py', 'w').write('x = 1')\nimport made");
    expect((await run("open('notes.txt')")).stderr).toContain("FileNotFoundError");
    expect((await run("import made")).stderr).toContain("ModuleNotFoundError");
  });

  test("lets a program delete the lesson's data file", async () => {
    const code = "import os\nos.remove('data.txt')\nprint('removed')";
    expect(await run(code, {}, { "data.txt": "x" })).toMatchObject({ status: "ok", stdout: "removed\n" });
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

  test("names the names a print shows, including inside text it builds", async () => {
    const shown = await run('city = "Lisbon"\nprint(city)\nprint(f"in {city}")', { inspect: true });
    expect(shown.constructs).toContain("Printed:city");
    const typed = await run('city = "Lisbon"\nprint("Lisbon")', { inspect: true });
    expect(typed.constructs).not.toContain("Printed:city");
  });

  test("names the functions a function calls, not the ones called at the top level", async () => {
    const inside = await run("def result_line(a):\n    return count(a)\n\ncount([])", { inspect: true });
    expect(inside.constructs).toContain("In:result_line/Call:count");
    const outside = await run("def result_line(a):\n    return a\n\ncount([])", { inspect: true });
    expect(outside.constructs).not.toContain("In:result_line/Call:count");
  });

  test("lists the constructs the source uses", async () => {
    const result = await run('s = "while"\nfor i in s:\n    pass', { inspect: true });
    expect(result.constructs).toContain("For");
    expect(result.constructs).not.toContain("While");
  });
});
