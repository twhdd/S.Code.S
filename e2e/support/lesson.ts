import { expect, type Page } from "@playwright/test";

export const LESSON = "/courses/python-foundations/print-a-message/";
export const SOLUTION = 'print("Ready to code!")\nprint("Line two, coming through.")';

/** Below 960 px the workspace shows one part at a time. */
export async function openTab(page: Page, name: string) {
  const tab = page.getByRole("tab", { name });
  if (await tab.isVisible()) await tab.click();
}

export async function write(page: Page, code: string) {
  await openTab(page, "Code");
  await page.locator(".monaco-editor .view-lines").click();
  // Monaco picks its shortcuts from the browser's name, which can differ from this machine's.
  const mac = await page.evaluate(() => navigator.userAgent.includes("Mac"));
  await page.keyboard.press(mac ? "Meta+a" : "Control+a");
  await page.keyboard.press("Delete");
  await page.keyboard.type(code);
  await expect(page.locator(".monaco-editor .view-line")).toHaveText(code.split("\n"));
}

export async function pass(page: Page) {
  await page.goto(LESSON);
  await write(page, SOLUTION);
  await page.getByRole("button", { name: "Submit" }).click();
  await expect(page.getByText("Lesson passed")).toBeVisible({ timeout: 60_000 });
}
