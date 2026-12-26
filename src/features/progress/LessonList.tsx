"use client";

import Link from "next/link";
import { passedIn, useProgress } from "./useProgress";

type Lesson = { slug: string; title: string; minutes: number };
type Props = { course: string; chapters: { title: string; lessons: Lesson[] }[] };

export function LessonList({ course, chapters }: Props) {
  const { state } = useProgress();
  const passed = passedIn(state, course);
  const total = chapters.reduce((sum, chapter) => sum + chapter.lessons.length, 0);
  const done = chapters
    .flatMap((chapter) => chapter.lessons)
    .filter((lesson) => passed.has(`${course}/${lesson.slug}`)).length;

  return (
    <>
      <p className="mt-2 font-bold">
        {done} of {total} passed
      </p>
      {chapters.map((chapter) => (
        <section key={chapter.title} className="mt-10">
          <h2 className="text-2xl font-bold">{chapter.title}</h2>
          <ol className="mt-4 divide-y divide-line rounded-panel border border-line bg-panel">
            {chapter.lessons.map((lesson) => {
              const isPassed = passed.has(`${course}/${lesson.slug}`);
              return (
                <li key={lesson.slug}>
                  <Link
                    href={`/courses/${course}/${lesson.slug}/`}
                    className="flex min-h-11 items-center gap-3 px-4 py-2"
                  >
                    <span aria-hidden="true" className={isPassed ? "text-accent" : "text-line"}>
                      {isPassed ? "●" : "○"}
                    </span>
                    <span className="underline">{lesson.title}</span>
                    <span className="ml-auto shrink-0 text-sm text-ink-muted">
                      {isPassed && "Passed · "}
                      {lesson.minutes} min
                    </span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </section>
      ))}
    </>
  );
}
