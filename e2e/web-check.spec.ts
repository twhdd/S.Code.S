/**
 * A web check runs the learner's page in the hidden runner frame. When the check ends, that page
 * must be gone, while the page shown in the preview must stay.
 */
import { expect, test, type Page } from "@playwright/test";
import { openTab } from "./support/lesson";

const LESSON = "/courses/html-and-css/add-a-stylesheet/";
const SOLUTION_HTML = `<!doctype html>
<html lang="en">
  <head>
    <title>Night sky club</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>Night sky club</h1>
    <p>We meet when the sky is clear.</p>
  </body>
</html>`;
const SOLUTION_CSS = "/* Write your rules below */\nh1 {\n  color: navy;\n}";

async function typeFile(page: Page, file: string, code: string) {
  await page.getByRole("tab", { name: file }).click();
  await page.locator(`#file-panel-${file.replace(".", "\\.")} .view-lines`).click();
  const mac = await page.evaluate(() => navigator.userAgent.includes("Mac"));
  await page.keyboard.press(mac ? "Meta+a" : "Control+a");
  await page.keyboard.press("Delete");
  // As one line: in Firefox, inserted line breaks repeat the first line in the editor.
  await page.keyboard.insertText(code.replaceAll("\n", " "));
}

test.describe("a web page's check", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(LESSON);
    await openTab(page, "Code");
    await expect(page.locator("#file-panel-index\\.html .view-lines")).toBeVisible({ timeout: 30_000 });
    await typeFile(page, "index.html", SOLUTION_HTML);
    await typeFile(page, "style.css", SOLUTION_CSS);
  });

  test("leaves no page running in the hidden runner once Submit has finished", async ({ page }) => {
    test.setTimeout(120_000);
    await page.getByRole("button", { name: "Submit" }).click();
    await expect(page.getByText("Lesson passed")).toBeVisible({ timeout: 60_000 });
    await expect(page.frameLocator('iframe[title="Code runner"]').locator("iframe")).toHaveCount(0);
  });

  test("keeps the page shown in the preview after Run", async ({ page }) => {
    test.setTimeout(120_000);
    await page.getByRole("button", { name: "Run" }).click();
    const shown = page.frameLocator('iframe[title="Page preview"]').frameLocator('iframe[title="Your page"]');
    await expect(shown.locator("h1").first()).toHaveText("Night sky club", { timeout: 60_000 });
  });
});
