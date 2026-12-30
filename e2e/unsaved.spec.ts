import { expect, test, type Page } from "@playwright/test";
import { LESSON, openTab, write } from "./support/lesson";

type Controls = { full?: boolean; blocked?: boolean };

/** Lets a test fill the storage, or stop the database opening, and undo either. */
async function controlStorage(page: Page) {
  await page.addInitScript(() => {
    const controls = window as Controls;
    controls.blocked = sessionStorage.getItem("blocked") === "yes";
    const put = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (...args: Parameters<typeof put>) {
      if (controls.full) throw new DOMException("full", "QuotaExceededError");
      return put.apply(this, args);
    };
    const open = IDBFactory.prototype.open;
    IDBFactory.prototype.open = function (...args: Parameters<typeof open>) {
      if (controls.blocked) throw new DOMException("blocked", "UnknownError");
      return open.apply(this, args);
    };
  });
}

const set = (page: Page, controls: Controls) => page.evaluate((value) => Object.assign(window, value), controls);
const editor = (page: Page) => page.locator(".monaco-editor .view-lines");
const notSaved = (page: Page) => page.getByText("not being saved");

/** What the browser asks before a reload or a closed tab: true means the learner is warned. */
const warnsOnUnload = (page: Page) =>
  page.evaluate(() => {
    const event = new Event("beforeunload", { cancelable: true });
    window.dispatchEvent(event);
    return event.defaultPrevented;
  });

async function saved(page: Page, code: string) {
  await page.goto(LESSON);
  await write(page, code);
  await expect(page.getByText("Saved on this device")).toBeVisible();
}

async function failToSave(page: Page, code: string) {
  await set(page, { full: true });
  await write(page, code);
  await expect(notSaved(page)).toBeVisible();
}

/** Reloads with the database refusing to open. */
async function reopenBlocked(page: Page) {
  await page.evaluate(() => sessionStorage.setItem("blocked", "yes"));
  await page.reload();
  await expect(page.locator(".monaco-editor")).toBeVisible();
  await page.evaluate(() => sessionStorage.removeItem("blocked"));
  await set(page, { blocked: false });
}

/** Through links only, so the page is never loaded again. */
async function returnToLesson(page: Page) {
  await openTab(page, "Lesson");
  await page.getByRole("link", { name: "Python foundations" }).click();
  await page.getByRole("link", { name: /Make Python say something/ }).click();
  await expect(page.locator(".monaco-editor")).toBeVisible();
}

test.beforeEach(async ({ page }) => controlStorage(page));

test("code that could not be opened is never written over", async ({ page }) => {
  await saved(page, "mine = 1");
  await reopenBlocked(page);
  await write(page, "typed = 2");
  // Longer than the pause before a save.
  await page.waitForTimeout(1500);
  await expect(page.getByText("could not be opened")).toBeVisible();
  expect(await warnsOnUnload(page)).toBe(true);
  page.on("dialog", (dialog) => dialog.accept());
  await page.reload();
  await expect(editor(page)).toContainText("mine = 1");
});

test("code opens and saves again once the database does", async ({ page }) => {
  await saved(page, "mine = 1");
  await reopenBlocked(page);
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  await expect(editor(page)).toContainText("mine = 1");
  await write(page, "mine = 3");
  await expect(page.getByText("Saved on this device")).toBeVisible();
});

