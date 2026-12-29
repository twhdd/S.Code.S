import { expect, test } from "@playwright/test";
import { write } from "./support/lesson";

// The first run loads a compiler of about 100 MB.
const LOADED = { timeout: 120_000 };

test("a C++ lesson runs and passes in its own language", async ({ page }) => {
  test.setTimeout(240_000);
  await page.goto("/courses/cpp-foundations/print-a-message/");
  await expect(page.locator("[data-mode-id]")).toHaveAttribute("data-mode-id", "cpp");

  await write(page, '#include <iostream>\nint main() { std::cout << "The kettle is on\\n"; }');
  await page.getByRole("button", { name: "Run", exact: true }).click();
  await expect(page.getByText("The kettle is on", { exact: true }).last()).toBeVisible(LOADED);

  await write(page, '#include <iostream>\nint main() { std::cout << "The engine is running\\nAll systems go.\\n"; }');
  await page.getByRole("button", { name: "Submit" }).click();
  await expect(page.getByText("Lesson passed")).toBeVisible(LOADED);
});

test("a C++ lesson says where its code runs", async ({ page }) => {
  await page.goto("/courses/cpp-foundations/print-a-message/");

  await expect(page.getByRole("region", { name: "Where your code runs" })).toBeVisible();
});

test("a C++ challenge passes and the course has a cheat sheet", async ({ page }) => {
  test.setTimeout(240_000);
  await page.goto("/courses/cpp-foundations/challenges/receipt-line/");
  await write(
    page,
    '#include <iostream>\n#include <string>\nint main() { std::string item; int price = 0; std::cin >> item >> price; std::cout << item << ": " << price; }',
  );
  await page.getByRole("button", { name: "Submit" }).click();
  await expect(page.getByText("Challenge passed")).toBeVisible(LOADED);

  await page.goto("/courses/cpp-foundations/cheatsheet/");
  await page.getByRole("searchbox", { name: "Search the cheat sheet" }).fill("push_back");
  await expect(page.getByRole("heading", { level: 2 })).toHaveText(["Vectors and maps"]);
});
