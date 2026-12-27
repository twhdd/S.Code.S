import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { openTab, write } from "./support/lesson";

const COURSE = "/courses/python-foundations/";
const PROJECT = `${COURSE}projects/quiz-scorer/`;
const SOLUTION = [
  "def count_correct(answers, key): return sum(a == k for a, k in zip(answers, key))",
  "def percent(correct, total): return int(correct * 100 / total)",
  'def result_line(answers, key): c = count_correct(answers, key); return f"{c}/{len(key)} " + ("Passed" if percent(c, len(key)) >= 50 else "Failed")',
].join("\n");

async function submit(page: Page) {
  await page.getByRole("button", { name: "Submit" }).click();
}

test("a challenge pays its own XP and is not counted as a lesson", async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto(`${COURSE}challenges/receipt-line/`);
  await write(page, 'def receipt_line(item, price): return f"{item}: {price}"');
  await submit(page);
  const output = page.getByRole("region", { name: "Output" });
  await expect(output).toContainText("Challenge passed", { timeout: 60_000 });
  await expect(output).toContainText("+15 XP");
  await expect(page.getByRole("link", { name: "Next challenge" })).toBeVisible();

  await page.goto(COURSE);
  await expect(page.getByRole("link", { name: /Build a receipt line/ })).toContainText("Passed");
  await expect(page.getByText("0 of 53 passed")).toBeVisible();
});

test("the checkpoint project is listed before the final one", async ({ page }) => {
  await page.goto(COURSE);
  const names = page.getByRole("link", { name: /Quiz scorer|Inventory tool/ });
  await expect(names).toHaveText([/Quiz scorer/, /Inventory tool/]);
});

test("a project is checked, reviewed, finished once and compared", async ({ page }) => {
  test.setTimeout(120_000);
  const output = page.getByRole("region", { name: "Output" });
  const finish = page.getByRole("button", { name: "Finish project" });
  const comparison = page.getByRole("heading", { name: "Sample solution" });

  await page.goto(PROJECT);
  await openTab(page, "Code");
  await submit(page);
  await expect(output).toContainText("Not yet", { timeout: 60_000 });
  await expect(finish).toBeHidden();
  await expect(comparison).toBeHidden();

  await write(page, SOLUTION);
  await submit(page);
  await expect(output).toContainText("All checks passed", { timeout: 60_000 });
  await expect(finish).toBeDisabled();

  // Only checked code can be finished.
  await write(page, "x = 1");
  await openTab(page, "Result");
  await expect(finish).toBeHidden();
  await expect(output).toContainText("Submit again");

  await write(page, SOLUTION);
  await submit(page);
  await expect(page.getByRole("checkbox")).toHaveCount(3, { timeout: 60_000 });
  for (const box of await page.getByRole("checkbox").all()) await box.check();
  await finish.click();
  await expect(output).toContainText("Project complete");
  await expect(output).toContainText("+40 XP");
  await expect(comparison).toBeVisible();
  expect((await new AxeBuilder({ page }).exclude(".monaco-editor").analyze()).violations).toEqual([]);

  await page.reload();
  await openTab(page, "Result");
  await expect(comparison).toBeVisible();
  await expect(finish).toBeHidden();

  await page.goto(COURSE);
  await expect(page.getByRole("link", { name: /Quiz scorer/ })).toContainText("Passed");
  await expect(page.getByText("0 of 53 passed")).toBeVisible();

  await page.goto("/progress/");
  await expect(page.getByText("40 XP", { exact: true })).toBeVisible();
});
