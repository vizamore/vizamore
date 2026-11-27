import { defineConfig, devices } from "@playwright/test";

// Runs against the dev servers (npm run db:start, dev:web, dev:team).
// Starts them if they aren't already running.
export default defineConfig({
  testDir: "e2e",
  timeout: 90_000,
  expect: { timeout: 15_000 },
  fullyParallel: false,
  workers: 1,
  reporter: [["list"]],
  use: {
    trace: "retain-on-failure",
    actionTimeout: 15_000,
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
  ],
  webServer: [
    { command: "npm run dev:web", url: "http://localhost:3000", reuseExistingServer: true, timeout: 180_000 },
    { command: "npm run dev:team", url: "http://localhost:3001/login", reuseExistingServer: true, timeout: 180_000 },
  ],
});
