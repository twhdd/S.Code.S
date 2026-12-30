import "fake-indexeddb/auto";
import { describe, expect, test, vi } from "vitest";
import { createStore, ImportError, StaleSaveError } from "./store";

let databases = 0;
function fresh(start = new Date(2026, 2, 1, 12)) {
  let time = start;
  const store = createStore(`test-${++databases}`, () => time);
  return { store, travel: (to: Date) => (time = to) };
}

const COURSE = "python-foundations";
const PASS = { passed: true, results: [], diagnostics: [] };
const FAIL = { passed: false, results: [{ id: "out", passed: false, message: "no" }], diagnostics: [] };
const FILES = { "main.py": "print(1)" };

const exported = async (store: ReturnType<typeof createStore>) => {
  const { exportedAt, ...rest } = JSON.parse(await (await store.exportAll()).text());
  expect(exportedAt).toBeTruthy();
  return rest;
};
const xpOf = async (store: ReturnType<typeof createStore>) =>
  (await store.getState()).rewards.reduce((total, reward) => total + reward.amount, 0);
const file = (value: unknown) => new Blob([typeof value === "string" ? value : JSON.stringify(value)]);

describe("saving work", () => {
  test("keeps the code, and saving never un-passes a lesson", async () => {
    const { store } = fresh();
    await store.saveFiles(COURSE, "a", FILES);
    expect(await store.getLesson(COURSE, "a")).toMatchObject({ status: "started", files: FILES });
    await store.recordAttempt(COURSE, "a", PASS);
    await store.saveFiles(COURSE, "a", { "main.py": "broken" });
    expect(await store.getLesson(COURSE, "a")).toMatchObject({ status: "completed", files: { "main.py": "broken" } });
  });
});

describe("rewards", () => {
  test("pays a lesson once, however often it is passed", async () => {
    const { store } = fresh();
    expect((await store.recordAttempt(COURSE, "a", PASS)).gained).toBe(10);
    expect((await store.recordAttempt(COURSE, "a", PASS)).gained).toBe(0);
    expect(await xpOf(store)).toBe(10);
    expect((await store.getState()).activityDays).toMatchObject([{ localDate: "2026-03-01", passes: 2 }]);
  });

  test("pays once when two passes arrive together", async () => {
    const { store } = fresh();
    const both = await Promise.all([store.recordAttempt(COURSE, "a", PASS), store.recordAttempt(COURSE, "a", PASS)]);
    expect(both.map((reward) => reward.gained).sort()).toEqual([0, 10]);
  });

  test("does not pay again after the course is reset", async () => {
    const { store } = fresh();
    await store.recordAttempt(COURSE, "a", PASS);
    await store.resetCourse(COURSE);
    expect(await store.getLesson(COURSE, "a")).toBeNull();
    expect((await store.recordAttempt(COURSE, "a", PASS)).gained).toBe(0);
    expect(await xpOf(store)).toBe(10);
  });

  test("gives nothing for a failed attempt", async () => {
    const { store } = fresh();
    expect((await store.recordAttempt(COURSE, "a", FAIL)).gained).toBe(0);
    expect(await store.getState()).toMatchObject({ rewards: [], activityDays: [] });
  });

  test("keeps only the newest 20 attempts at a lesson", async () => {
    const { store } = fresh();
    for (let i = 0; i < 23; i++) await store.recordAttempt(COURSE, "a", FAIL);
    expect((await exported(store)).attempts).toHaveLength(20);
  });
});

