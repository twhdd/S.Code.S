import { describe, expect, test } from "vitest";
import { guardLoops } from "./loopGuard";

/** Runs guarded code with a guard that gives up after a few turns. */
function run(source: string) {
  let turns = 0;
  const __guard = () => {
    if (++turns > 100) throw new Error("stopped");
  };
  return new Function("__guard", guardLoops(source))(__guard);
}

describe("guarding loops in web pages", () => {
  test.each([
    "while (true) {}",
    "for (;;);",
    "do ; while (true)",
    "while (true) if (false) break; else continue;",
    "outer: for (;;) { continue outer; }",
    "const f = () => { for (;;) { for (const a of [1]) {} } }; f()",
  ])("stops an endless loop: %s", (source) => {
    expect(() => run(source)).toThrow("stopped");
  });

  test("leaves what a program computes unchanged", () => {
    expect(run("let n = 0; for (let i = 0; i < 3; i++) for (const x in {a: 1}) n += i\nreturn n")).toBe(3);
  });

  test("leaves code it cannot parse for the browser to report", () => {
    expect(guardLoops("while (")).toBe("while (");
  });
});
