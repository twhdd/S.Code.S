/** Proves the C course with the clang the app ships. launcher/gcc.course.test.mjs does the same with GCC. */
import path from "node:path";
import { type Command, runLLVM as runToolchain } from "@yowasp/clang";
import { describe, expect, test } from "vitest";
import { createC } from "../../runner/adapters/cpp";
import { createOutput } from "../../runner/output";
import type { Job, RunResult } from "../../runner/protocol";
import { brokenExamples } from "./examples";
import { loadCourse } from "./load";
import { strictProblems } from "./strict";
import { validateCourse } from "./validate";

const COURSE = path.resolve("content/courses/c-foundations");
const runLLVM: Command = (args, files, options) => runToolchain(args, files, { fetchProgress: () => {}, ...options });

describe("the C course", { timeout: 1_800_000 }, () => {
  test("solutions pass, wrong answers fail, examples run and solutions survive empty input", async () => {
    const adapter = createC(runLLVM);
    const run = async (job: Job): Promise<RunResult> => {
      const output = createOutput();
      const outcome = await adapter.execute(structuredClone(job), (stream, text) => output.write(stream, text));
      return { ...outcome, ...output.read(), durationMs: 0 };
    };
    const course = await loadCourse(COURSE);
    const lessons = [...course.chapters.flatMap((chapter) => chapter.lessons), ...course.projects, ...course.challenges];
    expect(lessons.length).toBeGreaterThan(0);
    expect(course.cheatsheet).toContain("```c\n");
    const sheet = {
      ...course,
      chapters: [{ title: "", lessons: [{ slug: "cheatsheet", instructions: course.cheatsheet }] }],
      projects: [],
      challenges: [],
    };
    expect(await brokenExamples(sheet as unknown as typeof course, run)).toEqual([]);

    expect(await validateCourse(course, run)).toEqual([]);
    expect(await brokenExamples(course, run)).toEqual([]);
    expect(await strictProblems(course, run)).toEqual([]);
    for (const lesson of lessons) {
      const result = await run({ language: "c", files: lesson.solution, stdin: "" });
      expect(result.status, `${lesson.slug} with empty input`).toBe("ok");
    }
  });
});
