"use client";

import { Component, type ErrorInfo, type ReactNode } from "react";

interface Props {
  children: ReactNode;
  title: string;
  retryLabel: string;
  detailLabel: string;
}

/** Chyba v simulaci nesmí shodit celou stránku: ukáže se zpráva a tlačítko pro nový pokus. */
export class SimErrorBoundary extends Component<Props, { error: Error | null }> {
  state = { error: null as Error | null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("[simulace]", error, info.componentStack);
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    return (
      <div role="alert" className="rounded-xl border-2 border-[var(--danger)] bg-[var(--surface)] p-5 text-[var(--foreground)]">
        <p className="text-lg font-bold">{this.props.title}</p>
        <p className="mt-1 text-sm text-[var(--muted)]">
          {this.props.detailLabel}: {error.message}
        </p>
        <button
          type="button"
          className="btn-secondary mt-3 px-4 py-2 font-bold"
          onClick={() => this.setState({ error: null })}
        >
          {this.props.retryLabel}
        </button>
      </div>
    );
  }
}

export function SimLoading({ label }: { label: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="grid min-h-[320px] place-items-center rounded-xl border-2 border-dashed border-[var(--edge)] bg-[var(--surface)] p-6 text-center text-[var(--muted)]"
    >
      <span className="inline-flex items-center gap-3">
        <span aria-hidden className="inline-block h-4 w-4 animate-pulse bg-[var(--accent-yellow)]" />
        {label}
      </span>
    </div>
  );
}
