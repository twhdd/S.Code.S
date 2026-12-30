import type { CheckReport } from "../../runner/checks";
import type { Diagnostic, Files, Language, RunResult, Table } from "../../runner/protocol";
import { ACHIEVEMENTS } from "../../storage/rules";
import type { RewardSummary } from "../../storage/store";

export type NamedTable = { name: string; table: Table };

export type Outcome =
  | { kind: "idle" }
  | { kind: "busy" }
  | { kind: "run"; result: RunResult }
  /** The tables a lesson starts with, for SQL. */
  | { kind: "tables"; tables: NamedTable[]; truncated?: boolean }
  /** `code` is what was checked. `finished` and `unrecorded` belong to projects. */
  | { kind: "check"; report: CheckReport; reward?: RewardSummary; code?: Files; finished?: boolean; unrecorded?: boolean }
  | { kind: "unavailable"; message: string };

const IDLE_TEXT: Partial<Record<Language, string>> = {
  sql: "Run your query to see the rows it returns.",
  web: "Press Run to see your page. What it logs appears here.",
  java: "Run your program to see what it prints. Java needs a JDK on this PC.",
};

const CUT_TEXT = "Only the start of the output is shown.";

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;

function ResultTable({ caption, table }: { caption: string; table: Table }) {
  return (
    // Quiet for live regions: a long result is not read out row by row.
    <div
      role="region"
      aria-label={caption}
      aria-live="off"
      tabIndex={0}
      className="mt-3 max-h-80 overflow-auto rounded-panel border border-line"
    >
      <table className="w-full border-collapse text-left font-mono text-sm">
        <caption className="sticky top-0 bg-panel px-2 py-1 text-left font-bold">{caption}</caption>
        <thead>
          <tr>
            {table.columns.map((column, index) => (
              <th key={index} scope="col" className="border-b border-line px-2 py-1 font-bold">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.length === 0 && (
            <tr>
              <td colSpan={table.columns.length} className="px-2 py-1 text-ink-muted">
                No rows.
              </td>
            </tr>
          )}
          {table.rows.map((row, rowIndex) => (
            <tr key={rowIndex}>
              {row.map((cell, cellIndex) => (
                <td key={cellIndex} className="border-b border-line px-2 py-1 align-top">
                  {cell === null ? <span className="italic text-ink-muted">NULL</span> : String(cell)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Tables({ tables, caption }: { tables: NamedTable[]; caption: (index: number) => string }) {
  if (!tables.length) return <p>This lesson&apos;s data has no tables.</p>;
  const rows = tables.reduce((sum, { table }) => sum + table.rows.length, 0);
  return (
    <>
      <p className="mt-3 text-sm text-ink-muted">
        {plural(tables.length, "table")}, {plural(rows, "row")}
      </p>
      {tables.map((item, index) => (
        <ResultTable key={index} caption={caption(index)} table={item.table} />
      ))}
    </>
  );
}

/** A web page has several files, so a line number alone does not say where. */
const where = (item: Diagnostic, language: Language) =>
  language === "web" ? `${item.file}, line ${item.line}` : `Line ${item.line}`;

type Props = {
  outcome: Outcome;
  language: Language;
  passedTitle: string;
  busyText: string;
};

export function Output({ outcome, language, passedTitle, busyText }: Props) {
  if (outcome.kind === "idle") {
    return <p className="text-ink-muted">{IDLE_TEXT[language] ?? "Run your program to see what it prints."}</p>;
  }
  if (outcome.kind === "busy") return <p>{busyText}</p>;
  if (outcome.kind === "unavailable") {
    return <p role="alert">{outcome.message} Your code is kept. Try again.</p>;
  }
  if (outcome.kind === "tables") {
    return (
      <>
        <Tables tables={outcome.tables} caption={(index) => outcome.tables[index].name} />
        {outcome.truncated && <p>{CUT_TEXT}</p>}
      </>
    );
  }
  if (outcome.kind === "check") {
    const { passed, results, diagnostics, stopped } = outcome.report;
    if (stopped) return <p>Stopped before the checks finished.</p>;
    return (
      <>
        <p className={`font-bold ${passed ? "text-pass" : "text-fail"}`}>
          {passed ? `✓ ${passedTitle}` : "✗ Not yet"}
        </p>
        {outcome.unrecorded && <p role="alert">This could not be recorded as done, because saving is not working.</p>}
        {!!outcome.reward?.gained && <p>+{outcome.reward.gained} XP</p>}
        {outcome.reward?.unlocked.map((slug) => (
          <p key={slug}>Achievement unlocked: {ACHIEVEMENTS.find((item) => item.slug === slug)?.title}</p>
        ))}
        {diagnostics.map((item) => (
          <p key={`${item.file}:${item.line}:${item.message}`} className="font-mono text-sm">
            {where(item, language)}: {item.message}
          </p>
        ))}
        <ul className="mt-2 space-y-2">
          {results.map((result) => (
            <li key={result.id}>
              <span className={result.passed ? "text-pass" : "text-fail"}>{result.passed ? "✓" : "✗"}</span>{" "}
              {result.passed ? "Check passed" : result.message}
              {!result.passed && result.hint && <p className="text-ink-muted">{result.hint}</p>}
            </li>
          ))}
        </ul>
      </>
    );
  }
  const isSql = language === "sql";
  const { status, stdout, stderr, diagnostics, truncated, tables = [] } = outcome.result;
  return (
    <>
      {tables.length > 0 && (
        <Tables tables={tables.map((table) => ({ name: "", table }))} caption={(index) => `Result ${index + 1} of ${tables.length}`} />
      )}
      <pre tabIndex={0} className="overflow-x-auto whitespace-pre-wrap font-mono text-sm">
        {stdout}
        <span className="text-fail">{stderr}</span>
      </pre>
      {/* A SQL error is already in stderr, so its line number would only repeat it. */}
      {!isSql &&
        diagnostics.map((item) => (
          <p key={`${item.file}:${item.line}:${item.message}`} className="font-mono text-sm text-fail">
            {where(item, language)}: {item.message}
          </p>
        ))}
      {status === "stopped" && <p>Stopped.</p>}
      {status === "timeout" && <p>Stopped after running too long. Look for a loop that never ends.</p>}
      {status === "ok" && !stdout && !stderr && !tables.length && language !== "web" && (
        <p className="text-ink-muted">
          {isSql ? "The query ran but returned no table to show." : "The program printed nothing."}
        </p>
      )}
      {truncated && <p>{CUT_TEXT}</p>}
    </>
  );
}
