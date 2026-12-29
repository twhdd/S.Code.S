import { afterEach, expect, test, vi } from "vitest";
import { choiceFor, recheckRunner } from "./runner";

afterEach(() => vi.unstubAllGlobals());

// C and C++ share the learner's agreement, so looking again for one must not leave the other's answer stale.
test("looking again for one compiler also looks again for the others", async () => {
  let granted = false;
  const compiler = (language: string) => ({ language, found: true, usable: granted, needsAgreement: !granted });
  const fetchCompilers = vi.fn(async () => Response.json({ compilers: [compiler("cpp"), compiler("c")] }));
  vi.stubGlobal("fetch", fetchCompilers);

  expect((await choiceFor("cpp")).via).toBe("browser");
  granted = true;
  await recheckRunner("c");

  expect((await choiceFor("cpp")).via).toBe("native");
  expect(fetchCompilers).toHaveBeenCalledTimes(3);
});
