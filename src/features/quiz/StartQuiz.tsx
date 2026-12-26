"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { useHydrated } from "@/lib/useHydrated";
import { progress } from "../../storage/app";
import { suggestPath, type Answers, type Outline, type Path } from "../paths/paths";
import { PathStartLink } from "../paths/PathStartLink";
import { useProgress } from "../progress/useProgress";

const QUESTIONS: { key: keyof Answers; question: string; options: [string, string][] }[] = [
  {
    key: "experience",
    question: "Have you written code before?",
    options: [
      ["none", "No, never"],
      ["some", "Yes, at least a little"],
    ],
  },
  {
    key: "goal",
    question: "What would you like to work on?",
    options: [
      ["web", "Web pages that people use"],
      ["data", "Answers from data"],
      ["compiled", "Fast programs, games and tools"],
      ["unsure", "I am not sure yet"],
    ],
  },
  {
    key: "pace",
    question: "How would you like to begin?",
    options: [
      ["gentle", "With the gentlest start"],
      ["direct", "Straight at my goal"],
    ],
  },
];

export function StartQuiz({ outline }: { outline: Outline }) {
  const [answers, setAnswers] = useState<Answers>({});
  const [suggested, setSuggested] = useState<Path | null>(null);
  const { state } = useProgress();
  const hydrated = useHydrated();
  const heading = useRef<HTMLHeadingElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const answered = useRef(false);

  // Submitting and changing answers each remove the focused button, so focus follows.
  useEffect(() => {
    if (suggested) {
      answered.current = true;
      heading.current?.focus();
    } else if (answered.current) {
      form.current?.querySelector("input")?.focus();
    }
  }, [suggested]);

  if (suggested) {
    return (
      <section className="mt-6 flex max-w-prose flex-col items-start gap-3">
        <p id="suggestion">We suggest this path:</p>
        <h2 ref={heading} tabIndex={-1} aria-describedby="suggestion" className="text-2xl font-bold">
          {suggested.title}
        </h2>
        <p>{suggested.summary}</p>
        <PathStartLink path={suggested} outline={outline} lessons={state && state !== "off" ? state.lessons : []} />
        <Link href="/paths/" className="inline-flex min-h-11 items-center text-accent underline">
          See all paths
        </Link>
        <Button variant="quiet" onClick={() => setSuggested(null)}>
          Change my answers
        </Button>
      </section>
    );
  }

  return (
    <form
      ref={form}
      className="mt-6 max-w-prose"
      onSubmit={(event) => {
        event.preventDefault();
        const path = suggestPath(answers);
        setSuggested(path);
        // The suggestion still shows if it cannot be remembered.
        void progress.setPath(path.slug).catch((error) => console.warn("The path could not be saved.", error));
      }}
    >
      {QUESTIONS.map(({ key, question, options }) => (
        <fieldset key={key} disabled={!hydrated} className="mb-6">
          <legend className="mb-2 font-bold">{question}</legend>
          {options.map(([value, label]) => (
            <label key={value} className="flex min-h-11 items-center gap-3">
              <input
                type="radio"
                name={key}
                checked={answers[key] === value}
                onChange={() => setAnswers((current) => ({ ...current, [key]: value }))}
                className="size-5 accent-[var(--accent)]"
              />
              {label}
            </label>
          ))}
        </fieldset>
      ))}
      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" disabled={!hydrated}>
          Suggest a path
        </Button>
        <Link href="/courses/" className="inline-flex min-h-11 items-center text-accent underline">
          Skip the quiz
        </Link>
      </div>
    </form>
  );
}
