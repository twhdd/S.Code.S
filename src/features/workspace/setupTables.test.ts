import initSqlJs from "sql.js";
import { beforeAll, describe, expect, test } from "vitest";
import { createSql, ROW_LIMIT } from "../../runner/adapters/sql";
import type { RunResult } from "../../runner/protocol";
import { readSetupTables } from "./setupTables";

let SQL: Awaited<ReturnType<typeof initSqlJs>>;
beforeAll(async () => {
  SQL = await initSqlJs();
});

/** Runs a query over `setup` with the adapter the app uses. */
const over = (setup: string) => async (query: string): Promise<RunResult> => {
  const outcome = await createSql(SQL).execute(
    { language: "sql", files: { "setup.sql": setup, "query.sql": query }, stdin: "" },
    () => {},
  );
  return { ...outcome, stdout: "", stderr: "", truncated: outcome.truncated ?? false, durationMs: 0 };
};

describe("reading a lesson's starting tables", () => {
  test("returns every table by name, in name order, with its rows", async () => {
    const setup = "create table b(n int); create table a(n int); insert into a values (1); create view v as select 1;";
    expect(await readSetupTables(over(setup))).toEqual({
      kind: "tables",
      truncated: false,
      tables: [
        { name: "a", table: { columns: ["n"], rows: [[1]] } },
        { name: "b", table: { columns: ["n"], rows: [] } },
      ],
    });
  });

  test("reads a table whose name needs quoting", async () => {
    const setup = 'create table "order ""new"""(n int); insert into "order ""new""" values (7);';
    const outcome = await readSetupTables(over(setup));
    expect(outcome).toMatchObject({ tables: [{ name: 'order "new"', table: { rows: [[7]] } }] });
  });

  test("says when a table's rows were cut", async () => {
    const setup = `create table big(n int);
      with recursive c(n) as (select 1 union all select n + 1 from c where n <= ${ROW_LIMIT}) insert into big select n from c;`;
    expect(await readSetupTables(over(setup))).toMatchObject({ kind: "tables", truncated: true });
  });

  test("returns the failed run when the setup does not run", async () => {
    expect(await readSetupTables(over("create nonsense;"))).toMatchObject({ kind: "run", result: { status: "error" } });
  });

  test("stops at the first table that cannot be read", async () => {
    let calls = 0;
    const ok = over("create table a(n int); create table b(n int);");
    const outcome = await readSetupTables(async (query) =>
      ++calls === 1 ? ok(query) : { ...(await ok(query)), status: "stopped" },
    );
    expect(outcome).toMatchObject({ kind: "run", result: { status: "stopped" } });
    expect(calls).toBe(2);
  });
});
