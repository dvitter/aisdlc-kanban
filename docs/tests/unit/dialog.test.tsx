import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { Dialog } from "../../../src/web/components/Dialog.tsx";

const INSIDE = { clientX: 150, clientY: 150 };
const OUTSIDE = { clientX: 10, clientY: 10 };

function open() {
  const onClose = vi.fn();
  render(
    <Dialog title="Details" onClose={onClose}>
      <p>Body</p>
    </Dialog>,
  );
  const dialog = screen.getByRole("dialog");
  // jsdom does no layout, so give the dialog a place on the page.
  vi.spyOn(dialog, "getBoundingClientRect").mockReturnValue(
    new DOMRect(100, 100, 200, 200),
  );
  return { dialog, onClose };
}

test("a press and release outside closes the dialog", () => {
  const { dialog, onClose } = open();
  fireEvent.pointerDown(dialog, OUTSIDE);
  fireEvent.click(dialog, OUTSIDE);
  expect(onClose).toHaveBeenCalledOnce();
});

test("a key press inside after a press outside leaves it open", () => {
  const { dialog, onClose } = open();
  // A right click presses without clicking.
  fireEvent.pointerDown(dialog, OUTSIDE);
  // Enter or Space on a control clicks it, with no press and no position.
  fireEvent.click(screen.getByText("Body"), {
    clientX: 0,
    clientY: 0,
  });
  // The click bubbles to the dialog, but did not happen on the backdrop.
  expect(onClose).not.toHaveBeenCalled();
});

test.each([
  ["a click on its padding", INSIDE, INSIDE],
  ["a drag from inside to outside", INSIDE, OUTSIDE],
  ["a drag from outside to inside", OUTSIDE, INSIDE],
])("%s leaves the dialog open", (_, press, release) => {
  const { dialog, onClose } = open();
  fireEvent.pointerDown(dialog, press);
  fireEvent.click(dialog, release);
  expect(onClose).not.toHaveBeenCalled();
});
