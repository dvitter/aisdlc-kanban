import { Component, type ReactNode } from "react";
import { Message } from "./Message.tsx";

type Props = { children: ReactNode };

/** Shows a message instead of a blank page when rendering fails. */
export class ErrorBoundary extends Component<Props, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <Message tone="error" title="The page could not be shown">
        <p>Reload the page to try again.</p>
        <button
          type="button"
          className="button"
          onClick={() => window.location.reload()}
        >
          Reload
        </button>
      </Message>
    );
  }
}
