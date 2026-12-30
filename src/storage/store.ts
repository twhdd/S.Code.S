/** Progress in IndexedDB. Everything one action changes is written in one transaction. */
import { openDB, type DBSchema, type IDBPTransaction } from "idb";
import type { CheckReport } from "../runner/checks";
import type { Files } from "../runner/protocol";
import { ACHIEVEMENTS, isLesson, kindOf, LESSON_XP, localDate } from "./rules";
import {
  APP_ID,
  exportFile,
  MAX_FILE_LENGTH,
  SCHEMA_VERSION,
  type Achievement,
  type ActivityDay,
  type Attempt,
  type ExportFile,
  type LessonRecord,
  type Reward,
  type Settings,
} from "./schema";

export const DATABASE = "scodes";
const ATTEMPTS_KEPT = 20;
const MAX_IMPORT_BYTES = 10_000_000;

interface Schema extends DBSchema {
  lessonProgress: { key: string; value: LessonRecord };
  attempts: { key: number; value: Attempt };
  rewards: { key: string; value: Reward };
  achievements: { key: string; value: Achievement };
  activityDays: { key: string; value: ActivityDay };
  settings: { key: string; value: Settings };
}

const STORES = ["lessonProgress", "attempts", "rewards", "achievements", "activityDays", "settings"] as const;
type Write = IDBPTransaction<Schema, typeof STORES[number][], "readwrite">;

/** Why a file was not imported, in words for the learner. */
export class ImportError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ImportError";
  }
}

/** A save over code that another tab or an import has changed since this tab last saw it. */
export class StaleSaveError extends Error {
  constructor() {
    super("Newer code for this lesson was saved elsewhere, so this save was not written.");
    this.name = "StaleSaveError";
  }
}

/** A lesson's text that is only in the page or its spare copy, to go into an export. */
export type UnsavedLesson = { lessonSlug: string; courseSlug: string; files: Files; at?: string };

export type RewardSummary = { gained: number; unlocked: string[] };

function open(database: string) {
  return openDB<Schema>(database, 1, {
    upgrade(db) {
      db.createObjectStore("lessonProgress", { keyPath: "lessonSlug" });
      db.createObjectStore("attempts", { keyPath: "id", autoIncrement: true });
      db.createObjectStore("rewards", { keyPath: "key" });
      db.createObjectStore("achievements", { keyPath: "achievementSlug" });
      db.createObjectStore("activityDays", { keyPath: "localDate" });
      db.createObjectStore("settings");
    },
  });
}

function parseImport(text: string): ExportFile {
  let data: { app?: unknown; schemaVersion?: unknown };
  try {
    data = JSON.parse(text) ?? {};
  } catch {
    throw new ImportError("That is not a JSON file.");
  }
  if (data.app !== APP_ID) throw new ImportError("That is not an S.Code.S export.");
  if (typeof data.schemaVersion === "number" && data.schemaVersion > SCHEMA_VERSION) {
    throw new ImportError("That file is from a newer version of S.Code.S. Update this copy first.");
  }
  const result = exportFile.safeParse(data);
  if (!result.success) throw new ImportError("That file is damaged or has been edited, so nothing was imported.");
  return result.data;
}

/** Records every achievement the progress now meets, and names the new ones. */
async function unlock(tx: Write, now: string) {
  const lessons = await tx.objectStore("lessonProgress").getAll();
  const attempts = await tx.objectStore("attempts").getAll();
  const dates = await tx.objectStore("activityDays").getAllKeys();
  const have = new Set(await tx.objectStore("achievements").getAllKeys());
  const unlocked = ACHIEVEMENTS.filter((item) => !have.has(item.slug) && item.met({ lessons, attempts, dates }));
  for (const item of unlocked) await tx.objectStore("achievements").add({ achievementSlug: item.slug, unlockedAt: now });
  return unlocked.map((item) => item.slug);
}

/**
 * An imported attempt gets a new number here. Its own may be taken, and a huge one would leave
 * this database unable to number another.
 */
