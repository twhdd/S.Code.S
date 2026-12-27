import initSqlJs from "sql.js";
import { beforeAll, describe, expect, test } from "vitest";
import { createSql } from "../../runner/adapters/sql";
import { createOutput } from "../../runner/output";
import type { Adapter, Job, RunResult } from "../../runner/protocol";
import type { Course, Lesson } from "./load";
import { validateCourse } from "./validate";

let sql: Adapter;
beforeAll(async () => {
  sql = createSql(await initSqlJs());
});

// The same runner the course validator uses for SQL: a copy of the job, and the output it writes.
async function run(job: Job): Promise<RunResult> {
  const output = createOutput();
  const outcome = await sql.execute(structuredClone(job), (stream, text) => output.write(stream, text));
  return { ...outcome, ...output.read(), durationMs: 0 };
}

const PETS = "create table pets(name text, age int); insert into pets values ('Rex', 3), ('Mia', 5);";

function lesson(overrides: Partial<Lesson> = {}): Lesson {
  return {
    slug: "list-pets",
    title: "List pets",
    minutes: 5,
    instructions: "List the pets.",
    starter: { "setup.sql": PETS, "query.sql": "-- write your query here" },
    solution: { "query.sql": "select name from pets order by name;" },
    checks: [
      {
        id: "names",
        type: "query",
        rows: [["Mia"], ["Rex"]],
        ordered: true,
        message: "The names are not right.",
      },
    ],
    wrong: [{ name: "names--ages", files: { "query.sql": "select age from pets order by age;" } }],
    ...overrides,
  };
}

const course = (...lessons: Lesson[]): Course => ({
  title: "SQL",
  language: "sql",
  chapters: [{ title: "Basics", lessons }],
  projects: [],
  challenges: [],
});

describe("SQL courses", () => {
  test("a solution that reads the lesson's setup data passes, as it does in the app", async () => {
    expect(await validateCourse(course(lesson()), run)).toEqual([]);
  });

  test("a wrong answer with a broken query is reported, not taken as catching the check", async () => {
    const broken = lesson({ wrong: [{ name: "names--typo", files: { "query.sql": "selec name from pets" } }] });
    expect(await validateCourse(course(broken), run)).toEqual(["list-pets: wrong/names--typo does not run."]);
  });

  test("a wrong answer that returns the right rows passes the check, so it is reported", async () => {
    const passing = lesson({
      wrong: [{ name: "names--same", files: { "query.sql": "select name from pets where age > 0 order by name;" } }],
    });
    expect(await validateCourse(course(passing), run)).toEqual([
      'list-pets: wrong/names--same is not caught by "names".',
    ]);
  });

  test("a solution that does not run is reported against its check", async () => {
    const broken = lesson({ solution: { "query.sql": "select nothing from nowhere;" } });
    expect(await validateCourse(course(broken), run)).toEqual(['list-pets: the solution fails "names".']);
  });
});

describe("web courses", () => {
  const PAGE = "<h1>Hi</h1>";
  const page = (overrides: Partial<Lesson> = {}) =>
    lesson({
      starter: { "index.html": "" },
      solution: { "index.html": PAGE },
      checks: [{ id: "title", type: "dom", selector: "h1", message: "No heading." }],
      wrong: [{ name: "title--paragraph", files: { "index.html": "<p>Hi</p>" } }],
      ...overrides,
    });
  const web = (item: Lesson): Course => ({ ...course(item), language: "web" });
  // Stands in for the browser: a script file that says "boom" fails, and a heading is found by its tag.
  const browser = async (job: Job): Promise<RunResult> => {
    const found = Boolean(job.files["index.html"]?.includes("<h1>"));
    return {
      status: job.files["script.js"]?.includes("boom") ? "error" : "ok",
      stdout: "",
      stderr: "",
      diagnostics: [],
      truncated: false,
      durationMs: 0,
      value: [{ count: found ? 1 : 0, text: "", attribute: null, style: null }],
    };
  };

  test("a sound lesson has no problems", async () => {
    expect(await validateCourse(web(page()), browser)).toEqual([]);
  });

  test("a wrong answer with a broken script is reported, not taken as catching the check", async () => {
    const broken = page({
      starter: { "index.html": "", "script.js": "" },
      wrong: [{ name: "title--typo", files: { "script.js": "boom" } }],
    });
    expect(await validateCourse(web(broken), browser)).toEqual(["list-pets: wrong/title--typo does not run."]);
  });

  test("a lesson without a page is reported", async () => {
    const none = page({ starter: { "style.css": "" } });
    expect(await validateCourse(web(none), browser)).toContain("list-pets: the starter has no index.html.");
  });

  test("an answer with a file the learner has no tab for is reported", async () => {
    const extra = page({ solution: { "index.html": PAGE, "style.css": "" } });
    expect(await validateCourse(web(extra), browser)).toEqual(["list-pets: solution/style.css is not in the starter."]);
  });
});