describe("achievements", () => {
  test("unlocks each once, and reports it at that moment", async () => {
    const { store } = fresh();
    expect((await store.recordAttempt(COURSE, "a", PASS)).unlocked).toEqual(["first-pass"]);
    expect((await store.recordAttempt(COURSE, "b", PASS)).unlocked).toEqual([]);
  });

  test("rewards sticking with a lesson", async () => {
    const { store, travel } = fresh();
    for (const minute of [1, 2, 3]) {
      travel(new Date(2026, 2, 1, 12, minute));
      await store.recordAttempt(COURSE, "a", FAIL);
    }
    travel(new Date(2026, 2, 1, 12, 4));
    expect((await store.recordAttempt(COURSE, "a", PASS)).unlocked).toContain("persistence");
  });

  test("unlocks a three day streak on the third day", async () => {
    const { store, travel } = fresh();
    await store.recordAttempt(COURSE, "a", PASS);
    travel(new Date(2026, 2, 2, 12));
    await store.recordAttempt(COURSE, "a", PASS);
    travel(new Date(2026, 2, 3, 12));
    expect((await store.recordAttempt(COURSE, "a", PASS)).unlocked).toEqual(["streak-3"]);
  });

  test("keeps a finished course earned, and its passes, after the course grows", async () => {
    const { store } = fresh();
    await store.recordAttempt(COURSE, "a", PASS);
    const data = JSON.parse(await (await store.exportAll()).text());
    data.achievements.push({ achievementSlug: "course-complete", unlockedAt: "2026-02-01T10:00:00.000Z" });
    const { store: later } = fresh();
    await later.importAll(file(data), "replace");
    await later.recordAttempt(COURSE, "b", PASS);
    const state = await later.getState();
    expect(state.achievements.map((item) => item.achievementSlug)).toContain("course-complete");
    expect(state.lessons.filter((item) => item.status === "completed")).toHaveLength(2);
  });

  test("does not call a course finished while most of it is unwritten", async () => {
    const { store } = fresh();
    for (const lesson of ["a", "b", "c", "d", "e", "f"]) await store.recordAttempt(COURSE, lesson, PASS);
    const state = await store.getState();
    expect(state.achievements.map((item) => item.achievementSlug)).not.toContain("course-complete");
  });
});

async function used() {
  const { store } = fresh();
  await store.saveFiles(COURSE, "b", FILES);
  await store.recordAttempt(COURSE, "a", FAIL);
  await store.recordAttempt(COURSE, "a", PASS);
  await store.setWeeklyTarget(5);
  return store;
}

describe("projects", () => {
  const PROJECT = "projects/quiz-scorer";

  test("pays the amount given once, and counts as activity", async () => {
    const { store } = fresh();
    expect((await store.recordAttempt(COURSE, PROJECT, PASS, 40)).gained).toBe(40);
    expect((await store.recordAttempt(COURSE, PROJECT, PASS, 40)).gained).toBe(0);
    expect(await xpOf(store)).toBe(40);
    expect((await store.getState()).activityDays).toHaveLength(1);
    expect((await store.getState()).rewards[0].key).toBe(`project:${COURSE}/${PROJECT}`);
  });

  test("a challenge is paid under its own key, and is not a lesson either", async () => {
    const { store } = fresh();
    const result = await store.recordAttempt(COURSE, "challenges/reverse", PASS, 15);
    expect(result).toEqual({ gained: 15, unlocked: [] });
    expect((await store.getState()).rewards[0].key).toBe(`challenge:${COURSE}/challenges/reverse`);
  });

  test.each(["projects", "challenges", "constructor"])("a lesson may be called %s", async (name) => {
    const { store } = fresh();
    expect(await store.recordAttempt(COURSE, name, PASS)).toEqual({ gained: 10, unlocked: ["first-pass"] });
  });

  test("is not a lesson for achievements or the import message", async () => {
    const { store } = fresh();
    expect((await store.recordAttempt(COURSE, PROJECT, PASS, 40)).unlocked).toEqual([]);
    await store.saveFiles(COURSE, "a", FILES);
    const { store: other } = fresh();
    expect(await other.importAll(await store.exportAll(), "merge")).toEqual({ lessons: 1 });
  });

  test("an export from the first version still loads, and new ones are version 2", async () => {
    const from = await used();
    const data = JSON.parse(await (await from.exportAll()).text());
    expect(data.schemaVersion).toBe(2);
    const { store } = fresh();
    expect(await store.importAll(file({ ...data, schemaVersion: 1 }), "replace")).toEqual({ lessons: 2 });
  });
});

