import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { LESSON, pass, write } from "./support/lesson";

const heading = (page: Page, name: string) => page.getByRole("heading", { level: 1, name });
const resume = (page: Page) => page.getByRole("region", { name: "Pick up where you left off" });

test("a new visitor takes the quiz and reaches a suggested lesson", async ({ page }) => {
  await page.goto("/");
  await expect(resume(page)).toHaveCount(0);
  await page.getByRole("link", { name: "Take the start quiz" }).click();
  await page.getByLabel("No, never").check();
  await page.getByLabel("Answers from data").check();
  await page.getByLabel("With the gentlest start").check();
  await page.getByRole("button", { name: "Suggest a path" }).click();
  // The button that had focus is gone, so focus moves to the answer, and back again.
  await expect(page.getByRole("heading", { level: 2, name: "Start from zero" })).toBeFocused();
  await page.getByRole("button", { name: "Change my answers" }).press("Enter");
  await expect(page.getByLabel("No, never")).toBeFocused();
  await page.getByRole("button", { name: "Suggest a path" }).click();
  await page.getByRole("link", { name: "Start: Make Python say something" }).click();
  await expect(heading(page, "Make Python say something")).toBeVisible();

  await page.goto("/paths/");
  await expect(page.getByRole("region", { name: "Start from zero" })).toContainText("Your path");
});

test("the compiled path starts at C#, its first written course", async ({ page }) => {
  await page.goto("/quiz/");
  await page.getByLabel("Fast programs, games and tools").check();
  await page.getByLabel("Straight at my goal").check();
  await page.getByRole("button", { name: "Suggest a path" }).click();
  await page.getByRole("link", { name: "Start: Make C# say something" }).click();
  await expect(heading(page, "Make C# say something")).toBeVisible();
});

test("the quiz can be skipped", async ({ page }) => {
  await page.goto("/quiz/");
  await page.getByRole("link", { name: "Skip the quiz" }).click();
  await expect(heading(page, "Courses")).toBeVisible();
});

test("a returning learner resumes, and sees progress on the catalogue and paths", async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto(LESSON);
  await write(page, "x = 1");
  await expect(page.getByText("Saved on this device")).toBeVisible();
  await page.goto("/");
  await resume(page).getByRole("link", { name: "Resume: Make Python say something" }).click();
  await expect(heading(page, "Make Python say something")).toBeVisible();

  await pass(page);
  await page.goto("/");
  await expect(resume(page).getByRole("link", { name: "Resume: Give a value a name" })).toBeVisible();
  await page.goto("/courses/");
  await expect(page.getByText("1 of 53 passed")).toBeVisible();
  await page.goto("/paths/");
  await expect(page.getByRole("region", { name: "Work with data" })).toContainText("1 of 69 lessons passed");
});

test("home and paths still lead to lessons when storage is blocked", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "indexedDB", {
      value: {
        open() {
          throw new Error("blocked");
        },
      },
    });
  });
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Start the first lesson" })).toBeVisible();
  await page.goto("/quiz/");
  await page.getByRole("button", { name: "Suggest a path" }).click();
  await expect(page.getByRole("link", { name: "Start: Make Python say something" })).toBeVisible();
  await page.goto("/paths/");
  await expect(page.getByRole("link", { name: "Start: Make Python say something" }).first()).toBeVisible();
  // Nothing can be read, so no count is claimed.
  await expect(page.getByText("lessons passed")).toHaveCount(0);
});

