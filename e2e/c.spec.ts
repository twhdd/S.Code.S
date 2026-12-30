import { expect, test } from "@playwright/test";
import { write } from "./support/lesson";

// The first run loads a compiler of about 100 MB.
const LOADED = { timeout: 120_000 };

test("a C lesson runs and passes in its own language", async ({ page }) => {
  test.setTimeout(240_000);
  await page.goto("/courses/c-foundations/print-a-message/");
  await expect(page.locator("[data-mode-id]")).toHaveAttribute("data-mode-id", "c");

  await write(page, '#include <stdio.h>\nint main(void) { printf("The oven is warm\\n"); }');
  await page.getByRole("button", { name: "Run", exact: true }).click();
  await expect(page.getByText("The oven is warm", { exact: true }).last()).toBeVisible(LOADED);

  await write(
    page,
    '#include <stdio.h>\nint main(void) { printf("Welcome to the bakery\\n"); printf("Fresh bread every day\\n"); }',
  );
  await page.getByRole("button", { name: "Submit" }).click();
  await expect(page.getByText("Lesson passed")).toBeVisible(LOADED);
});

test("a C challenge passes and the course has a cheat sheet", async ({ page }) => {
  test.setTimeout(240_000);
  await page.goto("/courses/c-foundations/challenges/receipt-line/");
  await write(
    page,
    '#include <stdio.h>\nint main(void) { char item[16] = ""; int price = 0; scanf("%15s %d", item, &price); printf("%s: %d\\n", item, price); }',
  );
  await page.getByRole("button", { name: "Submit" }).click();
  await expect(page.getByText("Challenge passed")).toBeVisible(LOADED);

  await page.goto("/courses/c-foundations/cheatsheet/");
  await page.getByRole("searchbox", { name: "Search the cheat sheet" }).fill("realloc");
  await expect(page.getByRole("heading", { level: 2 })).toHaveText(["Pointers and memory"]);
});

test("the cheat sheet's code is not cut off when printed", async ({ page }) => {
  // About the width of an A4 page with its margins.
  await page.setViewportSize({ width: 718, height: 1000 });
  await page.goto("/courses/c-foundations/cheatsheet/");
  await page.emulateMedia({ media: "print" });

  const clipped = await page
    .locator(".lesson-text pre")
    .evaluateAll((blocks) => blocks.filter((block) => block.scrollWidth > block.clientWidth).map((block) => block.textContent));
  expect(clipped).toEqual([]);
});
