import Link from "next/link";
import { ModulePanel } from "@/components/ModulePanel";
import { COURSES } from "@/features/catalog/courses";
import { getOutline, hasLessons } from "@/features/content/courses";
import { PadDemo } from "@/features/home/PadDemo";
import { ResumeCard } from "@/features/home/ResumeCard";

export default async function HomePage() {
  return (
    <>
      <div className="grid grid-cols-1 items-center gap-12 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <div>
          <h1 className="print-title text-4xl font-bold sm:text-5xl">Learn to program by making things respond</h1>
          <p className="mt-6 max-w-prose text-lg">
            Write a little code, run it, and see what it does. Every lesson is free, there is no account, and your
            code never leaves this device.
          </p>
          <ResumeCard outline={await getOutline()} />
          <p className="mt-3">
            Not sure where to begin?{" "}
            <Link href="/quiz/" className="inline-flex min-h-11 items-center text-accent underline">
              Take the start quiz
            </Link>
          </p>
        </div>
        <PadDemo />
      </div>

      <section aria-labelledby="courses-title" className="mt-16 md:mt-24">
        <h2 id="courses-title" className="text-3xl font-bold">
          Courses
        </h2>
        <p className="mt-3 max-w-prose text-ink-muted">
          <Link href="/courses/" className="inline-flex min-h-11 items-center text-accent underline">
            Browse all courses
          </Link></p>
        <ul className="course-colors mt-6 grid gap-4 sm:grid-cols-2">
          {COURSES.map((course) => (
            <li key={course.slug}>
              <ModulePanel course={course} ready={hasLessons(course.slug)} />
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
