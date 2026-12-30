import type { Files, Job, Language, RunResult, Diagnostic } from "./protocol";

type Base = { id: string; message: string; hint?: string };

export type Check = Base &
  (
    | { type: "output"; stdin?: string; expected: string; whitespace?: "exact" | "trim" | "ignore" }
    | { type: "call"; function: string; args: unknown[]; expected: unknown }
    /** `result` counts the queries from 1; without it the last one is compared. */
    | { type: "query"; rows: unknown[][]; ordered: boolean; result?: number }
    | {
        type: "dom";
        selector: string;
        count?: number;
        text?: string;
        attribute?: string;
        style?: string;
        /** What the attribute or computed style must equal. */
        value?: string;
      }
    | { type: "source"; construct: string; forbidden?: boolean }
  );

export type CheckType = Check["type"];

/** Timeouts in one run of checks before the program is judged unable to finish. */
const TIMEOUTS_BEFORE_GIVING_UP = 2;

export type CheckReport = {
  passed: boolean;
  results: { id: string; passed: boolean; message: string; hint?: string }[];
  diagnostics: Diagnostic[];
  /** The learner stopped the run, so this is not an attempt. */
  stopped?: boolean;
};

const SUPPORTED: Record<Language, CheckType[]> = {
  python: ["output", "call", "source"],
  javascript: ["output", "call", "source"],
  sql: ["query", "source"],
  web: ["dom", "source"],
  java: ["output"],
  cpp: ["output"],
  c: ["output"],
  csharp: ["output"],
};

function sameValue(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (!a || !b || typeof a !== "object" || typeof b !== "object") return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const keys = Object.keys(a);
  const other = b as Record<string, unknown>;
  return (
    keys.length === Object.keys(b).length &&
    keys.every((key) => key in other && sameValue((a as Record<string, unknown>)[key], other[key]))
  );
}

function tidy(text: string, rule: "exact" | "trim" | "ignore") {
  if (rule === "exact") return text;
  if (rule === "ignore") return text.replace(/\s+/g, "");
  // Indentation can be the point of an exercise, so only whole blank lines go from the start.
  return text.replace(/[ \t\r]+$/gm, "").replace(/^\n+/, "").trimEnd();
}

/** `pageChecks` are all asked for together, so one page load answers them. */
function jobFor(check: Check, language: Language, files: Files, pageChecks: Check[]): Job {
  const job: Job = { language, files, stdin: "" };
  if (check.type === "output") return { ...job, stdin: check.stdin ?? "" };
  if (check.type === "call") return { ...job, call: { function: check.function, args: check.args } };
  if (check.type === "source") return { ...job, inspect: true };
  if (check.type === "dom") {
    const query = pageChecks.flatMap((item) =>
      item.type === "dom" ? [{ selector: item.selector, attribute: item.attribute, style: item.style }] : [],
    );
    return { ...job, query };
  }
  return job;
}

type Element = { count: number; text: string; attribute: string | null; style: string | null };

function holds(check: Check, result: RunResult, pageChecks: Check[]): boolean {
  switch (check.type) {
    case "output": {
      const rule = check.whitespace ?? "trim";
      return tidy(result.stdout, rule) === tidy(check.expected, rule);
    }
    case "call":
      return sameValue(result.value, check.expected);
    case "query": {
      const rows = result.tables?.at(check.result ? check.result - 1 : -1)?.rows;
      if (!rows) return false;
      const order = (list: unknown[][]) => (check.ordered ? list : list.map((row) => JSON.stringify(row)).sort());
      return sameValue(order(rows), order(check.rows));
    }
    case "dom": {
      const element = (result.value as Element[] | undefined)?.[pageChecks.indexOf(check)];
      if (!element) return false;
      if (check.count === undefined ? element.count === 0 : element.count !== check.count) return false;
      if (check.text !== undefined && !element.text.includes(check.text)) return false;
      if (check.value === undefined) return true;
      return (check.attribute ? element.attribute : element.style) === check.value;
    }
    case "source":
      return Boolean(result.constructs?.includes(check.construct)) !== Boolean(check.forbidden);
  }
}

export async function runChecks(
  run: (job: Job) => Promise<RunResult>,
  { language, files, checks }: { language: Language; files: Files; checks: Check[] },
): Promise<CheckReport> {
  const unsupported = checks.find((check) => !SUPPORTED[language].includes(check.type));
  if (unsupported) throw new Error(`${language} does not support the "${unsupported.type}" check.`);

  const vague = checks.find((check) => check.type === "dom" && check.value !== undefined && !check.attribute && !check.style);
  if (vague) throw new Error(`Check "${vague.id}" gives a value but names no attribute or style.`);

  const runs = new Map<string, RunResult>();
  const results: CheckReport["results"] = [];
  let diagnostics: Diagnostic[] = [];

  // A program that cannot compile will not do better on another check. A timeout may depend on that
  // check's input, so it takes a second one before the rest are skipped.
  let hopeless: RunResult | undefined;
  let timeouts = 0;

  const pageChecks = checks.filter((check) => check.type === "dom");
  for (const check of checks) {
    const job = jobFor(check, language, files, pageChecks);
    const key = JSON.stringify(job);
    const cached = runs.has(key);
    const skipped = !job.inspect && !cached ? hopeless : undefined;
    const result = runs.get(key) ?? skipped ?? (await run(job));
    if (result.status === "stopped") return { passed: false, stopped: true, results: [], diagnostics };
    if (!skipped) runs.set(key, result);
    if (!job.inspect && !skipped && !cached) {
      if (result.status === "timeout") timeouts += 1;
      if (result.status === "compile-error" || timeouts >= TIMEOUTS_BEFORE_GIVING_UP) hopeless = result;
    }
    if (!diagnostics.length) diagnostics = result.diagnostics;
    const passed = result.status === "ok" && holds(check, result, pageChecks);
    results.push(
      passed
        ? { id: check.id, passed, message: "Passed" }
        : {
            id: check.id,
            passed,
            message: check.message,
            hint:
              result.status !== "timeout"
                ? check.hint
                : skipped
                  ? "This check was not run, because your program ran too long on an earlier one."
                  : "Your program ran too long. Look for a loop that never ends.",
          },
    );
  }
  return { passed: results.every((result) => result.passed), results, diagnostics };
}