describe("export and import", () => {
  test("brings everything into an empty app unchanged", async () => {
    const from = await used();
    const { store: to } = fresh();
    await to.importAll(await from.exportAll(), "replace");
    expect(await exported(to)).toEqual(await exported(from));
  });

  test("merging the same file twice changes nothing and pays nothing twice", async () => {
    const from = await used();
    const backup = await from.exportAll();
    const before = await exported(from);
    await from.importAll(backup, "merge");
    await from.importAll(backup, "merge");
    expect(await exported(from)).toEqual(before);
  });

  test("merging keeps a pass, and the newer code", async () => {
    const { store: phone } = fresh(new Date(2026, 2, 1));
    await phone.recordAttempt(COURSE, "a", PASS);
    const { store: laptop } = fresh(new Date(2026, 2, 5));
    await laptop.saveFiles(COURSE, "a", { "main.py": "newer" });
    await laptop.importAll(await phone.exportAll(), "merge");
    expect(await laptop.getLesson(COURSE, "a")).toMatchObject({ status: "completed", files: { "main.py": "newer" } });
    expect(await xpOf(laptop)).toBe(10);
  });

  test.each(["the empty record", "the real code"])(
    "merging keeps code when the other side only pressed Submit, importing %s",
    async (incoming) => {
      const { store: real } = fresh(new Date(2026, 2, 1));
      await real.saveFiles(COURSE, "a", FILES);
      const { store: untouched } = fresh(new Date(2026, 2, 5));
      await untouched.recordAttempt(COURSE, "a", FAIL);
      const [to, from] = incoming === "the empty record" ? [real, untouched] : [untouched, real];
      await to.importAll(await from.exportAll(), "merge");
      expect((await to.getLesson(COURSE, "a"))?.files).toEqual(FILES);
    },
  );

  test("a Submit does not make old code look newer than it is", async () => {
    const { store: old, travel } = fresh(new Date(2026, 2, 1));
    await old.saveFiles(COURSE, "a", { "main.py": "old" });
    travel(new Date(2026, 2, 9));
    await old.recordAttempt(COURSE, "a", FAIL);
    const { store: current } = fresh(new Date(2026, 2, 5));
    await current.saveFiles(COURSE, "a", { "main.py": "current" });
    await current.importAll(await old.exportAll(), "merge");
    expect((await current.getLesson(COURSE, "a"))?.files).toEqual({ "main.py": "current" });
  });

  test("still exports when nothing more can be written", async () => {
    const store = await used();
    const put = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = () => {
      throw new DOMException("full", "QuotaExceededError");
    };
    try {
      const data = JSON.parse(await (await store.exportAll()).text());
      expect(data.lessonProgress).toHaveLength(2);
      expect(data.settings.lastExportAt).toBe(data.exportedAt);
    } finally {
      IDBObjectStore.prototype.put = put;
    }
  });

  test("keeps a setting changed while the export is running", async () => {
    const store = await used();
    await store.setWeeklyTarget(2);
    await Promise.all([store.exportAll(), store.setWeeklyTarget(5)]);
    expect((await store.getState()).settings).toMatchObject({ weeklyTargetDays: 5, lastExportAt: expect.any(String) });
  });

  test("remembers the chosen path, through an export and import, and a course reset", async () => {
    const store = await used();
    await store.setPath("work-with-data");
    await store.resetCourse(COURSE);
    const { store: other } = fresh();
    await other.importAll(await store.exportAll(), "replace");
    expect((await other.getState()).settings.pathSlug).toBe("work-with-data");
  });

  test("merging keeps the path chosen here", async () => {
    const { store: phone } = fresh();
    await phone.setPath("build-for-the-web");
    const store = await used();
    await store.setPath("work-with-data");
    await store.importAll(await phone.exportAll(), "merge");
    expect((await store.getState()).settings.pathSlug).toBe("work-with-data");
  });

  test("replacing removes what the file does not have", async () => {
    const store = await used();
    const { store: empty } = fresh();
    await store.importAll(await empty.exportAll(), "replace");
    expect((await store.getState()).lessons).toEqual([]);
    expect(await xpOf(store)).toBe(0);
  });

  test.each([
    ["not JSON", "{ no", /not a JSON/],
    ["another app's", { app: "other", schemaVersion: 1 }, /not an S\.Code\.S export/],
    ["newer", { app: "S.Code.S", schemaVersion: 3 }, /newer version/],
    ["damaged", { app: "S.Code.S", schemaVersion: 1, lessonProgress: "x" }, /damaged/],
  ])("refuses a %s file and changes nothing", async (_, content, message) => {
    const store = await used();
    const before = await exported(store);
    const attempt = store.importAll(file(content), "replace");
    await expect(attempt).rejects.toBeInstanceOf(ImportError);
    await expect(attempt).rejects.toThrow(message);
    expect(await exported(store)).toEqual(before);
  });

  const backupOf = async (store: ReturnType<typeof createStore>) => JSON.parse(await (await store.exportAll()).text());

  test("a huge attempt number in a file cannot stop later saving", async () => {
    const data = await backupOf(await used());
    data.attempts[0].id = Number.MAX_SAFE_INTEGER;
    const { store } = fresh();
    await store.importAll(file(data), "replace");
    await store.recordAttempt(COURSE, "c", PASS);
    await store.recordAttempt(COURSE, "d", PASS);
    expect(await xpOf(store)).toBe(30);
  });

  test("refuses to save a file so large that its backup could not be imported", async () => {
    const { store } = fresh();
    await expect(store.saveFiles(COURSE, "a", { "main.py": "x".repeat(200_001) })).rejects.toThrow(/too large/);
    await store.saveFiles(COURSE, "a", { "main.py": "x".repeat(200_000) });
    const { store: other } = fresh();
    await expect(other.importAll(await store.exportAll(), "replace")).resolves.toEqual({ lessons: 1 });
  });

  test("refuses a lesson filed under the wrong course", async () => {
    const store = await used();
    const data = await backupOf(store);
    data.lessonProgress[0].courseSlug = "other";
    await expect(store.importAll(file(data), "replace")).rejects.toThrow(/damaged/);
  });

  test("does not let a date in the future overwrite code", async () => {
    const store = await used();
    const data = await backupOf(store);
    data.lessonProgress.find((row: { files: object }) => "main.py" in row.files).updatedAt = "9999-01-01T00:00:00.000Z";
    await store.saveFiles(COURSE, "b", { "main.py": "mine" });
    await store.importAll(file(data), "merge");
    expect((await store.getLesson(COURSE, "b"))?.files).toEqual({ "main.py": "mine" });
  });

  test.each(["merge", "replace"] as const)(
    "a %s import brings a date in the future back to the time of the import",
    async (mode) => {
      const data = await backupOf(await used());
      data.lessonProgress.find((row: { files: object }) => "main.py" in row.files).updatedAt = "9999-01-01T00:00:00.000Z";
      const imported = new Date(2026, 2, 3, 12);
      const { store } = fresh(imported);
      await store.importAll(file(data), mode);
      // Code typed after this is newer than what came in, so a spare copy of it wins.
      expect((await store.getLesson(COURSE, "b"))?.updatedAt).toBe(imported.toISOString());
      const before = await exported(store);
      await store.importAll(file(data), "merge");
      expect(await exported(store)).toEqual(before);
    },
  );

  test("merging that export back brings in recovered text that has no time of its own", async () => {
    const { store, travel } = fresh();
    await store.saveFiles(COURSE, "b", { "main.py": "stored" });
    travel(new Date(2026, 2, 2, 12));
    const blob = await store.exportAll([{ courseSlug: COURSE, lessonSlug: `${COURSE}/b`, files: { "main.py": "unsaved" } }]);
    await store.importAll(blob, "merge");
    expect((await store.getLesson(COURSE, "b"))?.files).toEqual({ "main.py": "unsaved" });
  });

  test("an export includes text that could not be saved, and leaves what is stored alone", async () => {
    const store = await used();
    const mine = (await store.getState()).lessons;
    const blob = await store.exportAll([
      { courseSlug: COURSE, lessonSlug: `${COURSE}/b`, files: { "main.py": "unsaved" } },
      { courseSlug: COURSE, lessonSlug: `${COURSE}/new`, files: { "main.py": "new" }, at: "2026-03-05T00:00:00.000Z" },
    ]);
    const { store: other } = fresh(new Date(2026, 2, 9));
    await other.importAll(blob, "replace");
    expect((await other.getLesson(COURSE, "b"))?.files).toEqual({ "main.py": "unsaved" });
    expect(await other.getLesson(COURSE, "new")).toMatchObject({
      status: "started",
      files: { "main.py": "new" },
      updatedAt: "2026-03-05T00:00:00.000Z",
    });
    expect((await store.getState()).lessons).toEqual(mine);
  });

  test("merging does not pile up more than 20 attempts at a lesson", async () => {
    const { store: a } = fresh(new Date(2026, 2, 1));
    const { store: b } = fresh(new Date(2026, 2, 2));
    for (let i = 0; i < 15; i++) {
      await a.recordAttempt(COURSE, "a", FAIL);
    }
    for (let i = 0; i < 15; i++) {
      await b.recordAttempt(COURSE, "a", PASS);
    }
    const data = await backupOf(b);
    // Fifteen rows that differ from each other, so none is a duplicate.
    data.attempts.forEach((row: { createdAt: string }, i: number) => (row.createdAt = `2026-03-02T10:00:${10 + i}.000Z`));
    await a.importAll(file(data), "merge");
    const attempts = (await backupOf(a)).attempts;
    expect(attempts).toHaveLength(20);
    expect(attempts.filter((row: { passed: boolean }) => row.passed)).toHaveLength(15);
  });

  test("changes nothing when writing fails part way", async () => {
    const store = await used();
    const before = await exported(store);
    const data = JSON.parse(await (await store.exportAll()).text());
    // Passes validation, but two rows with one key make the second write fail.
    data.achievements.push(data.achievements[0]);
    await expect(store.importAll(file(data), "replace")).rejects.toThrow();
    expect(await exported(store)).toEqual(before);
  });
});

