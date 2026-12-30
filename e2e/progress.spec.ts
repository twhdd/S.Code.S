import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { LESSON, openTab, pass, write } from "./support/lesson";

const COURSE = "/courses/python-foundations/";

test("code and a pass survive a reload, and XP is paid once", async ({ page }) => {
  test.setTimeout(90_000);
  await pass(page);
  const output = page.getByRole("region", { name: "Output" });
  await expect(output).toContainText("+10 XP");
  await expect(output).toContainText("First signal");

  await write(page, 'print("kept")');
  await expect(page.getByText("Saved on this device")).toBeVisible();
  await page.reload();
  await expect(page.locator(".monaco-editor .view-lines")).toContainText('print("kept")');
  await expect(page.getByText("✓ Passed", { exact: true })).toBeVisible();

  await page.goto(COURSE);
  await expect(page.getByText("1 of 53 passed")).toBeVisible();
  await expect(page.getByRole("link", { name: /Make Python say something/ })).toContainText("Passed");
});

test("typed code is kept when moving straight to another lesson", async ({ page }) => {
  await page.goto(LESSON);
  await write(page, "x = 1");
  await page.getByRole("link", { name: "Next lesson" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Give a value a name" })).toBeVisible();
  await page.goto(LESSON);
  await expect(page.locator(".monaco-editor .view-lines")).toContainText("x = 1");
});

const EDITOR_TEXT = ".monaco-editor .view-lines";

/** What a page leaves behind when it goes before its save finishes. */
function leaveDraft(page: Page, code: string, at: string) {
  return page.evaluate(
    (draft) => localStorage.setItem("scodes-draft:python-foundations/print-a-message/main.py", draft),
    JSON.stringify({ code, at }),
  );
}

test("code typed just before a reload is kept", async ({ page }) => {
  await page.goto(LESSON);
  await write(page, "x = 4");
  await page.reload();
  await expect(page.locator(EDITOR_TEXT)).toContainText("x = 4");
});

test("an old draft never replaces newer saved code", async ({ page }) => {
  await page.goto(LESSON);
  await write(page, "x = 5");
  await expect(page.getByText("Saved on this device")).toBeVisible();
  await leaveDraft(page, "old = 0", "2000-01-01T00:00:00.000Z");
  await page.reload();
  await expect(page.locator(EDITOR_TEXT)).toContainText("x = 5");
});

test("a tab already open picks up a newer draft when it is returned to", async ({ page }) => {
  await page.goto(LESSON);
  await expect(page.locator(".monaco-editor")).toBeVisible();
  // As left by another tab that closed before its save finished.
  await leaveDraft(page, "other = 7", "2999-01-01T00:00:00.000Z");
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  await expect(page.locator(EDITOR_TEXT)).toContainText("other = 7");
});

test("resetting a course also drops its drafts", async ({ page }) => {
  await page.goto(LESSON);
  await write(page, "x = 6");
  await expect(page.getByText("Saved on this device")).toBeVisible();
  await page.goto("/progress/");
  await leaveDraft(page, "gone = 1", "2999-01-01T00:00:00.000Z");
  page.on("dialog", (dialog) => void dialog.accept());
  await page.getByRole("button", { name: "Reset Python foundations" }).click();
  await expect(page.getByRole("status")).toContainText("Python foundations was reset");
  await page.goto(LESSON);
  await expect(page.locator(EDITOR_TEXT)).toContainText("Write your two instructions");
});

test("a second tab picks up newer code instead of overwriting it", async ({ page, context }) => {
  await page.goto(LESSON);
  await expect(page.locator(".monaco-editor")).toBeVisible();
  const other = await context.newPage();
  await other.goto(LESSON);
  await write(other, "x = 2");
  await expect(other.getByText("Saved on this device")).toBeVisible();
  // What the browser sends when the learner goes back to the first tab.
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  await expect(page.locator(".monaco-editor .view-lines")).toContainText("x = 2");
});

test("a save that fails is tried again", async ({ page }) => {
  await page.addInitScript(() => {
    const put = IDBObjectStore.prototype.put;
    let failures = 1;
    IDBObjectStore.prototype.put = function (...args: Parameters<typeof put>) {
      if (failures-- > 0) throw new DOMException("full", "QuotaExceededError");
      return put.apply(this, args);
    };
  });
  await page.goto(LESSON);
  await write(page, "x = 3");
  await expect(page.getByText("not being saved")).toBeVisible();
  await expect(page.getByText("Saved on this device")).toBeVisible({ timeout: 15_000 });
});

test("a retry left over from an earlier visit never overwrites newer code", async ({ page }) => {
  await page.addInitScript(() => {
    const put = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (...args: Parameters<typeof put>) {
      if ((window as { full?: boolean }).full) throw new DOMException("full", "QuotaExceededError");
      return put.apply(this, args);
    };
  });
  const setFull = (full: boolean) => page.evaluate((value) => Object.assign(window, { full: value }), full);

  await page.goto(LESSON);
  await expect(page.locator(".monaco-editor")).toBeVisible();
  await setFull(true);
  await write(page, "old = 1");
  await expect(page.getByText("not being saved")).toBeVisible();
  // Links, not page loads, so anything the lesson left running stays alive.
  await openTab(page, "Lesson");
  // Saving has failed, so leaving asks first.
  page.once("dialog", (dialog) => void dialog.accept());
  await page.getByRole("link", { name: "Python foundations" }).click();
  await page.getByRole("link", { name: /Make Python say something/ }).click();
  await expect(page.locator(".monaco-editor")).toBeVisible();
  // Room again. The new code is saved before an earlier retry would come round.
  await setFull(false);
  await write(page, "new = 2");
  await expect(page.getByText("Saved on this device")).toBeVisible();
  // Longer than the pause before a retry.
  await page.waitForTimeout(6000);
  await page.reload();
  await expect(page.locator(".monaco-editor .view-lines")).toContainText("new = 2");
});

type Controls = { release?: boolean; failures?: number };

/** Holds the database busy, so saves queue up, until `release` is set. */
async function holdDatabase(page: Page) {
  await page.evaluate(
    () =>
      new Promise<void>((held) => {
        const open = indexedDB.open("scodes");
        open.onsuccess = () => {
          const settings = open.result.transaction(["lessonProgress", "settings"], "readwrite").objectStore("settings");
          const spin = () => {
            if (!(window as Controls).release) settings.get("x").onsuccess = spin;
          };
          spin();
          held();
        };
      }),
  );
}

async function failOnceThenRelease(page: Page) {
  await page.evaluate(() => Object.assign(window, { failures: 1, release: true }));
}

async function openWithFailingSaves(page: Page) {
  await page.addInitScript(() => {
    const put = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (...args: Parameters<typeof put>) {
      const controls = window as { failures?: number };
      if ((controls.failures ?? 0) > 0) {
        controls.failures!--;
        throw new DOMException("full", "QuotaExceededError");
      }
      return put.apply(this, args);
    };
  });
  await page.goto(LESSON);
  await expect(page.locator(".monaco-editor")).toBeVisible();
}

test("a retry never puts older text over text saved after it", async ({ page }) => {
  await openWithFailingSaves(page);
  await holdDatabase(page);
  await write(page, "a = 1");
  await page.waitForTimeout(800);
  await page.keyboard.type(" + 2");
  await page.waitForTimeout(800);
  await failOnceThenRelease(page);
  // Longer than the pause before a retry.
  await page.waitForTimeout(6500);
  await page.reload();
  await expect(page.locator(".monaco-editor .view-lines")).toContainText("a = 1 + 2");
});

test("coming back to a tab keeps text whose save is still failing", async ({ page }) => {
  await openWithFailingSaves(page);
  await holdDatabase(page);
  await write(page, "b = 2");
  await page.waitForTimeout(800);
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  await failOnceThenRelease(page);
  await expect(page.getByText("not being saved")).toBeVisible();
  await page.waitForTimeout(500);
  await expect(page.locator(".monaco-editor .view-lines")).toContainText("b = 2");
});

test("the progress page is accessible with a pass on it", async ({ page }) => {
  test.setTimeout(90_000);
  await pass(page);
  await page.getByRole("link", { name: "Progress" }).click();
  await expect(page.getByRole("button", { name: "Reset Python foundations" })).toBeVisible();
  await expect(page.getByText("Streak: 1 day.")).toBeVisible();
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) }))).toEqual([]);
});

