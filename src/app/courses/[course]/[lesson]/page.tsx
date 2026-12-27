import type { Metadata } from "next";
import Link from "next/link";
import { CheatSheetLink } from "@/features/content/CheatSheetLink";
import { getCourse, writtenCourses } from "@/features/content/courses";
import { LessonText } from "@/features/content/LessonText";
import { Workspace } from "@/features/workspace/Workspace";

export const dynamicParams = false;

export async function generateStaticParams() {
  const all = await Promise.all(
    writtenCourses().map(async ({ slug }) =>
      (await getCourse(slug)).chapters.flatMap((chapter) =>
        chapter.lessons.map((lesson) => ({ course: slug, lesson: lesson.slug })),
      ),
    ),
  );
  return all.flat();
}

type Props = { params: Promise<{ course: string; lesson: string }> };

async function find({ params }: Props) {
  const { course: courseSlug, lesson: slug } = await params;
  const course = await getCourse(courseSlug);
  const lessons = course.chapters.flatMap((chapter) => chapter.lessons);
  const index = lessons.findIndex((lesson) => lesson.slug === slug);
  return { courseSlug, course, lessons, index, lesson: lessons[index] };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  return { title: (await find(props)).lesson.title };
}

export default async function LessonPage(props: Props) {
  const { courseSlug, course, lessons, index, lesson } = await find(props);
  const following = lessons[index + 1];
  const next = following
    ? { href: `/courses/${courseSlug}/${following.slug}/`, label: "Next lesson" }
    : { href: `/courses/${courseSlug}/`, label: "Back to the course" };
  // Only what the browser needs: solutions and wrong answers stay out of the page.
  return (
    <Workspace
      key={lesson.slug}
      course={courseSlug}
      language={course.language}
      lesson={lesson.slug}
      starter={lesson.starter}
      checks={lesson.checks}
      title={lesson.title}
      next={next}
    >
      <p className="text-sm">
        <Link href={`/courses/${courseSlug}/`} className="inline-flex min-h-11 items-center text-accent underline">
          {course.title}
        </Link>{" "}
        <span className="text-ink-muted">
          · Lesson {index + 1} of {lessons.length}
        </span>
        {course.cheatsheet && <CheatSheetLink course={courseSlug} />}
      </p>
      <h1 className="text-3xl font-bold">{lesson.title}</h1>
      <div className="lesson-text mt-4">
        <LessonText>{lesson.instructions}</LessonText>
      </div>
    </Workspace>
  );
}
