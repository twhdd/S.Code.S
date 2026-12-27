/** Which files a learner edits, and how they are read back and written. */
import { type Files, type Language, mainFile } from "../../runner/protocol";
import type { Store } from "../../storage/store";
import { dropDraft, newerDraft, writeDraft } from "./drafts";
import { failedSaves, unsavedCode } from "./unsaved";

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
      const newer = (keptHere ? unsavedCode.get(key) : undefined) ?? newerDraft(key, stored, record?.updatedAt);
      if (newer !== undefined) restored = true;
      return [file, newer ?? stored ?? original];
    }),
  );
  return { files, restored };
}

/** Saves every file at once, because saving replaces the lesson's whole set. */
export async function writeFiles(store: Pick<Store, "saveFiles">, course: string, lesson: string, files: Files) {
  const entries = Object.entries(files).map(([file, code]) => [fileKey(course, lesson, file), code] as const);
  // Before the first await: when the page is going, nothing after it may run.
  for (const [key, code] of entries) writeDraft(key, code);
  await store.saveFiles(course, lesson, files);
  for (const [key, code] of entries) {
    dropDraft(key, code);
    if (unsavedCode.get(key) === code) unsavedCode.delete(key);
    failedSaves.delete(key);
  }
}
