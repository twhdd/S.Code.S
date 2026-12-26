import { describe, expect, test } from "vitest";
import { runnerPolicy } from "./policy.mjs";

const BASE = "http://127.0.0.1:4173/runner/";

function directives(policy) {
  return Object.fromEntries(
    policy.split("; ").map((part) => {
      const [name, ...values] = part.split(" ");
      return [name, values];
    }),
  );
}

describe("the runner's security policy", () => {
  const policy = directives(runnerPolicy(BASE));

  test("denies everything it does not name", () => {
    expect(policy["default-src"]).toEqual(["'none'"]);
  });

  test("reaches only the runner folder, never the rest of the app or another site", () => {
    expect(policy["connect-src"]).toEqual([BASE]);
  });

  test("lets learner code and WebAssembly run inside the sandbox", () => {
    expect(policy["script-src"]).toEqual(
      expect.arrayContaining([BASE, "'unsafe-inline'", "'unsafe-eval'", "'wasm-unsafe-eval'", "blob:"]),
    );
  });

  test("starts workers from blobs only", () => {
    expect(policy["worker-src"]).toEqual(["blob:"]);
  });

  test("blocks frames and forms, which could carry data out", () => {
    expect(policy["frame-src"]).toEqual(["'none'"]);
    expect(policy["form-action"]).toEqual(["'none'"]);
  });
});
