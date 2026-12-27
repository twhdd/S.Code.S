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
