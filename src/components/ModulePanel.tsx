import Link from "next/link";
import type { CourseOutline } from "@/features/catalog/courses";

type Props = { course: CourseOutline; ready?: boolean; level?: "h2" | "h3"; progress?: string };

export function ModulePanel({ course, ready = false, level: Heading = "h3", progress }: Props) {
  return (
    <article className="flex h-full flex-col rounded-panel border border-line bg-panel">
      <Heading className="border-b border-line px-4 py-3 text-lg font-bold">
        {ready ? (
          <Link href={`/courses/${course.slug}/`} className="inline-flex min-h-11 items-center text-accent underline">
            {course.title}
          </Link>
        ) : (
          course.title
        )}
      </Heading>
      <p className="grow px-4 py-4">{course.summary}</p>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 px-4 pb-4 text-sm">
        <dt className="text-ink-muted">Level</dt>
        <dd>{course.level}</dd>
        <dt className="text-ink-muted">Lessons planned</dt>
        <dd>{course.plannedLessons}</dd>
        <dt className="text-ink-muted">You finish with</dt>
        <dd>{course.finalProject}</dd>
        {progress && (
          <>
            <dt className="text-ink-muted">Your progress</dt>
            <dd>{progress}</dd>
          </>
        )}
        {!ready && (
          <>
            <dt className="text-ink-muted">Status</dt>
            <dd>Not written yet</dd>
          </>
        )}
      </dl>
    </article>
  );
}
