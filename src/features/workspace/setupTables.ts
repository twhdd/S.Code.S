import type { RunResult } from "../../runner/protocol";
import type { NamedTable, Outcome } from "./Output";

/** Lists the tables that a lesson's setup.sql creates. */
const LIST_TABLES = "select name from sqlite_master where type = 'table' and name not like 'sqlite_%' order by name;";
const quoteName = (name: string) => `"${name.replace(/"/g, '""')}"`;

/** Reads each table in turn, so the learner sees the data. `run` runs a query over the lesson's setup. */
export async function readSetupTables(run: (query: string) => Promise<RunResult>): Promise<Outcome> {
  const listed = await run(LIST_TABLES);
  if (listed.status !== "ok") return { kind: "run", result: listed };
  const tables: NamedTable[] = [];
  let truncated = listed.truncated;
  for (const [name] of listed.tables?.[0]?.rows ?? []) {
    const result = await run(`select * from ${quoteName(String(name))};`);
    if (result.status !== "ok") return { kind: "run", result };
    truncated ||= result.truncated;
    tables.push({ name: String(name), table: result.tables?.[0] ?? { columns: [], rows: [] } });
  }
  return { kind: "tables", tables, truncated };
}
