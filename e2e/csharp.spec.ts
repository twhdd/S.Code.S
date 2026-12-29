import { expect, test } from "@playwright/test";
import { write } from "./support/lesson";

// The first run loads .NET and the compiler.
const LOADED = { timeout: 60_000 };
const COURSE = "/courses/csharp-foundations";

test("a C# lesson shows a compile error, passes, and stays passed", async ({ page }) => {
  test.setTimeout(180_000);
  await page.goto(`${COURSE}/print-a-message/`);
  await expect(page.locator("[data-mode-id]")).toHaveAttribute("data-mode-id", "csharp");

  await write(page, "int x = 1");
  await page.getByRole("button", { name: "Run", exact: true }).click();
  await expect(page.getByText("; expected").first()).toBeVisible(LOADED);

  await write(page, 'System.Console.WriteLine("The engine is running");\nSystem.Console.WriteLine("All systems go.");');
  await page.getByRole("button", { name: "Submit" }).click();
  await expect(page.getByText("Lesson passed")).toBeVisible(LOADED);
  await page.reload();
  await page.goto("/courses/");
  await expect(page.getByText("1 of 28 passed")).toBeVisible();
});

test("a C# lesson says where its code runs", async ({ page }) => {
  await page.goto(`${COURSE}/print-a-message/`);

  await expect(page.getByRole("region", { name: "Where your code runs" })).toContainText(".NET");
});

test("a C# challenge passes and the course has a cheat sheet", async ({ page }) => {
  test.setTimeout(180_000);
  await page.goto(`${COURSE}/challenges/receipt-line/`);
  await write(page, "using System;\n\nstring[] parts = Console.ReadLine().Split(' ');\nConsole.WriteLine($\"{parts[0]} costs {parts[1]}\");");
  await page.getByRole("button", { name: "Submit" }).click();
  await expect(page.getByText("Challenge passed")).toBeVisible(LOADED);

  await page.goto(`${COURSE}/cheatsheet/`);
  await page.getByRole("searchbox", { name: "Search the cheat sheet" }).fill("AppendAllText");
  await expect(page.getByRole("heading", { level: 2 })).toHaveText(["Files"]);
});
