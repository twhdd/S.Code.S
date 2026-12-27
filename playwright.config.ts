import { defineConfig, devices } from "@playwright/test";

const PORT = 4199;

// Tests run against the packaged build through the launcher, as a learner would use it.
export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  workers: 3,
  // The editor can take longer than the default 5 s to arrive in Firefox under a full run.
  expect: { timeout: 10_000 },
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: { baseURL: `http://127.0.0.1:${PORT}`, trace: "retain-on-failure" },
  webServer: {
    command: "node launcher/start.mjs",
    env: { SCODES_PORT: String(PORT) },
    url: `http://127.0.0.1:${PORT}`,
  },
  projects: [
    // The full build: Playwright's default headless shell crashes on Linux at any WebAssembly
    // out-of-bounds trap, which real Chromium reports as an ordinary error.
    { name: "chromium", use: { ...devices["Desktop Chrome"], channel: "chromium" } },
    { name: "firefox", use: { ...devices["Desktop Firefox"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
  ],
});
