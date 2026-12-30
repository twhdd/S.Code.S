/**
 * A runner that never starts must say so. Here the Python worker never arrives, so the runner never
 * says it is ready, and the learner must see a message once the answer limit has passed.
 */
import { expect, test } from "@playwright/test";
import { LESSON, SOLUTION, write } from "./support/lesson";

test("a runner that never starts says so, once its limit has passed", async ({ page }) => {
  test.setTimeout(240_000);
  await page.route("**/runner/python.worker.js", () => {});
  await page.goto(LESSON);
  await write(page, SOLUTION);
  await page.getByRole("button", { name: "Run" }).click();
  await expect(page.getByText("did not answer")).toBeVisible({ timeout: 200_000 });
});
