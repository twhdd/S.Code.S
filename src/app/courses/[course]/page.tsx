import type { Metadata } from "next";
import Link from "next/link";
import { COURSES } from "@/features/catalog/courses";
import { getCourse, writtenCourses } from "@/features/content/courses";
import { LessonList } from "@/features/progress/LessonList";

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
      {course.language === "java" && (
        <p className="mt-3 max-w-prose">Java lessons run only in S.Code.S on a PC with a JDK 17 or later.</p>
      )}
      {course.cheatsheet && (
        <Link href={`/courses/${slug}/cheatsheet/`} className="inline-flex min-h-11 items-center text-accent underline">
          Cheat sheet
        </Link>
      )}
      <LessonList
        course={slug}
        chapters={course.chapters.map((chapter) => ({
          title: chapter.title,
          // Only what the list shows: solutions stay out of the page.
          lessons: chapter.lessons.map(({ slug, title, minutes }) => ({ slug, title, minutes })),
        }))}
        projects={course.projects.map(({ slug, title, minutes }) => ({ slug, title, minutes }))}
        challenges={course.challenges.map(({ slug, title, minutes }) => ({ slug, title, minutes }))}
      />
    </>
  );
}