describe("keeping progress on the device", () => {
  test("asks the browser to keep it, at the first Submit and only once", async () => {
    // Never answered, as when a permission prompt is ignored: saving must not wait for it.
    const persist = vi.fn(() => new Promise<boolean>(() => {}));
    vi.stubGlobal("navigator", { storage: { persist } });
    const { store } = fresh();
    await store.saveFiles(COURSE, "a", FILES);
    expect(persist).not.toHaveBeenCalled();
    await store.recordAttempt(COURSE, "a", FAIL);
    await store.recordAttempt(COURSE, "a", PASS);
    expect(persist).toHaveBeenCalledTimes(1);
    vi.unstubAllGlobals();
  });

  test("still records the attempt when the browser refuses", async () => {
    vi.stubGlobal("navigator", { storage: { persist: () => Promise.reject(new Error("no")) } });
    const { store } = fresh();
    expect((await store.recordAttempt(COURSE, "a", PASS)).gained).toBe(10);
    vi.unstubAllGlobals();
  });
});

/** Two tabs (or a tab and an import) share one database, each with its own clock. */
function tabs(start = new Date(2026, 2, 1, 12)) {
  const name = `test-${++databases}`;
  let time = start;
  const tab = () => createStore(name, () => time);
  return { tab, travel: (to: Date) => (time = to) };
}

