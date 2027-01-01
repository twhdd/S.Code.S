"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import type { Check, CheckReport } from "../../runner/checks";
import { canRunHere, type Choice } from "../../runner/choice";
import { mainFile, type Files, type Language } from "../../runner/protocol";
import { progress } from "../../storage/app";
import { MAX_FILE_LENGTH } from "../../storage/schema";
import { CodeEditor, EditorPlaceholder } from "./CodeEditor";
import { Output, type Outcome } from "./Output";
import { Comparison, ReviewForm } from "./ProjectReview";
import { editableFiles, sameFiles } from "./savedFiles";
import { arrowKeys, FileTabs, filePanel } from "./FileTabs";
import { RunnerNotice } from "./RunnerNotice";
import { choiceFor, getPreview, removePreview, resetRunner, runnerFor, stopRunner, warmRunner } from "./runner";
import { readSetupTables } from "./setupTables";
import { useSavedCode } from "./useSavedCode";

const TABS = ["Lesson", "Code", "Result"] as const;
type Tab = (typeof TABS)[number];

type Props = {
  course: string;
  language: Language;
  lesson: string;
  starter: Files;
  checks: Check[];
  /** The page's main heading, repeated for the phone views that hide the lesson. */
  title: string;
  next: { href: string; label: string };
  children: ReactNode;
  /** What a first pass pays, when it is not a lesson. */
  xp?: number;
  /** A project passes only once its review is finished, and then shows the sample solution. */
  project?: { review: string[]; solution: Files };
};

/** What the result panel says while a language that is slow to start is working. */
const BUSY_TEXT: Partial<Record<Language, string>> = {
  python: "Working. Python takes a moment to start the first time.",
  c: "Compiling. C takes a moment to start the first time.",
  cpp: "Compiling. C++ takes a moment to start the first time.",
  csharp: "Compiling. C# takes a moment to start the first time.",
  java: "Compiling. Java takes a moment to start the first time.",
};

/** What the editor calls each kind of file in a web lesson. */
const EDITOR_LANGUAGE: Record<string, string> = { html: "html", css: "css", js: "javascript" };

const SAVE_TEXT = {
  untouched: "",
  saving: "Saving…",
  saved: "Saved on this device",
  off: "This browser is blocking or out of storage, so your work is not being saved.",
  unopened: "Your saved code could not be opened, so changes are not being saved. Copy anything you want to keep, then reload.",
  conflict: "Newer code for this lesson was saved elsewhere, so your changes here are not saved. Copy anything you want to keep, then reload.",
  toolarge: `This file is over ${MAX_FILE_LENGTH.toLocaleString("en-GB")} characters, so it cannot be saved. Shorten it to keep saving.`,
};

