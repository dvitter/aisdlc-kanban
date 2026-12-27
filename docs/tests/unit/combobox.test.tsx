import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { expect, test, vi } from "vitest";
import { UrlCombobox } from "../../../src/web/components/UrlCombobox.tsx";

function setup(options = ["one", "two"]) {
  const onPick = vi.fn();
  const onSubmit = vi.fn();
  function Host() {
    const [value, setValue] = useState("");
    return (
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit();
        }}
      >
        <UrlCombobox
          value={value}
          options={options}
          onChange={setValue}
          onPick={onPick}
        />
        <button type="submit">Update</button>
      </form>
    );
  }
  render(<Host />);
  const field = screen.getByRole("combobox", { name: "GitHub repo URL" });
  return { field, onPick, onSubmit, user: userEvent.setup() };
}

test("picks a recent URL with the keyboard", async () => {
  const { field, onPick, onSubmit, user } = setup();
  await user.click(field);
  await user.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}");
  expect(screen.getByRole("option", { name: "one" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await user.keyboard("{ArrowUp}{Enter}");
  expect(onPick).toHaveBeenCalledWith("two");
  expect(onSubmit).not.toHaveBeenCalled();
  expect(field).toHaveAttribute("aria-expanded", "false");
});

test("closes on Escape and submits on Enter", async () => {
  const { field, onPick, onSubmit, user } = setup();
  await user.click(field);
  await user.keyboard("{ArrowUp}{Escape}");
  expect(screen.queryByRole("option")).not.toBeInTheDocument();
  await user.keyboard("abc{Enter}");
  expect(onSubmit).toHaveBeenCalledOnce();
  expect(onPick).not.toHaveBeenCalled();
});

test("opens from the button and picks with a click", async () => {
  const { onPick, user } = setup();
  const toggle = screen.getByRole("button", { name: "Show recent URLs" });
  await user.click(toggle);
  await user.click(toggle);
  expect(screen.queryByRole("option")).not.toBeInTheDocument();
  await user.click(toggle);
  await user.click(screen.getByRole("option", { name: "one" }));
  expect(onPick).toHaveBeenCalledWith("one");
});

test("has no list without recent URLs", async () => {
  const { field, user } = setup([]);
  await user.click(field);
  await user.keyboard("{ArrowDown}");
  expect(field).toHaveAttribute("aria-expanded", "false");
  expect(
    screen.getByRole("button", { name: "Show recent URLs" }),
  ).toBeDisabled();
});
