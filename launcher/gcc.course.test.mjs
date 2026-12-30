// The C and C++ courses, checked by the PC's GCC in the real sandbox: the same proof the browser runner gets.
import { existsSync } from "node:fs";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, test } from "vitest";
import { brokenExamples } from "../src/features/content/examples.ts";
import { loadCourse } from "../src/features/content/load.ts";
import { validateCourse } from "../src/features/content/validate.ts";
import { mainFile } from "../src/runner/protocol.ts";
import { buildSandbox } from "../tools/build-sandbox.mjs";
import { createGcc } from "./gcc.mjs";
import { createNative } from "./native.mjs";

const GCC_BIN = "C:\\msys64\\ucrt64\\bin";
const HAS_GCC = process.platform === "win32" && existsSync(path.join(GCC_BIN, "g++.exe"));
const COURSE = path.resolve("content/courses/cpp-foundations");
const C_COURSE = path.resolve("content/courses/c-foundations");

let workspace;
let native;
let lastId = 0;

beforeAll(async () => {
  if (!HAS_GCC) return;
  workspace = await mkdtemp(path.join(tmpdir(), "scs-course-test-"));
  const bin = path.join(workspace, "bin");
  buildSandbox(bin);
  native = createNative({
    bin,
    temp: workspace,
    toolchains: { cpp: createGcc({ folders: [GCC_BIN] }), c: createGcc({ language: "c", folders: [GCC_BIN] }) },
  });
  await native.allow("cpp");
  await native.allow("c");
}, 120_000);

afterAll(async () => {
  await native?.close();
  if (workspace) await rm(workspace, { recursive: true, force: true, maxRetries: 5 });
});

/** The validator's job is the app's job: the learner's main file, its input, and a result. */
const run = ({ language, files, stdin = "" }) =>
  native.run({
    language,
    code: files[mainFile(language)] ?? "",
    input: stdin,
    id: `course-run-${++lastId}`.padEnd(12, "0"),
  });

describe.skipIf(!HAS_GCC)("the C++ course with GCC in the sandbox", { timeout: 900_000 }, () => {
  test("every solution passes and every wrong answer fails", async () => {
    const course = await loadCourse(COURSE);

    expect(await validateCourse(course, run)).toEqual([]);
  });
});

describe.skipIf(!HAS_GCC)("the C course with GCC in the sandbox", { timeout: 900_000 }, () => {
  test("every solution passes and every wrong answer fails", async () => {
    const course = await loadCourse(C_COURSE);

    expect(course.cheatsheet).toContain("```c\n");
    const sheet = {
      ...course,
      chapters: [{ title: "", lessons: [{ slug: "cheatsheet", instructions: course.cheatsheet }] }],
      projects: [],
      challenges: [],
    };
    expect(await brokenExamples(sheet, run)).toEqual([]);
    expect(await validateCourse(course, run)).toEqual([]);
    expect(await brokenExamples(course, run)).toEqual([]);
  });
});
