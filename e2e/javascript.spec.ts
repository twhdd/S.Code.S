import { expect, test } from "@playwright/test";
import { write } from "./support/lesson";

test("a JavaScript lesson runs and passes in its own language", async ({ page }) => {
  await page.goto("/courses/javascript-foundations/log-a-message/");
  await expect(page.locator("[data-mode-id]")).toHaveAttribute("data-mode-id", "javascript");

  await write(page, 'console.log("The kettle is on");');
  await page.getByRole("button", { name: "Run", exact: true }).click();
  await expect(page.getByText("The kettle is on", { exact: true }).last()).toBeVisible();

  await write(page, 'console.log("Ready to code!");\nconsole.log("Line two, coming through.");');
  await page.getByRole("button", { name: "Submit" }).click();
  await expect(page.getByText("Lesson passed")).toBeVisible();
});