test("a learner who has passed everything written is not treated as new", async ({ page }) => {
  const stamp = "2026-03-01T10:00:00.000Z";
  const written = [
    "print-a-message",
    "name-a-value",
    "do-the-sums",
    "put-values-in-text",
    "ask-for-text",
    "ask-for-numbers", "work-with-decimals",
    "compare-values",
    "run-code-if",
    "if-else",
    "choose-with-elif",
    "combine-conditions",
    "price-a-ticket",
    "repeat-with-for",
    "count-with-range",
    "add-up-in-a-loop",
    "walk-through-text",
    "repeat-while",
    "stop-with-break",
    "define-a-function",
    "pass-in-values",
    "return-a-value",
    "several-parameters",
    "decide-inside-a-function",
    "count-the-vowels",
    "make-a-list",
    "grow-a-list",
    "loop-over-a-list",
    "pick-from-a-list",
    "look-up-by-name",
    "loop-over-a-dictionary",
    "define-a-class",
    "set-up-an-object",
    "add-a-method",
    "change-an-object",
    "list-of-objects",
    "import-a-module",
    "use-random-numbers",
    "import-one-name",
    "use-a-tuple",
    "use-a-set",
    "sort-a-list",
    "remove-from-a-list",
    "slice-a-list",
    "change-text",
    "use-a-lambda",
    "map-and-filter",
    "use-a-comprehension",
    "write-a-file",
    "read-a-file",
    "check-with-assert",
    "write-a-unit-test", "handle-an-error",
  ];
  const file = {
    app: "S.Code.S",
    schemaVersion: 1,
    exportedAt: stamp,
    lessonProgress: [
      ...written.map((lesson) => ["python-foundations", lesson]),
      ...["log-a-message", "name-a-value", "do-arithmetic", "join-text", "read-input", "decide-with-if",
        "repeat-with-for", "count-in-a-loop", "keep-a-total", "loop-over-text", "repeat-while", "stop-with-break",
        "define-a-function", "pass-in-values", "return-a-value", "several-parameters", "decide-inside-a-function",
        "count-the-vowels",
        "compare-values", "choose-with-else-if", "combine-conditions", "make-a-list", "grow-a-list",
        "loop-over-a-list", "pick-from-a-list", "look-up-by-name", "meet-undefined",
        "make-an-object", "give-an-object-a-method", "make-a-class", "change-an-object", "array-of-objects",
        "remove-items", "sort-an-array", "slice-an-array", "change-text", "use-random-numbers", "choose-with-switch",
        "use-arrow-functions", "map-and-filter", "unpack-and-spread", "let-and-var", "wait-with-a-timer", "use-a-promise", "async-and-await"].map(
        (lesson) => ["javascript-foundations", lesson],
      ),
      ...[
        "print-a-message", "name-a-value", "do-the-sums", "print-with-formats", "read-a-number", "read-a-line",
        "compare-values", "run-code-if", "choose-with-else-if", "combine-conditions", "repeat-with-for",
        "add-up-in-a-loop", "walk-through-text", "repeat-while", "stop-with-break", "define-a-function",
        "pass-in-values", "return-a-value", "several-parameters", "count-the-vowels", "make-an-array",
        "loop-over-an-array", "pass-an-array", "text-as-chars", "compare-and-measure-text", "build-text-safely",
        "find-an-address", "change-through-a-pointer", "swap-two-values", "ask-for-memory", "grow-memory",
        "define-a-struct", "struct-by-pointer", "array-of-structs", "choose-with-switch", "sort-with-qsort",
      ].map((lesson) => ["c-foundations", lesson]),
      ...[
        "print-a-message", "name-a-value", "do-the-sums", "put-values-in-text", "read-a-number", "read-a-line",
        "compare-values", "run-code-if", "choose-with-else-if", "combine-conditions", "repeat-with-for",
        "add-up-in-a-loop", "walk-through-text", "repeat-while", "stop-with-break", "define-a-function",
        "pass-in-values", "return-a-value", "several-parameters", "count-the-vowels", "make-a-vector",
        "grow-a-vector", "look-up-by-name", "copy-or-reference", "follow-a-pointer", "hand-over-ownership",
        "define-a-class", "use-a-constructor", "add-a-method", "keep-data-private", "vector-of-objects",
        "choose-with-switch", "sort-a-vector", "remove-from-a-vector", "work-with-text", "use-random-numbers",
      ].map((lesson) => ["cpp-foundations", lesson]),
      ...[
        "print-a-message", "name-a-value", "do-the-sums", "read-input", "choose-with-if", "choose-with-switch", "repeat-with-loops", "nest-loops", "write-a-method", "pass-and-return", "fill-an-array", "work-with-text", "grow-a-list", "look-up-with-a-dictionary", "define-a-class", "use-a-constructor", "protect-with-properties", "inherit-a-class", "override-behaviour", "promise-with-interfaces", "handle-exceptions", "save-to-a-file", "query-with-linq", "write-a-generic", "pass-code-with-delegates", "raise-an-event", "records-and-patterns", "solve-a-problem",
      ].map((lesson) => ["csharp-foundations", lesson]),
      ...[
        "print-a-message", "name-a-value", "do-the-sums", "read-input", "choose-with-if", "choose-with-switch", "repeat-with-loops", "nest-loops", "write-a-method", "pass-and-return", "fill-an-array", "work-with-text", "define-a-class", "use-a-constructor", "keep-data-private", "inherit-a-class", "override-behaviour", "make-it-abstract", "promise-with-interfaces", "organise-with-packages", "grow-an-arraylist", "look-up-with-a-hashmap", "write-a-generic", "handle-exceptions", "save-to-a-file", "pass-code-with-lambdas", "process-with-streams", "records-and-enums",
      ].map((lesson) => ["java-foundations", lesson]),
      ...[
        "ask-a-table", "calculate-and-name", "remove-repeats", "filter-rows", "combine-conditions", "match-a-pattern",
        "find-missing-values", "sort-rows", "take-the-top", "count-and-add", "group-rows", "filter-groups",
        "join-two-tables", "keep-unmatched-rows", "add-and-change-rows", "create-and-delete",
      ].map((lesson) => ["sql-basics", lesson]),
      ...[
        "start-a-page", "headings-in-order", "make-lists", "link-to-places", "describe-your-images", "stress-what-matters", "name-the-regions", "group-with-sections", "build-a-table", "label-your-inputs", "ask-for-the-right-thing", "offer-choices-and-send",
        "add-a-stylesheet", "colour-with-contrast", "choose-by-class", "choose-by-id-and-place", "shape-the-text", "give-boxes-room", "set-width-and-centre", "change-how-boxes-sit", "show-hover-and-focus", "put-boxes-in-a-row", "line-items-up", "fit-narrow-screens",
      ].map((lesson) => ["html-and-css", lesson]),
    ].map(([course, lesson]) => ({
      lessonSlug: `${course}/${lesson}`,
      courseSlug: course,
      status: "completed",
      files: {},
      completedAt: stamp,
      updatedAt: stamp,
    })),
    attempts: [],
    rewards: [],
    achievements: [],
    activityDays: [],
    settings: {},
  };
  await page.goto("/progress/");
  await page.getByLabel("Import file").setInputFiles({
    name: "all.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(file)),
  });
  // WebKit takes several seconds to store this many lessons.
  await expect(page.getByRole("status")).toContainText("Imported 266 lessons", { timeout: 30_000 });
  await page.goto("/");
  await expect(page.getByText("passed every lesson written so far")).toBeVisible();
  await expect(page.getByRole("link", { name: "Start the first lesson" })).toHaveCount(0);
});

for (const colorScheme of ["light", "dark"] as const) {
  for (const address of ["/quiz/", "/paths/"]) {
    test(`${address} is accessible and fits a phone in the ${colorScheme} theme`, async ({ page }) => {
      await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
      await page.setViewportSize({ width: 375, height: 740 });
      await page.goto(address);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) }))).toEqual([]);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }
}
