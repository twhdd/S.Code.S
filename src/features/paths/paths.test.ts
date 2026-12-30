import { describe, expect, test } from "vitest";
import { COURSES } from "../catalog/courses";
import { PATHS, pathProgress, pathStart, resumePoint, suggestPath, type Outline } from "./paths";

const lessons = (...slugs: string[]) => slugs.map((slug) => ({ slug, title: slug.toUpperCase() }));
const OUTLINE: Outline = { "python-foundations": lessons("a", "b", "c"), "sql-basics": lessons("q") };
const path = (slug: string) => PATHS.find((item) => item.slug === slug)!;

const record = (lessonSlug: string, status: "started" | "completed", hour: number) => ({
  lessonSlug,
  courseSlug: lessonSlug.split("/")[0],
  status,
  files: {},
  updatedAt: `2026-03-01T${String(hour).padStart(2, "0")}:00:00.000Z`,
});

describe("paths", () => {
  test("every course in a path exists, and every course is on a path", () => {
    const listed = PATHS.flatMap((item) => item.courses);
    expect([...new Set(listed)].sort()).toEqual(COURSES.map((course) => course.slug).sort());
  });

  test("progress counts passes against every planned lesson, written or not", () => {
    const state = [record("python-foundations/a", "completed", 1), record("sql-basics/q", "started", 2)];
    expect(pathProgress(path("work-with-data"), OUTLINE, state)).toEqual({ passed: 1, planned: 69 });
  });

  test("a finished project is not counted as a lesson", () => {
    const state = [record("python-foundations/projects/quiz-scorer", "completed", 1)];
    expect(pathProgress(path("work-with-data"), OUTLINE, state).passed).toBe(0);
  });

  test("a pass for a lesson this copy does not have is not counted, as on the course pages", () => {
    const state = [record("python-foundations/from-a-newer-copy", "completed", 1)];
    expect(pathProgress(path("work-with-data"), OUTLINE, state).passed).toBe(0);
  });

  test("starts at the first lesson not yet passed, in course order", () => {
    const state = [record("python-foundations/a", "completed", 1)];
    expect(pathStart(path("work-with-data"), OUTLINE, state)).toMatchObject({
      href: "/courses/python-foundations/b/",
      title: "B",
    });
  });

  test("has nowhere to start when none of its courses is written", () => {
    expect(pathStart(path("compiled-languages"), OUTLINE, [])).toBeNull();
  });
});

describe("resume point", () => {
  test("is nothing for a new learner", () => {
    expect(resumePoint(OUTLINE, [])).toBeNull();
  });

  test("is the lesson touched last when it is not passed", () => {
    const state = [record("python-foundations/c", "started", 2), record("python-foundations/a", "started", 1)];
    expect(resumePoint(OUTLINE, state)?.href).toBe("/courses/python-foundations/c/");
  });

  test("is the next lesson not passed after one that was", () => {
    expect(resumePoint(OUTLINE, [record("python-foundations/b", "completed", 2)])?.href).toBe(
      "/courses/python-foundations/c/",
    );
  });

  test("goes back for a skipped lesson after the last one is passed", () => {
    expect(resumePoint(OUTLINE, [record("python-foundations/c", "completed", 2)])?.href).toBe(
      "/courses/python-foundations/a/",
    );
  });

  test("moves to another course when this one is finished", () => {
    const state = ["a", "b", "c"].map((slug, hour) => record(`python-foundations/${slug}`, "completed", hour));
    expect(resumePoint(OUTLINE, state)?.href).toBe("/courses/sql-basics/q/");
  });

  test("counts a pass as touching the lesson, though the code is older", () => {
    const state = [
      { ...record("python-foundations/a", "completed", 1), completedAt: "2026-03-01T05:00:00.000Z" },
      record("python-foundations/c", "started", 3),
    ];
    expect(resumePoint(OUTLINE, state)?.href).toBe("/courses/python-foundations/b/");
  });

  test("does not let a date in the future hold the place", () => {
    const state = [
      { ...record("python-foundations/c", "started", 1), updatedAt: "2099-01-01T00:00:00.000Z" },
      record("python-foundations/a", "started", 2),
    ];
    expect(resumePoint(OUTLINE, state)?.href).toBe("/courses/python-foundations/a/");
  });

  test("goes back to a lesson added inside the passed run, before moving on", () => {
    // Old learners passed the first, second and loop lessons. The decide lesson is new, and it comes first.
    const JS = lessons("first", "second", "decide", "loop", "collect");
    const state = [
      record("javascript-foundations/first", "completed", 1),
      record("javascript-foundations/second", "completed", 2),
      record("javascript-foundations/loop", "completed", 3),
    ];
    expect(resumePoint({ "javascript-foundations": JS }, state)?.href).toBe("/courses/javascript-foundations/decide/");
  });

  test("goes back to an unpassed lesson earlier in the same course before another course", () => {
    const outline: Outline = { "sql-basics": lessons("q"), "python-foundations": lessons("a", "b", "c") };
    const state = [record("python-foundations/b", "completed", 1), record("python-foundations/c", "completed", 2)];
    expect(resumePoint(outline, state)?.href).toBe("/courses/python-foundations/a/");
  });

  test("ignores lessons this copy does not have, as an import may hold", () => {
    expect(resumePoint(OUTLINE, [record("python-foundations/gone", "started", 1)])).toBeNull();
  });
});

describe("start quiz", () => {
  test.each([
    [{ experience: "none", goal: "web", pace: "gentle" }, "start-from-zero"],
    [{ experience: "none", goal: "web", pace: "direct" }, "build-for-the-web"],
    [{ experience: "some", goal: "web", pace: "gentle" }, "build-for-the-web"],
    [{ experience: "some", goal: "data" }, "work-with-data"],
    [{ goal: "compiled", pace: "direct" }, "compiled-languages"],
    [{ experience: "some", goal: "unsure" }, "start-from-zero"],
    [{}, "start-from-zero"],
  ] as const)("%j suggests %s", (answers, slug) => {
    expect(suggestPath(answers).slug).toBe(slug);
  });
});
