"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import type { Check, CheckReport } from "../../runner/checks";
import { mainFile, type Files, type Language } from "../../runner/protocol";
import { progress } from "../../storage/app";
import { CodeEditor, EditorPlaceholder } from "./CodeEditor";
import { Output, type NamedTable, type Outcome } from "./Output";
import { Comparison, ReviewForm } from "./ProjectReview";
import { useSavedCode } from "./useSavedCode";
import { getRunner, resetRunner, stopRunner } from "./runner";

const TABS = ["Lesson", "Code", "Result"] as const;
type Tab = (typeof TABS)[number];

type Props = {
  course: string;
  language: Language;
  lesson: string;
  starter: Files;
  checks: Check[];
  next: { href: string; label: string };
  children: ReactNode;
  /** What a first pass pays, when it is not a lesson. */
  xp?: number;
  /** A project passes only once its review is finished, and then shows the sample solution. */
  project?: { review: string[]; solution: string };
};

/** What the result panel says while a language that is slow to start is working. */
const BUSY_TEXT: Partial<Record<Language, string>> = {
  python: "Working. Python takes a moment to start the first time.",
  cpp: "Compiling. C++ takes a moment to start the first time.",
};

/** Lists the tables that a lesson's setup.sql creates. */
const LIST_TABLES = "select name from sqlite_master where type = 'table' and name not like 'sqlite_%' order by name;";
const quoteName = (name: string) => `"${name.replace(/"/g, '""')}"`;

const SAVE_TEXT = {
  untouched: "",
  saving: "Saving…",
  saved: "Saved on this device",
  off: "This browser is blocking or out of storage, so your work is not being saved.",
  unopened: "Your saved code could not be opened, so changes are not being saved. Copy anything you want to keep, then reload.",
};

