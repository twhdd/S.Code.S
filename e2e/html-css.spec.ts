import { expect, test, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import path from "node:path";
import { openTab } from "./support/lesson";

const COURSE = "content/courses/html-and-css";
const read = (file: string) => readFileSync(path.join(COURSE, file), "utf8");
const panel = (page: Page, file: string) => page.locator(`#file-panel-${file.replace(".", "\\.")}`);
const shown = (page: Page) => page.frameLocator('iframe[title="Page preview"]').frameLocator("iframe");

async function type(page: Page, file: string, code: string) {
  await page.getByRole("tab", { name: file }).click();
  await panel(page, file).locator(".view-lines").click();
  const mac = await page.evaluate(() => navigator.userAgent.includes("Mac"));
  await page.keyboard.press(mac ? "Meta+a" : "Control+a");
  await page.keyboard.press("Delete");
  // As one line: in Firefox, inserted line breaks repeat the first line in the editor.
  await page.keyboard.insertText(code.replaceAll("\n", " "));
  await expect(page.getByRole("tabpanel", { name: file }).locator(".view-line")).toHaveCount(1);
}

test("an HTML lesson has a tab for each file, keeps both, previews the page and checks it", async ({ page }) => {
  test.setTimeout(120_000);
  const folder = "04-styling-with-css/01-add-a-stylesheet/solution";
  await page.goto("/courses/html-and-css/add-a-stylesheet/");
  await openTab(page, "Code");

  // Arrow keys move between the files.
  await page.getByRole("tab", { name: "index.html" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab", { name: "style.css" })).toBeFocused();
  await expect(panel(page, "style.css").locator(".view-lines")).toBeVisible({ timeout: 30_000 });
  await expect(panel(page, "index.html")).toBeHidden();

  await type(page, "index.html", read(`${folder}/index.html`));
  await type(page, "style.css", "h1 { color: red; }");
  await expect(page.getByText("Saved on this device")).toBeVisible();
  const output = page.getByRole("region", { name: "Output" });
  await page.getByRole("button", { name: "Submit" }).click();
  await expect(output).toContainText("Not yet", { timeout: 30_000 });

  // Leaving straight after typing must lose neither file.
  await openTab(page, "Code");
  await type(page, "style.css", read(`${folder}/style.css`));
  await page.reload();
  await openTab(page, "Code");
  await expect(panel(page, "index.html").locator(".view-lines")).toContainText("stylesheet", { timeout: 30_000 });
  await page.getByRole("tab", { name: "style.css" }).click();
  await expect(panel(page, "style.css").locator(".view-lines")).toContainText("navy", { timeout: 30_000 });

  await page.getByRole("button", { name: "Run" }).click();
  const heading = shown(page).getByRole("heading", { name: "Night sky club" });
  await expect(heading).toHaveCSS("color", "rgb(0, 0, 128)", { timeout: 30_000 });
  await page.getByRole("button", { name: "Submit" }).click();
  await expect(output).toContainText("Lesson passed", { timeout: 30_000 });
});

test("the event page project checks both files and then asks for a review", async ({ page }) => {
  test.setTimeout(120_000);
  // The plain text box takes a long answer exactly as written.
  await page.route("**/editor/editor.js", (route) => route.abort());
  await page.goto("/courses/html-and-css/projects/accessible-event-page/");
  await openTab(page, "Code");
  for (const file of ["index.html", "style.css"]) {
    await page.getByRole("tab", { name: file }).click();
    await page.getByRole("textbox", { name: `${file} code` }).fill(read(`projects/accessible-event-page/solution/${file}`));
  }
  await page.getByRole("button", { name: "Submit" }).click();
  await expect(page.getByRole("button", { name: "Finish project" })).toBeVisible({ timeout: 60_000 });
  await expect(shown(page).getByRole("link", { name: "Skip to content" })).toBeVisible();
});

test("a web page logs special values as they are", async ({ page }) => {
  await page.goto("/courses/html-and-css/add-a-stylesheet/");
  await openTab(page, "Code");
  await expect(panel(page, "index.html").locator(".view-lines")).toBeVisible({ timeout: 30_000 });
  await type(page, "index.html", "<script>console.log(NaN, [new Set([1 / 0])])</script>");
  await page.getByRole("button", { name: "Run" }).click();
  await expect(page.getByRole("region", { name: "Output" })).toContainText("NaN [[Infinity]]", { timeout: 30_000 });
});

// The preview shares one page with the learner's scripts, so their names must not reach our printing.
test("a web page can reuse built-in names and still log", async ({ page }) => {
  await page.goto("/courses/html-and-css/add-a-stylesheet/");
  await openTab(page, "Code");
  await expect(panel(page, "index.html").locator(".view-lines")).toBeVisible({ timeout: 30_000 });
  await type(page, "index.html", "<script>const Error = (m) => m; const Map = {}; const Set = 1; const parent = 1; console.log({ a: 1 })</script>");
  await page.getByRole("button", { name: "Run" }).click();
  await expect(page.getByRole("region", { name: "Output" })).toContainText('{"a":1}', { timeout: 30_000 });
});
