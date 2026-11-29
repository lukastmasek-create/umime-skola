"use client";

import { Component, type ErrorInfo, type ReactNode } from "react";

type Props = { children: ReactNode; title: string; hint: string; fallback?: ReactNode };

// Zachytí chybu při vykreslení simulace, aby se nerozbila celá stránka.
export class SimErrorBoundary extends Component<Props, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Simulace selhala", error, info.componentStack);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="alert" className="rounded-xl border-2 border-[var(--edge)] bg-[var(--surface)] p-4">
        <p className="font-bold">{this.props.title}</p>
        <p className="mt-1 text-sm text-[var(--muted)]">{this.props.hint}</p>
        {this.props.fallback}
        <button type="button" className="btn-secondary mt-3 rounded-lg border-2 border-[var(--edge)] px-3 py-1.5 text-sm font-bold" onClick={() => this.setState({ failed: false })}>
          Zkusit znovu
        </button>
      </div>
    );
  }
}
