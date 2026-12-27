/** The published rules for XP, levels, days and achievements. Pure, so the clock is always passed in. */
import { COURSES } from "../features/catalog/courses";
import type { Attempt, LessonRecord } from "./schema";

export const LESSON_XP = 10;
export const PROJECT_XP = { checkpoint: 40, final: 80 } as const;

export const CHALLENGE_XP = 15;

/**
 * A lesson is recorded as "<course>/<name>", a project or challenge as "<course>/<folder>/<name>".
 * A name cannot hold a "/".
 */
const FOLDERS = new Map([
  ["projects", "project"],
  ["challenges", "challenge"],
]);
export function kindOf(lessonSlug: string) {
  const parts = lessonSlug.split("/");
  return (parts.length === 3 && FOLDERS.get(parts[1])) || "lesson";
}
export const isLesson = (lessonSlug: string) => kindOf(lessonSlug) === "lesson";

/** Level n begins at 25 * n * (n - 1) XP. */
export const levelStart = (level: number) => 25 * level * (level - 1);

export function levelFor(xp: number) {
  let level = 1;
  while (levelStart(level + 1) <= xp) level++;
  return level;
}

const two = (value: number) => String(value).padStart(2, "0");

/** The learner's own date, not the one in London. */
export const localDate = (time: Date) => `${time.getFullYear()}-${two(time.getMonth() + 1)}-${two(time.getDate())}`;

/** Steps by calendar day, so a clock change never skips or repeats one. */
export function addDays(date: string, days: number) {
  const [year, month, day] = date.split("-").map(Number);
  return localDate(new Date(year, month - 1, day + days, 12));
}

/** Days in a row up to today. Today being empty does not break it. */
export function streak(dates: string[], today: string) {
  const active = new Set(dates);
  let day = active.has(today) ? today : addDays(today, -1);
  let length = 0;
  for (; active.has(day); day = addDays(day, -1)) length++;
  return length;
}

/** One pass over the sorted days: an imported file may hold tens of thousands. */
export function longestStreak(dates: string[]) {
  let longest = 0;
  let length = 0;
  let previous = "";
  for (const date of [...new Set(dates)].sort()) {
    length = previous && addDays(previous, 1) === date ? length + 1 : 1;
    longest = Math.max(longest, length);
    previous = date;
  }
  return longest;
}

/** Monday to Sunday of the week the date is in. */
export function weekOf(date: string) {
  const [year, month, day] = date.split("-").map(Number);
  const sinceMonday = (new Date(year, month - 1, day, 12).getDay() + 6) % 7;
  return Array.from({ length: 7 }, (_, index) => addDays(date, index - sinceMonday));
}

export type Progress = { lessons: LessonRecord[]; attempts: Attempt[]; dates: string[] };

/** Lessons only: projects and challenges count toward a day and a streak, not toward these. */
const completed = (progress: Progress) =>
  progress.lessons.filter((lesson) => lesson.status === "completed" && isLesson(lesson.lessonSlug));

export const ACHIEVEMENTS: { slug: string; title: string; criteria: string; met: (progress: Progress) => boolean }[] = [
  {
    slug: "first-pass",
    title: "First signal",
    criteria: "Pass your first lesson.",
    met: (progress) => completed(progress).length >= 1,
  },
  {
    slug: "five-passes",
    title: "Patched in",
    criteria: "Pass five lessons.",
    met: (progress) => completed(progress).length >= 5,
  },
  {
    slug: "streak-3",
    title: "Three in a row",
    criteria: "Pass something on three days in a row.",
    met: (progress) => longestStreak(progress.dates) >= 3,
  },
  {
    slug: "streak-7",
    title: "A full sequence",
    criteria: "Pass something on seven days in a row.",
    met: (progress) => longestStreak(progress.dates) >= 7,
  },
  {
    slug: "persistence",
    title: "Kept at it",
    criteria: "Pass a lesson after at least three tries that did not pass.",
    met: (progress) => {
      const passedAt = new Map(completed(progress).map((lesson) => [lesson.lessonSlug, lesson.completedAt ?? ""]));
      const failures = new Map<string, number>();
      for (const { lessonSlug, passed, createdAt } of progress.attempts) {
        if (!passed && createdAt < (passedAt.get(lessonSlug) ?? "")) {
          failures.set(lessonSlug, (failures.get(lessonSlug) ?? 0) + 1);
        }
      }
      return [...failures.values()].some((count) => count >= 3);
    },
  },
  {
    slug: "course-complete",
    title: "Full module",
    criteria: "Pass every lesson in a course, once all of its planned lessons are written.",
    met: (progress) =>
      COURSES.some(
        (course) =>
          completed(progress).filter((lesson) => lesson.courseSlug === course.slug).length >= course.plannedLessons,
      ),
  },
];
