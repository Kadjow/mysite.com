import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  forbidOnly: true,
  retries: 0,
  // E0: the default (half the cores = 6) saturates this machine and the single `next start`
  // process — tests time out at random. 2 workers is stable. Baseline captures run via `pnpm test:baseline` (1 worker).
  workers: 2,
  reporter: [["list"]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
  },
  webServer: {
    // Serves the existing production build. Never builds; never `next dev`.
    command: `pnpm start --port ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: true,
    timeout: 120_000,
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] }, grepInvert: /@baseline/ },
    { name: "webkit-smoke", use: { ...devices["Desktop Safari"] }, grep: /@smoke/, grepInvert: /@baseline/ },
    { name: "baseline", use: { ...devices["Desktop Chrome"] }, grep: /@baseline/ },
  ],
});
