import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, test } from "vitest";
import type { Files, Language } from "../../runner/protocol";
import { Workspace } from "./Workspace";

function render(language: Language, starter: Files) {
  return renderToStaticMarkup(
    <Workspace
      course="sql-basics"
      language={language}
      lesson="01-first-query"
      starter={starter}
      checks={[]}
      title="A lesson"
      next={{ href: "/", label: "Next" }}
    >
      <p>Lesson text</p>
    </Workspace>,
  );
}

describe("SQL lessons", () => {
  const sql = { "setup.sql": "create table pets(name text);", "query.sql": "" };

  test("hide the program input, which a query does not use", () => {
    const html = render("sql", sql);
    expect(html).not.toContain("Program input");
  });

  test("offer to show the tables the lesson starts with", () => {
    expect(render("sql", sql)).toContain("Show tables");
  });

  test("do not offer to show tables when the lesson has no setup file", () => {
    expect(render("sql", { "query.sql": "" })).not.toContain("Show tables");
  });

  test("describe the lesson's own text, unchanged", () => {
    expect(render("sql", sql)).toContain("Lesson text");
  });
});

describe("other lessons", () => {
  test("keep the program input", () => {
    expect(render("python", { "main.py": "" })).toContain("Program input");
  });

  test("do not offer to show tables", () => {
    expect(render("python", { "main.py": "" })).not.toContain("Show tables");
  });
});
