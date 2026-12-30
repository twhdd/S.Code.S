"use client";

import Link from "next/link";
import { COURSES } from "../catalog/courses";
import { useProgress } from "../progress/useProgress";
import { PATHS, pathProgress, type Outline } from "./paths";
import { PathStartLink } from "./PathStartLink";

export function PathList({ outline }: { outline: Outline }) {
  const { state } = useProgress();
  const stored = state && state !== "off" ? state : null;
  const lessons = stored?.lessons ?? [];

  return (
    <div className="mt-6 grid gap-4 md:grid-cols-2">
      {PATHS.map((path) => {
        const { passed, planned } = pathProgress(path, outline, lessons);
        return (
          <section
            key={path.slug}
            aria-labelledby={`path-${path.slug}`}
            className="flex flex-col items-start gap-3 rounded-panel border border-line bg-panel p-4"
          >
            <h2 id={`path-${path.slug}`} className="text-2xl font-bold">
              {path.title}
            </h2>
            {stored?.settings.pathSlug === path.slug && <p className="text-sm font-bold text-accent">Your path</p>}
            <p>{path.summary}</p>
            <ol className="list-decimal pl-6">
              {path.courses.map((slug) => {
                const title = COURSES.find((course) => course.slug === slug)!.title;
                return (
                  <li key={slug}>
                    {outline[slug] ? (
                      <Link href={`/courses/${slug}/`} className="inline-flex min-h-11 items-center text-accent underline">
                        {title}
                      </Link>
                    ) : (
                      <>
                        {title} <span className="text-sm text-ink-muted">(planned)</span>
                      </>
                    )}
                  </li>
                );
              })}
            </ol>
            {stored && (
              <div className="mt-auto w-full">
                <p className="text-sm font-bold">
                  {passed} of {planned} lessons passed
                </p>
                <progress
                  className="w-full accent-[var(--accent)]"
                  aria-label={`${path.title} progress`}
                  value={passed}
                  max={planned}
                />
              </div>
            )}
            <PathStartLink path={path} outline={outline} lessons={lessons} />
          </section>
        );
      })}
    </div>
  );
}
