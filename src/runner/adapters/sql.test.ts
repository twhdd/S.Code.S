import initSqlJs from "sql.js";
import { beforeAll, describe, expect, test } from "vitest";
import type { Adapter, Job } from "../protocol";
import { createSql, ROW_LIMIT } from "./sql";

let sql: Adapter;
beforeAll(async () => {
  sql = createSql(await initSqlJs());
});

const run = (query: string, extra: Partial<Job> = {}, setup = "") =>
  sql.execute({ language: "sql", files: { "setup.sql": setup, "query.sql": query }, stdin: "", ...extra }, () => {});

const PETS = "create table pets(name text, age int); insert into pets values ('Rex', 3), ('Mia', 5);";

describe("running SQL", () => {
  test("returns a table for each query, over the lesson's data", async () => {
    const result = await run("select name from pets order by age desc; select count(*) as n from pets;", {}, PETS);
    expect(result.status).toBe("ok");
    expect(result.tables).toEqual([
      { columns: ["name"], rows: [["Mia"], ["Rex"]] },
      { columns: ["n"], rows: [[2]] },
    ]);
  });

  test("keeps the column names of a query that matches nothing", async () => {
    const result = await run("select name from pets where age > 99", {}, PETS);
    expect(result.tables).toEqual([{ columns: ["name"], rows: [] }]);
  });

  test("starts from a fresh database every time", async () => {
    await run("create table t(a)");
    expect((await run("create table t(a)")).status).toBe("ok");
  });

  test("reports an error from the database", async () => {
    const result = await run("select * from nowhere");
    expect(result.status).toBe("error");
    expect(result.diagnostics[0]).toMatchObject({ file: "query.sql", message: "no such table: nowhere" });
  });

  test("cuts a huge result short and says so", async () => {
    const result = await run(
      `with recursive n(i) as (select 1 union all select i + 1 from n limit ${ROW_LIMIT + 5}) select i from n`,
    );
    expect(result.tables?.[0].rows).toHaveLength(ROW_LIMIT);
    expect(result.truncated).toBe(true);
  });

  test.each(["first", "last"])("reads a query that orders NULLS %s", async (place) => {
    const query = `select name from pets order by age desc nulls ${place}`;
    const result = await run(query, { inspect: true }, PETS);
    expect(result).toMatchObject({ status: "ok" });
    expect(result.constructs).toContain("orderby");
  });

  test.each(["count", "read", "show", "call"])("reads a query that names a column %s, as SQLite does", async (name) => {
    const result = await run(`-- it's mine\nselect count(*) as ${name} from pets where name <> '${name}' order by ${name}`, {
      inspect: true,
    });
    expect(result.status).toBe("ok");
    expect(result.constructs).toEqual(expect.arrayContaining(["aggr_func", "where", "orderby"]));
  });

  test.each([
    "select age as end from pets where age > 1 order by end",
    "select case when age > 3 then 'old' end as End from pets where age > 1 order by 1",
  ])("reads a query that names a column end: %s", async (query) => {
    const result = await run(query, { inspect: true });
    expect(result.status).toBe("ok");
    expect(result.constructs).toEqual(expect.arrayContaining(["where", "orderby"]));
  });

  test("lists the clauses the query uses, ignoring text in strings", async () => {
    const result = await run("select 'where' from a left join b on a.id = b.id order by 1", { inspect: true });
    expect(result.constructs).toEqual(expect.arrayContaining(["select", "LEFT JOIN", "orderby"]));
    expect(result.constructs).not.toContain("where");
    expect(result.constructs).not.toContain("limit");
  });
});
