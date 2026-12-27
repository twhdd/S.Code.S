import { readdirSync } from "node:fs";
import path from "node:path";
import { expect, test } from "vitest";
import { COURSES } from "@/features/catalog/courses";
import { loadCourse } from "./load";

const ROOT = path.join(process.cwd(), "content", "courses");

test.each(readdirSync(ROOT))("%s: as many lessons written as planned", async (name) => {
  const course = await loadCourse(path.join(ROOT, name));
  const written = course.chapters.flatMap((chapter) => chapter.lessons);
  expect(written).toHaveLength(COURSES.find((item) => item.slug === name)!.plannedLessons);
});
