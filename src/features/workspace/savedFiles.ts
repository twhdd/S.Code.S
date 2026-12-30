/** Which files a learner edits, and how they are read back and written. */
import { type Files, type Language, mainFile } from "../../runner/protocol";
import { MAX_FILE_LENGTH } from "../../storage/schema";
import { StaleSaveError, type Store, type UnsavedLesson } from "../../storage/store";
import { draftKeys, dropAnyDraft, dropDraft, newerDraft, readDraft, writeDraft } from "./drafts";
import { failedSaves, typedAfter, unsavedAt, unsavedCode } from "./unsaved";

/** Tabs come in this order; any other file follows. */
const PAGE_ORDER = ["index.html", "style.css", "script.js"];
const rank = (file: string) => (PAGE_ORDER.includes(file) ? PAGE_ORDER.indexOf(file) : PAGE_ORDER.length);

/** A web lesson's every file. Elsewhere only the main one: the rest is lesson data. */
export function editableFiles(language: Language, starter: Files): Files {
  const main = mainFile(language);
  const names = language === "web" ? Object.keys(starter).sort((a, b) => rank(a) - rank(b)) : [main];
  return Object.fromEntries(names.map((name) => [name, starter[name] ?? ""]));
}

export const sameFiles = (a: Files, b: Files | null) =>
  b !== null && Object.keys(a).every((file) => a[file] === b[file]);

export const fileKey = (course: string, lesson: string, file: string) => `${course}/${lesson}/${file}`;

type Record = { files: Files; updatedAt: string } | null;

/**
 * Each file is the text not yet saved, or else what is stored, or else the starter.
 * `restored` says that some of it still has to be saved.
 */
export function restoreFiles(course: string, lesson: string, starter: Files, record: Record, keptHere = true) {
  let restored = false;
  const files = Object.fromEntries(
    Object.entries(starter).map(([file, original]) => {
      const key = fileKey(course, lesson, file);
      const stored = record?.files[file];
      // Unsaved text from this visit, or a copy left by a page that closed before its save finished.
      const typedHere = keptHere && typedAfter(key, record?.updatedAt) ? unsavedCode.get(key) : undefined;
      const newer = typedHere ?? newerDraft(key, stored, record?.updatedAt);
      if (newer !== undefined) restored = true;
      return [file, newer ?? stored ?? original];
    }),
  );
  return { files, restored };
}

/** Runs each task after the one before it has finished, so a save reads the save time the last one left. */
export function serialQueue() {
  let last: Promise<unknown> = Promise.resolve();
  return <T>(task: () => Promise<T>): Promise<T> => {
    const run = last.then(task);
    last = run.catch(() => {});
    return run;
  };
}

/** Saves every file at once, because saving replaces the lesson's whole set. Returns the new save time. */
export async function writeFiles(
  store: Pick<Store, "saveFiles">,
  course: string,
  lesson: string,
  files: Files,
  base?: string | null,
) {
  const entries = Object.entries(files).map(([file, code]) => [fileKey(course, lesson, file), code] as const);
  // A copy that can never be saved would hide newer code on reload, so none is kept.
  if (Object.values(files).some((code) => code.length > MAX_FILE_LENGTH)) {
    for (const [key] of entries) dropAnyDraft(key);
    throw new Error("That file is too large to save.");
  }
  // Before the first await: when the page is going, nothing after it may run.
  for (const [key, code] of entries) writeDraft(key, code);
  let updatedAt: string;
  try {
    updatedAt = await store.saveFiles(course, lesson, files, base);
  } catch (error) {
    // Newer code elsewhere wins, so this copy must not win on reload either. The text stays in the page.
    if (error instanceof StaleSaveError) for (const [key, code] of entries) dropDraft(key, code);
    throw error;
  }
  for (const [key, code] of entries) {
    dropDraft(key, code);
    if (unsavedCode.get(key) === code) {
      unsavedCode.delete(key);
      unsavedAt.delete(key);
    }
    failedSaves.delete(key);
  }
  return updatedAt;
}

/** Text newer than what is stored, so an export can include it when saving has failed. */
export function unsavedLessons(stored: { lessonSlug: string; files: Files; updatedAt: string }[]) {
  const lessons = new Map<string, UnsavedLesson>();
  for (const key of new Set([...unsavedCode.keys(), ...draftKeys()])) {
    const parts = key.split("/");
    const file = parts.pop()!;
    const lessonSlug = parts.join("/");
    const mine = stored.find((row) => row.lessonSlug === lessonSlug);
    const typed = unsavedCode.get(key);
    const text = typed ?? newerDraft(key, mine?.files[file], mine?.updatedAt);
    // Too large a text would stop the whole export from being imported. Older text than the stored
    // code is left out, as the stored code is the newer one.
    if (text === undefined || text === mine?.files[file] || text.length > MAX_FILE_LENGTH) continue;
    if (typed !== undefined && !typedAfter(key, mine?.updatedAt)) continue;
    const lesson = lessons.get(lessonSlug) ?? { courseSlug: parts[0], lessonSlug, files: {} };
    lesson.files = { ...lesson.files, [file]: text };
    const draft = readDraft(key);
    if (draft?.code === text && draft.at > (lesson.at ?? "")) lesson.at = draft.at;
    const typedAt = unsavedAt.get(key);
    if (typed !== undefined && typedAt !== undefined && typedAt > (lesson.at ?? "")) lesson.at = typedAt;
    lessons.set(lessonSlug, lesson);
  }
  return [...lessons.values()];
}
