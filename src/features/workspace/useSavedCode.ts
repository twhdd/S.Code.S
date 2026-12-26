"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { progress } from "../../storage/app";
import { dropDraft, newerDraft, writeDraft } from "./drafts";
import { failedSaves, unsavedCode } from "./unsaved";
import { useLeaveWarning } from "./useLeaveWarning";

const PAUSE_MS = 400;
const RETRY_MS = 5000;

/** "unopened": the saved code could not be read, so nothing is written over it. */
export type SaveState = "untouched" | "saving" | "saved" | "off" | "unopened";

const off = (error: unknown) => console.warn("Progress cannot be saved in this browser.", error);

/** The learner's code for one lesson: loaded before the editor starts, saved shortly after typing stops. */
export function useSavedCode(course: string, lesson: string, file: string, starter: string) {
  const [code, setCode] = useState<string | null>(null);
  const [passed, setPassed] = useState(false);
  const [state, setState] = useState<SaveState>("untouched");
  /** Changes when the code is replaced from outside, so the editor starts again. */
  const [revision, setRevision] = useState(0);
  const waiting = useRef<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const shown = useRef<string | null>(null);
  /** Writes under way. Until they finish, the database is behind the editor. */
  const writing = useRef(0);
  const mounted = useRef(true);
  /** False until the saved code has been read. */
  const loaded = useRef(false);
  /** True while leaving could lose what was typed. */
  const atRisk = useRef(false);
  const key = `${course}/${lesson}/${file}`;
  useLeaveWarning(atRisk);

  useEffect(() => {
    shown.current = code;
  }, [code]);

  const flush = useCallback(
    async function save() {
      clearTimeout(timer.current);
      const next = waiting.current;
      // Nothing is written before the saved code has been read: it would be written over.
      if (next === null || !loaded.current) return;
      waiting.current = null;
      writing.current++;
      // Before the first await: when the page is going, nothing after it may run.
      writeDraft(key, next);
      try {
        await progress.saveFiles(course, lesson, { [file]: next });
        dropDraft(key, next);
        if (unsavedCode.get(key) === next) unsavedCode.delete(key);
        failedSaves.delete(key);
        if (waiting.current === null) {
          atRisk.current = false;
          setState("saved");
        }
      } catch (error) {
        off(error);
        atRisk.current = true;
        failedSaves.add(key);
        setState("off");
        // Tried again shortly with what the editor shows now: a later save may already hold newer
        // text than this one. Not after leaving the lesson, where a late retry would overwrite
        // what was typed on the next visit.
        waiting.current ??= shown.current ?? next;
        clearTimeout(timer.current);
        if (mounted.current) timer.current = setTimeout(() => void save(), RETRY_MS);
      } finally {
        writing.current--;
      }
    },
    [course, lesson, file, key],
  );

  // Closing the tab or changing lesson must not lose the last few keystrokes.
  useEffect(() => {
    mounted.current = true;
    const save = () => void flush();
    addEventListener("pagehide", save);
    document.addEventListener("visibilitychange", save);
    return () => {
      removeEventListener("pagehide", save);
      document.removeEventListener("visibilitychange", save);
      mounted.current = false;
      clearTimeout(timer.current);
      save();
    };
  }, [flush]);

  const edit = useCallback(
    (next: string) => {
      setCode(next);
      setState((current) => (current === "off" || current === "unopened" ? current : "saving"));
      shown.current = next;
      waiting.current = next;
      if (loaded.current) unsavedCode.set(key, next);
      else atRisk.current = true;
      clearTimeout(timer.current);
      timer.current = setTimeout(() => void flush(), PAUSE_MS);
    },
    [flush, key],
  );

  // Another tab, an import or a reset may have changed the saved code while this tab was away.
  useEffect(() => {
    const catchUp = () => {
      const behind = () => waiting.current !== null || writing.current > 0;
      if (document.visibilityState === "hidden" || behind() || shown.current === null) return;
      progress.getLesson(course, lesson).then((mine) => {
        setPassed(mine?.status === "completed");
        if (behind()) return;
        if (!loaded.current) {
          loaded.current = true;
          setState("untouched");
        }
        const draft = newerDraft(key, mine?.files[file], mine?.updatedAt);
        const latest = draft ?? mine?.files[file] ?? starter;
        if (latest === shown.current) return;
        // A draft is not in the database yet, so it goes in as an edit and is saved.
        if (draft === undefined) setCode((shown.current = latest));
        else edit(draft);
        setRevision((current) => current + 1);
      }, off);
    };
    addEventListener("focus", catchUp);
    document.addEventListener("visibilitychange", catchUp);
    return () => {
      removeEventListener("focus", catchUp);
      document.removeEventListener("visibilitychange", catchUp);
    };
  }, [course, lesson, file, starter, key, edit]);

  useEffect(() => {
    let left = false;
    loaded.current = false;
    // Typed on an earlier visit and never saved, so newer than what is stored.
    const kept = unsavedCode.get(key);
    if (kept !== undefined) atRisk.current = true;
    progress.getLesson(course, lesson).then(
      (mine) => {
        if (left) return;
        loaded.current = true;
        setPassed(mine?.status === "completed");
        const stored = mine?.files[file];
        // Left by a page that closed before its save finished. Older than what is stored: ignored.
        const restored = kept ?? newerDraft(key, stored, mine?.updatedAt);
        if (restored === undefined) setCode(stored ?? starter);
        else edit(restored);
      },
      (error) => {
        off(error);
        if (left) return;
        setCode(kept ?? starter);
        setState("unopened");
        if (kept !== undefined) waiting.current = shown.current = kept;
      },
    );
    return () => {
      left = true;
    };
  }, [course, lesson, file, starter, key, edit]);

  const reset = useCallback(() => {
    edit(starter);
    setRevision((current) => current + 1);
  }, [edit, starter]);

  return { code, edit, reset, revision, passed, setPassed, state, setState, flush };
}
