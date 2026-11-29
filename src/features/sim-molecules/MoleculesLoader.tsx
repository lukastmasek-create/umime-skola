"use client";

import dynamic from "next/dynamic";
import { SimErrorBoundary } from "../sim-shared/SimErrorBoundary";
import { T } from "./text";

// Celá simulace (a s ní three.js) se stahuje až po otevření stránky a jen v prohlížeči.
const MoleculeApp = dynamic(() => import("./MoleculeApp"), {
  ssr: false,
  loading: () => (
    <p className="mx-auto max-w-7xl px-4 py-10 text-center text-[var(--muted)]" role="status">{T.loading}</p>
  ),
});

export function MoleculesLoader() {
  return (
    <SimErrorBoundary title={T.errorLabel} hint={T.failedHint}>
      <MoleculeApp />
    </SimErrorBoundary>
  );
}
