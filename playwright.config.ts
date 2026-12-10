import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests/browser",
  fullyParallel: false,
  workers: 1,
  timeout: 30000,
  use: {
    baseURL: process.env.TEST_BASE_URL ?? "http://127.0.0.1:3000",
    headless: true,
    launchOptions: {
      channel:
        process.env.BROWSER_CHANNEL ??
        (process.platform === "win32" ? "msedge" : "chromium"),
    },
  },
  webServer: process.env.TEST_BASE_URL
    ? undefined
    : {
        command:
          process.platform === "win32" ? "npm.cmd run dev" : "npm run dev",
        url: "http://127.0.0.1:3000",
        reuseExistingServer: true,
        timeout: 120000,
      },
  projects: [
    { name: "desktop", use: { viewport: { width: 1440, height: 1000 } } },
    { name: "tablet", use: { viewport: { width: 820, height: 1180 } } },
    { name: "mobile", use: { viewport: { width: 390, height: 844 } } },
  ],
});
