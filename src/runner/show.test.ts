import { describe, expect, test } from "vitest";
import { show } from "./show";

describe("showing a logged value", () => {
  test.each([
    [NaN, "NaN"],
    [1 / 0, "Infinity"],
    [-Infinity, "-Infinity"],
    [undefined, "undefined"],
    [null, "null"],
    ["a", "a"],
    [[1, NaN, undefined, -Infinity, "NaN"], '[1,NaN,undefined,-Infinity,"NaN"]'],
    [{ a: undefined, b: [2] }, '{"a":undefined,"b":[2]}'],
    [new Set([1, 2]), "[1,2]"],
    [new Map([["a", 1]]), '[["a",1]]'],
    [new RangeError("too big"), "RangeError: too big"],
  ])("shows %o as %s", (value, text) => {
    expect(show(value)).toBe(text);
  });

  // The web preview pastes its source into the learner's page.
  test("works on its own, away from its module", () => {
    expect(new Function(`return (${show})([NaN])`)()).toBe("[NaN]");
  });
});
