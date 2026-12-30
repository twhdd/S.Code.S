import "fake-indexeddb/auto";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { createStore, StaleSaveError } from "../../storage/store";
import { readDraft, writeDraft } from "./drafts";
import { editableFiles, fileKey, restoreFiles, serialQueue, unsavedLessons, writeFiles } from "./savedFiles";
import { unsavedAt, unsavedCode } from "./unsaved";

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

let databases = 0;
const fresh = () => createStore(`files-${++databases}`);

beforeEach(() => {
  vi.stubGlobal("localStorage", storage());
  vi.spyOn(console, "warn").mockImplementation(() => {});
  unsavedCode.clear();
  unsavedAt.clear();
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const STARTER = { "index.html": "<h1></h1>", "style.css": "h1 {}", "script.js": "" };

describe("the files a learner edits", () => {
  test("are every starter file of a web lesson, the page first", () => {
    const starter = { "script.js": "s", "extra.css": "e", "style.css": "c", "index.html": "h" };
    expect(Object.keys(editableFiles("web", starter))).toEqual(["index.html", "style.css", "script.js", "extra.css"]);
  });

  test("are only the main file elsewhere, so SQL setup data is never saved", () => {
    expect(editableFiles("sql", { "setup.sql": "create", "query.sql": "q" })).toEqual({ "query.sql": "q" });
    expect(editableFiles("python", {})).toEqual({ "main.py": "" });
  });
});

describe("opening saved work", () => {
  const open = (record: { files: Record<string, string>; updatedAt: string } | null) =>
    restoreFiles("web", "a", STARTER, record);
  const at = (files: Record<string, string>) => ({ files, updatedAt: "2000-01-01T00:00:00.000Z" });

  test("starts from the starter when nothing is saved", () => {
    expect(open(null)).toEqual({ files: STARTER, restored: false });
  });

  test("takes the starter for any file an older record does not have", () => {
    expect(open(at({ "index.html": "mine" })).files).toEqual({ ...STARTER, "index.html": "mine" });
  });

  test("loads work saved by the single-file workspace unchanged", () => {
    const record = at({ "main.py": "print(1)" });
    expect(restoreFiles("python", "a", { "main.py": "" }, record)).toEqual({
      files: { "main.py": "print(1)" },
      restored: false,
    });
  });

  test("restores a spare copy kept under the old single-file key", () => {
    writeDraft("python/a/main.py", "typed");
    expect(restoreFiles("python", "a", { "main.py": "" }, at({ "main.py": "old" }))).toEqual({
      files: { "main.py": "typed" },
      restored: true,
    });
  });

  test("restores each file from its own newer copy or unsaved text", () => {
    writeDraft(fileKey("web", "a", "style.css"), "draft");
    unsavedCode.set(fileKey("web", "a", "script.js"), "unsaved");
    expect(open(at({ "index.html": "stored" }))).toEqual({
      files: { "index.html": "stored", "style.css": "draft", "script.js": "unsaved" },
      restored: true,
    });
  });
});

describe("writing files", () => {
  const FILES = { "index.html": "h", "style.css": "c", "script.js": "s" };

  test("saves every file together, so none is erased", async () => {
    const store = fresh();
    await writeFiles(store, "web", "a", FILES);
    await writeFiles(store, "web", "a", { ...FILES, "style.css": "changed" });
    expect((await store.getLesson("web", "a"))?.files).toEqual({ ...FILES, "style.css": "changed" });
    for (const file of Object.keys(FILES)) expect(readDraft(fileKey("web", "a", file))).toBeUndefined();
  });

  test("forgets unsaved text once it is saved, but not newer text", async () => {
    unsavedCode.set(fileKey("web", "a", "index.html"), "h");
    unsavedCode.set(fileKey("web", "a", "style.css"), "newer");
    await writeFiles(fresh(), "web", "a", FILES);
    expect([...unsavedCode.values()]).toEqual(["newer"]);
  });

  test("keeps a spare copy of every file when the database cannot be written", async () => {
    const broken = { saveFiles: () => Promise.reject(new Error("full")) };
    await expect(writeFiles(broken, "web", "a", FILES)).rejects.toThrow("full");
    for (const [file, code] of Object.entries(FILES)) expect(readDraft(fileKey("web", "a", file))?.code).toBe(code);
  });

  test("a file too large to save leaves no spare copy, so an older copy cannot hide newer code", async () => {
    writeDraft(fileKey("web", "a", "index.html"), "older");
    const huge = { "index.html": "x".repeat(200_001) };
    await expect(writeFiles(fresh(), "web", "a", huge)).rejects.toThrow(/too large/);
    expect(readDraft(fileKey("web", "a", "index.html"))).toBeUndefined();
  });

  test("a save that another tab made stale keeps the text here, but leaves no spare copy to win on reload", async () => {
    const stale = { saveFiles: () => Promise.reject(new StaleSaveError()) };
    unsavedCode.set(fileKey("web", "a", "index.html"), "typed here");
    await expect(writeFiles(stale, "web", "a", FILES, "1")).rejects.toThrow(StaleSaveError);
    expect(readDraft(fileKey("web", "a", "index.html"))).toBeUndefined();
    expect(unsavedCode.get(fileKey("web", "a", "index.html"))).toBe("typed here");
  });
});

describe("backups of several files", () => {
  const FILES = { "index.html": "h", "style.css": "c", "script.js": "s" };

  test("carry every file through export, merge and replace", async () => {
    const from = fresh();
    await writeFiles(from, "web", "a", FILES);
    await from.saveFiles("python", "b", { "main.py": "print(1)" });
    const backup = await from.exportAll();
    for (const mode of ["merge", "replace"] as const) {
      const to = fresh();
      await to.importAll(backup, mode);
      expect((await to.getLesson("web", "a"))?.files).toEqual(FILES);
      expect((await to.getLesson("python", "b"))?.files).toEqual({ "main.py": "print(1)" });
    }
  });
});

describe("code that never reached the database", () => {
  const stored = [{ lessonSlug: "python/a", files: { "main.py": "old" }, updatedAt: "2000-01-01T00:00:00.000Z" }];

  test("is listed by lesson, with the time it was kept", () => {
    writeDraft("python/a/main.py", "typed");
    unsavedCode.set("python/projects/p/main.py", "this page only");
    const lessons = unsavedLessons(stored);
    expect(lessons).toEqual([
      { courseSlug: "python", lessonSlug: "python/projects/p", files: { "main.py": "this page only" } },
      {
        courseSlug: "python",
        lessonSlug: "python/a",
        files: { "main.py": "typed" },
        at: readDraft("python/a/main.py")!.at,
      },
    ]);
  });

  test("leaves out unsaved text older than the stored code, and keeps newer text", () => {
    unsavedCode.set("python/a/main.py", "older");
    unsavedAt.set("python/a/main.py", "1999-06-01T00:00:00.000Z");
    expect(unsavedLessons(stored)).toEqual([]);
    unsavedAt.set("python/a/main.py", "2000-06-01T00:00:00.000Z");
    expect(unsavedLessons(stored)).toEqual([
      { courseSlug: "python", lessonSlug: "python/a", files: { "main.py": "older" }, at: "2000-06-01T00:00:00.000Z" },
    ]);
  });

  test("leaves out an old spare copy, saved text, and text too large to import again", () => {
    localStorage.setItem("scodes-draft:python/a/main.py", JSON.stringify({ code: "stale", at: "1999-01-01T00:00:00.000Z" }));
    unsavedCode.set("python/b/main.py", "x".repeat(200_001));
    expect(unsavedLessons(stored)).toEqual([]);
    unsavedCode.set("python/a/main.py", "old");
    expect(unsavedLessons(stored)).toEqual([]);
  });
});

describe("serialQueue", () => {
  test("runs tasks one at a time, each after the one before has finished", async () => {
    const inOrder = serialQueue();
    const log: string[] = [];
    const slow = inOrder(async () => {
      log.push("slow start");
      await new Promise((resolve) => setTimeout(resolve, 10));
      log.push("slow end");
      return 1;
    });
    const fast = inOrder(async () => {
      log.push("fast start");
      return 2;
    });
    expect(await Promise.all([slow, fast])).toEqual([1, 2]);
    expect(log).toEqual(["slow start", "slow end", "fast start"]);
  });

  test("a failed task does not stop the ones after it", async () => {
    const inOrder = serialQueue();
    const failed = inOrder(async () => {
      throw new Error("no");
    });
    await expect(failed).rejects.toThrow("no");
    expect(await inOrder(async () => "next")).toBe("next");
  });
});
