import { expect, test } from "vitest";
import type { Job, RunResult } from "../../runner/protocol";
import { examples, brokenExamples } from "./examples";
import type { Course } from "./load";

const text = [
  "```java",
  "A",
  "```",
  "It prints:",
  "```text",
  "one",
  "```",
  "```java",
  "B",
  "```",
  "```text input",
  "5",
  "```",
  "```text",
  "five",
  "```",
  "```java fragment",
  "int x;",
  "```",
  "## Your task",
  "```java",
  "C",
  "```",
].join("\n");

test("pairs each whole program before the task with its input and output", () => {
  expect(examples(text, "java")).toEqual([
    { code: "A\n", stdin: "", expected: "one" },
    { code: "B\n", stdin: "5\n", expected: "five" },
  ]);
});

test("names an example that prints something else, or does not run", async () => {
  const course = {
    language: "java",
    chapters: [{ title: "x", lessons: [{ slug: "one", instructions: text }] }],
    projects: [],
    challenges: [],
  } as unknown as Course;
  const run = async ({ files }: Job) =>
    ({ status: files["Main.java"] === "A\n" ? "ok" : "compile-error", stdout: "other\n", stderr: "" }) as RunResult;
  expect(await brokenExamples(course, run)).toEqual([
    'one: example 1 prints "other", not "one".',
    "one: example 2 does not run (compile-error).",
  ]);
});
