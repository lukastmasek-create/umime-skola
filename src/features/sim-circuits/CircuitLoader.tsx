"use client";
import dynamic from "next/dynamic";
import { SimErrorBoundary } from "../sim-shared/ErrorBoundary";
import { T } from "./text";

const CircuitSim = dynamic(() => import("./CircuitSim"), {
  ssr: false,
  loading: () => (
    <div role="status" className="rounded-2xl border-2 border-[var(--edge)] bg-[var(--surface)] p-8 text-center font-bold text-[var(--muted)]">
      {T.loading}
    </div>
  ),
});

export function CircuitLoader() {
  return (
    <SimErrorBoundary title={T.errorTitle} message={T.errorMessage} retryLabel={T.retry}>
      <CircuitSim />
    </SimErrorBoundary>
  );
}
