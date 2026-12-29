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

type Replies = {
  repoStatus?: number;
  claudeStatus?: number;
  fileStatus?: number;
  fileSize?: number;
  rateLimited?: boolean;
  stopReason?: string;
};

async function mockServices(page: Page, replies: Replies = {}) {
  const {
    repoStatus = 200,
    claudeStatus = 200,
    fileStatus = 200,
    fileSize = 8,
    rateLimited = false,
    stopReason = "end_turn",
  } = replies;
  await page.route("https://api.github.com/**", (route) => {
    const url = route.request().url();
    if (rateLimited) {
      const headers = { ...CORS, "retry-after": "60" };
      return route.fulfill({ status: 429, headers, json: {} });
    }
    let status = repoStatus;
    let body: object = { default_branch: "main" };
    if (url.includes("/git/trees/")) {
      status = 200;
      body = { tree: [], truncated: false };
    } else if (url.includes("/contents/")) {
      status = fileStatus;
      body = {
        type: "file",
        size: fileSize,
        content: Buffer.from("# Status").toString("base64"),
      };
    }
    return route.fulfill({ status, headers: CORS, json: body });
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
              stop_reason: stopReason,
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
  ["a missing file", { fileStatus: 404 }, "No STATUS.md was found"],
  ["a large file", { fileSize: 300_000 }, "STATUS.md is too large"],
  ["GitHub's limit", { rateLimited: true }, "hourly limit is reached"],
  ["an unusable reply", { stopReason: "refusal" }, "could not be read"],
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

test("gives up when nothing answers", async ({ page }) => {
  await page.clock.install();
  await page.route("https://api.github.com/**", () => {});
  await page.goto("./");
  await page.getByRole("button", { name: "View sample board" }).click();
  await page.getByRole("button", { name: "Update" }).click();
  await addKey(page);
  await expect(page.getByText("Finding STATUS.md")).toBeVisible();

  await page.clock.fastForward(30_000);
  await expect(page.getByRole("alert")).toContainText("could not be reached");
});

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
  // Any card will do: which ones are on the sample board changes.
  const card = page.getByRole("region").getByRole("button").first();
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

test("the URL can be read at tablet width", async ({ page }) => {
  await page.setViewportSize({ width: 640, height: 900 });
  await page.goto("./");
  await page.getByRole("button", { name: "View sample board" }).click();
  const cut = await page
    .getByRole("combobox")
    .evaluate((input) => input.scrollWidth - input.clientWidth);
  expect(cut).toBeLessThanOrEqual(0);
});

test("the security policy allows everything the app does", async ({ page }) => {
  const violations: string[] = [];
  await page.exposeFunction("reportViolation", (violation: string) =>
    violations.push(violation),
  );
  await page.addInitScript(() => {
    document.addEventListener("securitypolicyviolation", (event) => {
      const report = window as unknown as {
        reportViolation: (violation: string) => void;
      };
      report.reportViolation(`${event.violatedDirective} ${event.blockedURI}`);
    });
  });
  await mockServices(page);
  await page.goto("./");
  await page.getByRole("button", { name: "View sample board" }).click();
  await page.getByRole("button", { name: "Update" }).click();
  await addKey(page);
  await expect(page.getByText("Loaded story")).toBeVisible();

  await expect(
    page.locator('meta[http-equiv="Content-Security-Policy"]'),
  ).toHaveCount(1);
  expect(violations).toEqual([]);
});

/** Clicks with a mouse, or taps on a phone. */
async function press(page: Page, x: number, y: number, touch: boolean) {
  if (touch) await page.touchscreen.tap(x, y);
  else await page.mouse.click(x, y);
}

test("a click or tap outside closes each popup", async ({ page, hasTouch }) => {
  await page.goto("./");
  const dialog = page.getByRole("dialog");

  // The API key dialog, which opens on a first visit.
  await expect(dialog).toBeVisible();
  await press(page, 5, 5, hasTouch);
  await expect(dialog).toBeHidden();

  // Card details. The click lands on the header's key button, which stays shut.
  const card = page.getByRole("region").getByRole("button").first();
  const keyButton = page.getByRole("button", { name: /API key/ });
  const place = await keyButton.boundingBox();
  await card.click();
  await expect(dialog).toBeVisible();
  await press(page, place!.x + 2, place!.y + 2, hasTouch);
  await expect(dialog).toBeHidden();
  await expect(card).toBeFocused();
});

test("dragging out of the key field keeps the dialog open", async ({
  page,
}) => {
  await page.goto("./");
  const field = page.getByLabel("Your key");
  await field.fill("test-key");
  const box = await field.boundingBox();
  await page.mouse.move(box!.x + 40, box!.y + box!.height / 2);
  await page.mouse.down();
  await page.mouse.move(5, 5);
  await page.mouse.up();
  await expect(page.getByRole("dialog")).toBeVisible();
});
