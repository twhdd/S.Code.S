/** Proves a course's checks: solutions must pass them, starters and wrong answers must not. */
import { runChecks } from "../../runner/checks";
import type { Files, Job, RunResult } from "../../runner/protocol";
import type { Course, Lesson } from "./load";

export type Run = (job: Job) => Promise<RunResult>;

/** The learner has a tab for each starter file and no way to add one. */
function pageProblems({ starter, solution, wrong }: Lesson): string[] {
  const answers = [{ name: "solution", files: solution }, ...wrong.map((w) => ({ name: `wrong/${w.name}`, files: w.files }))];
  const extra = answers.flatMap(({ name, files }) =>
    Object.keys(files)
      .filter((file) => !(file in starter))
      .map((file) => `${name}/${file} is not in the starter.`),
  );
  return "index.html" in starter ? extra : ["the starter has no index.html.", ...extra];
}

async function lessonProblems(lesson: Lesson, language: Course["language"], run: Run): Promise<string[]> {
  // The app runs every answer with the starter's other files, such as a SQL lesson's setup data.
  const withStarter = (files: Files): Files => ({ ...lesson.starter, ...files });
  const check = (files: Files) => runChecks(run, { language, files: withStarter(files), checks: lesson.checks });
  const failed = async (files: Files) => (await check(files)).results.filter((r) => !r.passed).map((r) => r.id);
  const statusOf = async (files: Files) => (await run({ language, files: withStarter(files), stdin: "" })).status;
  const problems: string[] = [];
  if (language === "web") problems.push(...pageProblems(lesson));

  const solution = await failed(lesson.solution);
  problems.push(...solution.map((id) => `the solution fails "${id}".`));
  if ((await check(lesson.starter)).passed) problems.push("the starter already passes.");
  if (!lesson.wrong.length) problems.push("there are no wrong answers to test the checks.");

  for (const { name, files } of lesson.wrong) {
    const id = name.split("--")[0];
    if (!lesson.checks.some((item) => item.id === id)) {
      problems.push(`wrong/${name} names no check.`);
      continue;
    }
    // Such an answer fails every check, so it says nothing about the one it names.
    // SQL and web pages have no compile step, so a broken one reports "error" when it runs; that counts too.
    const status = await statusOf(files);
    if (status === "compile-error") problems.push(`wrong/${name} has a syntax error.`);
    else if ((language === "sql" || language === "web") && status === "error") problems.push(`wrong/${name} does not run.`);
    else if (!(await failed(files)).includes(id)) problems.push(`wrong/${name} is not caught by "${id}".`);
  }
  return problems;
}

export async function validateCourse(course: Course, run: Run): Promise<string[]> {
  const chapterLessons = course.chapters.flatMap((chapter) => chapter.lessons);
  const lessons = [...chapterLessons, ...course.projects, ...course.challenges];
  const problems: string[] = [];
  const seen = new Set<string>();

  for (const lesson of lessons) {
    if (seen.has(lesson.slug)) problems.push(`${lesson.slug}: the slug is used by more than one lesson.`);
    seen.add(lesson.slug);
    try {
      const found = await lessonProblems(lesson, course.language, run);
      problems.push(...found.map((problem) => `${lesson.slug}: ${problem}`));
    } catch (error) {
      // A check this language does not support, for example.
      problems.push(`${lesson.slug}: ${(error as Error).message}`);
    }
  }
  return problems;
}
