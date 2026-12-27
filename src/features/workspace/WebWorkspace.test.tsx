import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, test } from "vitest";
import type { Language, RunResult } from "../../runner/protocol";
import { Output, type Outcome } from "./Output";
import { Comparison } from "./ProjectReview";
import { Workspace } from "./Workspace";

const STARTER = { "script.js": "", "style.css": "", "index.html": "<h1></h1>" };

const render = (language: Language, starter: Record<string, string>) =>
  renderToStaticMarkup(
    <Workspace course="c" language={language} lesson="l" starter={starter} checks={[]} title="A lesson" next={{ href: "/", label: "Next" }}>
      <p>Lesson text</p>
    </Workspace>,
  );

const fileTabs = (html: string) => [...html.matchAll(/<button[^>]*id="file-tab-[^"]*"[^>]*>/g)].map((match) => match[0]);

describe("web lessons", () => {
  const html = render("web", STARTER);

  test("give each file a tab, the page first and selected", () => {
    const tabs = fileTabs(html);
    expect(tabs.map((tab) => tab.match(/id="file-tab-([^"]*)"/)![1])).toEqual(["index.html", "style.css", "script.js"]);
    expect(tabs.map((tab) => tab.includes('aria-selected="true"'))).toEqual([true, false, false]);
  });

  test("let only the selected tab be reached with Tab, the rest by arrow keys", () => {
    expect(fileTabs(html).map((tab) => tab.includes('tabindex="0"'))).toEqual([true, false, false]);
  });

  test("have a named place for the page preview and no program input", () => {
    expect(html).toContain('aria-label="Page preview"');
    expect(html).not.toContain("Program input");
  });

  test("other languages get neither", () => {
    const python = render("python", { "main.py": "" });
    expect(fileTabs(python)).toEqual([]);
    expect(python).not.toContain("Page preview");
  });
});

describe("web results", () => {
  const BASE: RunResult = { status: "ok", stdout: "", stderr: "", diagnostics: [], truncated: false, durationMs: 0 };
  const show = (outcome: Outcome) =>
    renderToStaticMarkup(<Output outcome={outcome} language="web" passedTitle="Passed" busyText="Working." />);

  test("say where an error is by file and line", () => {
    const diagnostics = [{ file: "script.js", line: 2, severity: "error" as const, message: "boom" }];
    expect(show({ kind: "run", result: { ...BASE, status: "error", diagnostics } })).toContain("script.js, line 2: boom");
  });

  test("do not say a page that logs nothing printed nothing", () => {
    expect(show({ kind: "run", result: BASE })).not.toContain("printed nothing");
  });
});

describe("comparing a project of several files", () => {
  test("shows each file beside its sample", () => {
    const html = renderToStaticMarkup(
      <Comparison code={{ "index.html": "mine", "style.css": "css" }} solution={{ "index.html": "theirs" }} />,
    );
    for (const text of ["Your code: index.html", "Sample solution: style.css", "mine", "theirs"]) {
      expect(html).toContain(text);
    }
  });
});
