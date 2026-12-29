import { X } from "lucide-react";
import {
  useEffect,
  useId,
  useRef,
  type MouseEvent,
  type ReactNode,
} from "react";

type Props = { title: string; onClose: () => void; children: ReactNode };

/**
 * Whether the pointer is on the backdrop. The backdrop's events go to the
 * dialog, as do those on its padding, so the position decides.
 */
function isOutside({ currentTarget, clientX, clientY }: MouseEvent) {
  const box = currentTarget.getBoundingClientRect();
  return (
    clientX < box.left ||
    clientX > box.right ||
    clientY < box.top ||
    clientY > box.bottom
  );
}

export function Dialog({ title, onClose, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  // A drag that starts inside, such as selecting text, must not close it.
  const pressedOutside = useRef(false);

  useEffect(() => {
    const dialog = ref.current;
    const opener = document.activeElement;
    dialog?.showModal();
    return () => {
      dialog?.close();
      if (opener instanceof HTMLElement) opener.focus();
    };
  }, []);

  return (
    // The keyboard way to close is Escape, which arrives as the cancel event.
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions
    <dialog
      ref={ref}
      className="dialog"
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onPointerDown={(event) => {
        pressedOutside.current = isOutside(event);
      }}
      // Closing on the click, not the press, leaves nothing to click through.
      onClick={(event) => {
        // A key press on a control also clicks, at no position, so the click
        // must be on the dialog itself and not on something inside it.
        const onDialog = event.target === event.currentTarget;
        if (onDialog && pressedOutside.current && isOutside(event)) onClose();
      }}
    >
      <div className="dialog-head">
        <h2 id={titleId}>{title}</h2>
        <button
          type="button"
          className="button icon-button"
          aria-label="Close"
          onClick={onClose}
        >
          <X aria-hidden="true" />
        </button>
      </div>
      {children}
    </dialog>
  );
}
