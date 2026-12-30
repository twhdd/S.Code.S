import { describe, expect, test } from "vitest";
import { canRunHere, type Choice } from "./choice";

const browser: Choice = { via: "browser" };
const native: Choice = { via: "native", compiler: { language: "java", found: true, usable: true } };

describe("canRunHere", () => {
  test("Java runs only when the PC's JDK is in use", () => {
    expect(canRunHere("java", null)).toBe(false);
    expect(canRunHere("java", browser)).toBe(false);
    expect(canRunHere("java", native)).toBe(true);
  });

  test("languages with a browser runner can run without the PC's compiler", () => {
    expect(canRunHere("python", null)).toBe(true);
    expect(canRunHere("cpp", browser)).toBe(true);
  });
});
