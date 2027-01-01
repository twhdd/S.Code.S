/**
 * The Python runtime starts with the learner's first edit, so a Run does not wait for the load, and a
 * Run after a stop or a timeout finds its replacement loaded.
 */
import { expect, test } from "@playwright/test";
import { LESSON, SOLUTION, openTab, write } from "./support/lesson";

const output = (page: import("@playwright/test").Page) => page.getByRole("region", { name: "Output" });

test("the first edit loads the Python runtime, with no Run", async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto(LESSON);
  const loading = page.waitForRequest((request) => request.url().includes("pyodide.asm.wasm"), { timeout: 60_000 });
  await write(page, SOLUTION);
  await loading;
});

test("a Run after a timeout finds its replacement already loaded", async ({ page }) => {
  test.setTimeout(180_000);
  await page.goto(LESSON);
  await write(page, "while True:\n    pass");
  await page.getByRole("button", { name: "Run" }).click();
  await openTab(page, "Result");
  await expect(output(page)).toContainText("Stopped after running too long", { timeout: 60_000 });
  await openTab(page, "Code");
  // Changed code, as a learner makes it: the replacement loads while they edit.
  await write(page, "print(123)");
  await page.waitForTimeout(12_000);
  await page.getByRole("button", { name: "Run" }).click();
  await openTab(page, "Result");
  await expect(output(page)).toContainText("123", { timeout: 3_000 });
});

test("forged load and result messages from learner code do no harm", async ({ page }) => {
  test.setTimeout(180_000);
  await page.goto(LESSON);
  // The code posts to its own worker's channel after it has finished, as a leftover timer would.
  // One statement to a line: the editor indents after a colon, which would break the code.
  await write(
    page,
    [
      "import js; from pyodide.ffi import to_js",
      "def forge(): js.postMessage(to_js({'type': 'ready'})); js.postMessage(to_js({'type': 'load-failed', 'message': 'forged'})); js.postMessage(to_js({'type': 'done', 'outcome': {'status': 'ok', 'diagnostics': []}}))",
      "js.setTimeout(forge, 300)",
      "print('started')",
    ].join("\n"),
  );
  await page.getByRole("button", { name: "Run" }).click();
  await openTab(page, "Result");
  await expect(output(page)).toContainText("started", { timeout: 60_000 });
  await openTab(page, "Code");
  await page.waitForTimeout(1_000);
  await write(page, "print(123)");
  await page.getByRole("button", { name: "Run" }).click();
  await openTab(page, "Result");
  await expect(output(page)).toContainText("123", { timeout: 20_000 });
  await expect(output(page)).not.toContainText("forged");
  await expect(output(page)).not.toContainText("The language runtime failed to load");
});
