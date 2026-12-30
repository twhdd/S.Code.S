import { dropDrafts } from "./drafts";

/** Code not yet saved, kept while the page is open so that leaving a lesson cannot lose it. */
export const unsavedCode = new Map<string, string>();

/** When each unsaved text was typed, so it can be weighed against what is stored. */
export const unsavedAt = new Map<string, string>();

/** Lessons whose last save failed, so their text is only in this page. */
export const failedSaves = new Set<string>();

// Never removed: after the lesson is left, closing the page from any screen still loses that text.
if (typeof window !== "undefined") {
  addEventListener("beforeunload", (event) => {
    if ([...failedSaves].some((key) => unsavedCode.has(key))) event.preventDefault();
  });
}

/**
 * Whether text typed in this page is not older than the save it would replace. Older text lost
 * to newer code, from another tab or an import, must not come back.
 */
export function typedAfter(key: string, savedAt?: string) {
  const typed = unsavedAt.get(key);
  return typed === undefined || savedAt === undefined || typed >= savedAt;
}

/** Drops what a reset or a replacing import has removed: one course, or everything. */
export function forgetUnsaved(course?: string) {
  dropDrafts(course);
  for (const key of unsavedCode.keys()) {
    if (course === undefined || key.startsWith(`${course}/`)) {
      unsavedCode.delete(key);
      unsavedAt.delete(key);
    }
  }
}
