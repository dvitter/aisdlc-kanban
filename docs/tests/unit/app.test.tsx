import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";
import { App } from "../../../src/web/App.tsx";

test("shows the sample board and switches mode", async () => {
  const user = userEvent.setup();
  render(<App />);
  expect(
    screen.getByRole("heading", { name: "AI-SDLC Kanban" }),
  ).toBeInTheDocument();
  expect(screen.getByText(/Sample, not live/)).toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "View sample board" }));
  await user.click(
    screen.getByRole("button", { name: "Switch to light mode" }),
  );
  expect(document.documentElement.dataset.theme).toBe("light");
});

test("saves a key without showing it again, and removes it", async () => {
  const user = userEvent.setup();
  render(<App />);
  const dialog = () => screen.getByRole("dialog", { name: "Claude API key" });

  await user.click(screen.getByRole("button", { name: "Save key" }));
  expect(dialog()).toBeInTheDocument();
  await user.type(screen.getByLabelText("Your key"), "  secret {Enter}");
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(window.localStorage.getItem("kanban.key")).toContain('"secret"');

  await user.click(screen.getByRole("button", { name: "API key" }));
  expect(screen.getByLabelText("Your key")).toHaveValue("");
  expect(screen.getByLabelText("Your key")).toHaveAttribute("type", "password");
  await user.click(screen.getByRole("button", { name: "Remove key" }));
  expect(window.localStorage.getItem("kanban.key")).toBeNull();
});
