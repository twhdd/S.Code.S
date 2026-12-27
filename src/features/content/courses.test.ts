/** Every course that ships is proved sound, using the same runners the app uses. */
import { readdirSync } from "node:fs";
import path from "node:path";
import { loadPyodide } from "pyodide";
import { beforeAll, describe, expect, test } from "vitest";
import { javascript } from "../../runner/adapters/javascript";
import { createPython } from "../../runner/adapters/python";
import { createOutput } from "../../runner/output";
import type { Adapter, Job, RunResult } from "../../runner/protocol";
import { loadCourse } from "./load";
import { validateCourse } from "./validate";

const ROOT = path.resolve("content/courses");
let python: Adapter;

beforeAll(async () => {
  python = createPython(await loadPyodide());
}, 60_000);

async function run(job: Job): Promise<RunResult> {
  const adapter = { python, javascript }[job.language as "python" | "javascript"];
  if (!adapter) throw new Error(`The validator cannot run ${job.language} yet.`);
  const output = createOutput();
  const outcome = await adapter.execute(job, (stream, text) => output.write(stream, text));
  return { ...outcome, ...output.read(), durationMs: 0 };
}

describe("shipped courses", () => {
  test.each(readdirSync(ROOT))("%s: solutions pass and wrong answers fail", async (name) => {
    const course = await loadCourse(path.join(ROOT, name));
    expect(course.chapters.flatMap((chapter) => chapter.lessons).length).toBeGreaterThan(0);
    expect(await validateCourse(course, run)).toEqual([]);
  }, 60_000);
});
