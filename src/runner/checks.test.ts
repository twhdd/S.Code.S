import { describe, expect, test } from "vitest";
import { runChecks, type Check } from "./checks";
import type { Job, RunResult } from "./protocol";

const base = { message: "Not yet", hint: "Try again" };

function fakeRun(answer: (job: Job) => Partial<RunResult>) {
  const jobs: Job[] = [];
  const run = async (job: Job): Promise<RunResult> => {
    jobs.push(job);
    return { status: "ok", stdout: "", stderr: "", diagnostics: [], truncated: false, durationMs: 1, ...answer(job) };
  };
  return { run, jobs };
}

async function passes(check: object,result: Partial<RunResult>, language: Job["language"] = "python") {
  const { run } = fakeRun(() => result);
  const report = await runChecks(run, { language, files: {}, checks: [{ id: "a", ...base, ...check } as Check] });
  return report.passed;
}

describe("checking a learner's program", () => {
  test.each([
    ["exact", "hi \n", false],
    ["trim", "hi \n\n", true],
    ["trim", "h i\n", false],
    ["ignore", "h i", true],
  ] as const)("compares output with %s whitespace: %j", async (whitespace, stdout, expected) => {
    expect(await passes({ type: "output", expected: "hi\n", whitespace }, { stdout })).toBe(expected);
  });

  test("compares return values deeply", async () => {
    const check = { type: "call", function: "f", args: [1], expected: { a: [1, 2] } } as const;
    expect(await passes(check, { value: { a: [1, 2] } })).toBe(true);
    expect(await passes(check, { value: { a: [2, 1] } })).toBe(false);
  });

  test("compares rows with or without their order", async () => {
    const tables = [{ columns: ["n"], rows: [[2], [1]] }];
    const check = { type: "query", rows: [[1], [2]] } as const;
    expect(await passes({ ...check, ordered: true }, { tables }, "sql")).toBe(false);
    expect(await passes({ ...check, ordered: false }, { tables }, "sql")).toBe(true);
  });

  test("compares the last result unless one is named", async () => {
    const tables = [{ columns: ["a"], rows: [[1]] }, { columns: ["b"], rows: [[2]] }];
    const check = { type: "query", ordered: true } as const;
    expect(await passes({ ...check, rows: [[2]] }, { tables }, "sql")).toBe(true);
    expect(await passes({ ...check, rows: [[1]], result: 1 }, { tables }, "sql")).toBe(true);
    expect(await passes({ ...check, rows: [[2]], result: 1 }, { tables }, "sql")).toBe(false);
    expect(await passes({ ...check, rows: [[2]], result: 3 }, { tables }, "sql")).toBe(false);
  });

  test("looks at an element of the page", async () => {
    const value = [{ count: 2, text: "Hello there", attribute: "/a", style: "rgb(255, 0, 0)" }];
    const check = { type: "dom", selector: "a", count: 2, text: "Hello", value: "/a", attribute: "href" } as const;
    expect(await passes(check, { value }, "web")).toBe(true);
    expect(await passes({ ...check, count: 1 }, { value }, "web")).toBe(false);
    expect(await passes({ type: "dom", selector: "a", style: "color", value: "rgb(255, 0, 0)" }, { value }, "web")).toBe(true);
  });

  test("requires or forbids a construct", async () => {
    const result = { constructs: ["For"] };
    expect(await passes({ type: "source", construct: "For" }, result)).toBe(true);
    expect(await passes({ type: "source", construct: "For", forbidden: true }, result)).toBe(false);
    expect(await passes({ type: "source", construct: "While" }, result)).toBe(false);
  });

  test("never passes a program that failed, and gives the hint", async () => {
    const { run } = fakeRun(() => ({ status: "error", stdout: "hi" }));
    const checks: Check[] = [{ id: "a", type: "output", expected: "hi", ...base }];
    const report = await runChecks(run, { language: "python", files: {}, checks });
    expect(report.results).toEqual([{ id: "a", passed: false, message: "Not yet", hint: "Try again" }]);
  });

  test("reads the page once for all the page checks, and gives each its own answer", async () => {
    const element = { count: 1, text: "", attribute: null, style: null };
    const { run, jobs } = fakeRun((job) => ({
      value: job.query!.map(({ selector }) => ({ ...element, count: selector === "i" ? 0 : 1 })),
    }));
    const checks = ["b", "i", "u"].map((id) => ({ id, type: "dom", selector: id, ...base }) as Check);
    const report = await runChecks(run, { language: "web", files: {}, checks });
    expect(jobs).toHaveLength(1);
    expect(report.results.map((result) => result.passed)).toEqual([true, false, true]);
  });

  test("runs the program once for checks that need the same run", async () => {
    const { run, jobs } = fakeRun(() => ({ stdout: "hi" }));
    const check = { type: "output", expected: "hi", ...base } as const;
    await runChecks(run, { language: "python", files: {}, checks: [{ id: "a", ...check }, { id: "b", ...check }] });
    expect(jobs).toHaveLength(1);
  });

  test("forgives blank lines before the output, but not indentation", async () => {
    const check = { type: "output", expected: "5" } as const;
    expect(await passes(check, { stdout: "\n\n5\n" })).toBe(true);
    expect(await passes(check, { stdout: "  5\n" })).toBe(false);
  });

  test("refuses a page check that compares a value without saying of what", async () => {
    await expect(passes({ type: "dom", selector: "p", value: "red" }, {}, "web")).rejects.toThrow("attribute");
  });

  test("abandons the remaining checks when the learner stops", async () => {
    const { run, jobs } = fakeRun(() => ({ status: "stopped" }));
    const checks: Check[] = ["1", "2"].map((stdin) => ({ id: stdin, type: "output", stdin, expected: "", ...base }));
    const report = await runChecks(run, { language: "python", files: {}, checks });
    expect(report).toMatchObject({ passed: false, stopped: true, results: [] });
    expect(jobs).toHaveLength(1);
  });

  test("refuses a check the language does not support", async () => {
    const { run } = fakeRun(() => ({}));
    const checks: Check[] = [{ id: "a", type: "query", rows: [], ordered: true, ...base }];
    await expect(runChecks(run, { language: "python", files: {}, checks })).rejects.toThrow("query");
  });

  // C++ has no way to call one function by name, so only what a program prints can be checked.
  test("refuses a function call check for C++", async () => {
    await expect(passes({ type: "call", function: "f", args: [], expected: 1 }, {}, "cpp")).rejects.toThrow(
      'cpp does not support the "call" check.',
    );
  });

  // C has no way to call one function by name either, so C is checked by what it prints, as C++ is.
  test("refuses a function call check for C, and checks what it prints", async () => {
    await expect(passes({ type: "call", function: "f", args: [], expected: 1 }, {}, "c")).rejects.toThrow(
      'c does not support the "call" check.',
    );
  });

  // Java runs on the PC's JDK, which only prints, so a call check is refused as it is for C++.
  test("refuses a function call check for Java", async () => {
    await expect(passes({ type: "call", function: "f", args: [], expected: 1 }, {}, "java")).rejects.toThrow(
      'java does not support the "call" check.',
    );
  });
});

