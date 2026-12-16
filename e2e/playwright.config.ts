import { defineConfig, devices } from "@playwright/test";

const PORT = Number(process.env.WEBSERVER_PORT || 4173);
const BASE_URL = `http://127.0.0.1:${PORT}`;

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  // Cap workers so several worktrees / agents do not starve the host with browser bursts.
  // Local default is 1 (python http.server can reset concurrent first-hit connections); raise via PLAYWRIGHT_WORKERS if desired.
  workers: process.env.CI ? 1 : Number(process.env.PLAYWRIGHT_WORKERS || 1),
  maxFailures: process.env.CI ? 10 : 5,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: BASE_URL,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
    actionTimeout: 10_000,
  },
  expect: {
    toHaveScreenshot: {
      animations: "disabled",
      maxDiffPixelRatio: 0.01,
    },
  },
  // Reuse a running local server locally; start a fresh static server in CI.
  // Set WEBSERVER_PORT per worktree to avoid port collisions between parallel agents.
  webServer: {
    command: `python3 -m http.server ${PORT} --bind 127.0.0.1 -d ../prototype`,
    url: BASE_URL,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
    stdout: "ignore",
    stderr: "pipe",
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    // Run `PW_WEBKIT=1 npx playwright install webkit` once, then `PW_WEBKIT=1 npx playwright test` for cross-engine coverage.
    ...(process.env.PW_WEBKIT === "1" ? [{ name: "webkit", use: { ...devices["Desktop Safari"] } }] : []),
  ],
});
