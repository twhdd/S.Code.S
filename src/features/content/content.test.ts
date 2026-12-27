import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, test } from "vitest";
import type { Job, RunResult } from "../../runner/protocol";
import { loadCourse } from "./load";
import { validateCourse } from "./validate";

let course: string;

const LESSON = "01-basics/01-say-hi";
const files: Record<string, string> = {
  "course.json": '{ "title": "Test course", "language": "python" }',
  "01-basics/chapter.json": '{ "title": "Basics" }',
  [`${LESSON}/lesson.md`]: "---\nslug: say-hi\ntitle: Say hi\nminutes: 5\n---\nPrint hi.\n",
  [`${LESSON}/checks.json`]: '[{ "id": "out", "type": "output", "expected": "hi", "message": "No", "hint": "Print hi" }]',
  [`${LESSON}/starter/main.py`]: "nothing",
  [`${LESSON}/solution/main.py`]: "hi",
  [`${LESSON}/wrong/out--shouting/main.py`]: "HI",
};

async function put(name: string, text: string) {
  const target = path.join(course, name);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, text);
}

/** A pretend language in which a program prints its own source. */
const echo = async (job: Job): Promise<RunResult> => ({
  status: "ok",
  stdout: job.files["main.py"],
  stderr: "",
  diagnostics: [],
  truncated: false,
  durationMs: 0,
});

const problems = async () => validateCourse(await loadCourse(course), echo);

beforeEach(async () => {
  course = await mkdtemp(path.join(tmpdir(), "scodes-course-"));
  for (const [name, text] of Object.entries(files)) await put(name, text);
});

afterEach(() => rm(course, { recursive: true, force: true }));

async function putProject(kind = "checkpoint", review = '["I tried it."]') {
  const at = "projects/shout";
  await put(`${at}/lesson.md`, `---\nslug: shout\ntitle: Shout\nminutes: 20\nkind: ${kind}\n---\nShout.\n`);
  await put(`${at}/review.json`, review);
  await put(`${at}/checks.json`, files[`${LESSON}/checks.json`]);
  await put(`${at}/starter/main.py`, "nothing");
  await put(`${at}/solution/main.py`, "hi");
  await put(`${at}/wrong/out--quiet/main.py`, "shh");
}

describe("projects", () => {
  test("are read apart from the chapters, and validated like lessons", async () => {
    await putProject();
    const loaded = await loadCourse(course);
    expect(loaded.chapters).toHaveLength(1);
    expect(loaded.projects).toMatchObject([{ slug: "shout", kind: "checkpoint", review: ["I tried it."] }]);
    expect(await problems()).toEqual([]);
    await put("projects/shout/solution/main.py", "no");
    expect(await problems()).toEqual(['shout: the solution fails "out".']);
  });

  test("the checkpoint comes before the final one, whatever their names", async () => {
    await putProject("final");
    await put("projects/shout/lesson.md", "---\nslug: alpha\ntitle: A\nminutes: 9\nkind: final\n---\nA.\n");
    for (const name of ["lesson.md", "review.json", "checks.json", "starter/main.py", "solution/main.py"]) {
      const from = await readFile(path.join(course, "projects/shout", name), "utf8");
      await put(`projects/zulu/${name}`, from.replace("alpha", "zulu").replace("kind: final", "kind: checkpoint"));
    }
    expect((await loadCourse(course)).projects.map((project) => project.slug)).toEqual(["zulu", "alpha"]);
  });

  test("a course without any has none", async () => {
    expect((await loadCourse(course)).projects).toEqual([]);
  });

  test.each([
    ["sometimes", '["a"]', /kind/],
    ["final", "[]", /review\.json/],
  ])("rejects kind %s with review %s", async (kind, review, expected) => {
    await putProject(kind, review);
    await expect(loadCourse(course)).rejects.toThrow(expected);
  });
});

test("challenges are read apart from the chapters, and validated like lessons", async () => {
  expect((await loadCourse(course)).challenges).toEqual([]);
  const at = "challenges/shout";
  await put(`${at}/lesson.md`, "---\nslug: shout\ntitle: Shout\nminutes: 10\n---\nShout.\n");
  await put(`${at}/checks.json`, files[`${LESSON}/checks.json`]);
  await put(`${at}/starter/main.py`, "nothing");
  await put(`${at}/solution/main.py`, "no");
  await put(`${at}/wrong/out--quiet/main.py`, "shh");

  const loaded = await loadCourse(course);
  expect(loaded.chapters).toHaveLength(1);
  expect(loaded.challenges.map((challenge) => challenge.slug)).toEqual(["shout"]);
  expect(await problems()).toEqual(['shout: the solution fails "out".']);
});

