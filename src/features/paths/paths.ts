/** The learning paths, where to carry on, and what the start quiz suggests. Pure, so safe anywhere. */
import { COURSES } from "../catalog/courses";
import type { LessonRecord } from "../../storage/schema";

export type Path = { slug: string; title: string; summary: string; courses: string[] };

export const PATHS: readonly Path[] = [
  {
    slug: "start-from-zero",
    title: "Start from zero",
    summary: "Never programmed? Begin with small programs, then make your first pages.",
    courses: ["python-foundations", "html-and-css"],
  },
  {
    slug: "build-for-the-web",
    title: "Build for the web",
    summary: "Give a page its structure and look, then make it respond.",
    courses: ["html-and-css", "javascript-foundations"],
  },
  {
    slug: "work-with-data",
    title: "Work with data",
    summary: "Shape information with Python, then question it with SQL.",
    courses: ["python-foundations", "sql-basics"],
  },
  {
    slug: "compiled-languages",
    title: "Compiled languages",
    summary: "Work with types and compilers in C#, Java, C and C++.",
    courses: ["csharp-foundations", "java-foundations", "c-foundations", "cpp-foundations"],
  },
];

/** The written lessons of each course, in order. */
export type Outline = Record<string, { slug: string; title: string }[]>;

export type Place = { course: string; lesson: string; title: string; href: string };

const places = (outline: Outline, courses: readonly string[]): Place[] =>
  courses.flatMap((course) =>
    (outline[course] ?? []).map(({ slug, title }) => ({
      course,
      lesson: `${course}/${slug}`,
      title,
      href: `/courses/${course}/${slug}/`,
    })),
  );

const passedLessons = (lessons: LessonRecord[]) =>
  new Set(lessons.filter((lesson) => lesson.status === "completed").map((lesson) => lesson.lessonSlug));

export function pathProgress(path: Path, outline: Outline, lessons: LessonRecord[]) {
  const done = passedLessons(lessons);
  // Only what this copy has: an import may hold a pass for a lesson it does not.
  const passed = places(outline, path.courses).filter((place) => done.has(place.lesson));
  const planned = COURSES.filter((course) => path.courses.includes(course.slug));
  return { passed: passed.length, planned: planned.reduce((total, course) => total + course.plannedLessons, 0) };
}

export function pathStart(path: Path, outline: Outline, lessons: LessonRecord[]): Place | null {
  const passed = passedLessons(lessons);
  return places(outline, path.courses).find((place) => !passed.has(place.lesson)) ?? null;
}

/**
 * A pass leaves `updatedAt`, the time of the code, as it was, so both count. A date in the future is
 * a wrong clock or an edited import, and must not hold the place for ever.
 */
function touched(lesson: LessonRecord, now: string) {
  const past = [lesson.updatedAt, lesson.completedAt ?? ""].filter((time) => time <= now);
  return past.sort().at(-1) ?? "";
}

export function everythingPassed(outline: Outline, lessons: LessonRecord[]) {
  const passed = passedLessons(lessons);
  return places(outline, Object.keys(outline)).every((place) => passed.has(place.lesson));
}

/** The lesson touched last or, once it is passed, the next one that is not. */
export function resumePoint(outline: Outline, lessons: LessonRecord[], now = new Date().toISOString()): Place | null {
  const all = places(outline, Object.keys(outline));
  const [last] = lessons
    .filter((lesson) => all.some((place) => place.lesson === lesson.lessonSlug))
    .sort((a, b) => touched(b, now).localeCompare(touched(a, now)));
  if (!last) return null;
  const at = all.findIndex((place) => place.lesson === last.lessonSlug);
  if (last.status !== "completed") return all[at];
  const passed = passedLessons(lessons);
  const course = all.filter((place) => place.course === all[at].course);
  const here = course.indexOf(all[at]);
  // A lesson left out inside the run already passed, such as one a new chapter adds, comes first.
  const firstPassed = course.findIndex((place) => passed.has(place.lesson));
  const gaps = course.slice(firstPassed, here).filter((place) => !passed.has(place.lesson));
  const onward = [...gaps, ...course.slice(here + 1), ...course.slice(0, here), ...all];
  return onward.find((place) => !passed.has(place.lesson)) ?? null;
}

export type Answers = {
  experience?: "none" | "some";
  goal?: "web" | "data" | "compiled" | "unsure";
  pace?: "gentle" | "direct";
};

const BY_GOAL = { web: "build-for-the-web", data: "work-with-data", compiled: "compiled-languages" };

/** Every question may be left out. Without a goal, or new and wanting it gentle, start from zero. */
export function suggestPath({ experience, goal, pace }: Answers): Path {
  const gentleStart = experience === "none" && pace !== "direct";
  const slug = !goal || goal === "unsure" || gentleStart ? "start-from-zero" : BY_GOAL[goal];
  return PATHS.find((path) => path.slug === slug)!;
}
