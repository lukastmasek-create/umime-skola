"use client";

import { Component } from "react";
import type { ReactNode } from "react";
import { T } from "../text";

interface Props {
  children: ReactNode;
  onRetry?: () => void;
}

/** Zachytí chybu při vykreslení pokusu, aby nespadla celá stránka. */
export class ErrorBoundary extends Component<Props, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="alert" className="rounded-xl border-2 border-[var(--edge)] bg-[var(--surface)] p-6 text-[var(--foreground)]">
        <h2 className="text-lg font-bold">{T.ui.errorTitle}</h2>
        <p className="mt-2 text-sm text-[var(--muted)]">{T.ui.errorBody}</p>
        <button
          type="button"
          onClick={() => {
            this.setState({ failed: false });
            this.props.onRetry?.();
          }}
          className="mt-4 rounded-md border-2 border-[var(--edge)] bg-[var(--surface-muted)] px-4 py-2 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-blue)]"
        >
          {T.ui.retry}
        </button>
      </div>
    );
  }
}
