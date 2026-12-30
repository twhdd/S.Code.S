/**
 * A copy of code still being saved. The database write cannot finish once the page is going, and
 * this one is immediate. Blocked or full storage only loses the copy, never the normal save.
 */
const PREFIX = "scodes-draft:";

export type Draft = { code: string; at: string };

export function writeDraft(key: string, code: string) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify({ code, at: new Date().toISOString() }));
  } catch (error) {
    console.warn("A spare copy of this code could not be kept.", error);
  }
}

export function readDraft(key: string): Draft | undefined {
  try {
    const draft = JSON.parse(localStorage.getItem(PREFIX + key) ?? "null");
    if (typeof draft?.code === "string" && typeof draft.at === "string") return draft;
  } catch (error) {
    console.warn("A spare copy of this code could not be read.", error);
  }
}

/** The keys of every spare copy. */
export function draftKeys() {
  try {
    return Object.keys(localStorage)
      .filter((name) => name.startsWith(PREFIX))
      .map((name) => name.slice(PREFIX.length));
  } catch (error) {
    console.warn("Spare copies of code could not be read.", error);
    return [];
  }
}

/** The kept code, when it is newer than what is stored. */
export function newerDraft(key: string, stored: string | undefined, updatedAt = "") {
  const draft = readDraft(key);
  if (draft && (stored === undefined || draft.at > updatedAt)) return draft.code;
}

/** Removes the copy once that code is saved. Newer text stays. */
export function dropDraft(key: string, saved: string) {
  try {
    if (readDraft(key)?.code === saved) localStorage.removeItem(PREFIX + key);
  } catch (error) {
    console.warn("A spare copy of this code could not be removed.", error);
  }
}

/** Removes the copy whatever it holds, for text that can never be saved. */
export function dropAnyDraft(key: string) {
  try {
    localStorage.removeItem(PREFIX + key);
  } catch (error) {
    console.warn("A spare copy of this code could not be removed.", error);
  }
}

/** For a reset or a replacing import: one course, or everything. */
export function dropDrafts(course?: string) {
  try {
    const prefix = course === undefined ? PREFIX : `${PREFIX}${course}/`;
    for (const name of Object.keys(localStorage)) {
      if (name.startsWith(prefix)) localStorage.removeItem(name);
    }
  } catch (error) {
    console.warn("Spare copies of code could not be removed.", error);
  }
}
