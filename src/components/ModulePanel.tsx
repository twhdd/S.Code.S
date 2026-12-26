import type { CourseOutline } from "@/features/catalog/courses";

export function ModulePanel({ course }: { course: CourseOutline }) {
  return (
    <article className="flex h-full flex-col rounded-panel border border-line bg-panel">
      <h3 className="border-b border-line px-4 py-3 text-lg font-bold">{course.title}</h3>
      <p className="grow px-4 py-4">{course.summary}</p>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 px-4 pb-4 text-sm">
        <dt className="text-ink-muted">Lessons planned</dt>
        <dd>{course.plannedLessons}</dd>
        <dt className="text-ink-muted">You finish with</dt>
        <dd>{course.finalProject}</dd>
      </dl>
    </article>
  );
}
