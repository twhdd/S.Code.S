"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import type { Check, CheckReport } from "../../runner/checks";
import { mainFile, type Files, type Language, type RunResult } from "../../runner/protocol";
import { progress } from "../../storage/app";
import { ACHIEVEMENTS } from "../../storage/rules";
import type { RewardSummary } from "../../storage/store";
import { CodeEditor, EditorPlaceholder } from "./CodeEditor";
import { Comparison, ReviewForm } from "./ProjectReview";
import { useSavedCode } from "./useSavedCode";
import { getRunner, resetRunner, stopRunner } from "./runner";

const TABS = ["Lesson", "Code", "Result"] as const;
type Tab = (typeof TABS)[number];

type Outcome =
  | { kind: "idle" }
  | { kind: "busy" }
  | { kind: "run"; result: RunResult }
  /** `code` is what was checked. `finished` and `unrecorded` belong to projects. */
  | { kind: "check"; report: CheckReport; reward?: RewardSummary; code?: string; finished?: boolean; unrecorded?: boolean }
  | { kind: "unavailable"; message: string };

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

function Output({ outcome, passedTitle, busyText }: { outcome: Outcome; passedTitle: string; busyText: string }) {
  if (outcome.kind === "idle") return <p className="text-ink-muted">Run your program to see what it prints.</p>;
  if (outcome.kind === "busy") return <p>{busyText}</p>;
  if (outcome.kind === "unavailable") {
    return <p role="alert">{outcome.message} Your code is kept. Try again.</p>;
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
          <p key={`${item.line}:${item.message}`} className="font-mono text-sm">
            Line {item.line}: {item.message}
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
  const { status, stdout, stderr, diagnostics, truncated } = outcome.result;
  return (
    <>
      <pre tabIndex={0} className="overflow-x-auto whitespace-pre-wrap font-mono text-sm">
        {stdout}
        <span className="text-fail">{stderr}</span>
      </pre>
      {diagnostics.map((item) => (
        <p key={`${item.line}:${item.message}`} className="font-mono text-sm text-fail">
          Line {item.line}: {item.message}
        </p>
      ))}
      {status === "stopped" && <p>Stopped.</p>}
      {status === "timeout" && <p>Stopped after running too long. Look for a loop that never ends.</p>}
      {status === "ok" && !stdout && !stderr && <p className="text-ink-muted">The program printed nothing.</p>}
      {truncated && <p>Only the start of the output is shown.</p>}
    </>
  );
}

/** What the result panel says while a language that is slow to start is working. */
const BUSY_TEXT: Partial<Record<Language, string>> = {
  python: "Working. Python takes a moment to start the first time.",
  cpp: "Compiling. C++ takes a moment to start the first time.",
};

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
            <label className="mt-3 block text-sm font-bold">
              Program input
              <textarea
                rows={2}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                className="mt-1 block w-full rounded-panel border border-line bg-panel p-2 font-mono font-normal"
              />
            </label>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="quiet" onClick={run} disabled={busy || saved.code === null}>
              Run
            </Button>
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
