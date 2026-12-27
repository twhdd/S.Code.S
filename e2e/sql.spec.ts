import { expect, test } from "@playwright/test";
import { openTab, write } from "./support/lesson";

test("a SQL lesson shows its tables, refuses a wrong query and passes a right one", async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto("/courses/sql-basics/ask-a-table/");
  await openTab(page, "Code");
  await expect(page.locator("[data-mode-id]")).toHaveAttribute("data-mode-id", "sql");

  await page.getByRole("button", { name: "Show tables" }).click();
  const books = page.getByRole("region", { name: "books" });
  await expect(books.getByRole("columnheader")).toHaveText(["title", "author", "pages"]);
  await expect(books).toContainText("Salt Roads");

  await write(page, "SELECT title FROM books;");
  await page.getByRole("button", { name: "Submit" }).click();
  const output = page.getByRole("region", { name: "Output" });
  await expect(output).toContainText("Not yet");

  await write(page, "SELECT title, pages FROM books;");
  await page.getByRole("button", { name: "Submit" }).click();
  await expect(output).toContainText("Lesson passed");
});

test("a SQL project checks each of its queries and then asks for a review", async ({ page }) => {
  test.setTimeout(90_000);
  // The plain text box takes a long, many-line answer exactly as written.
  await page.route("**/editor/editor.js", (route) => route.abort());
  await page.goto("/courses/sql-basics/projects/shop-sales-questions/");
  await openTab(page, "Code");
  const queries = [
    "SELECT item, quantity FROM sales WHERE category = 'drink' ORDER BY quantity DESC;",
    "SELECT SUM(quantity * price) FROM sales;",
    "SELECT category, SUM(quantity), SUM(quantity * price) FROM sales GROUP BY category ORDER BY 3 DESC;",
    "SELECT item, SUM(quantity) FROM sales GROUP BY item HAVING SUM(quantity) >= 5 ORDER BY 2 DESC, item;",
  ];
  await page.getByRole("textbox", { name: "Code" }).fill(queries.join("\n"));
  await page.getByRole("button", { name: "Submit" }).click();
  await expect(page.getByRole("button", { name: "Finish project" })).toBeVisible();
});
