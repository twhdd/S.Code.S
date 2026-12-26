/** The courses that have lessons. Used while the site is built, never in the browser. */
import { existsSync } from "node:fs";
import path from "node:path";
import { COURSES } from "../catalog/courses";
import { loadCourse } from "./load";

const folder = (slug: string) => path.join(process.cwd(), "content/courses", slug);

export const hasLessons = (slug: string) => existsSync(folder(slug));
export const writtenCourses = () => COURSES.filter((course) => hasLessons(course.slug));
export const getCourse = (slug: string) => loadCourse(folder(slug));

/** Lesson names only, so that solutions stay out of the pages. */
export async function getOutline() {
  const courses = await Promise.all(
    writtenCourses().map(async ({ slug }) => {
      const lessons = (await getCourse(slug)).chapters.flatMap((chapter) => chapter.lessons);
      return [slug, lessons.map((lesson) => ({ slug: lesson.slug, title: lesson.title }))] as const;
    }),
  );
  return Object.fromEntries(courses);
}
