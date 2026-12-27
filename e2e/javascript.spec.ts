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

test("a JavaScript challenge passes and the course has a cheat sheet", async ({ page }) => {
  await page.goto("/courses/javascript-foundations/challenges/receipt-line/");
  await write(page, "function receiptLine(item, price) { return `${item}: ${price}`; }");
  await page.getByRole("button", { name: "Submit" }).click();
  await expect(page.getByText("Challenge passed")).toBeVisible();

  await page.goto("/courses/javascript-foundations/cheatsheet/");
  await page.getByRole("searchbox", { name: "Search the cheat sheet" }).fill("push");
  await expect(page.getByRole("heading", { level: 2 })).toHaveText(["Arrays"]);
});
