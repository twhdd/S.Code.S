import { describe, expect, test } from "vitest";
import { createOutput, OUTPUT_LIMIT } from "./output";

describe("collecting program output", () => {
  test("keeps the two streams apart", () => {
    const output = createOutput();
    output.write("stdout", "a");
    output.write("stderr", "b");
    expect(output.read()).toEqual({ stdout: "a", stderr: "b", truncated: false });
  });

  test("stops at 64 KB and says so", () => {
    const output = createOutput();
    expect(output.write("stdout", "x".repeat(OUTPUT_LIMIT - 1))).toHaveLength(OUTPUT_LIMIT - 1);
    expect(output.write("stderr", "yz")).toBe("y");
    expect(output.write("stdout", "more")).toBe("");
    expect(output.read().stdout).toHaveLength(OUTPUT_LIMIT - 1);
    expect(output.read().truncated).toBe(true);
  });
});
