export type CourseOutline = {
  readonly slug: string;
  readonly title: string;
  readonly summary: string;
  readonly plannedLessons: number;
  readonly finalProject: string;
  readonly topic: "Programming" | "Web" | "Data";
  readonly level: "Beginner" | "Intermediate";
};

/** Planned courses. Lesson files replace these counts as each course is written. */
export const COURSES: readonly CourseOutline[] = [
  {
    slug: "python-foundations",
    topic: "Programming",
    level: "Beginner",
    title: "Python foundations",
    summary: "Store information, make decisions and repeat work, one small program at a time.",
    plannedLessons: 53,
    finalProject: "Inventory tool",
  },
  {
    slug: "javascript-foundations",
    topic: "Web",
    level: "Beginner",
    title: "JavaScript foundations",
    summary: "The language of the browser, from first values to pages that respond.",
    plannedLessons: 45,
    finalProject: "Bill splitter",
  },
  {
    slug: "html-and-css",
    topic: "Web",
    level: "Beginner",
    title: "HTML and CSS",
    summary: "Give a page its structure, then its look, so that anyone can use it.",
    plannedLessons: 24,
    finalProject: "Accessible event page",
  },
  {
    slug: "sql-basics",
    topic: "Data",
    level: "Beginner",
    title: "SQL basics",
    summary: "Ask precise questions of a database and trust the answers.",
    plannedLessons: 16,
    finalProject: "Library lending report",
  },
  {
    slug: "csharp-foundations",
    topic: "Programming",
    level: "Intermediate",
    title: "C# foundations",
    summary: "Model everyday things with types, and let the compiler catch slips early.",
    plannedLessons: 28,
    finalProject: "Habit tracker",
  },
  {
    slug: "java-foundations",
    topic: "Programming",
    level: "Intermediate",
    title: "Java foundations",
    summary: "Build programs from classes that each do one job well.",
    plannedLessons: 28,
    finalProject: "Parcel sorter",
  },
  {
    slug: "c-foundations",
    topic: "Programming",
    level: "Intermediate",
    title: "C foundations",
    summary: "See how a computer holds your data, with arrays, pointers and memory you manage yourself.",
    plannedLessons: 36,
    finalProject: "Contact book",
  },
  {
    slug: "cpp-foundations",
    topic: "Programming",
    level: "Intermediate",
    title: "C++ foundations",
    summary: "Learn what your program does with memory, one careful step at a time.",
    plannedLessons: 36,
    finalProject: "Maze walker",
  },
];