function unnumbered(attempt: Attempt) {
  const row = { ...attempt };
  delete row.id;
  return row;
}

/** Reads the attempts once, however many lessons an import touches. */
async function trimAttempts(tx: Write, lessonSlugs: Set<string>) {
  const attempts = tx.objectStore("attempts");
  const newestFirst = (await attempts.getAll()).sort((a, b) => a.createdAt.localeCompare(b.createdAt)).reverse();
  const kept = new Map<string, number>();
  for (const { id, lessonSlug } of newestFirst) {
    if (!lessonSlugs.has(lessonSlug)) continue;
    const count = (kept.get(lessonSlug) ?? 0) + 1;
    kept.set(lessonSlug, count);
    if (count > ATTEMPTS_KEPT) await attempts.delete(id!);
  }
}

const hasCode = (lesson: LessonRecord) => Object.keys(lesson.files).length > 0;

/**
 * A date in the future is a wrong clock or an edited file. Stored as it is, it would outrank the
 * learner's own unsaved text until the next good save.
 */
const notAfter = (lesson: LessonRecord, now: string) =>
  lesson.updatedAt > now ? { ...lesson, updatedAt: now } : lesson;

/** Keeps a pass from either side and the newer code. Merging the same file again changes nothing. */
async function merge(tx: Write, data: ExportFile, now: string) {
  const lessons = tx.objectStore("lessonProgress");
  for (const incoming of data.lessonProgress) {
    const mine = await lessons.get(incoming.lessonSlug);
    if (!mine) {
      await lessons.put(notAfter(incoming, now));
      continue;
    }
    // A date in the future is a wrong clock or an edited file, and must not win for ever.
    const isNewer = incoming.updatedAt > mine.updatedAt && incoming.updatedAt <= now;
    const [first, second] = isNewer ? [incoming, mine] : [mine, incoming];
    // A lesson that was only submitted has no code, and must not erase the other side's.
    const { files } = hasCode(first) ? first : second;
    const completedAt = [mine.completedAt, incoming.completedAt].filter(Boolean).sort()[0];
    await lessons.put({ ...first, files, ...(completedAt && { status: "completed", completedAt }) });
  }

  const attempts = tx.objectStore("attempts");
  const key = (attempt: Attempt) => `${attempt.lessonSlug} ${attempt.createdAt} ${attempt.passed}`;
  const seen = new Set((await attempts.getAll()).map(key));
  for (const incoming of data.attempts) {
    // Its number in the other browser may be taken here, so this one gives it a new one.
    if (!seen.has(key(incoming))) await attempts.add(unnumbered(incoming));
    seen.add(key(incoming));
  }
  await trimAttempts(tx, new Set(data.attempts.map((attempt) => attempt.lessonSlug)));

  for (const incoming of data.rewards) {
    const mine = await tx.objectStore("rewards").get(incoming.key);
    if (!mine || incoming.createdAt < mine.createdAt) await tx.objectStore("rewards").put(incoming);
  }
  for (const incoming of data.achievements) {
    const mine = await tx.objectStore("achievements").get(incoming.achievementSlug);
    if (!mine || incoming.unlockedAt < mine.unlockedAt) await tx.objectStore("achievements").put(incoming);
  }
  for (const incoming of data.activityDays) {
    const mine = await tx.objectStore("activityDays").get(incoming.localDate);
    if (!mine || incoming.passes > mine.passes) await tx.objectStore("activityDays").put(incoming);
  }

  const settings = tx.objectStore("settings");
  const mine = await settings.get("settings");
  await settings.put({ ...data.settings, ...mine }, "settings");
}

async function replace(tx: Write, data: ExportFile, now: string) {
  for (const store of STORES) await tx.objectStore(store).clear();
  // `add`, so a file with two rows for one key fails as a whole.
  for (const row of data.lessonProgress) await tx.objectStore("lessonProgress").add(notAfter(row, now));
  for (const row of data.attempts) await tx.objectStore("attempts").add(unnumbered(row));
  for (const row of data.rewards) await tx.objectStore("rewards").add(row);
  for (const row of data.achievements) await tx.objectStore("achievements").add(row);
  for (const row of data.activityDays) await tx.objectStore("activityDays").add(row);
  await tx.objectStore("settings").put(data.settings, "settings");
}

