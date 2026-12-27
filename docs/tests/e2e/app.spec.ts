import { expect, test, type Page } from "@playwright/test";

const CORS = { "access-control-allow-origin": "*" };
const ITEMS = [
  {
    kind: "story",
    title: "Loaded story",
    stage: "build",
    state: "in_progress",
    stateText: "In progress",
    notes: "",
    links: [],
  },
];

type Replies = { repoStatus?: number; claudeStatus?: number };

async function mockServices(page: Page, replies: Replies = {}) {
  const { repoStatus = 200, claudeStatus = 200 } = replies;
  await page.route("https://api.github.com/**", (route) => {
    const file = route.request().url().includes("/contents/");
    return route.fulfill({
      status: file ? 200 : repoStatus,
      headers: CORS,
      json: file
        ? {
            type: "file",
            size: 8,
            content: Buffer.from("# Status").toString("base64"),
          }
        : { default_branch: "main" },
    });
  });
  await page.route("https://api.anthropic.com/**", (route) =>
    route.fulfill({
      status: claudeStatus,
      headers: { ...CORS, "x-should-retry": "false" },
      json:
        claudeStatus === 200
          ? {
              id: "msg_1",
              type: "message",
              role: "assistant",
              model: "claude-haiku-5-5",
              content: [
                { type: "text", text: JSON.stringify({ items: ITEMS }) },
              ],
              stop_reason: "end_turn",
              usage: { input_tokens: 1, output_tokens: 1 },
            }
          : { type: "error", error: { type: "api_error", message: "Busy." } },
    }),
  );
}

async function addKey(page: Page) {
  await page.getByLabel("Your key").fill("test-key");
  await page.getByRole("button", { name: "Save key" }).click();
}

test("first visit, load and reload", async ({ page }) => {
  await mockServices(page);
  await page.goto("./");

  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("button", { name: "View sample board" }).click();
  await expect(page.getByText("Sample, not live")).toBeVisible();

  await page.getByRole("button", { name: "Update" }).click();
  await addKey(page);
  await expect(page.getByText("Loaded story")).toBeVisible();

  await page.reload();
  await expect(page.getByText("Loaded story")).toBeVisible();
  await expect(page.getByRole("dialog")).toBeHidden();
});

for (const [name, replies, text] of [
  ["a missing repo", { repoStatus: 404 }, "Repository not found"],
  ["GitHub failing", { repoStatus: 500 }, "could not be reached"],
  ["a rejected key", { claudeStatus: 401 }, "did not accept the API key"],
  ["Claude's limit", { claudeStatus: 429 }, "Claude reported: Busy."],
] as const) {
  test(`explains ${name}`, async ({ page }) => {
    await mockServices(page, replies);
    await page.goto("./");
    await page.getByRole("button", { name: "View sample board" }).click();
    await page.getByRole("button", { name: "Update" }).click();
    await addKey(page);
    await expect(page.getByRole("alert")).toContainText(text);
  });
}

test("explains a URL that is not a repo", async ({ page }) => {
  await page.goto("./");
  await page.getByRole("button", { name: "View sample board" }).click();
  await page.getByRole("combobox").fill("https://gitlab.com/o/r");
  await page.getByRole("combobox").press("Enter");
  await expect(page.getByRole("alert")).toContainText("not understood");
});

test("remembers light mode from the first paint", async ({ page }) => {
  await page.goto("./");
  await page.getByRole("button", { name: "View sample board" }).click();
  await page.getByRole("button", { name: "Switch to light mode" }).click();

  // Without the app's script, only the script in the head can set the mode.
  await page.route("**/assets/*.js", (route) => route.abort());
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});

test("card details open and close with the keyboard", async ({ page }) => {
  await page.goto("./");
  await page.getByRole("button", { name: "View sample board" }).click();
  const card = page.getByRole("button", { name: /Write the MVP specs/ });
  await card.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(card).toBeFocused();
});

test("tabs and swiping change column on a phone", async ({ page }, info) => {
  test.skip(!info.project.name.startsWith("phone"), "phones only");
  await page.goto("./");
  await page.getByRole("button", { name: "View sample board" }).click();

  await page.getByRole("tab", { name: /^Test/ }).click();
  await expect(page.getByRole("region", { name: /^Test/ })).toBeInViewport({
    ratio: 0.9,
  });

  await page
    .locator(".board-scroller")
    .evaluate((box) => box.scrollTo({ left: box.scrollWidth }));
  await expect(page.getByRole("tab", { name: /^Monitor/ })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  const widths = await page.evaluate(() => [
    document.documentElement.scrollWidth,
    window.innerWidth,
  ]);
  expect(widths[0]).toBe(widths[1]);
});
