import { expect, test } from "@playwright/test";
import { LESSON } from "./support/lesson";

const PHONE = { width: 375, height: 740 };

test("arrow keys, Home and End move between the phone's lesson parts", async ({ page }) => {
  await page.setViewportSize(PHONE);
  await page.goto(LESSON);
  await expect(page.locator(".monaco-editor")).toHaveCount(1);
  const tab = (name: string) => page.getByRole("tab", { name });
  await tab("Lesson").focus();
  for (const [key, name] of [
    ["ArrowRight", "Code"],
    ["ArrowRight", "Result"],
    ["ArrowRight", "Lesson"],
    ["ArrowLeft", "Result"],
    ["Home", "Lesson"],
    ["End", "Result"],
  ]) {
    await page.keyboard.press(key);
    await expect(tab(name)).toBeFocused();
    await expect(tab(name)).toHaveAttribute("aria-selected", "true");
  }
  // One tab stop for the row.
  await expect(page.getByRole("tablist", { name: "Lesson parts" }).locator('[tabindex="0"]')).toHaveCount(1);
});

test("every phone tab has the lesson's name as its one main heading", async ({ page }) => {
  await page.setViewportSize(PHONE);
  await page.goto(LESSON);
  await expect(page.locator(".monaco-editor")).toHaveCount(1);
  for (const name of ["Lesson", "Code", "Result"]) {
    await page.getByRole("tab", { name }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Make Python say something");
  }
  await page.setViewportSize({ width: 1280, height: 800 });
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
});

test("every page links to the licence notices", async ({ page }) => {
  const footer = page.getByRole("contentinfo");
  const notices = [
    { name: "Licence notices", heading: "Licences for the third-party software this app ships" },
    { name: "C++ compiler notices", heading: "Licences for the parts that compile and run C++" },
    { name: ".NET notices", heading: "Licences for the parts that compile and run C#" },
  ];
  for (const address of ["/", "/progress/", LESSON]) {
    await page.goto(address);
    for (const { name } of notices) await expect(footer.getByRole("link", { name, exact: true })).toBeVisible();
  }
  for (const { name, heading } of notices) {
    await page.goto("/");
    await footer.getByRole("link", { name, exact: true }).click();
    await expect(page.locator("body")).toContainText(heading);
  }
});

test("a lesson's table scrolls by itself on the narrowest phone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/courses/cpp-foundations/name-a-value/");
  await expect(page.getByRole("table")).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});
