import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { dropDraft, dropDrafts, newerDraft, readDraft, writeDraft } from "./drafts";

/** Items are own properties, as in a browser, so `Object.keys` lists them. */
function storage() {
  const items = {} as Record<string, string>;
  Object.defineProperties(items, {
    getItem: { value: (name: string) => items[name] ?? null },
    setItem: { value: (name: string, value: string) => void (items[name] = value) },
    removeItem: { value: (name: string) => void delete items[name] },
  });
  return items;
}

beforeEach(() => {
  vi.stubGlobal("localStorage", storage());
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("drafts", () => {
  test("keeps code with the time it was kept", () => {
    writeDraft("py/a/main.py", "x = 1");
    expect(readDraft("py/a/main.py")).toEqual({ code: "x = 1", at: expect.stringMatching(/^\d{4}-/) });
  });

  test("is removed once that code is saved, but not when newer text replaced it", () => {
    writeDraft("py/a/main.py", "new");
    dropDraft("py/a/main.py", "old");
    expect(readDraft("py/a/main.py")?.code).toBe("new");
    dropDraft("py/a/main.py", "new");
    expect(readDraft("py/a/main.py")).toBeUndefined();
  });

  test("drops one course, or everything", () => {
    for (const key of ["py/a/main.py", "pyx/a/main.py", "web/a/main.py"]) writeDraft(key, "x");
    dropDrafts("py");
    expect(readDraft("py/a/main.py")).toBeUndefined();
    expect(readDraft("pyx/a/main.py")).toBeDefined();
    dropDrafts();
    expect(readDraft("web/a/main.py")).toBeUndefined();
  });

  test("is offered only when newer than what is stored", () => {
    writeDraft("k", "x");
    expect(newerDraft("k", undefined)).toBe("x");
    expect(newerDraft("k", "old", "2000-01-01T00:00:00.000Z")).toBe("x");
    expect(newerDraft("k", "new", "2999-01-01T00:00:00.000Z")).toBeUndefined();
    expect(newerDraft("none", undefined)).toBeUndefined();
  });

  test("ignores a value that is not a draft", () => {
    for (const value of ["{ no", "null", '{"code":1,"at":"x"}']) {
      localStorage.setItem("scodes-draft:k", value);
      expect(readDraft("k")).toBeUndefined();
    }
  });

  test("never throws when storage is blocked", () => {
    vi.stubGlobal("localStorage", undefined);
    expect(() => {
      writeDraft("k", "x");
      readDraft("k");
      dropDraft("k", "x");
      dropDrafts();
    }).not.toThrow();
  });
});
