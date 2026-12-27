import { expect, test } from "@playwright/test";

test("the app opens", async ({ page }) => {
  await page.goto("./");
  await expect(page).toHaveTitle("AI-SDLC Kanban");
});
