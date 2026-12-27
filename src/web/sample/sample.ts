// A copy of this repo's board, as Claude would return it from docs/STATUS.md.
import type { Item, ItemLink, Stage, State } from "../ai/items.ts";
import type { Board } from "../board/types.ts";

const STATE_TEXT: Record<State, string> = {
  done: "Done",
  in_progress: "In progress",
  not_started: "Not started",
  blocked: "Blocked",
  other: "",
};

function story(
  title: string,
  stage: Stage,
  state: State,
  notes = "",
  links: ItemLink[] = [],
): Item {
  return {
    kind: "story",
    title,
    stage,
    state,
    stateText: STATE_TEXT[state],
    notes,
    links,
  };
}

function link(label: string, target: string): ItemLink {
  return { label, target };
}

const ITEMS: Item[] = [
  story(
    "Define the MVP",
    "plan",
    "done",
    "Read-only board for public GitHub repos; no editing, private repos, accounts or backend",
    [link("intents/mvp.md", "intents/mvp.md")],
  ),
  story(
    "Choose the tech stack",
    "plan",
    "done",
    "React, TypeScript, Vite, Claude Haiku 5.5, local storage, GitHub Pages",
    [link("TECH_STACK.md", "TECH_STACK.md")],
  ),
  story(
    "Set coding standards and review policy",
    "plan",
    "done",
    "Language conventions still TBD",
    [link("STANDARDS.md", "STANDARDS.md"), link("REVIEW.md", "REVIEW.md")],
  ),
  story(
    "Set branding guidelines",
    "design",
    "done",
    "Colors, stage colors and icons, dark mode by default; logo still TBD",
    [link("BRANDING.md", "BRANDING.md")],
  ),
  story(
    "Choose the desktop board design",
    "design",
    "done",
    "Phones use stage tabs instead of the pipeline header",
    [link("07 Pipeline", "mockups/07-pipeline.html")],
  ),
  story(
    "Write the MVP specs",
    "design",
    "in_progress",
    "Drafted, proposed items awaiting review",
    [link("spec.md", "spec.md"), link("specs/", "specs/")],
  ),
  story("Write the MVP build plan", "build", "done", "Approved", [
    link("plans/mvp.md", "plans/mvp.md"),
  ]),
  story(
    "MVP UI mockups",
    "design",
    "in_progress",
    "Screens 01 to 05 not yet restyled to match 07",
    [link("mockups/", "mockups/README.md")],
  ),
  story(
    "Secret scanning before push (gitleaks)",
    "build",
    "done",
    ".githooks/pre-push; enable in each clone",
    [link("README", "../README.md#setup")],
  ),
  story(
    "Set up npm run check, check:quick, format and CI",
    "build",
    "in_progress",
    "Checks pass locally; CI has not run yet",
    [link("STANDARDS.md", "STANDARDS.md#npm-run-check")],
  ),
  story(
    "Build the MVP website",
    "build",
    "in_progress",
    "React app in /src/web",
  ),
  story(
    "Check AI reading accuracy",
    "test",
    "blocked",
    "Needs a Claude API key in .env",
    [link("test cases", "tests/fixtures/status-cases.md")],
  ),
  story("Publish to GitHub Pages", "deploy", "not_started"),
];

export const SAMPLE_BOARD: Board = {
  items: ITEMS,
  path: "docs/STATUS.md",
  fileUrl: "https://github.com/dvitter/aisdlc-kanban/blob/main/docs/STATUS.md",
  loadedAt: null,
};
