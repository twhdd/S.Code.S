"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { progress } from "../../storage/app";
import { MAX_FILE_LENGTH } from "../../storage/schema";
import { StaleSaveError } from "../../storage/store";
import type { Files } from "../../runner/protocol";
import { fileKey, restoreFiles, sameFiles, serialQueue, writeFiles } from "./savedFiles";
import { failedSaves, unsavedAt, unsavedCode } from "./unsaved";
import { useLeaveWarning } from "./useLeaveWarning";

const PAUSE_MS = 400;
const RETRY_MS = 5000;

/**
 * "unopened": the saved code could not be read, so nothing is written over it. "conflict": newer code
 * was saved elsewhere, so this page's text is not written, until the page is reloaded.
 * "toolarge": a file is over the save limit, so nothing is written until it is shorter.
 */
export type SaveState = "untouched" | "saving" | "saved" | "off" | "unopened" | "conflict" | "toolarge";

const off = (error: unknown) => console.warn("Progress cannot be saved in this browser.", error);
const tooLarge = (files: Files) => Object.values(files).some((code) => code.length > MAX_FILE_LENGTH);

/**
 * The learner's files for one lesson: loaded before the editor starts, saved shortly after typing
 * stops. `starter` names the files and must keep its identity between renders.
 */
export function useSavedCode(course: string, lesson: string, starter: Files) {
  const [code, setCode] = useState<Files | null>(null);
  const [passed, setPassed] = useState(false);
  const [state, setState] = useState<SaveState>("untouched");
  /** Changes when the code is replaced from outside, so the editor starts again. */
  const [revision, setRevision] = useState(0);
  const waiting = useRef<Files | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const shown = useRef<Files | null>(null);
  /** Writes under way. Until they finish, the database is behind the editor. */
  const writing = useRef(0);
  const mounted = useRef(true);
  /** False until the saved code has been read. */
  const loaded = useRef(false);
  /** The save time of the stored code this tab last saw. A save is refused if that has changed. */
  const base = useRef<string | null>(null);
  /** Set once a save was refused, so this page never takes newer stored code in for its own text. */
  const conflicted = useRef(false);
  /** True while leaving could lose what was typed. */
  const atRisk = useRef(false);
  /** Saves go one at a time, so each one reads the save time the one before left. */
  const inOrder = useRef(serialQueue()).current;
  /** Counts edits and saves, so a read that started before one of them is not taken in. */
  const changes = useRef(0);
  useLeaveWarning(atRisk);

  useEffect(() => {
    shown.current = code;
  }, [code]);

  const flush = useCallback(
    function save(): Promise<void> {
      clearTimeout(timer.current);
      const next = waiting.current;
      // Nothing is written before the saved code has been read: it would be written over.
      if (next === null || !loaded.current || conflicted.current) return Promise.resolve();
      waiting.current = null;
      writing.current++;
      return inOrder(async () => {
        try {
          // Read when this write starts, after the one before it, so the save time is the newest.
          if (conflicted.current) return;
          base.current = await writeFiles(progress, course, lesson, next, base.current);
          changes.current++;
          if (waiting.current === null) {
            atRisk.current = false;
            setState("saved");
          }
        } catch (error) {
          off(error);
          atRisk.current = true;
          for (const file of Object.keys(next)) failedSaves.add(fileKey(course, lesson, file));
          if (error instanceof StaleSaveError) {
            // Never retried: the stored code is newer, and this page's text stays here only.
            conflicted.current = true;
            setState("conflict");
          } else if (tooLarge(next)) {
            // A retry would fail the same way, so the learner is told instead.
            setState("toolarge");
          } else {
            setState("off");
            // Tried again shortly with what the editor shows now, unless the stored code has changed since.
            waiting.current ??= shown.current ?? next;
            clearTimeout(timer.current);
            if (mounted.current) timer.current = setTimeout(() => void save(), RETRY_MS);
          }
        } finally {
          writing.current--;
        }
      });
    },
    [course, lesson, inOrder],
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
    (changed: Files) => {
      const next = { ...(shown.current ?? starter), ...changed };
      changes.current++;
      setCode(next);
      setState((current) => (current === "off" || current === "unopened" || current === "conflict" ? current : "saving"));
      shown.current = next;
      waiting.current = next;
      // Kept even before the saved code is read, so leaving and coming back keeps the text.
      const typed = new Date().toISOString();
      for (const [file, text] of Object.entries(next)) {
        unsavedCode.set(fileKey(course, lesson, file), text);
        unsavedAt.set(fileKey(course, lesson, file), typed);
      }
      if (!loaded.current) atRisk.current = true;
      clearTimeout(timer.current);
      timer.current = setTimeout(() => void flush(), PAUSE_MS);
    },
    [course, lesson, starter, flush],
  );

  // Another tab, an import or a reset may have changed the saved code while this tab was away.
  useEffect(() => {
    const catchUp = () => {
      const behind = () => waiting.current !== null || writing.current > 0;
      // Text over the save limit is kept only in this page, so the stored code must not replace it.
      if (document.visibilityState === "hidden" || behind() || shown.current === null) return;
      if (tooLarge(shown.current)) return;
      const before = changes.current;
      progress.getLesson(course, lesson).then((mine) => {
        setPassed(mine?.status === "completed");
        if (behind() || conflicted.current || changes.current !== before) return;
        if (!loaded.current) {
          loaded.current = true;
          setState("untouched");
        }
        base.current = mine?.updatedAt ?? null;
        const { files, restored } = restoreFiles(course, lesson, starter, mine, false);
        if (sameFiles(files, shown.current)) return;
        // A draft is not in the database yet, so it goes in as an edit and is saved.
        if (restored) edit(files);
        else setCode((shown.current = files));
        setRevision((current) => current + 1);
      }, off);
    };
    addEventListener("focus", catchUp);
    document.addEventListener("visibilitychange", catchUp);
    return () => {
      removeEventListener("focus", catchUp);
      document.removeEventListener("visibilitychange", catchUp);
    };
  }, [course, lesson, starter, edit]);

  useEffect(() => {
    let left = false;
    loaded.current = false;
    conflicted.current = false;
    // Typed on an earlier visit and never saved, so newer than what is stored.
    const unsaved = () =>
      Object.keys(starter).some((file) => unsavedCode.has(fileKey(course, lesson, file)));
    if (unsaved()) atRisk.current = true;
    progress.getLesson(course, lesson).then(
      (mine) => {
        if (left) return;
        loaded.current = true;
        base.current = mine?.updatedAt ?? null;
        setPassed(mine?.status === "completed");
        // Copies left by a page that closed before its save finished count too, when newer.
        const { files, restored } = restoreFiles(course, lesson, starter, mine);
        if (restored) edit(files);
        else setCode((shown.current = files));
      },
      (error) => {
        off(error);
        if (left) return;
        const kept = unsaved();
        // Read before anything is stored, so only text still in this page can replace the starter.
        const files = Object.fromEntries(
          Object.entries(starter).map(([file, text]) => [file, unsavedCode.get(fileKey(course, lesson, file)) ?? text]),
        );
        setCode(files);
        setState("unopened");
        if (kept) waiting.current = shown.current = files;
      },
    );
    return () => {
      left = true;
    };
  }, [course, lesson, starter, edit]);

  const reset = useCallback(() => {
    edit(starter);
    setRevision((current) => current + 1);
  }, [edit, starter]);

  return { code, edit, reset, revision, passed, setPassed, state, setState, flush };
}
