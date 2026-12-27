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
