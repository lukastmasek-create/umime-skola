"use client";

import dynamic from "next/dynamic";
import { SimErrorBoundary } from "../sim-shared/SimErrorBoundary";
import { UI } from "./text";

// Simulace (a s ní three.js) se stahuje až po otevření stránky a jen v prohlížeči.
const MachinesApp = dynamic(() => import("./MachinesApp"), {
  ssr: false,
  loading: () => (
    <p className="mx-auto max-w-7xl px-4 py-10 text-center text-[var(--muted)]" role="status">{UI.loading}</p>
  ),
});

export function MachinesLoader() {
  return (
    <SimErrorBoundary title={UI.errorLabel} hint={UI.failedHint}>
      <MachinesApp />
    </SimErrorBoundary>
  );
}
