import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { LESSON, openTab } from "./support/lesson";

const SHEET = "/courses/python-foundations/cheatsheet/";

test("the cheat sheet is reached from a lesson and from the course", async ({ page }) => {
  await page.goto(LESSON);
  await openTab(page, "Lesson");
  await expect(page.getByRole("link", { name: "Cheat sheet" })).toHaveAttribute("href", SHEET);
  await page.goto("/courses/python-foundations/");
  await page.getByRole("link", { name: "Cheat sheet" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("cheat sheet");
});

test("it can be searched, and prints without the controls", async ({ page }) => {
  await page.goto(SHEET);
  const search = page.getByRole("searchbox", { name: "Search the cheat sheet" });
  const loops = page.getByRole("heading", { name: "Loops" });
  const lists = page.getByRole("heading", { name: "Lists" });

  await search.fill("APPEND");
  await expect(lists).toBeVisible();
  await expect(loops).toBeHidden();
  await search.fill("no such thing");
  await expect(page.getByText("Nothing matches.")).toBeVisible();
  await search.fill("");
  await expect(loops).toBeVisible();

  await page.emulateMedia({ media: "print" });
  await expect(search).toBeHidden();
  await expect(page.getByRole("banner")).toBeHidden();
  await expect(loops).toBeVisible();
});

test("it is accessible and fits a phone", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto(SHEET);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});