export function Workspace({ course, language, lesson, starter, checks, next, children, xp, project }: Props) {
  const FILE = mainFile(language);
  const saved = useSavedCode(course, lesson, FILE, starter[FILE] ?? "");
  const code = saved.code ?? "";
  const [input, setInput] = useState("");
  const [tab, setTab] = useState<Tab>("Lesson");
  const [outcome, setOutcome] = useState<Outcome>({ kind: "idle" });
  const busy = outcome.kind === "busy";
  const showsSetupTables = language === "sql" && starter["setup.sql"] !== undefined;

  // Leaving the lesson ends anything still running.
  useEffect(() => () => void stopRunner(), []);

  async function start(work: () => Promise<Outcome>) {
    setTab("Result");
    setOutcome({ kind: "busy" });
    try {
      setOutcome(await work());
    } catch (error) {
      console.warn("The code could not be run.", error);
      resetRunner();
      setOutcome({ kind: "unavailable", message: (error as Error).message });
    }
  }

  const files = { ...starter, [FILE]: code };
  const run = () =>
    start(async () => ({ kind: "run", result: await getRunner().run({ language, files, stdin: input }) }));
  /** Runs a query over the lesson's setup, not over the learner's code. */
  const runSql = (sql: string) => getRunner().run({ language, files: { ...starter, [FILE]: sql }, stdin: "" });
  /** Reads each table in turn, so the learner sees the data that setup.sql creates. */
  async function showTables(): Promise<Outcome> {
    const listed = await runSql(LIST_TABLES);
    if (listed.status !== "ok") return { kind: "run", result: listed };
    const tables: NamedTable[] = [];
    for (const [name] of listed.tables?.[0]?.rows ?? []) {
      const result = await runSql(`select * from ${quoteName(String(name))};`);
      if (result.status !== "ok") return { kind: "run", result };
      tables.push({ name: String(name), table: result.tables?.[0] ?? { columns: [], rows: [] } });
    }
    return { kind: "tables", tables };
  }
  /** Nothing comes back when it could not be saved. */
  async function record(report: CheckReport) {
    try {
      const reward = await progress.recordAttempt(course, lesson, report, xp);
      if (report.passed) {
        saved.setPassed(true);
        // Asks the browser not to clear progress when space runs short. Not awaited: it may prompt.
        void navigator.storage?.persist?.();
      }
      return reward;
    } catch (error) {
      console.warn("This attempt could not be saved.", error);
      // The message about code that could not be opened says more, so it stays.
      saved.setState((current) => (current === "unopened" ? current : "off"));
    }
  }
  const submit = () =>
    start(async () => {
      void saved.flush();
      const report = await getRunner().check({ language, files, checks });
      if (report.stopped) return { kind: "check", report };
      // A project is not passed until its review is finished, so there is nothing to record yet.
      if (project && report.passed && !saved.passed) return { kind: "check", report, code };
      return { kind: "check", report, reward: await record(report) };
    });
  const finish = async (report: CheckReport) => {
    const reward = await record(report);
    setOutcome({ kind: "check", report, reward, finished: true, unrecorded: !reward });
  };
  // The checks that passed, while the review of exactly that code is still to do.
  const toReview =
    project && !saved.passed && outcome.kind === "check" && outcome.report.passed && !outcome.finished
      ? outcome
      : null;
  const done = saved.passed || (outcome.kind === "check" && outcome.finished);
  // `done` also covers a finish that could not be saved, which must not be called complete.
  const plainTitle = lesson.startsWith("challenges/") ? "Challenge passed" : "Lesson passed";
  const passedTitle = !project ? plainTitle : saved.passed ? "Project complete" : "All checks passed";
  const resetCode = () => {
    if (window.confirm("Replace your code with the starter code?")) saved.reset();
  };

  /** Below 960 px one panel shows at a time. They stay mounted, so nothing is lost. */
  const panel = (name: Tab) => ({
    role: "tabpanel",
    id: `panel-${name}`,
    "aria-labelledby": `tab-${name}`,
    className: tab === name ? "min-w-0" : "min-w-0 max-md:hidden",
  });

  return (
    <div data-workspace>
      <div role="tablist" aria-label="Lesson parts" className="mb-3 flex gap-2 md:hidden">
        {TABS.map((name) => (
          <Button
            key={name}
            role="tab"
            id={`tab-${name}`}
            aria-selected={tab === name}
            aria-controls={`panel-${name}`}
            variant={tab === name ? "primary" : "quiet"}
            className="flex-1"
            onClick={() => setTab(name)}
          >
            {name}
          </Button>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div {...panel("Lesson")}>{children}</div>
        <div className="flex min-w-0 flex-col gap-4">
          <div {...panel("Code")}>
            <div className="mb-2 flex min-h-11 flex-wrap items-center justify-between gap-2 text-sm">
              <p>
                {saved.passed && <span className="mr-3 font-bold text-pass">✓ Passed</span>}
                <span role="status" className="text-ink-muted">
                  {SAVE_TEXT[saved.state]}
                </span>
              </p>
              <Button variant="quiet" onClick={resetCode} disabled={saved.code === null}>
                Reset code
              </Button>
            </div>
            {saved.code === null ? (
              <EditorPlaceholder />
            ) : (
              <CodeEditor key={saved.revision} value={code} onChange={saved.edit} language={language} />
            )}
            {language !== "sql" && (
              <label className="mt-3 block text-sm font-bold">
                Program input
                <textarea
                  rows={2}
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  className="mt-1 block w-full rounded-panel border border-line bg-panel p-2 font-mono font-normal"
                />
              </label>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="quiet" onClick={run} disabled={busy || saved.code === null}>
              Run
            </Button>
            {showsSetupTables && (
              <Button variant="quiet" onClick={() => start(showTables)} disabled={busy || saved.code === null}>
                Show tables
              </Button>
            )}
            <Button variant="quiet" onClick={() => stopRunner()} disabled={!busy}>
              Stop
            </Button>
            <Button onClick={submit} disabled={busy || saved.code === null}>
              Submit
            </Button>
            <Link href={next.href} className="ml-auto inline-flex min-h-11 items-center font-bold text-accent underline">
              {next.label}
            </Link>
          </div>
          <div {...panel("Result")}>
            <section aria-label="Output" aria-live="polite" className="rounded-panel border border-line bg-panel p-4">
              <Output
                outcome={outcome}
                language={language}
                passedTitle={passedTitle}
                busyText={BUSY_TEXT[language] ?? "Working."}
              />
              {toReview &&
                (toReview.code === code ? (
                  <ReviewForm items={project!.review} onFinish={() => finish(toReview.report)} />
                ) : (
                  <p className="mt-4">Your code has changed since these checks ran. Submit again to finish.</p>
                ))}
            </section>
            {project && done && saved.code !== null && <Comparison code={code} solution={project.solution} />}
          </div>
        </div>
      </div>
    </div>
  );
}