describe("two tabs", () => {
  test("a tab that is behind cannot overwrite code saved since it last looked", async () => {
    const { tab, travel } = tabs();
    const behind = tab();
    const base = await behind.saveFiles(COURSE, "a", { "main.py": "first" });
    travel(new Date(2026, 2, 2, 12));
    await tab().saveFiles(COURSE, "a", { "main.py": "newer" }, base);
    await expect(behind.saveFiles(COURSE, "a", { "main.py": "old retry" }, base)).rejects.toThrow(StaleSaveError);
    expect((await behind.getLesson(COURSE, "a"))?.files).toEqual({ "main.py": "newer" });
  });

  test("a retry cannot bring back code that another tab reset", async () => {
    const { tab } = tabs();
    const first = tab();
    const base = await first.saveFiles(COURSE, "a", FILES);
    await tab().resetCourse(COURSE);
    await expect(first.saveFiles(COURSE, "a", { "main.py": "back" }, base)).rejects.toThrow(StaleSaveError);
    expect(await first.getLesson(COURSE, "a")).toBeNull();
  });

  test("a stale save does not overwrite code that a merge import brought in", async () => {
    const { tab, travel } = tabs(new Date(2026, 2, 1));
    const here = tab();
    const base = await here.saveFiles(COURSE, "a", FILES);
    travel(new Date(2026, 2, 5));
    const elsewhere = tab();
    await elsewhere.saveFiles(COURSE, "a", { "main.py": "other" });
    await here.importAll(await elsewhere.exportAll(), "merge");
    await expect(here.saveFiles(COURSE, "a", { "main.py": "typed" }, base)).rejects.toThrow(StaleSaveError);
    expect((await here.getLesson(COURSE, "a"))?.files).toEqual({ "main.py": "other" });
  });

  test("a save on the code that is stored goes through, and reports its new time", async () => {
    const { tab, travel } = tabs();
    const store = tab();
    const base = await store.saveFiles(COURSE, "a", FILES);
    travel(new Date(2026, 2, 2, 12));
    const next = await store.saveFiles(COURSE, "a", { "main.py": "next" }, base);
    expect(next).toBe(new Date(2026, 2, 2, 12).toISOString());
    await store.saveFiles(COURSE, "a", { "main.py": "after" }, next);
    expect((await store.getLesson(COURSE, "a"))?.files).toEqual({ "main.py": "after" });
  });

  test("typing after a Submit on a lesson with no saved code is a first save, not a conflict", async () => {
    const { store } = fresh();
    await store.recordAttempt(COURSE, "a", FAIL);
    await store.saveFiles(COURSE, "a", { "main.py": "typed" }, null);
    expect((await store.getLesson(COURSE, "a"))?.files).toEqual({ "main.py": "typed" });
  });
});

