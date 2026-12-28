/**
 * Proves the unpublished C# and Java courses with compilers already on the machine. The app has no
 * runner for them yet, so this says nothing about how they behave in a browser.
 * Skipped unless the compilers are named:
 *   SCS_CSC          path to Roslyn's csc.exe
 *   SCS_DOTNET_REFS  a .NET shared runtime folder, such as .../Microsoft.NETCore.App/8.0.28
 *   SCS_JAVA_HOME    a JDK, 17 or later
 * SCS_ONLY limits the run to one draft course.
 */
import { existsSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, test } from "vitest";
import { createOutput } from "../../runner/output";
import { type Job, mainFile, type RunResult } from "../../runner/protocol";
import { brokenExamples } from "./examples";
import { loadCourse } from "./load";
import { nativeCSharp, nativeJava } from "./native";
import { validateCourse } from "./validate";

const ROOT = path.resolve("content/drafts");
const { SCS_CSC, SCS_DOTNET_REFS, SCS_JAVA_HOME, SCS_ONLY } = process.env;
const adapters = {
  csharp: SCS_CSC && SCS_DOTNET_REFS ? nativeCSharp(SCS_CSC, SCS_DOTNET_REFS) : undefined,
  java: SCS_JAVA_HOME ? nativeJava(SCS_JAVA_HOME) : undefined,
};

async function run(job: Job): Promise<RunResult> {
  const adapter = adapters[job.language as keyof typeof adapters];
  if (!adapter) throw new Error(`No compiler was named for ${job.language}.`);
  const output = createOutput();
  const outcome = await adapter.execute(job, (stream, text) => output.write(stream, text));
  return { ...outcome, ...output.read(), durationMs: 0 };
}

const programs = {
  csharp: {
    echo: `using System;\nusing System.Linq;\nvar words = Console.ReadLine()!.Split(' ');\nConsole.WriteLine(words.Select(int.Parse).Sum());`,
    broken: `int x = "text";`,
    crash: `throw new System.InvalidOperationException("boom");`,
    loop: `while (true) { }`,
  },
  java: {
    echo: `import java.io.*;\nimport java.util.*;\npublic class Main {\n  public static void main(String[] args) throws IOException {\n    var in = new BufferedReader(new InputStreamReader(System.in));\n    System.out.println(Arrays.stream(in.readLine().split(" ")).mapToInt(Integer::parseInt).sum());\n  }\n}`,
    broken: `public class Main { public static void main(String[] args) { int x = "text"; } }`,
    crash: `public class Main { public static void main(String[] args) { throw new IllegalStateException("boom"); } }`,
    loop: `public class Main { public static void main(String[] args) { while (true) { } } }`,
  },
};

for (const language of ["csharp", "java"] as const) {
  describe.skipIf(!adapters[language])(`native ${language}`, () => {
    const go = (name: keyof (typeof programs)["java"], stdin = "") =>
      run({ language, files: { [mainFile(language)]: programs[language][name] }, stdin });

    test("reads input and prints", async () => {
      expect(await go("echo", "2 3 4\n")).toMatchObject({ status: "ok", stdout: expect.stringMatching(/^9\r?\n$/) });
    }, 60_000);

    test("tells a compile error, a crash and an endless loop apart", async () => {
      const broken = await go("broken");
      expect(broken.status).toBe("compile-error");
      expect(broken.diagnostics[0]).toMatchObject({ line: 1, severity: "error" });
      expect(await go("crash")).toMatchObject({ status: "error", stderr: expect.stringContaining("boom") });
      expect((await go("loop")).status).toBe("timeout");
    }, 60_000);
  });
}

const drafts = existsSync(ROOT) ? readdirSync(ROOT).filter((name) => !SCS_ONLY || name === SCS_ONLY) : [];

describe.skipIf(!drafts.length)("draft courses", () => {
  test.each(drafts.length ? drafts : ["none"])("%s: solutions pass, wrong answers fail, examples run", async (name) => {
    const course = await loadCourse(path.join(ROOT, name));
    if (!adapters[course.language as keyof typeof adapters]) return;
    expect(await validateCourse(course, run)).toEqual([]);
    expect(await brokenExamples(course, run)).toEqual([]);
    // Stricter than the validator, as the course design asks.
    const lessons = [...course.chapters.flatMap((chapter) => chapter.lessons), ...course.projects, ...course.challenges];
    const untested = lessons.flatMap((lesson) =>
      lesson.checks
        .filter((check) => !lesson.wrong.some((wrong) => wrong.name.split("--")[0] === check.id))
        .map((check) => `${lesson.slug}: no wrong answer aims at "${check.id}".`),
    );
    const unbuilt: string[] = [];
    for (const lesson of lessons) {
      const { status, stderr } = await run({ language: course.language, files: lesson.starter, stdin: "" });
      // A C# starter of comments alone has nothing to run (CS5001); any other error is a fault in it.
      const onlyEmpty = /error CS5001/.test(stderr) && !/error (?!CS5001)/.test(stderr);
      if (status === "compile-error" && !onlyEmpty) unbuilt.push(`${lesson.slug}: the starter does not compile.`);
    }
    expect([...untested, ...unbuilt]).toEqual([]);
  }, 1_800_000);
});
