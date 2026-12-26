export type CourseOutline = {
  readonly slug: string;
  readonly title: string;
  readonly summary: string;
  readonly plannedLessons: number;
  readonly finalProject: string;
};

/** Planned courses. Lesson files replace these counts as each course is written. */
export const COURSES: readonly CourseOutline[] = [
  {
    slug: "python-foundations",
    title: "Python foundations",
    summary: "Store information, make decisions and repeat work, one small program at a time.",
    plannedLessons: 30,
    finalProject: "Inventory tool",
  },
  {
    slug: "javascript-foundations",
    title: "JavaScript foundations",
    summary: "The language of the browser, from first values to pages that respond.",
    plannedLessons: 26,
    finalProject: "Bill splitter",
  },
  {
    slug: "html-and-css",
    title: "HTML and CSS",
    summary: "Give a page its structure, then its look, so that anyone can use it.",
    plannedLessons: 24,
    finalProject: "Accessible event page",
  },
  {
    slug: "sql-basics",
    title: "SQL basics",
    summary: "Ask precise questions of a database and trust the answers.",
    plannedLessons: 16,
    finalProject: "Library lending report",
  },
];
