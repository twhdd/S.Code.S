/**
 * Proves the checks of web and C# courses, as courses.test.ts does for the other languages. A web
 * page needs a real browser and C# the built runner, so these run here, as the app runs them.
 */
import { expect, test } from "@playwright/test";
import { build } from "esbuild";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { brokenExamples } from "../src/features/content/examples";
import { loadCourse } from "../src/features/content/load";
import { strictProblems } from "../src/features/content/strict";
import { validateCourse } from "../src/features/content/validate";
import type { Job, RunResult } from "../src/runner/protocol";

const shipped = readdirSync("content/courses")
  .map((name) => path.join("content/courses", name))
  .filter((folder) => ["web", "csharp"].includes(JSON.parse(readFileSync(path.join(folder, "course.json"), "utf8")).language));

let app: string;

test.beforeAll(async () => {
  const bundle = await build({
    stdin: {
      contents: `import { getRunner } from "./runner"; window.courseRunner = getRunner();`,
      resolveDir: path.resolve("src/features/workspace"),
      loader: "ts",
    },
    bundle: true,
    write: false,
    format: "iife",
  });
  app = bundle.outputFiles[0].text;
});

for (const folder of ["e2e/fixtures/web-course", ...shipped]) {
  test(`${folder}: solutions pass and wrong answers fail`, async ({ page }) => {
    test.setTimeout(600_000);
    const course = await loadCourse(folder);
    await page.goto("/");
    await page.addScriptTag({ content: app });
    const run = (job: Job) =>
      page.evaluate(
        (sent) => (window as unknown as { courseRunner: { run(job: Job): Promise<RunResult> } }).courseRunner.run(sent),
        job,
      );
    expect(await validateCourse(course, run)).toEqual([]);
    if (course.language !== "csharp") return;
    expect(await brokenExamples(course, run)).toEqual([]);
    expect(await strictProblems(course, run)).toEqual([]);
  });
}