test("reset code brings the starter back", async ({ page }) => {
  await page.goto(LESSON);
  await write(page, "x = 1");
  page.on("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Reset code" }).click();
  await expect(page.locator(".monaco-editor .view-lines")).toContainText("Write your two instructions");
  await expect(page.getByText("Saved on this device")).toBeVisible();
  await page.reload();
  await expect(page.locator(".monaco-editor .view-lines")).toContainText("Write your two instructions");
});

test("progress exports, and imports into a fresh browser", async ({ page, browser }) => {
  test.setTimeout(90_000);
  await pass(page);
  await page.getByRole("link", { name: "Progress" }).click();
  await expect(page.getByText("10 XP", { exact: true })).toBeVisible();
  await expect(page.getByRole("listitem").filter({ hasText: "First signal" })).toContainText("Unlocked");
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export progress" }).click();
  const file = await (await download).path();

  const other = await (await browser.newContext()).newPage();
  await other.goto("/progress/");
  await expect(other.getByText("0 XP", { exact: true })).toBeVisible();
  await other.getByLabel("Import file").setInputFiles(file);
  await expect(other.getByRole("status")).toContainText("Imported 1 lesson");
  await expect(other.getByText("10 XP", { exact: true })).toBeVisible();

  await other.getByLabel("Import file").setInputFiles({
    name: "bad.json",
    mimeType: "application/json",
    buffer: Buffer.from("{ no"),
  });
  await expect(other.getByRole("alert").filter({ hasText: "not a JSON file" })).toBeVisible();
  await expect(other.getByText("10 XP", { exact: true })).toBeVisible();

  other.on("dialog", (dialog) => dialog.accept());
  await other.getByRole("button", { name: "Reset Python foundations" }).press("Enter");
  await expect(other.getByRole("status")).toContainText("Python foundations was reset");
  // The button that had focus is gone, so focus moves to the result.
  await expect(other.getByRole("status")).toBeFocused();
  await other.goto(COURSE);
  await expect(other.getByText("0 of 53 passed")).toBeVisible();
  await other.context().close();
});