test("a course may have a cheat sheet", async () => {
  expect((await loadCourse(course)).cheatsheet).toBeUndefined();
  await put("cheatsheet.md", "## Printing\r\nUse print().\r\n");
  expect((await loadCourse(course)).cheatsheet).toBe("## Printing\nUse print().\n");
});

describe("loading a course", () => {
  test("reads chapters and lessons in folder order", async () => {
    await put("01-basics/02-again/lesson.md", "---\r\nslug: again\r\ntitle: Again\r\nminutes: 3\r\n---\r\nAgain.\r\n");
    await put("01-basics/02-again/checks.json", files[`${LESSON}/checks.json`]);
    await put("01-basics/02-again/starter/main.py", "a");
    await put("01-basics/02-again/solution/main.py", "hi");

    const loaded = await loadCourse(course);

    expect(loaded).toMatchObject({ title: "Test course", language: "python" });
    expect(loaded.chapters[0].lessons.map((lesson) => lesson.slug)).toEqual(["say-hi", "again"]);
    expect(loaded.chapters[0].lessons[0]).toMatchObject({
      title: "Say hi",
      minutes: 5,
      instructions: "Print hi.\n",
      starter: { "main.py": "nothing" },
    });
  });

  test.each([
    ["lesson.md", "no front matter", /front matter/],
    ["lesson.md", "---\nslug: Say Hi\ntitle: x\nminutes: 5\n---\n", /slug/],
    ["lesson.md", "---\nslug: a\ntitle: x\nminutes: soon\n---\n", /minutes/],
    ["checks.json", "[]", /checks\.json/],
    ["checks.json", '[{ "id": "a", "type": "guess", "message": "m" }]', /type/],
    ["checks.json", "{ broken", /checks\.json/],
    ["lesson.md", "---\nslug: a\ntitle: x\nminutes 5\n---\n", /lesson\.md.*minutes 5/],
    ["starter/extra/more.py", "x", /starter.*extra/],
  ])("names the file when %s is %j", async (file, text, expected) => {
    await put(`${LESSON}/${file}`, text);
    await expect(loadCourse(course)).rejects.toThrow(expected);
  });
});

describe("validating a course", () => {
  test("finds nothing wrong with a sound lesson", async () => {
    expect(await problems()).toEqual([]);
  });

  test("reports a solution that fails", async () => {
    await put(`${LESSON}/solution/main.py`, "bye");
    expect(await problems()).toEqual(['say-hi: the solution fails "out".']);
  });

  test("reports a starter that already passes", async () => {
    await put(`${LESSON}/starter/main.py`, "hi");
    expect(await problems()).toEqual(["say-hi: the starter already passes."]);
  });

  test("reports a wrong answer the named check lets through", async () => {
    await put(`${LESSON}/wrong/out--shouting/main.py`, "hi");
    expect(await problems()).toEqual(['say-hi: wrong/out--shouting is not caught by "out".']);
  });

  test("reports a wrong answer naming a check that does not exist", async () => {
    await put(`${LESSON}/wrong/other/main.py`, "x");
    expect(await problems()).toEqual(["say-hi: wrong/other names no check."]);
  });

  test("reports a lesson with no wrong answers", async () => {
    await rm(path.join(course, LESSON, "wrong"), { recursive: true });
    expect(await problems()).toEqual(["say-hi: there are no wrong answers to test the checks."]);
  });

  test("reports a wrong answer that does not even parse, as it tests nothing", async () => {
    const run = async (job: Job): Promise<RunResult> => {
      const result = await echo(job);
      return result.stdout === "HI" ? { ...result, status: "compile-error" } : result;
    };
    expect(await validateCourse(await loadCourse(course), run)).toEqual([
      "say-hi: wrong/out--shouting has a syntax error.",
    ]);
  });

  test("reports two lessons with one slug", async () => {
    for (const [name, text] of Object.entries(files)) {
      if (name.startsWith(LESSON)) await put(name.replace("01-say-hi", "02-copy"), text);
    }
    expect(await problems()).toContain("say-hi: the slug is used by more than one lesson.");
  });
});
