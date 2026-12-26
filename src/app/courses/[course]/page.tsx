import type { Metadata } from "next";
import Link from "next/link";
import { COURSES } from "@/features/catalog/courses";
import { getCourse, writtenCourses } from "@/features/content/courses";

export const dynamicParams = false;
export const generateStaticParams = () => writtenCourses().map((course) => ({ course: course.slug }));

type Props = { params: Promise<{ course: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { course: slug } = await params;
  return { title: COURSES.find((course) => course.slug === slug)?.title };
}

export default async function CoursePage({ params }: Props) {
  const { course: slug } = await params;
  const course = await getCourse(slug);
  const lessons = course.chapters.flatMap((chapter) => chapter.lessons);
  const minutes = lessons.reduce((total, lesson) => total + lesson.minutes, 0);
  return (
    <>
      <h1 className="text-4xl font-bold">{course.title}</h1>
      <p className="mt-3 text-ink-muted">
        {lessons.length} lessons so far, about <span>{minutes} minutes</span>. Start anywhere.
      </p>
      {course.chapters.map((chapter) => (
        <section key={chapter.title} className="mt-10">
          <h2 className="text-2xl font-bold">{chapter.title}</h2>
          <ol className="mt-4 divide-y divide-line rounded-panel border border-line bg-panel">
            {chapter.lessons.map((lesson) => (
              <li key={lesson.slug}>
                <Link
                  href={`/courses/${slug}/${lesson.slug}/`}
                  className="flex min-h-11 items-center justify-between gap-4 px-4 py-2"
                >
                  <span className="underline">{lesson.title}</span>
                  <span className="shrink-0 text-sm text-ink-muted">{lesson.minutes} min</span>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </>
  );
}
