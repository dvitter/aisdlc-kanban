import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { App } from "../../../src/web/App.tsx";

test("shows the product name", () => {
  render(<App />);
  expect(
    screen.getByRole("heading", { name: "AI-SDLC Kanban" }),
  ).toBeInTheDocument();
});
