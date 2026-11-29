"use client";
import { Component, type ErrorInfo, type ReactNode } from "react";

interface Props {
  children: ReactNode;
  title: string;
  message: string;
  retryLabel: string;
}

/** Zachytí chybu simulátoru, aby nespadla celá stránka. */
export class SimErrorBoundary extends Component<Props, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Simulátor selhal", error, info.componentStack);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div
        role="alert"
        className="rounded-2xl border-2 border-[var(--edge)] bg-[var(--surface)] p-6 text-[var(--foreground)]"
      >
        <h2 className="text-xl font-bold">{this.props.title}</h2>
        <p className="mt-2 text-[var(--muted)]">{this.props.message}</p>
        <button
          type="button"
          className="mt-4 rounded-xl border-2 border-[var(--edge)] bg-[var(--accent-yellow)] px-4 py-2 font-bold text-[#16132b]"
          onClick={() => this.setState({ failed: false })}
        >
          {this.props.retryLabel}
        </button>
      </div>
    );
  }
}
