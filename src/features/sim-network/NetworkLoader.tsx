"use client";
import dynamic from "next/dynamic";
import { SimErrorBoundary } from "../sim-shared/ErrorBoundary";
import { NT } from "./text";

const NetworkSim = dynamic(() => import("./NetworkSim"), {
  ssr: false,
  loading: () => (
    <div role="status" className="rounded-2xl border-2 border-[var(--edge)] bg-[var(--surface)] p-8 text-center font-bold text-[var(--muted)]">
      {NT.loading}
    </div>
  ),
});

export function NetworkLoader() {
  return (
    <SimErrorBoundary title={NT.errorTitle} message={NT.errorMessage} retryLabel={NT.retry}>
      <NetworkSim />
    </SimErrorBoundary>
  );
}
