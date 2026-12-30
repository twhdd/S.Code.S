/** Every course that ships is proved sound, using the same runners the app uses. */
import { readdirSync } from "node:fs";
import path from "node:path";
import { type Command, runLLVM as runToolchain } from "@yowasp/clang";
import initSqlJs from "sql.js";
import { loadPyodide } from "pyodide";
import { beforeAll, describe, expect, test } from "vitest";
import { buildHeaders } from "../../../tools/cpp-headers.mjs";
import { createCpp } from "../../runner/adapters/cpp";
import { javascript } from "../../runner/adapters/javascript";
import { createPython } from "../../runner/adapters/python";
import { createSql } from "../../runner/adapters/sql";
import { createOutput } from "../../runner/output";
import type { Adapter, Job, RunResult } from "../../runner/protocol";
import { loadCourse } from "./load";
import { validateCourse } from "./validate";

const ROOT = path.resolve("content/courses");
let python: Adapter;
let sql: Adapter;
let cpp: Promise<Adapter> | undefined;

// The library logs download progress on its first run unless it is given a callback.
const runLLVM: Command = (args, files, options) => runToolchain(args, files, { fetchProgress: () => {}, ...options });
// Built on the first C++ job, so other courses do not wait for the toolchain.
const loadCpp = () => (cpp ??= buildHeaders(runLLVM).then((headers) => createCpp(runLLVM, headers)));

beforeAll(async () => {
  python = createPython(await loadPyodide());
  sql = createSql(await initSqlJs());
}, 60_000);

async function run(job: Job): Promise<RunResult> {
  const adapter =
    job.language === "cpp" ? await loadCpp() : { python, javascript, sql }[job.language as "python" | "javascript" | "sql"];
  if (!adapter) throw new Error(`The validator cannot run ${job.language} yet.`);
  const output = createOutput();
  // The app sends jobs as messages, so a runner gets a copy: code may change its arguments.
  const outcome = await adapter.execute(structuredClone(job), (stream, text) => output.write(stream, text));
  return { ...outcome, ...output.read(), durationMs: 0 };
}

describe("shipped courses", () => {
  test.each(readdirSync(ROOT))("%s: solutions pass and wrong answers fail", async (name) => {
    const course = await loadCourse(path.join(ROOT, name));
    // A web page needs a real browser, C# a built runner: e2e/web-courses.spec.ts proves those. Java needs a
    // JDK: java-course.test.ts proves it. C: c-course.test.ts proves it with clang, and launcher/gcc.course.test.mjs with GCC.
    if (["web", "csharp", "java", "c"].includes(course.language)) return;
    expect(course.chapters.flatMap((chapter) => chapter.lessons).length).toBeGreaterThan(0);
    expect(await validateCourse(course, run)).toEqual([]);
  }, 600_000); // C++ compiles every solution, starter and wrong answer.
});
