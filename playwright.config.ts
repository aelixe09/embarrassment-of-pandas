import { existsSync } from "node:fs";
import { defineConfig } from "@playwright/test";

const PORT = 8788;
/* Cloud sessions come with a browser. Elsewhere: pnpm exec playwright install chromium */
const installed = "/opt/pw-browsers/chromium";

export default defineConfig({
  testDir: "tests/e2e",
  outputDir: "test-results",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
    launchOptions: existsSync(installed) ? { executablePath: installed } : {},
  },
  /* the built site, served the way Cloudflare serves it: run `pnpm build` first */
  webServer: {
    command: `pnpm exec wrangler dev --port ${PORT} --log-level error`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
