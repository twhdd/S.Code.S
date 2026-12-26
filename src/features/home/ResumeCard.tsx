"use client";

import Link from "next/link";
import { everythingPassed, resumePoint, type Outline } from "../paths/paths";
import { useProgress } from "../progress/useProgress";

const BUTTON = "inline-flex min-h-11 items-center rounded-panel bg-accent px-4 font-bold text-on-accent";

/** Where to carry on, or, for someone new, the first lesson. */
export function ResumeCard({ outline }: { outline: Outline }) {
  const { state } = useProgress();
  const lessons = state && state !== "off" ? state.lessons : [];
  const point = resumePoint(outline, lessons);

  if (!point && everythingPassed(outline, lessons)) {
    return (
      <p className="mt-6 font-bold">
        You have passed every lesson written so far.{" "}
        <Link href="/courses/" className="text-accent underline">
          See the courses
        </Link>
      </p>
    );
  }
  if (!point) {
    return (
      <p className="mt-6">
        <Link href="/courses/python-foundations/print-a-message/" className={BUTTON}>
          Start the first lesson
        </Link>
      </p>
    );
  }
  return (
    <section aria-labelledby="resume-title" className="mt-6 rounded-panel border border-line bg-panel p-4">
      <h2 id="resume-title" className="mb-3 text-lg font-bold">
        Pick up where you left off
      </h2>
      <Link href={point.href} className={BUTTON}>
        Resume: {point.title}
      </Link>
    </section>
  );
}
