import { type Command, runLLVM as runToolchain } from "@yowasp/clang";
import { beforeAll, describe, expect, test } from "vitest";
import { createOutput } from "../output";
import type { Adapter, Job } from "../protocol";
import { createC } from "./cpp";

const TEST_LIMIT_MS = 60_000;

// The library logs download progress on its first run unless it is given a callback.
const runLLVM: Command = (args, files, options) => runToolchain(args, files, { fetchProgress: () => {}, ...options });

const hello = `#include <stdio.h>
int main(void) { char name[32]; if (scanf("%31s", name) != 1) return 1; printf("hi %s\\n", name); return 0; }`;

let c: Adapter;
beforeAll(() => {
  c = createC(runLLVM);
}, 120_000);

async function run(code: string, stdin = "") {
  const output = createOutput();
  const job: Job = { language: "c", files: { "main.c": code }, stdin };
  const outcome = await c.execute(job, (stream, text) => output.write(stream, text));
  return { ...outcome, ...output.read() };
}

describe("running C in the browser", () => {
  test("compiles and runs a program that reads input", async () => {
    expect(await run(hello, "Sam")).toMatchObject({ status: "ok", stdout: "hi Sam\n" });
  }, TEST_LIMIT_MS);

  // The bundled C library is enough for math.h: no extra library is linked.
  test("links math.h with the bundled C library alone", async () => {
    const result = await run('#include <math.h>\n#include <stdio.h>\nint main(void) { printf("%.2f\\n", sqrt(2.0)); return 0; }');
    expect(result).toMatchObject({ status: "ok", stdout: "1.41\n" });
  }, TEST_LIMIT_MS);

  // The runner starts every program with no arguments, so argc is 0, as it is for C++.
  test("accepts each usual form of main", async () => {
    const plain = await run('#include <stdio.h>\nint main() { printf("a\\n"); return 0; }');
    const counted = await run('#include <stdio.h>\nint main(int argc, char **argv) { printf("%d\\n", argc); return 0; }');
    expect(plain).toMatchObject({ status: "ok", stdout: "a\n" });
    expect(counted).toMatchObject({ status: "ok", stdout: "0\n" });
  }, TEST_LIMIT_MS);

  // int class is not valid C++, so this proves the program is compiled as C.
  test("compiles a program that is C but not C++", async () => {
    const result = await run('#include <stdio.h>\nint main(void) { int class = 1; printf("%d\\n", class); return 0; }');
    expect(result).toMatchObject({ status: "ok", stdout: "1\n" });
  }, TEST_LIMIT_MS);

  test("reports a compile error on the learner's line", async () => {
    const result = await run("#include <stdio.h>\nint main(void) {\n  int x = ;\n  return 0;\n}");
    expect(result.status).toBe("compile-error");
    expect(result.diagnostics[0]).toMatchObject({ file: "main.c", line: 3, severity: "error" });
  }, TEST_LIMIT_MS);

  test("reports a mistyped include on its line", async () => {
    const result = await run("#include <stdio.h>\n\n#include <stdiox.h>\nint main(void) { return 0; }");
    expect(result.status).toBe("compile-error");
    expect(result.diagnostics[0]).toMatchObject({ line: 3, severity: "error" });
  }, TEST_LIMIT_MS);

  test("reports a link error", async () => {
    const result = await run("int f(void);\nint main(void) { return f(); }");
    expect(result.status).toBe("compile-error");
    expect(result.stderr).not.toBe("");
  }, TEST_LIMIT_MS);

  test("says when the program crashes, and the next run works", async () => {
    const crash = await run("int f(int n) { return f(n + 1) + 1; }\nint main(void) { return f(0); }");
    expect(crash.status).toBe("error");
    expect(crash.stderr).toContain("crashed");
    expect(await run(hello, "Sam")).toMatchObject({ status: "ok", stdout: "hi Sam\n" });
  }, TEST_LIMIT_MS);

  test("says when main returns a failure code", async () => {
    const result = await run("int main(void) { return 3; }");
    expect(result.status).toBe("error");
    expect(result.stderr).toContain("3");
  }, TEST_LIMIT_MS);

  test("cuts off output past the limit and says so", async () => {
    const result = await run('#include <stdio.h>\nint main(void) { for (int i = 0; i < 200000; i++) putchar(97); return 0; }');
    expect(result.truncated).toBe(true);
  }, TEST_LIMIT_MS);

  test("calls started once, after compiling and before output", async () => {
    const events: string[] = [];
    const job: Job = { language: "c", files: { "main.c": hello }, stdin: "Sam" };
    await c.execute(job, (_stream, text) => events.push(text), () => events.push("started"));
    expect(events[0]).toBe("started");
    expect(events.slice(1).join("")).toBe("hi Sam\n");
    expect(events.filter((event) => event === "started")).toHaveLength(1);
  }, TEST_LIMIT_MS);

  test("does not call started when compiling fails", async () => {
    let starts = 0;
    const job: Job = { language: "c", files: { "main.c": "int main(void) { int x = ; }" }, stdin: "" };
    const outcome = await c.execute(job, () => {}, () => starts++);
    expect(outcome.status).toBe("compile-error");
    expect(starts).toBe(0);
  }, TEST_LIMIT_MS);
});
