"use client";

import { Component, type ReactNode } from "react";
import { T } from "./text";

interface Props {
  children: ReactNode;
}

/** Chyba v kreslení nebo ve výpočtu nesmí shodit celou stránku. */
export class SimErrorBoundary extends Component<Props, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="alert" className="rounded-2xl border-2 border-[var(--edge)] bg-[var(--surface)] p-6">
        <h2 className="text-lg font-bold">{T.errorTitle}</h2>
        <p className="mt-2 text-[var(--muted)]">{T.errorBody}</p>
        <button
          type="button"
          className="btn-secondary mt-4"
          onClick={() => this.setState({ failed: false })}
        >
          {T.errorRetry}
        </button>
      </div>
    );
  }
}
