import type { Metadata } from "next";
import Link from "next/link";
import { CheatSheetLink } from "@/features/content/CheatSheetLink";
import { getCourse, writtenCourses } from "@/features/content/courses";
import { LessonText } from "@/features/content/LessonText";
import { Workspace } from "@/features/workspace/Workspace";
import { CHALLENGE_XP } from "../../../../../storage/rules";

export const dynamicParams = false;

export async function generateStaticParams() {
  const all = await Promise.all(
    writtenCourses().map(async ({ slug }) =>
      (await getCourse(slug)).challenges.map((challenge) => ({ course: slug, challenge: challenge.slug })),
    ),
  );
  return all.flat();
}

type Props = { params: Promise<{ course: string; challenge: string }> };

async function find({ params }: Props) {
  const { course: courseSlug, challenge: slug } = await params;
  const course = await getCourse(courseSlug);
  const index = course.challenges.findIndex((challenge) => challenge.slug === slug);
  return { courseSlug, course, index, challenge: course.challenges[index] };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  return { title: (await find(props)).challenge.title };
}

export default async function ChallengePage(props: Props) {
  const { courseSlug, course, index, challenge } = await find(props);
  const following = course.challenges[index + 1];
  const next = following
    ? { href: `/courses/${courseSlug}/challenges/${following.slug}/`, label: "Next challenge" }
    : { href: `/courses/${courseSlug}/`, label: "Back to the course" };
  return (
    <Workspace
      key={challenge.slug}
      course={courseSlug}
      language={course.language}
      lesson={`challenges/${challenge.slug}`}
      starter={challenge.starter}
      checks={challenge.checks}
      title={challenge.title}
      next={next}
      xp={CHALLENGE_XP}
    >
      <p className="text-sm">
        <Link href={`/courses/${courseSlug}/`} className="inline-flex min-h-11 items-center text-accent underline">
          {course.title}
        </Link>{" "}
        <span className="text-ink-muted">
          · Challenge {index + 1} of {course.challenges.length}
        </span>
        {course.cheatsheet && <CheatSheetLink course={courseSlug} />}
      </p>
      <h1 className="text-3xl font-bold">{challenge.title}</h1>
      <div className="lesson-text mt-4">
        <LessonText>{challenge.instructions}</LessonText>
      </div>
    </Workspace>
  );
}