describe("export keeps the newer of stored and unsaved code", () => {
  test("stored code newer than older unsaved text wins", async () => {
    const { tab, travel } = tabs(new Date(2026, 2, 1));
    const store = tab();
    travel(new Date(2026, 2, 5));
    await store.saveFiles(COURSE, "a", { "main.py": "stored" });
    const blob = await store.exportAll([
      { courseSlug: COURSE, lessonSlug: `${COURSE}/a`, files: { "main.py": "older" }, at: "2026-03-02T00:00:00.000Z" },
    ]);
    const exportedFile = JSON.parse(await blob.text());
    expect(exportedFile.lessonProgress[0].files).toEqual({ "main.py": "stored" });
  });

  test("unsaved text newer than the stored code is exported", async () => {
    const { tab, travel } = tabs(new Date(2026, 2, 1));
    const store = tab();
    await store.saveFiles(COURSE, "a", { "main.py": "stored" });
    travel(new Date(2026, 2, 5));
    const blob = await store.exportAll([
      { courseSlug: COURSE, lessonSlug: `${COURSE}/a`, files: { "main.py": "newer" }, at: "2026-03-04T00:00:00.000Z" },
    ]);
    const exportedFile = JSON.parse(await blob.text());
    expect(exportedFile.lessonProgress[0].files).toEqual({ "main.py": "newer" });
  });
});

describe("an edited import cannot grant XP", () => {
  const backupOf = async (store: ReturnType<typeof createStore>) => JSON.parse(await (await store.exportAll()).text());
  const reward =(key: string, amount: number) => ({
    key,
    amount,
    createdAt: "2026-03-01T12:00:00.000Z",
    localDate: "2026-03-01",
  });

  test.each([
    ["a lesson for 80 XP", reward(`lesson:${COURSE}/c`, 80)],
    ["a project for 99 XP", reward(`project:${COURSE}/projects/x`, 99)],
    ["a challenge paid as a lesson", reward(`lesson:${COURSE}/challenges/x`, 15)],
    ["a key that names no kind", reward(`${COURSE}/c`, 10)],
  ])("refuses %s, and changes nothing", async (_, edited) => {
    const store = await used();
    const before = await exported(store);
    const data = await backupOf(store);
    data.rewards.push(edited);
    await expect(store.importAll(file(data), "merge")).rejects.toThrow(/damaged/);
    expect(await exported(store)).toEqual(before);
  });

  test("keeps the XP every real pass paid, including a project", async () => {
    const store = await used();
    await store.recordAttempt(COURSE, "projects/quiz", PASS, 80);
    await store.recordAttempt(COURSE, "challenges/reverse", PASS, 15);
    const { store: other } = fresh();
    await other.importAll(await store.exportAll(), "replace");
    expect(await xpOf(other)).toBe(await xpOf(store));
  });
});
