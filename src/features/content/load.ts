/**
 * Reads a course from its folder. Runs at build time and in tools, never in the browser.
 * Every problem names the file, because lesson authors are the ones who see it.
 */
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { z } from "zod";
import type { Check } from "../../runner/checks";
import type { Files, Language } from "../../runner/protocol";

export type Lesson = {
  slug: string;
  title: string;
  minutes: number;
  instructions: string;
  starter: Files;
  solution: Files;
  checks: Check[];
  /** Answers that must fail. The folder name starts with the check expected to catch it. */
  wrong: { name: string; files: Files }[];
};

export type Chapter = { title: string; lessons: Lesson[] };
/** A lesson with more to it: what it is worth, and what the learner confirms once it passes. */
export type Project = Lesson & { kind: "checkpoint" | "final"; review: string[] };
export type Course = {
  title: string;
  language: Language;
  chapters: Chapter[];
  projects: Project[];
  challenges: Lesson[];
  /** Markdown, when the course has one. */
  cheatsheet?: string;
};

/** The folders of a course that are not chapters. */
const PROJECTS = "projects";
const CHALLENGES = "challenges";

const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "use lower-case words joined by hyphens");

const base = { id: slug, message: z.string().min(1), hint: z.string().min(1).optional() };
const check = z.discriminatedUnion("type", [
  z.strictObject({
    ...base,
    type: z.literal("output"),
    stdin: z.string().optional(),
    expected: z.string(),
    whitespace: z.enum(["exact", "trim", "ignore"]).optional(),
  }),
  z.strictObject({
    ...base,
    type: z.literal("call"),
    function: z.string(),
    args: z.array(z.unknown()),
    expected: z.unknown(),
  }),
  z.strictObject({
    ...base,
    type: z.literal("query"),
    rows: z.array(z.array(z.unknown())),
    ordered: z.boolean(),
    result: z.number().int().positive().optional(),
  }),
  z.strictObject({
    ...base,
    type: z.literal("dom"),
    selector: z.string(),
    count: z.number().int().optional(),
    text: z.string().optional(),
    attribute: z.string().optional(),
    style: z.string().optional(),
    value: z.string().optional(),
  }),
  z.strictObject({ ...base, type: z.literal("source"), construct: z.string(), forbidden: z.boolean().optional() }),
]);

const checks = z
  .array(check)
  .min(1, "a lesson needs checks")
  .refine((list) => new Set(list.map((item) => item.id)).size === list.length, "two checks share an id");

const heading = z.strictObject({ slug, title: z.string().min(1), minutes: z.coerce.number().int().positive() });
const projectHeading = heading.extend({ kind: z.enum(["checkpoint", "final"]) });
const review = z.array(z.string().min(1)).min(1, "a project needs a review list");
const courseFile = z.strictObject({
  title: z.string().min(1),
  language: z.enum(["python", "javascript", "sql", "web", "java", "cpp", "c", "csharp"]),
});
const chapterFile = z.strictObject({ title: z.string().min(1) });

const read = async (file: string) => (await readFile(file, "utf8")).replace(/\r\n/g, "\n");

function parse<T>(file: string, schema: z.ZodType<T>, value: unknown): T {
  const result = schema.safeParse(value);
  if (result.success) return result.data;
  const issues = result.error.issues.map((issue) => `${issue.path.join(".")} ${issue.message}`.trim());
  throw new Error(`${file}: ${issues.join("; ")}`);
}

async function json<T>(file: string, schema: z.ZodType<T>): Promise<T> {
  let value: unknown;
  try {
    value = JSON.parse(await read(file));
  } catch (error) {
    throw new Error(`${file}: ${(error as Error).message}`);
  }
  return parse(file, schema, value);
}

/** Folder names in order; authors number them "01-", "02-". */
async function folders(directory: string) {
  const entries = await readdir(directory, { withFileTypes: true }).catch((error: NodeJS.ErrnoException) => {
    if (error.code === "ENOENT") return [];
    throw error;
  });
  return entries
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
}

async function sources(directory: string): Promise<Files> {
  const entries = await readdir(directory, { withFileTypes: true });
  const folder = entries.find((entry) => entry.isDirectory());
  if (folder) throw new Error(`${path.join(directory, folder.name)}: a lesson's files cannot be in subfolders.`);
  const names = entries.map((entry) => entry.name).sort();
  return Object.fromEntries(
    await Promise.all(names.map(async (name) => [name, await read(path.join(directory, name))] as const)),
  );
}

async function loadLesson<T extends z.infer<typeof heading>>(
  directory: string,
  schema: z.ZodType<T>,
): Promise<Lesson & T> {
  const file = path.join(directory, "lesson.md");
  const match = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(await read(file));
  if (!match) throw new Error(`${file}: the front matter between two "---" lines is missing.`);
  const fields = Object.fromEntries(
    match[1].split("\n").map((line) => {
      const colon = line.indexOf(":");
      if (colon < 0) throw new Error(`${file}: the line "${line}" has no colon.`);
      return [line.slice(0, colon).trim(), line.slice(colon + 1).trim()];
    }),
  );
  const wrong = path.join(directory, "wrong");
  return {
    ...parse(file, schema, fields),
    instructions: match[2],
    starter: await sources(path.join(directory, "starter")),
    solution: await sources(path.join(directory, "solution")),
    checks: (await json(path.join(directory, "checks.json"), checks)) as Check[],
    wrong: await Promise.all(
      (await folders(wrong)).map(async (name) => ({ name, files: await sources(path.join(wrong, name)) })),
    ),
  };
}

export async function loadCourse(directory: string): Promise<Course> {
  const course = await json(path.join(directory, "course.json"), courseFile);
  const chapters = await Promise.all(
    (await folders(directory))
      .filter((name) => name !== PROJECTS && name !== CHALLENGES)
      .map(async (name) => {
        const chapter = path.join(directory, name);
        const { title } = await json(path.join(chapter, "chapter.json"), chapterFile);
        const lessons = await Promise.all(
          (await folders(chapter)).map((lesson) => loadLesson(path.join(chapter, lesson), heading)),
        );
        return { title, lessons };
      }),
  );
  const projects = await Promise.all(
    (await folders(path.join(directory, PROJECTS))).map(async (name) => {
      const project = path.join(directory, PROJECTS, name);
      return {
        ...(await loadLesson(project, projectHeading)),
        review: await json(path.join(project, "review.json"), review),
      };
    }),
  );
  // "checkpoint" sorts before "final", which is the order they are met in.
  projects.sort((a, b) => a.kind.localeCompare(b.kind));
  const cheatsheet = await read(path.join(directory, "cheatsheet.md")).catch((error: NodeJS.ErrnoException) => {
    if (error.code !== "ENOENT") throw error;
    return undefined;
  });
  const challenges = await Promise.all(
    (await folders(path.join(directory, CHALLENGES))).map((name) =>
      loadLesson(path.join(directory, CHALLENGES, name), heading),
    ),
  );
  return { ...course, chapters, projects, challenges, cheatsheet };
}
