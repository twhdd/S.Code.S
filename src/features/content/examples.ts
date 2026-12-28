/**
 * The programs a lesson shows before its task, and what it says they print. A fence tagged with the
 * language alone is a whole program; "java fragment" is not. A following "text input" fence is its
 * input, and the next "text" fence its exact output.
 */
import { mainFile } from "../../runner/protocol";
import type { Course } from "./load";
import type { Run } from "./validate";

export type Example = { code: string; stdin: string; expected?: string };

export function examples(markdown: string, language: string): Example[] {
  const before = markdown.split(/^## Your task$/m)[0];
  const found: Example[] = [];
  let current: Example | undefined;
  for (const [, info, body] of before.matchAll(/^```([^\n]*)\n([\s\S]*?)^```$/gm)) {
    if (info === language) found.push((current = { code: body, stdin: "" }));
    else if (current && info === "text input") current.stdin = body;
    else if (current && info === "text") {
      current.expected = body.trimEnd();
      current = undefined;
    } else current = undefined;
  }
  return found;
}

export async function brokenExamples(course: Course, run: Run): Promise<string[]> {
  const language = course.language;
  const lessons = [...course.chapters.flatMap((chapter) => chapter.lessons), ...course.projects, ...course.challenges];
  const problems: string[] = [];
  for (const lesson of lessons) {
    for (const [index, example] of examples(lesson.instructions, language).entries()) {
      const name = `${lesson.slug}: example ${index + 1}`;
      const result = await run({ language, files: { [mainFile(language)]: example.code }, stdin: example.stdin });
      const printed = result.stdout.replace(/\r\n/g, "\n").trimEnd();
      if (result.status !== "ok") problems.push(`${name} does not run (${result.status}).`);
      else if (example.expected !== undefined && printed !== example.expected)
        problems.push(`${name} prints ${JSON.stringify(printed)}, not ${JSON.stringify(example.expected)}.`);
    }
  }
  return problems;
}
