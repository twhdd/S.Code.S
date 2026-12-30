/** What a scan of a page as it first loads cannot see: results, reviews and the phone's other tabs. */
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { openTab } from "./support/lesson";

const PHONE = { width: 375, height: 740 };

async function scan(page: Page, state: string) {
  // The editor is its authors' markup, and the preview holds the learner's own page.
  const { violations } = await new AxeBuilder({ page })
    .exclude(".monaco-editor")
    .exclude('iframe[title="Page preview"]')
    .analyze();
  expect(violations.map(({ id, nodes }) => ({ state, id, targets: nodes.map((node) => node.target) }))).toEqual([]);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow, state).toBeLessThanOrEqual(0);
}

/** Opens a lesson with the given files already typed, as a spare copy left by an earlier visit. */
async function open(page: Page, lesson: string, files: Record<string, string>) {
  await page.addInitScript(
    ([lesson, files]) => {
      for (const [file, code] of Object.entries(files)) {
        localStorage.setItem(`scodes-draft:${lesson}/${file}`, JSON.stringify({ code, at: new Date().toISOString() }));
      }
    },
    [lesson, files] as const,
  );
  await page.goto(`/courses/${lesson}/`);
  await openTab(page, "Code");
  await expect(page.locator(".monaco-editor").first()).toBeVisible();
}

const solution = (folder: string) =>
  Object.fromEntries(
    readdirSync(path.join("content/courses", folder, "solution")).map((file) => [
      file,
      readFileSync(path.join("content/courses", folder, "solution", file), "utf8"),
    ]),
  );

const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const output = (page: Page) => page.getByRole("region", { name: "Output" });

const PAGES = [
  "/",
  "/courses/sql-basics/",
  "/courses/sql-basics/cheatsheet/",
  "/courses/html-and-css/cheatsheet/",
  "/courses/sql-basics/challenges/cheap-snacks/",
  "/courses/html-and-css/challenges/name-card/",
  "/courses/sql-basics/projects/shop-sales-questions/",
  "/courses/html-and-css/projects/recipe-page/",
  "/nowhere/",
];

for (const colorScheme of ["light", "dark"] as const) {
  test.describe(`in the ${colorScheme} theme, on a phone`, () => {
    test.use({ viewport: PHONE, colorScheme });
    test.beforeEach(({ page }) => page.emulateMedia({ colorScheme, reducedMotion: "reduce" }));

    test("the new courses' pages are accessible", async ({ page }) => {
      test.setTimeout(90_000);
      for (const address of PAGES) {
        const response = await page.goto(address);
        // A 404 page also has a heading, so the status is what proves the page is the one named.
        expect(response?.status(), address).toBe(address === "/nowhere/" ? 404 : 200);
        await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
        if (await page.locator("[data-workspace]").count()) await expect(page.locator(".monaco-editor")).not.toHaveCount(0);
        await scan(page, address);
      }
    });

    test("the header links show their names and keep their contrast on hover", async ({ page }) => {
      await page.goto("/");
      const nav = page.getByRole("navigation", { name: "Main" });
      // A phone has no hover, so the icons need their names on screen.
      for (const label of ["Home", "Courses", "Paths", "Progress"]) {
        await expect(nav.getByText(label, { exact: true })).toBeVisible();
      }
      // Brightening the icon on hover dropped its contrast below 3:1 in the light theme.
      await nav.getByRole("link", { name: "Courses" }).hover();
      await expect(nav.getByRole("link", { name: "Courses" })).toHaveCSS("filter", "none");
    });

    test("form controls take the skin's accent colour, not the browser's", async ({ page }) => {
      await page.goto("/progress/");
      await expect(page.getByRole("radio", { name: "Replace what is here" })).toHaveCSS("accent-color", /^(?!auto).+/);
    });

    test("the quiz's answer is accessible", async ({ page }) => {
      await page.goto("/quiz/");
      await page.getByRole("button", { name: "Suggest a path" }).click();
      await expect(page.getByRole("heading", { level: 2, name: "Start from zero" })).toBeVisible();
      await scan(page, "quiz result");
    });

    test("each part of a lesson and its results are accessible", async ({ page }) => {
      test.setTimeout(90_000);
      await open(page, "python-foundations/print-a-message", { "main.py": 'print("no")' });
      for (const part of ["Lesson", "Code", "Result"]) {
        await openTab(page, part);
        await scan(page, `${part} tab`);
      }
      await button(page, "Submit").click();
      await expect(output(page)).toContainText("Use one print for each line", { timeout: 60_000 });
      await scan(page, "failed checks");
    });

    test("an error and a pass are accessible", async ({ page }) => {
      test.setTimeout(90_000);
      await open(page, "python-foundations/print-a-message", { "main.py": "print(" });
      await button(page, "Run").click();
      await expect(output(page)).toContainText("SyntaxError", { timeout: 60_000 });
      await scan(page, "error");
      await open(page, "python-foundations/print-a-message", solution("python-foundations/01-first-programs/01-print-a-message"));
      await button(page, "Submit").click();
      await expect(output(page)).toContainText("Lesson passed", { timeout: 60_000 });
      await scan(page, "passed");
    });

    test("SQL tables are accessible", async ({ page }) => {
      await open(page, "sql-basics/ask-a-table", solution("sql-basics/01-asking-questions/01-ask-a-table"));
      await button(page, "Show tables").click();
      await expect(output(page).getByRole("table").first()).toBeVisible({ timeout: 60_000 });
      await scan(page, "tables");
    });

    test("a web lesson's files and preview are accessible", async ({ page }) => {
      await open(page, "html-and-css/start-a-page", solution("html-and-css/01-page-basics/01-start-a-page"));
      await scan(page, "file tabs");
      await button(page, "Run").click();
      await expect(page.locator('iframe[title="Page preview"]')).toBeVisible();
      await expect(button(page, "Run")).toBeEnabled();
      await scan(page, "preview");
    });

    test("a project's review and comparison are accessible", async ({ page }) => {
      test.setTimeout(90_000);
      const project = "sql-basics/projects/shop-sales-questions";
      await open(page, project, solution(project));
      await button(page, "Submit").click();
      await expect(button(page, "Finish project")).toBeVisible({ timeout: 60_000 });
      await scan(page, "review");
      for (const box of await page.getByRole("checkbox").all()) await box.check();
      await button(page, "Finish project").press("Enter");
      await expect(page.getByRole("region", { name: "Compare with a sample solution" })).toBeVisible();
      // The button that had focus is gone, so focus moves to the result.
      await expect(output(page)).toBeFocused();
      await scan(page, "comparison");
    });
  });
}

for (const [name, answer] of [["Run", "hello"], ["Submit", "Use one print for each line"]]) {
  test(`keyboard focus is still on ${name} when it has finished`, async ({ page }) => {
    test.setTimeout(90_000);
    await open(page, "python-foundations/print-a-message", { "main.py": 'print("hello")' });
    await button(page, name).press("Enter");
    await expect(output(page)).toContainText(answer, { timeout: 60_000 });
    await expect(button(page, name)).toBeEnabled();
    await expect(button(page, name)).toBeFocused();
  });
}
