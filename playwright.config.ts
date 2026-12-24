import { defineConfig, devices } from "@playwright/test";

// The built site, on the built package: what others get. `npm run build` comes first.
export default defineConfig({
  testDir: "tests/browser",
  fullyParallel: true,
  workers: 3,
  timeout: 60_000,
  use: { baseURL: "http://localhost:5198", viewport: { width: 1400, height: 860 } },
  webServer: { command: "npm run preview -w site -- --port 5198 --strictPort", url: "http://localhost:5198/index.html", reuseExistingServer: !process.env.CI },
  projects: [
    { name: "chrome", use: { ...devices["Desktop Chrome"], viewport: { width: 1400, height: 860 } } },
    { name: "firefox", use: { ...devices["Desktop Firefox"], viewport: { width: 1400, height: 860 } } },
    { name: "safari", use: { ...devices["Desktop Safari"], viewport: { width: 1400, height: 860 } } },
  ],
});
