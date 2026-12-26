/** The courses that have lessons. Used while the site is built, never in the browser. */
import { existsSync } from "node:fs";
import path from "node:path";
import { COURSES } from "../catalog/courses";
import { loadCourse } from "./load";

const folder = (slug: string) => path.join(process.cwd(), "content/courses", slug);

export const hasLessons = (slug: string) => existsSync(folder(slug));
export const writtenCourses = () => COURSES.filter((course) => hasLessons(course.slug));
export const getCourse = (slug: string) => loadCourse(folder(slug));
