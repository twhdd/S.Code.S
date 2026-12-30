import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const SIZES = [
  { name: "mobile", width: 375, height: 812 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "desktop", width: 1280, height: 800 },
];

for (const size of SIZES) {
  test(`fits a ${size.name} screen without sideways scrolling`, async ({ page }) => {
    await page.setViewportSize(size);
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBe(0);
  });
}

test("pressing a pad updates the code and its result", async ({ page }) => {
  await page.goto("/");
  const pad = page.getByRole("button", { name: "Pad 2" });
  await expect(pad).toHaveAttribute("aria-pressed", "false");
  await pad.click();
  await expect(pad).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByTestId("pad-code")).toHaveText("pads = [1, 1, 0, 1, 0, 0, 1, 0]");
  await expect(page.getByTestId("pad-output")).toHaveText("Taps: 4");
});

test("remembers the chosen theme after a reload", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  await page.getByRole("button", { name: "Switch theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(28, 22, 19)");
});

// Orange #ee8f2f is too faint on the cream background; icons need 3:1.
for (const [colorScheme, color] of [["light", "rgb(179, 92, 10)"], ["dark", "rgb(238, 143, 47)"]] as const) {
  test(`header icons stand out in the ${colorScheme} theme`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto("/");
    const nav = page.getByRole("navigation", { name: "Main" });
    for (const name of ["Home", "Courses", "Paths", "Progress"]) {
      await expect(nav.getByRole("link", { name })).toHaveCSS("color", color);
    }
  });
}

test("loads without contacting another site or logging errors",async ({ page, baseURL }) => {
  const outside: string[] = [];
  const errors: string[] = [];
  page.on("request", (request) => {
    const url = request.url();
    if (!url.startsWith(baseURL!) && !/^(data|blob):/.test(url)) outside.push(url);
  });
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/", { waitUntil: "networkidle" });
  expect(outside).toEqual([]);
  expect(errors).toEqual([]);
});

test("uses the bundled fonts", async ({ page }) => {
  await page.goto("/");
  const loaded = await page.evaluate(async () => {
    await document.fonts.ready;
    return [...document.fonts].filter((font) => font.status === "loaded").map((font) => font.family.replaceAll('"', ""));
  });
  expect(loaded).toEqual(
    expect.arrayContaining(["Bricolage Grotesque Variable", "Atkinson Hyperlegible Next Variable", "Commit Mono"]),
  );
});

for (const colorScheme of ["light", "dark"] as const) {
  test(`has no detectable accessibility problems in the ${colorScheme} theme`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    await page.goto("/");
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) }))).toEqual([]);
  });
}

test("shows a helpful page for unknown addresses", async ({ page }) => {
  const response = await page.goto("/no-such-page/");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("link", { name: "Go to the home page" })).toBeVisible();
});

test("the start quiz link is at least 44 px tall on the home and paths pages", async ({ page }) => {
  for (const url of ["/", "/paths/"]) {
    await page.goto(url);
    const box = await page.getByRole("link", { name: "Take the start quiz" }).boundingBox();
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
  }
});
