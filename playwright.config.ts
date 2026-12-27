import { defineConfig, devices } from "@playwright/test";

const URL = "http://localhost:4173/aisdlc-kanban/";

export default defineConfig({
  testDir: "docs/tests/e2e",
  forbidOnly: Boolean(process.env.CI),
  use: { baseURL: URL },
  projects: [
    { name: "desktop-chromium", use: { ...devices["Desktop Chrome"] } },
    {
      name: "phone-webkit",
      use: { ...devices["iPhone 13"], viewport: { width: 360, height: 740 } },
    },
  ],
  webServer: {
    command: "npm run build && npm run preview -- --port 4173 --strictPort",
    url: URL,
  },
});
