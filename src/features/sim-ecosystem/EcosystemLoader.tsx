"use client";

import dynamic from "next/dynamic";
import { SimErrorBoundary } from "./ErrorBoundary";
import { T } from "./text";

const Ecosystem = dynamic(() => import("./Ecosystem"), {
  ssr: false,
  loading: () => (
    <div role="status" aria-live="polite" className="grid min-h-[320px] place-items-center rounded-2xl border-2 border-dashed border-[var(--edge)] p-8 text-[var(--muted)]">
      {T.loading}
    </div>
  ),
});

export function EcosystemLoader() {
  return (
    <SimErrorBoundary>
      <Ecosystem />
    </SimErrorBoundary>
  );
}
