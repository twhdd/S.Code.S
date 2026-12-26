import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const LESSON = "/courses/python-foundations/print-a-message/";
const SOLUTION = 'print("Ready to code!")\nprint("Line two, coming through.")';

/** Below 960 px the workspace shows one part at a time. */
async function openTab(page: Page, name: string) {
  const tab = page.getByRole("tab", { name });
  if (await tab.isVisible()) await tab.click();
}

async function write(page: Page, code: string) {
  await openTab(page, "Code");
  await page.locator(".monaco-editor .view-lines").click();
  // Monaco picks its shortcuts from the browser's name, which can differ from this machine's.
  const mac = await page.evaluate(() => navigator.userAgent.includes("Mac"));
  await page.keyboard.press(mac ? "Meta+a" : "Control+a");
  await page.keyboard.press("Delete");
  await page.keyboard.type(code);
  await expect(page.locator(".monaco-editor .view-line")).toHaveText(code.split("\n"));
}

const outside = (page: Page) => {
  const problems: string[] = [];
  page.on("pageerror", (error) => problems.push(error.message));
  page.on("console", (message) => message.type() === "error" && problems.push(message.text()));
  page.on("request", (request) => {
    const url = new URL(request.url());
    if (url.protocol.startsWith("http") && url.hostname !== "127.0.0.1") problems.push(request.url());
  });
  return problems;
};

for (const [width, height] of [
  [375, 740],
  [768, 1024],
  [1280, 800],
]) {
  test(`a new visitor passes the first lesson at ${width} px`, async ({ page }) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width, height });
    const problems = outside(page);

    await page.goto("/");
    await page.getByRole("link", { name: "Start the first lesson" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Make Python say something" })).toBeVisible();

    await write(page, 'print("Ready to code!")');
    await page.getByRole("button", { name: "Submit" }).click();
    await expect(page.getByText("Use one print for each line")).toBeVisible({ timeout: 60_000 });

    await write(page, SOLUTION);
    await page.getByRole("button", { name: "Run" }).click();
    await expect(page.getByRole("region", { name: "Output" })).toContainText("Line two, coming through.");
    await page.getByRole("button", { name: "Submit" }).click();
    await expect(page.getByText("Lesson passed")).toBeVisible();

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    expect(problems).toEqual([]);

    await page.getByRole("link", { name: "Next lesson" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Give a value a name" })).toBeVisible();
  });
}

test("a program can be given input and stopped", async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto("/courses/python-foundations/ask-for-text/");
  await write(page, "name = input()\nprint('got ' + name)");
  await page.getByLabel("Program input").fill("Sam");
  await page.getByRole("button", { name: "Run" }).click();
  await expect(page.getByRole("region", { name: "Output" })).toContainText("got Sam", { timeout: 60_000 });

  await write(page, "while True: pass");
  await page.getByRole("button", { name: "Run" }).click();
  await page.getByRole("button", { name: "Stop" }).click();
  await expect(page.getByRole("region", { name: "Output" })).toContainText("Stopped");
});

test("Escape then Tab leaves the editor, and Tab alone indents", async ({ page }) => {
  await page.goto(LESSON);
  await write(page, "x");
  await page.keyboard.press("Home");
  await page.keyboard.press("Tab");
  await expect(page.locator(".monaco-editor textarea, .monaco-editor .native-edit-context").first()).toBeFocused();
  await page.keyboard.press("Escape");
  await page.keyboard.press("Tab");
  await expect(page.locator(".monaco-editor :focus")).toHaveCount(0);
});

test("a plain text box stands in when the editor cannot load", async ({ page }) => {
  await page.route("**/editor/editor.js", (route) => route.abort());
  await page.goto(LESSON);
  await page.getByRole("textbox", { name: "Code" }).fill(SOLUTION);
  await expect(page.getByText("Press Escape")).toHaveCount(0);
  await page.getByRole("button", { name: "Submit" }).click();
  await expect(page.getByText("Lesson passed")).toBeVisible({ timeout: 60_000 });
});

test("keeps the code when Python cannot load", async ({ page }) => {
  await page.route("**/runner/python/**", (route) => route.abort());
  await page.goto(LESSON);
  await write(page, "print(123)");
  await page.getByRole("button", { name: "Run" }).click();
  await openTab(page, "Result");
  await expect(page.getByRole("region", { name: "Output" }).getByRole("alert")).toContainText("Your code is kept", { timeout: 80_000 });
  await openTab(page, "Code");
  await expect(page.locator(".monaco-editor .view-lines")).toContainText("print(123)");
});

test("running again works after the runner failed to load", async ({ page }) => {
  test.setTimeout(90_000);
  let fail = true;
  await page.route("**/runner/python.worker.js", (route) => (fail ? route.abort() : route.continue()));
  await page.goto(LESSON);
  await write(page, "print(123)");
  await page.getByRole("button", { name: "Run" }).click();
  const output = page.getByRole("region", { name: "Output" });
  await expect(output).toContainText("Your code is kept");
  fail = false;
  await page.getByRole("button", { name: "Run" }).click();
  await expect(output).toContainText("123", { timeout: 60_000 });
});

test("leaving a lesson without running anything starts no runner", async ({ page }) => {
  await page.goto(LESSON);
  await page.getByRole("link", { name: "Next lesson" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Give a value a name" })).toBeVisible();
  await expect(page.locator('iframe[title="Code runner"]')).toHaveCount(0);
});

test("the catalogue filters by topic and difficulty", async ({ page }) => {
  await page.goto("/courses/");
  await page.getByLabel("Topic").selectOption("Data");
  await expect(page.getByRole("heading", { level: 2 })).toHaveText(["SQL basics"]);
  await page.getByLabel("Difficulty").selectOption("Intermediate");
  await expect(page.getByText("No courses match")).toBeVisible();
});

test("the catalogue filters courses and says when nothing matches", async ({ page }) => {
  await page.goto("/courses/");
  await page.getByLabel("Search courses").fill("database");
  await expect(page.getByRole("heading", { level: 2 })).toHaveText(["SQL basics"]);
  await page.getByLabel("Search courses").fill("zzz");
  await expect(page.getByText("No courses match")).toBeVisible();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(page.getByRole("heading", { level: 2 })).toHaveCount(7);
});

test("the course page lists its lessons and time", async ({ page }) => {
  await page.goto("/courses/");
  await page.getByRole("link", { name: "Python foundations" }).click();
  await expect(page.getByRole("heading", { level: 2, name: "First programs" })).toBeVisible();
  await expect(page.getByText("39 minutes")).toBeVisible();
  await expect(page.getByRole("link", { name: /Turn typed text into a number/ })).toBeVisible();
});

for (const colorScheme of ["light", "dark"] as const) {
  test(`new pages have no detectable accessibility problems in the ${colorScheme} theme`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    for (const url of ["/courses/", "/courses/python-foundations/", LESSON]) {
      await page.goto(url);
      // Monaco's own markup is its authors' responsibility; the keyboard way out is stated beside it.
      if (url === LESSON) await page.locator(".monaco-editor").waitFor();
      const { violations } = await new AxeBuilder({ page }).exclude(".monaco-editor").analyze();
      expect(violations.map(({ id, nodes }) => ({ url, id, targets: nodes.map((node) => node.target) }))).toEqual([]);
    }
  });
}
