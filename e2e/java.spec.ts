import { expect, test, type Page } from "@playwright/test";

// Java has no browser runner: without a JDK on the PC, its lessons must say so and cannot be run.
const COURSE = "/courses/java-foundations/";
const LESSON = "/courses/java-foundations/print-a-message/";

/** What the launcher says about Java. With `null` there is no launcher, so the request fails. */
async function answer(page: Page, compiler: Record<string, unknown> | null) {
  await page.route("**/api/compilers", (route) =>
    compiler === null ? route.abort() : route.fulfill({ json: { compilers: [{ language: "java", ...compiler }] } }),
  );
}

const JDK = {
  version: "25.0.5",
  path: "C:\\Program Files\\Eclipse Adoptium\\jdk-25\\bin\\javac.exe",
  folder: "C:\\Program Files\\Eclipse Adoptium\\jdk-25",
};

test("the Java course page says what is needed to run its code", async ({ page }) => {
  await page.goto(COURSE);

  await expect(page.getByText("Java lessons run only in S.Code.S on a PC with a JDK 17 or later.")).toBeVisible();
});

test("without a launcher, a Java lesson has no Run or Submit and says why", async ({ page }) => {
  await answer(page, null);
  await page.goto(LESSON);

  await expect(page.getByRole("button", { name: "Run", exact: true })).toBeDisabled();
  await expect(page.getByRole("button", { name: "Submit", exact: true })).toBeDisabled();
  await expect(page.getByText("Your code cannot run here. Java runs only when S.Code.S is started on a PC")).toBeVisible();
});

test("without a JDK, a Java lesson gives the install steps and cannot run", async ({ page }) => {
  await answer(page, { found: false, usable: false, reason: "No Java compiler (JDK) was found." });
  await page.goto(LESSON);

  await expect(page.getByRole("button", { name: "Run", exact: true })).toBeDisabled();
  await expect(page.getByRole("button", { name: "Submit", exact: true })).toBeDisabled();
  await expect(page.getByText("To use a JDK 17 or later on this PC, install it:")).toBeVisible();
  await expect(page.getByRole("link", { name: "adoptium.net" })).toBeVisible();
  await expect(page.getByText("No Java compiler (JDK) was found.")).toBeVisible();
});

test("a JDK that has not been allowed yet keeps Run disabled until the learner allows it", async ({ page }) => {
  await answer(page, { found: true, usable: false, needsAgreement: true, ...JDK });
  await page.goto(LESSON);

  await expect(page.getByRole("button", { name: "Run", exact: true })).toBeDisabled();
  await expect(page.getByRole("button", { name: "Allow and use Java" })).toBeVisible();
  await expect(page.getByText("Until you allow it, your code cannot run.")).toBeVisible();
});

test("a usable JDK enables Run and Submit, and says which Java runs the code", async ({ page }) => {
  await answer(page, { found: true, usable: true, granted: true, ...JDK });
  await page.goto(LESSON);

  await expect(page.getByRole("button", { name: "Run", exact: true })).toBeEnabled();
  await expect(page.getByRole("button", { name: "Submit", exact: true })).toBeEnabled();
  await expect(page.getByText("Your code runs with Java 25.0.5 on this PC.")).toBeVisible();
});
