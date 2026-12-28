import { Parser } from "node-sql-parser/build/sqlite";
import type { SqlJsStatic } from "sql.js";
import type { Adapter, Job, Outcome, Table } from "../protocol";

const FILE = "query.sql";
export const ROW_LIMIT = 1000;
const CLAUSES = ["where", "groupby", "having", "orderby", "distinct"];
/** Names SQLite accepts but the parser does not. Comments and quoted text are matched so they stay as they are. */
const KEPT = /(--[^\n]*|\/\*[\s\S]*?\*\/|'[^']*'|"[^"]*")/.source;
const AWKWARD = /\b(?:count|read|show|call)\b(?!\s*\()/.source;
/** Valid in SQLite but unknown to the parser, and no check asks about it. */
const NULLS = /\bnulls\s+(?:first|last)\b/.source;

/** `end` closes a CASE, so in a query that has one only `AS end` is surely a name. */
function quoteAwkward(source: string) {
  const end = /\bcase\b/i.test(source) ? /(?<=\bas\s+)end\b/.source : /\bend\b/.source;
  return source.replace(
    new RegExp(`${KEPT}|(${NULLS})|${AWKWARD}|${end}`, "gi"),
    // Blanked rather than removed, so that error positions do not move.
    (match, kept: string | undefined, nulls: string | undefined) => kept ?? (nulls ? match.replace(/\S/g, " ") : `"${match}"`),
  );
}

function constructsIn(node: unknown, found: Set<string>): Set<string> {
  if (Array.isArray(node)) node.forEach((child) => constructsIn(child, found));
  else if (node && typeof node === "object") {
    const record = node as Record<string, unknown> & { limit?: { value?: unknown[] } };
    if (typeof record.type === "string") found.add(record.type);
    if (typeof record.join === "string") found.add(record.join);
    CLAUSES.filter((clause) => record[clause]).forEach((clause) => found.add(clause));
    if (record.limit?.value?.length) found.add("limit");
    Object.values(record).forEach((child) => constructsIn(child, found));
  }
  return found;
}

function failed(status: "error" | "compile-error", message: string, line = 1): Outcome {
  return { status, diagnostics: [{ file: FILE, line, severity: "error", message }] };
}

function parse(source: string) {
  const astify = (text: string) => new Parser().astify(text, { database: "sqlite" });
  try {
    return astify(source);
  } catch {
    return astify(quoteAwkward(source));
  }
}

function inspect(source: string): Outcome {
  try {
    const tree = parse(source);
    return { status: "ok", diagnostics: [], constructs: [...constructsIn(tree, new Set())] };
  } catch (error) {
    const { message, location } = error as Error & { location?: { start: { line: number } } };
    return failed("compile-error", message, location?.start.line);
  }
}

export function createSql(SQL: SqlJsStatic): Adapter {
  return {
    async execute(job: Job, write) {
      const query = job.files[FILE] ?? "";
      if (job.inspect) return inspect(query);

      const database = new SQL.Database();
      const tables: Table[] = [];
      let truncated = false;
      try {
        database.exec(job.files["setup.sql"] ?? "");
        for (const statement of database.iterateStatements(query)) {
          const columns = statement.getColumnNames();
          const rows: unknown[][] = [];
          while (statement.step()) {
            if (rows.length === ROW_LIMIT) {
              truncated = true;
              break;
            }
            rows.push(statement.get());
          }
          if (columns.length) tables.push({ columns, rows });
        }
        return { status: "ok", diagnostics: [], tables, truncated };
      } catch (error) {
        const { message } = error as Error;
        write("stderr", `${message}\n`);
        return { ...failed("error", message), tables };
      } finally {
        database.close();
      }
    },
  };
}
