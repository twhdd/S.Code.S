import type { Metadata } from "next";
import Link from "next/link";
import { CheatSheet } from "@/features/content/CheatSheet";
import { getCourse, writtenCourses } from "@/features/content/courses";
import { LessonText } from "@/features/content/LessonText";

export const dynamicParams = false;

export async function generateStaticParams() {
  const all = await Promise.all(
    writtenCourses().map(async ({ slug }) => ((await getCourse(slug)).cheatsheet ? [{ course: slug }] : [])),
  );
  return all.flat();
}

type Props = { params: Promise<{ course: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `${(await getCourse((await params).course)).title} cheat sheet` };
}

export default async function CheatSheetPage({ params }: Props) {
  const { course: slug } = await params;
  const course = await getCourse(slug);
  // Each "## " heading starts a section, which the search shows or hides as a whole.
  const sections = course
    .cheatsheet!.split(/^## /m)
    .filter((part) => part.trim())
    .map((part) => {
      const [title, ...lines] = part.split("\n");
      const text = lines.join("\n");
      return { title, text, body: <LessonText>{text}</LessonText> };
    });
  return (
    <>
      <p className="text-sm print:hidden">
        <Link href={`/courses/${slug}/`} className="inline-flex min-h-11 items-center text-accent underline">
          {course.title}
        </Link>
      </p>
      <h1 className="text-3xl font-bold">{course.title} cheat sheet</h1>
      <CheatSheet sections={sections} />
    </>
  );
}
