"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { progress } from "../../storage/app";
import { localDate } from "../../storage/rules";
import { unsavedLessons } from "../workspace/savedFiles";
import { forgetUnsaved } from "../workspace/unsaved";

type Props = {
  lastExportAt?: string;
  courses: readonly { slug: string; title: string }[];
  onChange: () => Promise<unknown>;
};

type Message = { role: "status" | "alert"; text: string };

/** A replace also drops unsaved drafts (`forgetUnsaved`), so the learner must hear that before agreeing. */
const REPLACE_WARNING = "Replace all progress on this device with the file? Any unsaved text in your lessons is deleted too.";

export function DataSettings({ lastExportAt, courses, onChange }: Props) {
  const [mode, setMode] = useState<"merge" | "replace">("merge");
  const [message, setMessage] = useState<Message | null>(null);
  const result = useRef<HTMLParagraphElement>(null);

  // A reset removes the button that had focus, so it moves to what happened.
  useEffect(() => {
    if (message && document.activeElement === document.body) result.current?.focus();
  }, [message]);

  async function act(work: () => Promise<string>) {
    setMessage(null);
    try {
      const text = await work();
      await onChange();
      setMessage({ role: "status", text });
    } catch (error) {
      console.warn("That did not work.", error);
      setMessage({ role: "alert", text: (error as Error).message });
    }
  }

  const download = () =>
    act(async () => {
      const { lessons } = await progress.getState();
      const url = URL.createObjectURL(await progress.exportAll(unsavedLessons(lessons)));
      const link = Object.assign(document.createElement("a"), {
        href: url,
        download: `scodes-progress-${localDate(new Date())}.json`,
      });
      link.click();
      // The browser reads the address after the click returns.
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
      return "Exported. Keep the file somewhere safe.";
    });

  const upload = (file: File) =>
    act(async () => {
      if (mode === "replace" && !window.confirm(REPLACE_WARNING)) {
        return "Nothing was imported.";
      }
      // A long import takes several seconds in some browsers.
      setMessage({ role: "status", text: "Importing…" });
      const { lessons } = await progress.importAll(file, mode);
      if (mode === "replace") forgetUnsaved();
      return `Imported ${lessons} ${lessons === 1 ? "lesson" : "lessons"}.`;
    });

  const reset = (slug: string, title: string) =>
    act(async () => {
      if (!window.confirm(`Remove your code and passes for ${title}? XP already earned stays.`)) {
        return "Nothing was reset.";
      }
      await progress.resetCourse(slug);
      forgetUnsaved(slug);
      return `${title} was reset.`;
    });

  return (
    <section aria-labelledby="data-title" className="mt-10 max-w-prose">
      <h2 id="data-title" className="text-2xl font-bold">
        Your data
      </h2>
      <p className="mt-3">
        Progress lives only in this browser. Clearing browser data erases it, so export a copy now and then. Last
        export: {lastExportAt ? localDate(new Date(lastExportAt)) : "never"}.
      </p>
      <Button className="mt-3" onClick={download}>
        Export progress
      </Button>

      <fieldset className="mt-6">
        <legend className="font-bold">When importing</legend>
        {(
          [
            ["merge", "Add to what is here"],
            ["replace", "Replace what is here"],
          ] as const
        ).map(([value, label]) => (
          <label key={value} className="flex min-h-11 items-center gap-3">
            <input type="radio" name="mode" checked={mode === value} onChange={() => setMode(value)} />
            {label}
          </label>
        ))}
      </fieldset>
      <label className="mt-2 block font-bold">
        Import file
        <input
          type="file"
          accept="application/json,.json"
          className="mt-1 block min-h-11 w-full font-normal"
          onChange={(event) => {
            const file = event.target.files?.[0];
            // Cleared, so choosing the same file again still imports it.
            event.target.value = "";
            if (file) void upload(file);
          }}
        />
      </label>

      {message && (
        <p
          ref={result}
          tabIndex={-1}
          role={message.role}
          className={`mt-3 ${message.role === "alert" ? "text-fail" : "text-pass"}`}
        >
          {message.text}
        </p>
      )}

      {courses.map((course) => (
        <Button key={course.slug} variant="quiet" className="mr-2 mt-4" onClick={() => reset(course.slug, course.title)}>
          Reset {course.title}
        </Button>
      ))}
    </section>
  );
}
