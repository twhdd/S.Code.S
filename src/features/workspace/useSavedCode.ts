"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { progress } from "../../storage/app";

const PAUSE_MS = 400;
const RETRY_MS = 5000;

export type SaveState = "untouched" | "saving" | "saved" | "off";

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

  useEffect(() => {
    shown.current = code;
  }, [code]);

  useEffect(() => {
    let left = false;
    progress.getLesson(course, lesson).then(
      (mine) => {
        if (left) return;
        setCode(mine?.files[file] ?? starter);
        setPassed(mine?.status === "completed");
      },
      (error) => {
        off(error);
        if (left) return;
        setCode(starter);
        setState("off");
      },
    );
    return () => {
      left = true;
    };
  }, [course, lesson, file, starter]);

  const flush = useCallback(
    async function save() {
      clearTimeout(timer.current);
      const next = waiting.current;
      if (next === null) return;
      waiting.current = null;
      writing.current++;
      try {
        await progress.saveFiles(course, lesson, { [file]: next });
        if (waiting.current === null) setState("saved");
      } catch (error) {
        off(error);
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
    [course, lesson, file],
  );

  // Another tab, an import or a reset may have changed the saved code while this tab was away.
  useEffect(() => {
    const catchUp = () => {
      const behind = () => waiting.current !== null || writing.current > 0;
      if (document.visibilityState === "hidden" || behind() || shown.current === null) return;
      progress.getLesson(course, lesson).then((mine) => {
        const stored = mine?.files[file] ?? starter;
        setPassed(mine?.status === "completed");
        if (behind() || stored === shown.current) return;
        shown.current = stored;
        setCode(stored);
        setRevision((current) => current + 1);
      }, off);
    };
    addEventListener("focus", catchUp);
    document.addEventListener("visibilitychange", catchUp);
    return () => {
      removeEventListener("focus", catchUp);
      document.removeEventListener("visibilitychange", catchUp);
    };
  }, [course, lesson, file, starter]);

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
      setState((current) => (current === "off" ? "off" : "saving"));
      shown.current = next;
      waiting.current = next;
      clearTimeout(timer.current);
      timer.current = setTimeout(() => void flush(), PAUSE_MS);
    },
    [flush],
  );

  const reset = useCallback(() => {
    edit(starter);
    setRevision((current) => current + 1);
  }, [edit, starter]);

  return { code, edit, reset, revision, passed, setPassed, state, setState, flush };
}
