import { describe, expect, test } from "vitest";
import { createOutput } from "../output";
import type { Job } from "../protocol";
import { javascript } from "./javascript";

async function run(code: string, extra: Partial<Job> = {}) {
  const output = createOutput();
  const outcome = await javascript.execute(
    { language: "javascript", files: { "main.js": code }, stdin: "", ...extra },
    (stream, text) => output.write(stream, text),
  );
  return { ...outcome, ...output.read() };
}

describe("running JavaScript", () => {
  test("prints what the program logs", async () => {
    const result = await run('console.log("a", 1); console.log({ b: [2] });');
    expect(result).toMatchObject({ status: "ok", stdout: 'a 1\n{"b":[2]}\n' });
  });

  test("reads prepared input one line at a time", async () => {
    const result = await run("console.log(input() + input())", { stdin: "Sa\nm\n" });
    expect(result.stdout).toBe("Sam\n");
  });

  test.each(["let input = 5;\nconsole.log(input);", "const input = prompt();\nconsole.log(input);", "const prompt = 5, console2 = console;\nconsole2.log(prompt);"])(
    "lets a program use the names it is given for its own: %j",
    async (code) => {
      expect(await run(code, { stdin: "5\n" })).toMatchObject({ status: "ok", stdout: "5\n" });
    },
  );

  test("counts columns on the first line as the learner sees them", async () => {
    expect((await run("missing();")).diagnostics[0]).toMatchObject({ line: 1, column: 1 });
  });

  test('keeps a program that asks for "use strict" strict', async () => {
    const result = await run('"use strict";\nmissing = 1;');
    expect(result).toMatchObject({ status: "error" });
    expect(result.diagnostics[0]).toMatchObject({ line: 2 });
    expect((await run('"use strict"; missing();')).diagnostics[0]).toMatchObject({ line: 1, column: 15 });
  });

  test.each([
    "var total = 1;\nfunction total() {}\nconsole.log(total);",
    '"use strict";\nfunction a() {}\nfunction a() {}\nconsole.log(1);',
    "async function go() {}\nasync function go() { return 1 }\ngo().then(console.log);",
  ])("runs a program that declares one name twice: %j", async (code) => {
    expect(await run(code)).toMatchObject({ status: "ok", stdout: "1\n" });
  });

  test('keeps "use strict", lines and columns when a program declares a given name', async () => {
    const strict = await run('"use strict";\nlet input = 1;\nmissing = input;');
    expect(strict.diagnostics[0]).toMatchObject({ line: 3 });
    expect((await run("let input = 1; missing();")).diagnostics[0]).toMatchObject({ line: 1, column: 16 });
  });

  test("waits for timers before finishing", async () => {
    const result = await run('setTimeout(() => console.log("later"), 10);');
    expect(result.stdout).toBe("later\n");
  });

  test("waits for a program that sleeps more than once", async () => {
    const result = await run(
      "const sleep = (ms) => new Promise((r) => setTimeout(r, ms));\n" +
        "async function main() { for (let i = 0; i < 3; i++) { await sleep(5); console.log(i); } }\nmain();",
    );
    expect(result).toMatchObject({ status: "ok", stdout: "0\n1\n2\n" });
  });

  test("reports a syntax error with its line", async () => {
    const result = await run("const a = 1;\nconst = 2;");
    expect(result.status).toBe("compile-error");
    expect(result.diagnostics[0]).toMatchObject({ file: "main.js", line: 2, severity: "error" });
  });

  test("reports an uncaught error and keeps earlier output", async () => {
    const result = await run('console.log("before"); throw new Error("boom");');
    expect(result).toMatchObject({ status: "error", stdout: "before\n" });
    expect(result.stderr).toContain("boom");
  });

  test("reports an error thrown later from a timer", async () => {
    const result = await run('setTimeout(() => { throw new Error("late"); }, 1);');
    expect(result.status).toBe("error");
    expect(result.stderr).toContain("late");
  });

  test("returns what a named function returns", async () => {
    const result = await run("function add(a, b) { return a + b; }", { call: { function: "add", args: [2, 3] } });
    expect(result.value).toBe(5);
  });

  test.each([
    ["", undefined],
    ["return 0 / 0", NaN],
    ["return 1 / 0", Infinity],
  ])("does not turn %j into null", async (body, expected) => {
    const result = await run(`function f() { ${body} }`, { call: { function: "f", args: [] } });
    expect(result.status).toBe("ok");
    expect(result.value).toBe(expected);
  });

  test("says when the named function does not exist", async () => {
    const result = await run("const x = 1;", { call: { function: "add", args: [] } });
    expect(result.status).toBe("error");
    expect(result.stderr).toContain("add");
  });

  test("tells a template that has values put in from one that is only backticks", async () => {
    const plain = await run("console.log(`for 3 days`)", { inspect: true });
    const filled = await run("const d = 3;\nconsole.log(`for ${d} days`)", { inspect: true });
    expect(plain.constructs).not.toContain("TemplateInterpolation");
    expect(filled.constructs).toContain("TemplateInterpolation");
  });

  test("names the functions the source calls", async () => {
    const result = await run('function chorus() {}\nchorus();\nconsole.log("verse()")', { inspect: true });
    expect(result.constructs).toContain("Call:chorus");
    expect(result.constructs).not.toContain("Call:verse");
    expect(result.constructs).not.toContain("Call:log");
  });

  test("names the names a console.log shows, including inside text it builds", async () => {
    const shown = await run('const city = "Lisbon";\nconsole.log(`in ${city}`);', { inspect: true });
    expect(shown.constructs).toContain("Printed:city");
    const typed = await run('const city = "Lisbon";\nconsole.log("Lisbon");', { inspect: true });
    expect(typed.constructs).not.toContain("Printed:city");
  });

  test("does not count a property name as a variable a console.log shows", async () => {
    const shown = await run('const user = { city: "Lisbon" };\nconsole.log(user.city, { city: 1 });', { inspect: true });
    expect(shown.constructs).not.toContain("Printed:city");
    expect(shown.constructs).toContain("Printed:user");
  });

  test("lists the constructs the source uses, ignoring text in strings", async () => {
    const result = await run('const s = "for"; while (false) {}', { inspect: true });
    expect(result.constructs).toContain("WhileStatement");
    expect(result.constructs).not.toContain("ForStatement");
  });
});
