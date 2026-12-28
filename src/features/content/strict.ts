/** Stricter than the validator, as the C# and Java course design asks. */
import type { Job, RunResult } from "../../runner/protocol";
import type { Course } from "./load";

export async function strictProblems(course: Course, run: (job: Job) => Promise<RunResult>) {
  const lessons = [...course.chapters.flatMap((chapter) => chapter.lessons), ...course.projects, ...course.challenges];
  const untested = lessons.flatMap((lesson) =>
    lesson.checks
      .filter((check) => !lesson.wrong.some((wrong) => wrong.name.split("--")[0] === check.id))
      .map((check) => `${lesson.slug}: no wrong answer aims at "${check.id}".`),
  );
  const unbuilt: string[] = [];
  for (const lesson of lessons) {
    const { status, stderr } = await run({ language: course.language, files: lesson.starter, stdin: "" });
    // A C# starter of comments alone has nothing to run; any other error is a fault in it.
    const onlyEmpty =
      (/error CS5001/.test(stderr) && !/error (?!CS5001)/.test(stderr)) || /nothing to run yet/.test(stderr);
    if (status === "compile-error" && !onlyEmpty) unbuilt.push(`${lesson.slug}: the starter does not compile.`);
  }
  return [...untested, ...unbuilt];
}
