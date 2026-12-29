// The C# course, checked by the PC's .NET in the real sandbox: the same proof the browser runner gets.
import { existsSync, readdirSync } from "node:fs";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, test } from "vitest";
import { loadCourse } from "../src/features/content/load.ts";
import { validateCourse } from "../src/features/content/validate.ts";
import { buildCSharpHost } from "../tools/build-csharp-host.mjs";
import { buildSandbox } from "../tools/build-sandbox.mjs";
import { createDotnet } from "./dotnet.mjs";
import { createNative } from "./native.mjs";

const DOTNET = path.join(process.env.ProgramFiles ?? "C:\\Program Files", "dotnet");
const RUNTIMES = path.join(DOTNET, "shared", "Microsoft.NETCore.App");
const HAS_DOTNET = process.platform === "win32" && existsSync(RUNTIMES) && readdirSync(RUNTIMES).some((name) => name.startsWith("10."));
const COURSE = path.resolve("content/courses/csharp-foundations");

let workspace;
let native;
let lastId = 0;

beforeAll(async () => {
  if (!HAS_DOTNET) return;
  workspace = await mkdtemp(path.join(tmpdir(), "scs-cs-course-test-"));
  const bin = path.join(workspace, "bin");
  buildSandbox(bin);
  const host = path.join(workspace, "csharp");
  buildCSharpHost(host);
  native = createNative({ bin, temp: workspace, toolchains: { csharp: createDotnet({ folders: [DOTNET], host }) } });
  await native.allow("csharp");
}, 240_000);

afterAll(async () => {
  await native?.close();
  if (workspace) await rm(workspace, { recursive: true, force: true, maxRetries: 5 });
});

/** The validator's job is the app's job: the learner's main file, its input, and a result. */
const run = async ({ language, files, stdin = "" }) => {
  const id = `course-run-${++lastId}`.padEnd(12, "0");
  const result = await native.run({ language, code: files["Program.cs"] ?? "", input: stdin, id });
  // A wrong answer may fail, but none takes this long: said here, as the validator only names the check.
  if (result.status === "timeout") console.warn(`${id} ran out of time after ${result.durationMs} ms`, result.stderr);
  return result;
};

describe.skipIf(!HAS_DOTNET)("the C# course with .NET in the sandbox", { timeout: 1_800_000 }, () => {
  test("every solution passes and every wrong answer fails", async () => {
    const course = await loadCourse(COURSE);

    expect(await validateCourse(course, run)).toEqual([]);
  });
});
