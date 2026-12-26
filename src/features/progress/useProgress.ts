"use client";

import { useCallback, useEffect, useState } from "react";
import { progress } from "../../storage/app";

export type ProgressState = Awaited<ReturnType<typeof progress.getState>>;

/** `null` while loading, `"off"` when this browser will not give us storage. */
export function useProgress() {
  const [state, setState] = useState<ProgressState | "off" | null>(null);
  const reload = useCallback(
    () =>
      progress.getState().then(setState, (error) => {
        console.warn("Progress cannot be read in this browser.", error);
        setState("off");
      }),
    [],
  );
  useEffect(() => {
    void reload();
  }, [reload]);
  return { state, reload };
}

export const passedIn = (state: ProgressState | "off" | null, course: string) =>
  new Set(
    state && state !== "off"
      ? state.lessons
          .filter((lesson) => lesson.courseSlug === course && lesson.status === "completed")
          .map((lesson) => lesson.lessonSlug)
      : [],
  );
