import { describe, expect, test, vi } from "vitest";
import { canRunHere, chooseRunner, type Choice } from "./choice";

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

describe("asking the launcher which compilers it has", () => {
  // A launcher that never answers must not leave a C++ run waiting for ever.
  test("uses the browser when the launcher does not answer in time", async () => {
    vi.useFakeTimers();
    const silent = () => new Promise<Response>(() => {});
    const choice = chooseRunner("cpp", silent);
    await vi.advanceTimersByTimeAsync(60_000);
    await expect(choice).resolves.toEqual({ via: "browser" });
    vi.useRealTimers();
  });
});
