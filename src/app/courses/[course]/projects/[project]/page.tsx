import type { Metadata } from "next";
import Link from "next/link";
import { CheatSheetLink } from "@/features/content/CheatSheetLink";
import { getCourse, writtenCourses } from "@/features/content/courses";
import { LessonText } from "@/features/content/LessonText";
import { Workspace } from "@/features/workspace/Workspace";
import { mainFile } from "@/runner/protocol";
import { PROJECT_XP } from "../../../../../storage/rules";

export const dynamicParams = false;

export async function generateStaticParams() {
  const all = await Promise.all(
    writtenCourses().map(async ({ slug }) =>
      (await getCourse(slug)).projects.map((project) => ({ course: slug, project: project.slug })),
    ),
  );
  return all.flat();
}

type Props = { params: Promise<{ course: string; project: string }> };

async function find({ params }: Props) {
  const { course: courseSlug, project: slug } = await params;
  const course = await getCourse(courseSlug);
  return { courseSlug, course, project: course.projects.find((project) => project.slug === slug)! };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  return { title: (await find(props)).project.title };
}

export default async function ProjectPage(props: Props) {
  const { courseSlug, course, project } = await find(props);
  // The sample solution has to travel with the page, to be shown after the learner finishes.
  return (
    <Workspace
      key={project.slug}
      course={courseSlug}
      language={course.language}
      lesson={`projects/${project.slug}`}
      starter={project.starter}
      checks={project.checks}
      next={{ href: `/courses/${courseSlug}/`, label: "Back to the course" }}
      xp={PROJECT_XP[project.kind]}
      project={{ review: project.review, solution: project.solution[mainFile(course.language)] }}
    >
      <p className="text-sm">
        <Link href={`/courses/${courseSlug}/`} className="inline-flex min-h-11 items-center text-accent underline">
          {course.title}
        </Link>{" "}
        <span className="text-ink-muted">· Project</span>
        {course.cheatsheet && <CheatSheetLink course={courseSlug} />}
      </p>
      <h1 className="text-3xl font-bold">{project.title}</h1>
      <div className="lesson-text mt-4">
        <LessonText>{project.instructions}</LessonText>
      </div>
    </Workspace>
  );
}
