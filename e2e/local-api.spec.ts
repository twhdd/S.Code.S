// What only a real browser can show: which Origin it sends the launcher.
import { expect, test } from "@playwright/test";

const BODY = JSON.stringify({ language: "cpp", code: "", input: "", id: "e2e-local-api-01" });

test("the app's page gets through to the launcher", async ({ page }) => {
  await page.goto("/");

  const answer = await page.evaluate(async (body) => {
    const response = await fetch("/api/run", { method: "POST", headers: { "Content-Type": "application/json" }, body });
    return { status: response.status, ...(await response.json()) };
  }, BODY);

  // Past the Origin check: whatever the PC's compilers say, the page's Origin was accepted.
  expect(answer.message).not.toBe("This origin is not allowed.");
});

test("a sandboxed frame cannot ask it to run anything", async ({ page }) => {
  await page.goto("/");
  const statuses: number[] = [];
  page.on("response", (response) => {
    if (response.url().endsWith("/api/run")) statuses.push(response.status());
  });

  await page.evaluate(
    (body) =>
      new Promise<void>((done) => {
        addEventListener("message", () => done(), { once: true });
        const frame = document.createElement("iframe");
        frame.setAttribute("sandbox", "allow-scripts");
        const attempt = `fetch(${JSON.stringify(`${location.origin}/api/run`)}, { method: "POST", mode: "no-cors", body: ${JSON.stringify(body)} })`;
        frame.srcdoc = `<script>${attempt}.finally(() => parent.postMessage("done", "*"))</script>`;
        document.body.append(frame);
      }),
    BODY,
  );
  await page.waitForTimeout(500);

  // Blocked before it left, or refused by the launcher. Never accepted.
  expect(statuses.filter((status) => status !== 403)).toEqual([]);
});
