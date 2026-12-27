import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, test } from "vitest";
import type { Language, RunResult } from "../../runner/protocol";
import { Output, type Outcome } from "./Output";

const BASE: RunResult = { status: "ok", stdout: "", stderr: "", diagnostics: [], truncated: false, durationMs: 0 };
const ran = (overrides: Partial<RunResult>): Outcome => ({ kind: "run", result: { ...BASE, ...overrides } });

function render(outcome: Outcome, language: Language = "sql") {
  return renderToStaticMarkup(
    <Output outcome={outcome} language={language} passedTitle="Lesson passed" busyText="Working." />,
  );
}

const cellsOf = (html: string) => [...html.matchAll(/<td[^>]*>(.*?)<\/td>/g)].map((match) => match[1]);

describe("SQL results", () => {
  test("show each table with its column headers and rows", () => {
    const html = render(ran({ tables: [{ columns: ["name", "age"], rows: [["Rex", 3]] }] }));
    expect(html).toMatch(/<th[^>]*scope="col"[^>]*>name<\/th>/);
    expect(html).toMatch(/<th[^>]*scope="col"[^>]*>age<\/th>/);
    expect(cellsOf(html)).toEqual(["Rex", "3"]);
  });

  test("keep a table with no rows, saying so under its headers", () => {
    const html = render(ran({ tables: [{ columns: ["name"], rows: [] }] }));
    expect(html).toMatch(/<th[^>]*scope="col"[^>]*>name<\/th>/);
    expect(html).toContain("No rows.");
  });

  test("keep both headers when two columns share a name", () => {
    const html = render(ran({ tables: [{ columns: ["id", "id"], rows: [[1, 2]] }] }));
    expect(html.match(/<th[^>]*scope="col"[^>]*>id<\/th>/g)).toHaveLength(2);
  });

  test("show NULL visibly, and keep the text 'NULL' distinct from a missing value", () => {
    const html = render(ran({ tables: [{ columns: ["a", "b"], rows: [[null, "NULL"]] }] }));
    expect(html).toMatch(/<span[^>]*>NULL<\/span>/);
    expect(cellsOf(html)).toEqual(['<span class="italic text-ink-muted">NULL</span>', "NULL"]);
  });

  test("still show the tables from earlier statements when a later one fails", () => {
    const html = render(
      ran({
        status: "error",
        stderr: "no such table: nowhere\n",
        diagnostics: [{ file: "query.sql", line: 1, severity: "error", message: "no such table: nowhere" }],
        tables: [{ columns: ["n"], rows: [[2]] }],
      }),
    );
    expect(html).toContain("<table");
    expect(html).toContain("no such table: nowhere");
  });

  test("do not repeat an SQL error as a line diagnostic, since stderr already shows it", () => {
    const html = render(
      ran({
        status: "error",
        stderr: "no such table: nowhere\n",
        diagnostics: [{ file: "query.sql", line: 1, severity: "error", message: "no such table: nowhere" }],
      }),
    );
    expect(html).not.toContain("Line 1:");
  });

  test("say the query returned no table, not that nothing was printed", () => {
    const html = render(ran({ tables: [] }));
    expect(html).toContain("returned no table");
    expect(html).not.toContain("printed nothing");
  });

  test("do not say nothing was printed when a table is shown", () => {
    const html = render(ran({ tables: [{ columns: ["n"], rows: [[1]] }] }));
    expect(html).not.toContain("printed nothing");
  });

  test("summarise how many tables and rows there are, for screen readers", () => {
    const html = render(
      ran({
        tables: [
          { columns: ["a"], rows: [[1], [2]] },
          { columns: ["b"], rows: [[3]] },
        ],
      }),
    );
    expect(html).toContain("2 tables, 3 rows");
  });

  test("label each table and keep its scrolling area reachable and quiet for live regions", () => {
    const html = render(ran({ tables: [{ columns: ["a"], rows: [[1]] }] }));
    expect(html).toContain('role="region"');
    expect(html).toContain('aria-label="Result 1 of 1"');
    expect(html).toContain('aria-live="off"');
    expect(html).toMatch(/tabindex="0"/);
  });

  test("show the tables a lesson starts with, named by their table name", () => {
    const html = render({
      kind: "tables",
      tables: [{ name: "pets", table: { columns: ["name"], rows: [["Rex"]] } }],
    });
    expect(html).toContain("<caption");
    expect(html).toContain(">pets</caption>");
    expect(cellsOf(html)).toEqual(["Rex"]);
  });

  test("say when a starting table's rows were cut", () => {
    const tables = [{ name: "big", table: { columns: ["n"], rows: [[1]] } }];
    expect(render({ kind: "tables", tables, truncated: true })).toContain("Only the start of the output is shown.");
    expect(render({ kind: "tables", tables, truncated: false })).not.toContain("Only the start");
  });

  test("say so when a lesson starts with no tables", () => {
    const html = render({ kind: "tables", tables: [] });
    expect(html).toContain("no tables");
  });

  test("describe the idle state in terms of a query", () => {
    expect(render({ kind: "idle" })).toContain("Run your query to see the rows it returns.");
  });
});

describe("other languages", () => {
  test("keep the program's idle text", () => {
    expect(render({ kind: "idle" }, "python")).toContain("Run your program to see what it prints.");
  });

  test("keep 'printed nothing' for a program with no output", () => {
    expect(render(ran({}), "python")).toContain("The program printed nothing.");
  });

  test("show a program's printed text", () => {
    expect(render(ran({ stdout: "hi\n" }), "python")).toContain("hi");
  });
});
