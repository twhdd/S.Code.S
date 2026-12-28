import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, test } from "vitest";

// Monaco needs a browser, so this checks the import that makes SQL highlighting available.
const source = readFileSync(path.join(process.cwd(), "src/features/editor/monaco.ts"), "utf8");

describe("the editor", () => {
  test.each(["html", "css"])("registers %s highlighting for web lessons", (language) => {
    expect(source).toContain(`import "monaco-editor/languages/definitions/${language}/register.js";`);
  });

  test.each(["csharp", "java"])("registers %s highlighting, ready for its runner", (language) => {
    expect(source).toContain(`import "monaco-editor/languages/definitions/${language}/register.js";`);
  });

  test("registers SQL highlighting, as it does for the other languages", () => {
    expect(source).toContain('import "monaco-editor/languages/definitions/sql/register.js";');
  });
});
