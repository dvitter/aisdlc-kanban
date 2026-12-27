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

  await user.click(
    screen.getByRole("button", { name: "Switch to light mode" }),
  );
  expect(document.documentElement.dataset.theme).toBe("light");
});