export function Workspace({ course, language, lesson, starter, checks, title, next, children, xp, project }: Props) {
  const web = language === "web";
  const own = useMemo(() => editableFiles(language, starter), [language, starter]);
  const names = Object.keys(own);
  const [file, setFile] = useState(names[0]);
  const saved = useSavedCode(course, lesson, own);
  const code = saved.code ?? own;
  const previewHost = useRef<HTMLDivElement>(null);
  const [previewed, setPreviewed] = useState(false);
  const [input, setInput] = useState("");
  const [tab, setTab] = useState<Tab>("Lesson");
  const [outcome, setOutcome] = useState<Outcome>({ kind: "idle" });
  const busy = outcome.kind === "busy";
  const showsSetupTables = language === "sql" && starter["setup.sql"] !== undefined;
  const [choice, setChoice] = useState<Choice | null>(null);
  const warmed = useRef(false);
  // Java runs only with the PC's JDK: until one is usable, Run and Submit stay off.
  const runnable = canRunHere(language, choice);

  // Leaving the lesson ends anything still running.
  useEffect(
    () => () => {
      stopRunner();
      removePreview();
    },
    [],
  );

  // Which runner this language uses, looked up as the lesson opens.
  useEffect(() => {
    let current = true;
    void choiceFor(language).then((found) => current && setChoice(found));
    return () => {
      current = false;
    };
  }, [language]);

  // Disabling or removing the button that had focus drops it to the page, so it is put back on
  // the button that started the work, or on the result when a project's review is gone.
  const pressed = useRef<HTMLElement | null>(null);
  const results = useRef<HTMLElement>(null);
  useEffect(() => {
    if (outcome.kind === "busy") return;
    if (document.activeElement === document.body) {
      if (outcome.kind === "check" && outcome.finished) results.current?.focus();
      // The learner may have scrolled away while it ran.
      else pressed.current?.focus({ preventScroll: true });
    }
    pressed.current = null;
  }, [outcome]);

  async function start(work: () => Promise<Outcome>) {
    pressed.current = document.activeElement instanceof HTMLButtonElement ? document.activeElement : null;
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

  // The first real edit starts the language's runtime, so a Run after it does not wait for the load. Restoring saved code does not edit.
  const edit = (changed: Files) => {
    if (!warmed.current) {
      warmed.current = true;
      void warmRunner(language);
    }
    saved.edit(changed);
  };
  const files = { ...starter, ...code };
  const show = () => {
    setPreviewed(true);
    return getPreview(previewHost.current!).run({ language, files });
  };
  const run = () =>
    start(async () => ({
      kind: "run",
      result: web ? await show() : await (await runnerFor(language)).run({ language, files, stdin: input }),
    }));
  const showTables = () =>
    start(() =>
      readSetupTables(async (query) =>
        (await runnerFor(language)).run({ language, files: { ...starter, [mainFile(language)]: query }, stdin: "" }),
      ),
    );
  /** Nothing comes back when it could not be saved. */
  async function record(report: CheckReport) {
    try {
      const reward = await progress.recordAttempt(course, lesson, report, xp);
      if (report.passed) {
        saved.setPassed(true);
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
      // The page on show is brought up to date with what is being checked. It does not decide anything.
      if (web) show().catch((error) => console.warn("The preview could not be shown.", error));
      const report = await (await runnerFor(language)).check({ language, files, checks });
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
    const question = names.length > 1 ? "all your files with the starter files" : "your code with the starter code";
    if (window.confirm(`Replace ${question}?`)) saved.reset();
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
      <div role="tablist" aria-label="Lesson parts" onKeyDown={arrowKeys(TABS, tab, setTab, (name) => `tab-${name}`)} className="mb-3 flex gap-2 md:hidden">
        {TABS.map((name) => (
          <Button
            key={name}
            role="tab"
            id={`tab-${name}`}
            aria-selected={tab === name}
            aria-controls={`panel-${name}`}
            tabIndex={tab === name ? 0 : -1}
            variant={tab === name ? "primary" : "quiet"}
            className="flex-1"
            onClick={() => setTab(name)}
          >
            {name}
          </Button>
        ))}
      </div>
      {tab !== "Lesson" && <h1 className="sr-only md:hidden">{title}</h1>}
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
            {web && <FileTabs files={names} selected={file} onSelect={setFile} />}
            {saved.code === null ? (
              <EditorPlaceholder />
            ) : (
              // Every file keeps its own editor, so switching tabs keeps its undo history.
              names.map((name) => (
                <div key={name} {...(web && filePanel(name, file))}>
                  <CodeEditor
                    key={saved.revision}
                    value={code[name]}
                    onChange={(text) => edit({ [name]: text })}
                    language={web ? (EDITOR_LANGUAGE[name.split(".").pop()!] ?? "plaintext") : language}
                    label={web ? `${name} code` : "Code"}
                  />
                </div>
              ))
            )}
            {language !== "sql" && !web && (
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
          <RunnerNotice language={language} choice={choice} onChange={setChoice} />
          <div className="flex flex-wrap gap-2">
            <Button variant="quiet" onClick={run} disabled={busy || saved.code === null || !runnable}>
              Run
            </Button>
            {showsSetupTables && (
              <Button variant="quiet" onClick={showTables} disabled={busy || saved.code === null}>
                Show tables
              </Button>
            )}
            <Button variant="quiet" onClick={() => stopRunner()} disabled={!busy}>
              Stop
            </Button>
            <Button onClick={submit} disabled={busy || saved.code === null || !runnable}>
              Submit
            </Button>
            <Link href={next.href} className="ml-auto inline-flex min-h-11 items-center font-bold text-accent underline">
              {next.label}
            </Link>
          </div>
          <div {...panel("Result")}>
            {web && (
              <section aria-label="Page preview" className="mb-4">
                <h2 className="mb-1 text-sm font-bold">Your page</h2>
                {!previewed && <p className="text-sm text-ink-muted">Press Run to see your page.</p>}
                <div ref={previewHost} />
              </section>
            )}
            <section ref={results} tabIndex={-1} aria-label="Output" aria-live="polite" className="rounded-panel border border-line bg-panel p-4">
              <Output
                outcome={outcome}
                language={language}
                passedTitle={passedTitle}
                busyText={BUSY_TEXT[language] ?? "Working."}
              />
              {toReview &&
                (sameFiles(code, toReview.code ?? null) ? (
                  <ReviewForm items={project!.review} onFinish={() => finish(toReview.report)} />
                ) : (
                  <p className="mt-4">Your code has changed since these checks ran. Submit again to finish.</p>
                ))}
            </section>
            {project && done && saved.code !== null && <Comparison code={code} solution={{ ...starter, ...project.solution }} />}
          </div>
        </div>
      </div>
    </div>
  );
}
