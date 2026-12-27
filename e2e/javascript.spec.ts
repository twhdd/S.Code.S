import { expect, test } from "@playwright/test";

test("a JavaScript lesson runs and passes in its own language", async ({ page }) => {
  await page.goto("/courses/javascript-foundations/log-a-message/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.locator("[data-mode-id]")).toHaveAttribute("data-mode-id", "javascript");

  await page.getByRole("textbox", { name: "Code" }).focus();
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.insertText('console.log("The kettle is on");');
  await page.getByRole("button", { name: "Run", exact: true }).click();
  await expect(page.getByText("The kettle is on", { exact: true }).last()).toBeVisible();
});
