"use client";

import Link from "next/link";
import { passedIn, useProgress } from "./useProgress";

type Lesson = { slug: string; title: string; minutes: number };
type Props = {
  course: string;
  chapters: { title: string; lessons: Lesson[] }[];
  projects: Lesson[];
  challenges: Lesson[];
};

export function LessonList({ course, chapters, projects, challenges }: Props) {
  const { state } = useProgress();
  const passed = passedIn(state, course);
  const total = chapters.reduce((sum, chapter) => sum + chapter.lessons.length, 0);
  const done = chapters
    .flatMap((chapter) => chapter.lessons)
    .filter((lesson) => passed.has(`${course}/${lesson.slug}`)).length;

  /** `folder` is what stands before the name in both the address and the saved record. */
  const section = (title: string, lessons: Lesson[], folder: string) => (
    <section key={title} className="mt-10">
      <h2 className="text-2xl font-bold">{title}</h2>
      <ol className="mt-4 divide-y divide-line rounded-panel border border-line bg-panel">
        {lessons.map((lesson) => {
          const isPassed = passed.has(`${course}/${folder}${lesson.slug}`);
          return (
            <li key={lesson.slug}>
              <Link
                href={`/courses/${course}/${folder}${lesson.slug}/`}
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
  );

  return (
    <>
      <p className="mt-2 font-bold">
        {done} of {total} passed
      </p>
      {chapters.map((chapter) => section(chapter.title, chapter.lessons, ""))}
      {projects.length > 0 && section("Projects", projects, "projects/")}
      {challenges.length > 0 && section("Challenges", challenges, "challenges/")}
    </>
  );
}