test("a link out of a lesson warns when saving has failed, and nothing is lost", async ({ page }) => {
  await page.goto(LESSON);
  await failToSave(page, "kept = 1");
  expect(await warnsOnUnload(page)).toBe(true);

  const messages: string[] = [];
  page.once("dialog", (dialog) => {
    messages.push(dialog.message());
    void dialog.dismiss();
  });
  await page.getByRole("link", { name: "Next lesson" }).click();
  await expect.poll(() => messages).toEqual([expect.stringContaining("not saved")]);
  await expect(page).toHaveURL(new RegExp(`${LESSON}$`));
  await expect(editor(page)).toContainText("kept = 1");

  page.once("dialog", (dialog) => void dialog.accept());
  await page.getByRole("link", { name: "Next lesson" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Give a value a name" })).toBeVisible();
  await returnToLesson(page);
  await expect(editor(page)).toContainText("kept = 1");

  await set(page, { full: false });
  await expect(page.getByText("Saved on this device")).toBeVisible({ timeout: 15_000 });
  expect(await warnsOnUnload(page)).toBe(false);
  await page.reload();
  await expect(editor(page)).toContainText("kept = 1");
});

test("going back asks first, and accepting keeps text that could not be saved", async ({ page }) => {
  await page.goto("/courses/python-foundations/");
  await page.getByRole("link", { name: /Make Python say something/ }).click();
  await expect(page.locator(".monaco-editor")).toBeVisible();
  await failToSave(page, "back = 1");
  const messages: string[] = [];
  page.once("dialog", (dialog) => {
    messages.push(dialog.message());
    void dialog.accept();
  });
  await page.goBack();
  await expect(page.getByRole("heading", { level: 1, name: "Python foundations" })).toBeVisible();
  expect(messages).toEqual([expect.stringContaining("not saved")]);
  // The text now lives only in this page, so closing it must still ask.
  expect(await warnsOnUnload(page)).toBe(true);
  // Going forward into the unsaved page may ask again (Chromium does); accepting brings the text back.
  page.on("dialog", (dialog) => void dialog.accept());
  await page.goForward();
  await expect(editor(page)).toContainText("back = 1");
});

test("going back and then staying keeps the lesson and its text", async ({ page }) => {
  await page.goto("/courses/python-foundations/");
  await page.getByRole("link", { name: /Make Python say something/ }).click();
  await expect(page.locator(".monaco-editor")).toBeVisible();
  await failToSave(page, "stay = 1");
  const asked: string[] = [];
  page.once("dialog", (dialog) => {
    asked.push(dialog.message());
    void dialog.dismiss();
  });
  await page.goBack();
  await expect.poll(() => asked).toEqual([expect.stringContaining("not saved")]);
  await expect(editor(page)).toContainText("stay = 1");
  await expect(page).toHaveURL(new RegExp(`${LESSON}$`));
});

test("a Back after a link opened a lesson asks, Cancel keeps the typed code, and the next Back asks again", async ({ page }) => {
  await page.goto("/courses/python-foundations/");
  await page.getByRole("link", { name: /Make Python say something/ }).click();
  await expect(page.locator(".monaco-editor")).toBeVisible();
  await page.getByRole("link", { name: "Next lesson" }).click();
  const next = page.getByRole("heading", { level: 1, name: "Give a value a name" });
  await expect(next).toBeVisible();
  await failToSave(page, "pushed = 1");
  const asked: string[] = [];
  page.on("dialog", (dialog) => {
    asked.push(dialog.message());
    void dialog.dismiss();
  });
  await page.goBack();
  await expect.poll(() => asked.length).toBe(1);
  await expect(next).toBeVisible();
  await expect(editor(page)).toContainText("pushed = 1");
  // The guard must still be on after Cancel, so a second Back asks too.
  await page.goBack();
  await expect.poll(() => asked.length).toBe(2);
  await expect(next).toBeVisible();
  await expect(editor(page)).toContainText("pushed = 1");
  expect(asked).toEqual([expect.stringContaining("not saved"), expect.stringContaining("not saved")]);
});

test("a return that never happens leaves the next Back asking", async ({ page }) => {
  await page.goto("/courses/python-foundations/");
  await page.getByRole("link", { name: /Make Python say something/ }).click();
  await expect(page.locator(".monaco-editor")).toBeVisible();
  await page.getByRole("link", { name: "Next lesson" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Give a value a name" })).toBeVisible();
  await failToSave(page, "stuck = 1");
  // The guard's own move back does nothing once, so no popstate follows it.
  await page.evaluate(() => {
    const go = history.go.bind(history);
    history.go = () => {
      history.go = go;
    };
  });
  const asked: string[] = [];
  page.on("dialog", (dialog) => {
    asked.push(dialog.message());
    void dialog.dismiss();
  });
  await page.goBack();
  await expect.poll(() => asked.length).toBe(1);
  await page.goBack();
  await expect.poll(() => asked.length).toBe(2);
});

test("going forward asks first, and staying puts the learner back on the lesson", async ({ page }) => {
  await page.goto("/courses/python-foundations/");
  await page.getByRole("link", { name: /Make Python say something/ }).click();
  await expect(page.locator(".monaco-editor")).toBeVisible();
  await page.getByRole("link", { name: "Next lesson" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Give a value a name" })).toBeVisible();
  await page.goBack();
  await expect(editor(page)).toBeVisible();
  await failToSave(page, "forward = 1");
  const asked: string[] = [];
  page.once("dialog", (dialog) => {
    asked.push(dialog.message());
    void dialog.dismiss();
  });
  await page.goForward();
  await expect.poll(() => asked).toEqual([expect.stringContaining("not saved")]);
  await expect(page).toHaveURL(new RegExp(`${LESSON}$`));
  await expect(editor(page)).toContainText("forward = 1");
  // Still guarded: the refused move must not switch the warning off.
  expect(await warnsOnUnload(page)).toBe(true);
});

test("leaving after a normal save asks nothing", async ({ page }) => {
  await saved(page, "x = 1");
  expect(await warnsOnUnload(page)).toBe(false);
  const messages: string[] = [];
  page.on("dialog", (dialog) => {
    messages.push(dialog.message());
    void dialog.dismiss();
  });
  await page.getByRole("link", { name: "Next lesson" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Give a value a name" })).toBeVisible();
  expect(messages).toEqual([]);
});

test("resetting a course also drops its unsaved text", async ({ page }) => {
  await saved(page, "x = 1");
  await failToSave(page, "gone = 2");
  page.on("dialog", (dialog) => void dialog.accept());
  await page.getByRole("link", { name: "Progress" }).click();
  await expect(page.getByRole("button", { name: "Reset Python foundations" })).toBeVisible();
  await set(page, { full: false });
  await page.getByRole("button", { name: "Reset Python foundations" }).click();
  await expect(page.getByRole("status")).toContainText("was reset");
  await page.getByRole("link", { name: "Courses" }).click();
  await page.getByRole("link", { name: /Python foundations/ }).first().click();
  await page.getByRole("link", { name: /Make Python say something/ }).click();
  await expect(editor(page)).toContainText("Write your two instructions");
});
