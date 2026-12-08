import { defineConfig, devices } from "@playwright/test";

// Runs against the production build: `npm run build` first. Uses the installed Edge, no browser download.
export default defineConfig({
  testDir: "e2e",
  outputDir: "qa/test-results",
  reporter: [["list"], ["json", { outputFile: "qa/results.json" }]],
  use: { baseURL: "http://localhost:3100", channel: "msedge", locale: "en-US" },
  webServer: { command: "npx next start -p 3100", url: "http://localhost:3100/en", reuseExistingServer: false, timeout: 60_000, env: { CONTACT_RATE_LIMIT: "100" } },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Edge"], viewport: { width: 1440, height: 900 } } },
    { name: "mobile", use: { ...devices["Pixel 7"], channel: "msedge" } },
  ],
});