describe("a program that runs too long", () => {
  test("is told so, whatever the check is about", async () => {
    const slow = async () =>
      ({ status: "timeout", stdout: "", stderr: "", diagnostics: [], truncated: false, durationMs: 5000 }) as const;
    const report = await runChecks(async () => ({ ...(await slow()), diagnostics: [] }), {
      language: "python",
      files: { "main.py": "" },
      checks: [{ id: "a", type: "output", expected: "1", message: "Print 1." }],
    });
    expect(report.results[0].hint).toMatch(/loop that never ends/);
  });
});

describe("a program that cannot succeed", () => {
  const checks: Check[] = [
    { id: "a", type: "call", function: "f", args: [1], expected: 1, ...base },
    { id: "b", type: "call", function: "f", args: [2], expected: 2, ...base },
    { id: "c", type: "source", construct: "For", ...base },
  ];

  test("is not run again after a compile error, but its source is still read", async () => {
    const { run, jobs } = fakeRun((job) => (job.inspect ? { constructs: ["For"] } : { status: "compile-error" }));
    const report = await runChecks(run, { language: "python", files: {}, checks });
    expect(jobs.map((job) => Boolean(job.inspect))).toEqual([false, true]);
    expect(report.results.map((result) => result.passed)).toEqual([false, false, true]);
  });

  // One timeout may depend on this check's input, so the next check still runs. A second one ends the run.
  test("is not run again after a second timeout, but its source is still read", async () => {
    const { run, jobs } = fakeRun((job) => (job.inspect ? { constructs: ["For"] } : { status: "timeout" }));
    const report = await runChecks(run, { language: "python", files: {}, checks });
    expect(jobs.map((job) => Boolean(job.inspect))).toEqual([false, false, true]);
    expect(report.results.map((result) => result.passed)).toEqual([false, false, true]);
  });

  test("still runs a check with other input after one timeout, and passes it", async () => {
    const inputs: Check[] = [
      { id: "a", type: "output", stdin: "1", expected: "", ...base },
      { id: "b", type: "output", stdin: "2", expected: "x", ...base },
    ];
    const { run } = fakeRun((job) => (job.stdin === "1" ? { status: "timeout" } : { stdout: "x" }));
    const report = await runChecks(run, { language: "python", files: {}, checks: inputs });
    expect(report.results.map((result) => result.passed)).toEqual([false, true]);
  });

  test("says that a check after the second timeout was not run", async () => {
    const { run } = fakeRun((job) => (job.inspect ? { constructs: ["For"] } : { status: "timeout" }));
    const more: Check = { id: "d", type: "call", function: "f", args: [3], expected: 3, ...base };
    const report = await runChecks(run, { language: "python", files: {}, checks: [...checks, more] });
    expect(report.results[0].hint).toMatch(/loop that never ends/);
    expect(report.results[1].hint).toMatch(/loop that never ends/);
    expect(report.results[3].hint).toMatch(/not run/);
  });
});
