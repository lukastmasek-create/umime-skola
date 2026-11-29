"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import type { ComponentType } from "react";
import { CATALOG, GROUPS, LOADERS } from "../registry";
import { T } from "../text";
import type { LabExperiment } from "../types";
import { ErrorBoundary } from "./ErrorBoundary";
import LabStage from "./LabStage";

function Loading({ text }: { text: string }) {
  return (
    <div role="status" className="grid min-h-[22rem] place-items-center rounded-xl border-2 border-dashed border-[var(--edge)] bg-[var(--surface)] p-8 text-[var(--muted)]">
      <div className="flex items-center gap-3 text-sm font-semibold">
        <span aria-hidden className="h-4 w-4 animate-spin rounded-full border-2 border-[var(--muted)] border-t-transparent motion-reduce:animate-none" />
        {text}
      </div>
    </div>
  );
}

/** Každý pokus je vlastní lazy balíček: kód fyziky a kreslení se stáhne až po výběru. */
function lazyStage(load: () => Promise<{ default: LabExperiment }>): ComponentType {
  return dynamic(
    async () => {
      const exp = (await load()).default;
      return function Stage() {
        return <LabStage experiment={exp} />;
      };
    },
    { ssr: false, loading: () => <Loading text={T.ui.loading} /> },
  );
}

const STAGES: Record<string, ComponentType> = Object.fromEntries(Object.entries(LOADERS).map(([id, load]) => [id, lazyStage(load)]));

const idFromHash = () => {
  try {
    const h = window.location.hash.replace("#", "");
    return CATALOG.some((c) => c.id === h) ? h : CATALOG[0].id;
  } catch {
    return CATALOG[0].id;
  }
};

export default function LabApp() {
  const [id, setId] = useState(idFromHash);
  const [attempt, setAttempt] = useState(0);
  const Stage = STAGES[id];
  const current = CATALOG.find((c) => c.id === id) ?? CATALOG[0];

  const select = (next: string) => {
    setId(next);
    setAttempt(0);
    try {
      window.history.replaceState(null, "", `#${next}`);
    } catch {
      /* adresa se nemusí změnit */
    }
  };

  return (
    <div className="space-y-5">
      <nav aria-label={T.ui.pickerLabel} className="space-y-3">
        {GROUPS.map((g) => (
          <div key={g}>
            <h2 className="mb-1.5 text-xs font-bold uppercase tracking-widest text-[var(--muted)]">{g}</h2>
            <ul className="flex flex-wrap gap-2">
              {CATALOG.filter((c) => c.group === g).map((c) => (
                <li key={c.id}>
                  <button
                    type="button"
                    onClick={() => select(c.id)}
                    aria-current={c.id === id ? "true" : undefined}
                    title={c.summary}
                    className={`min-h-10 rounded-md border-2 px-3 py-1.5 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-blue)] ${
                      c.id === id ? "border-[var(--edge)] bg-[var(--accent-yellow)] text-[#16132b]" : "border-[var(--edge)] bg-[var(--surface)] text-[var(--foreground)] hover:bg-[var(--surface-muted)]"
                    }`}
                  >
                    {c.title}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div>
        <h2 className="text-2xl font-bold tracking-tight text-[var(--foreground)]">{current.title}</h2>
        <p className="mt-1 max-w-3xl text-sm text-[var(--muted)]">{current.summary}</p>
      </div>

      <ErrorBoundary key={`${id}-${attempt}`} onRetry={() => setAttempt((a) => a + 1)}>
        <Stage />
      </ErrorBoundary>
    </div>
  );
}