export function createStore(database = DATABASE, now: () => Date = () => new Date()) {
  let connection: ReturnType<typeof open> | undefined;
  // A failure is not kept, so the next action tries to open the database again.
  const db = () =>
    (connection ??= open(database).catch((error) => {
      connection = undefined;
      throw error;
    }));

  let asked = false;
  /** Asks the browser not to clear progress when space runs low. Not awaited: it may show a prompt. */
  function keepOnDevice() {
    if (asked) return;
    asked = true;
    globalThis.navigator?.storage?.persist?.().catch(() => {});
  }

  async function write<T>(work: (tx: Write) => Promise<T>) {
    const tx = (await db()).transaction([...STORES], "readwrite");
    // Without a handler the abort below would also surface as an unhandled rejection.
    tx.done.catch(() => {});
    try {
      const result = await work(tx);
      await tx.done;
      return result;
    } catch (error) {
      try {
        tx.abort();
      } catch {
        // Already aborted by the failing request.
      }
      throw error;
    }
  }

  const id = (course: string, lesson: string) => `${course}/${lesson}`;

  async function getState() {
    const tx = (await db()).transaction([...STORES], "readonly");
    const [lessons, attempts, rewards, achievements, activityDays, settings] = await Promise.all([
      tx.objectStore("lessonProgress").getAll(),
      tx.objectStore("attempts").getAll(),
      tx.objectStore("rewards").getAll(),
      tx.objectStore("achievements").getAll(),
      tx.objectStore("activityDays").getAll(),
      tx.objectStore("settings").get("settings"),
    ]);
    return { lessons, attempts, rewards, achievements, activityDays, settings: settings ?? {} };
  }

  return {
    getState,

    getLesson: async (course: string, lesson: string) =>
      (await (await db()).get("lessonProgress", id(course, lesson))) ?? null,

    /**
     * `base` is the save time this tab last saw (null for none). Code saved since then, by another
     * tab or an import, is never written over. Without `base` the save is unconditional.
     * Returns the new save time.
     */
    saveFiles: (course: string, lesson: string, files: Files, base?: string | null) =>
      write(async (tx) => {
        if (Object.values(files).some((content) => content.length > MAX_FILE_LENGTH)) {
          throw new Error("That file is too large to save.");
        }
        const lessons = tx.objectStore("lessonProgress");
        const mine = await lessons.get(id(course, lesson));
        // A row with no code (a Submit before any save) has no save time to compare.
        const savedAt = mine && hasCode(mine) ? mine.updatedAt : null;
        if (base !== undefined && savedAt !== base) throw new StaleSaveError();
        const updatedAt = now().toISOString();
        await lessons.put({
          status: "started",
          ...mine,
          lessonSlug: id(course, lesson),
          courseSlug: course,
          files,
          updatedAt,
        });
        return updatedAt;
      }),

    /**
     * A finished Submit, or for a project the finished review. XP is paid once, ever. A project
     * passes "projects/<name>" as the lesson, and what it is worth.
     */
    recordAttempt: (course: string, lesson: string, report: CheckReport, xp = LESSON_XP): Promise<RewardSummary> => {
      keepOnDevice();
      return write(async (tx) => {
        const lessonSlug = id(course, lesson);
        const time = now();
        const stamp = time.toISOString();

        const attempts = tx.objectStore("attempts");
        await attempts.add({
          lessonSlug,
          passed: report.passed,
          checkIds: report.results.filter((result) => !result.passed).map((result) => result.id),
          createdAt: stamp,
        });
        await trimAttempts(tx, new Set([lessonSlug]));

        const lessons = tx.objectStore("lessonProgress");
        const mine = await lessons.get(lessonSlug);
        await lessons.put({
          files: {},
          status: "started",
          updatedAt: stamp,
          ...mine,
          lessonSlug,
          courseSlug: course,
          ...(report.passed && { status: "completed" as const, completedAt: mine?.completedAt ?? stamp }),
        });

        let gained = 0;
        if (report.passed) {
          const today = localDate(time);
          const key = `${kindOf(lessonSlug)}:${lessonSlug}`;
          if (!(await tx.objectStore("rewards").get(key))) {
            gained = xp;
            await tx.objectStore("rewards").add({ key, amount: gained, createdAt: stamp, localDate: today });
          }
          const days = tx.objectStore("activityDays");
          const passes = (await days.get(today))?.passes ?? 0;
          await days.put({ localDate: today, passes: passes + 1 });
        }
        return { gained, unlocked: await unlock(tx, stamp) };
      });
    },

    setWeeklyTarget: (weeklyTargetDays: number) =>
      write(async (tx) => {
        const settings = tx.objectStore("settings");
        await settings.put({ ...(await settings.get("settings")), weeklyTargetDays }, "settings");
      }),

    setPath: (pathSlug: string) =>
      write(async (tx) => {
        const settings = tx.objectStore("settings");
        await settings.put({ ...(await settings.get("settings")), pathSlug }, "settings");
      }),

    /** Removes the course's code and passes. XP already earned stays, and is not paid again. */
    resetCourse: (course: string) =>
      write(async (tx) => {
        const lessons = tx.objectStore("lessonProgress");
        for (const lesson of await lessons.getAll()) {
          if (lesson.courseSlug === course) await lessons.delete(lesson.lessonSlug);
        }
        const attempts = tx.objectStore("attempts");
        for (const attempt of await attempts.getAll()) {
          if (attempt.lessonSlug.startsWith(`${course}/`)) await attempts.delete(attempt.id!);
        }
      }),

    async exportAll(unsaved: UnsavedLesson[] = []) {
      const exportedAt = now().toISOString();
      const { lessons, settings, ...rest } = await getState();
      const rows = new Map(lessons.map((row) => [row.lessonSlug, row]));
      for (const { lessonSlug, courseSlug, files, at } of unsaved) {
        const mine = rows.get(lessonSlug);
        const stamp = at ?? exportedAt;
        // Older text than the stored code would replace newer code, so it is left out.
        if (mine && stamp < mine.updatedAt) continue;
        rows.set(lessonSlug, {
          status: "started",
          ...mine,
          lessonSlug,
          courseSlug,
          files: { ...mine?.files, ...files },
          updatedAt: stamp,
        });
      }
      const data: ExportFile = {
        app: APP_ID,
        schemaVersion: SCHEMA_VERSION,
        exportedAt,
        lessonProgress: [...rows.values()],
        ...rest,
        settings: { ...settings, lastExportAt: exportedAt },
      };
      // Only a note for the progress page. A full disk must not stop the learner getting a copy.
      // Read again here, so that a setting changed while the export ran is not put back.
      await write(async (tx) => {
        const store = tx.objectStore("settings");
        await store.put({ ...(await store.get("settings")), lastExportAt: exportedAt }, "settings");
      }).catch((error) => console.warn("The export date could not be saved.", error));
      return new Blob([JSON.stringify(data)], { type: "application/json" });
    },

    /** Checks the whole file first, then changes everything or nothing. */
    async importAll(file: Blob, mode: "merge" | "replace") {
      if (file.size > MAX_IMPORT_BYTES) throw new ImportError("That file is too large to be an S.Code.S export.");
      const data = parseImport(await file.text());
      await write(async (tx) => {
        await (mode === "merge" ? merge : replace)(tx, data, now().toISOString());
        await unlock(tx, now().toISOString());
      });
      return { lessons: data.lessonProgress.filter((row) => isLesson(row.lessonSlug)).length };
    },
  };
}

export type Store = ReturnType<typeof createStore>;
