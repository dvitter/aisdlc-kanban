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
    [link("changes/mvp/intent.md", "changes/mvp/intent.md")],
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
  story("Write the MVP specs", "design", "done", "", [
    link("spec.md", "spec.md"),
    link("specs/", "specs/"),
  ]),
  story("Write the MVP build plan", "build", "done", "Approved", [
    link("changes/mvp/plan.md", "changes/mvp/plan.md"),
  ]),
  story("MVP UI mockups", "design", "done", "07 is the chosen design", [
    link("mockups/", "mockups/README.md"),
  ]),
  story(
    "Secret scanning before push (gitleaks)",
    "build",
    "done",
    ".githooks/pre-push; enable in each clone",
    [link("README", "../README.md#secret-scanning")],
  ),
  story(
    "Set up npm run check, check:quick, format and CI",
    "build",
    "done",
    "Passes locally and in CI",
    [link("STANDARDS.md", "STANDARDS.md#npm-run-check")],
  ),
  story("Build the MVP website", "build", "done", "Merged to main"),
  story(
    "Check AI reading accuracy",
    "test",
    "done",
    "20 of 20 trial runs passed; a real load took 7.5s",
    [link("test cases", "tests/fixtures/status-cases.md")],
  ),
  story(
    "Test on devices",
    "test",
    "done",
    "Tested on phones, and the published site checked",
  ),
  story("Publish to GitHub Pages", "deploy", "done", "Live on GitHub Pages", [
    link(
      "dvitter.github.io/aisdlc-kanban",
      "https://dvitter.github.io/aisdlc-kanban/",
    ),
  ]),
  story("Define the MVP tweaks", "plan", "done", "", [
    link("changes/mvp-tweaks/intent.md", "changes/mvp-tweaks/intent.md"),
  ]),
  story("Write the MVP tweaks build plan", "build", "done", "Approved", [
    link("changes/mvp-tweaks/plan.md", "changes/mvp-tweaks/plan.md"),
  ]),
  story("Write the MVP tweaks specs", "design", "done", "Approved", [
    link("spec.md", "spec.md"),
    link("specs/", "specs/"),
  ]),
  story(
    "Close popups on an outside click",
    "test",
    "in_progress",
    "Awaiting review and a check on real phones",
    [],
  ),
  {
    ...story(
      "ESLint 9 is no longer supported",
      "build",
      "done",
      "Upgraded to ESLint 10",
    ),
    kind: "issue",
  },
  {
    ...story(
      "API key storage is shared with other Pages sites",
      "deploy",
      "done",
      "Closed, not changed: test site only",
    ),
    kind: "issue",
  },
  {
    ...story(
      "Key dialog tab order runs bottom to top on phones",
      "test",
      "done",
      "Closed as tested",
    ),
    kind: "issue",
  },
  {
    ...story(
      "Recent URL arrow may open the phone keyboard",
      "test",
      "done",
      "Closed as tested",
    ),
    kind: "issue",
  },
  {
    ...story(
      "Closing the key dialog can move focus to the header",
      "test",
      "done",
      "Closed as tested",
    ),
    kind: "issue",
  },
];

export const SAMPLE_BOARD: Board = {
  items: ITEMS,
  path: "docs/STATUS.md",
  fileUrl: "https://github.com/dvitter/aisdlc-kanban/blob/main/docs/STATUS.md",
  loadedAt: null,
};