test("a lesson still works when the browser blocks storage", async ({ page }) => {
  test.setTimeout(90_000);
  await page.addInitScript(() => {
    Object.defineProperty(window, "indexedDB", {
      value: {
        open() {
          throw new Error("blocked");
        },
      },
    });
  });
  await pass(page);
  await expect(page.getByText("not being saved")).toBeVisible();
});

for (const colorScheme of ["light", "dark"] as const) {
  test(`the progress page is accessible and fits a phone in the ${colorScheme} theme`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    await page.setViewportSize({ width: 375, height: 740 });
    await page.goto("/progress/");
    await expect(page.getByText("0 XP", { exact: true })).toBeVisible();
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) }))).toEqual([]);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
}

test("an export made while saving fails still holds what was typed", async ({ page }) => {
  await page.addInitScript(() => {
    const put = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (...args: Parameters<typeof put>) {
      if ((window as { full?: boolean }).full) throw new DOMException("full", "QuotaExceededError");
      return put.apply(this, args);
    };
  });
  await page.goto(LESSON);
  await expect(page.locator(".monaco-editor")).toBeVisible();
  await page.evaluate(() => Object.assign(window, { full: true }));
  await write(page, "typed = 1");
  await expect(page.getByText("not being saved")).toBeVisible();
  // A link, not a page load, so the text stays in this page. It asks first.
  page.once("dialog", (dialog) => void dialog.accept());
  await page.getByRole("link", { name: "Progress" }).click();
  const downloaded = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export progress" }).click();
  const file = await (await downloaded).createReadStream();
  let text = "";
  for await (const chunk of file) text += chunk;
  expect(text).toContain("typed = 1");
});

test("a file being imported says so", async ({ page }) => {
  await page.goto("/progress/");
  await expect(page.getByText("0 XP", { exact: true })).toBeVisible();
  // The message can be gone before a locator sees it, so every one is recorded.
  await page.evaluate(() => {
    const seen: string[] = [];
    Object.assign(window, { seen });
    new MutationObserver(() =>
      document.querySelectorAll('[role="status"]').forEach((node) => seen.push(node.textContent ?? "")),
    ).observe(document.body, { subtree: true, childList: true, characterData: true });
  });
  await page
    .getByLabel("Import file")
    .setInputFiles({ name: "a.json", mimeType: "application/json", buffer: Buffer.from("{ no") });
  await expect(page.getByText("That is not a JSON file.")).toBeVisible();
  expect(await page.evaluate(() => (window as unknown as { seen: string[] }).seen)).toContain("Importing…");
});

test("replacing progress says that unsaved text in every lesson goes too", async ({ page }) => {
  await page.goto("/progress/");
  await page.getByRole("radio", { name: "Replace what is here" }).check();
  const asked: string[] = [];
  page.once("dialog", (dialog) => {
    asked.push(dialog.message());
    void dialog.dismiss();
  });
  await page
    .getByLabel("Import file")
    .setInputFiles({ name: "a.json", mimeType: "application/json", buffer: Buffer.from("{}") });
  await expect.poll(() => asked).toEqual([expect.stringContaining("unsaved text")]);
  await expect(page.getByText("Nothing was imported.")).toBeVisible();
});

test("a weekly target that cannot be saved says so on the page, not in a pop-up", async ({ page }) => {
  await page.addInitScript(() => {
    const put = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (...args: Parameters<typeof put>) {
      if ((window as unknown as { full?: boolean }).full) throw new DOMException("full", "QuotaExceededError");
      return put.apply(this, args);
    };
  });
  await page.goto("/progress/");
  await page.evaluate(() => Object.assign(window, { full: true }));
  const dialogs: string[] = [];
  page.on("dialog", (dialog) => {
    dialogs.push(dialog.message());
    void dialog.dismiss();
  });
  await page.getByLabel("Days a week to aim for").selectOption("5");
  await expect(page.getByRole("alert").filter({ hasText: "could not be saved" })).toBeVisible();
  expect(dialogs).toEqual([]);
});
