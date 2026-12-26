import { describe, expect, test } from "vitest";
import { STARTING_PATTERN, patternToCode, patternToOutput, togglePad } from "./pattern";

describe("pad pattern", () => {
  test("switches one pad and leaves the original unchanged", () => {
    const before = [false, false, true];
    expect(togglePad(before, 0)).toEqual([true, false, true]);
    expect(before).toEqual([false, false, true]);
  });

  test("writes the pattern as a Python list", () => {
    expect(patternToCode([true, false, true])).toBe("pads = [1, 0, 1]");
  });

  test("shows what the program prints", () => {
    expect(patternToOutput([true, false, true])).toBe("Taps: 2");
    expect(patternToOutput([false, false])).toBe("Taps: 0");
  });

  test("starts with eight pads", () => {
    expect(STARTING_PATTERN).toHaveLength(8);
  });
});
