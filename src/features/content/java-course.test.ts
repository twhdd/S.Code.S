/**
 * Proves the shipped Java course with a JDK 17 or later, named by SCS_JAVA_HOME (CI sets it with
 * setup-java). Skipped when none is named. The launcher's own check runs this course in the PC's sandbox.
 */
import path from "node:path";
import { describe, expect, test } from "vitest";
import { createOutput } from "../../runner/output";
import type { Job, RunResult } from "../../runner/protocol";
import { brokenExamples } from "./examples";
import { loadCourse } from "./load";
import { nativeJava } from "./native";
import { strictProblems } from "./strict";
import { validateCourse } from "./validate";

const { SCS_JAVA_HOME } = process.env;
const COURSE = path.resolve("content/courses/java-foundations");

describe.skipIf(!SCS_JAVA_HOME)("the shipped Java course with a JDK", { timeout: 1_800_000 }, () => {
  test("solutions pass, wrong answers fail, examples run and starters compile", async () => {
    const adapter = nativeJava(SCS_JAVA_HOME!);
    const run = async (job: Job): Promise<RunResult> => {
      const output = createOutput();
      const outcome = await adapter.execute(structuredClone(job), (stream, text) => output.write(stream, text));
      return { ...outcome, ...output.read(), durationMs: 0 };
    };
    const course = await loadCourse(COURSE);

    expect(await validateCourse(course, run)).toEqual([]);
    expect(await brokenExamples(course, run)).toEqual([]);
    expect(await strictProblems(course, run)).toEqual([]);
  });
});
