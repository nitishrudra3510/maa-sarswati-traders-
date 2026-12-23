import { defineConfig, devices } from "@playwright/test";

const WRITES = /admin-products\.spec\.ts/;
const PORT = Number(process.env.PORT ?? 3100);

export default defineConfig({
  testDir: "./tests/e2e",
  // Most specs write to one remote Supabase project (users, enquiries, products), so they run one at a time.
  // Parallel runs made calls slow and timed out at random. No retries: a real failure must show.
  fullyParallel: false,
  workers: 1,
  timeout: 90_000,
  expect: { timeout: 10_000 },
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
  },
  projects: [
    { name: "desktop", testIgnore: WRITES, use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
    { name: "phone", testIgnore: WRITES, use: { ...devices["Pixel 7"], viewport: { width: 390, height: 844 } } },
    // Changes products and company settings, which every public page reads (and caches).
    // So it runs alone, after the other projects have finished.
    { name: "admin-writes", testMatch: WRITES, dependencies: ["desktop", "phone"], use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
  ],
  webServer: {
    command: `npm run build && npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 240_000,
  },
});
