"use client";

import dynamic from "next/dynamic";
import { T } from "../text";

/** Celá laboratoř se načte až v prohlížeči (canvas, ResizeObserver a IntersectionObserver na serveru nejsou). */
const LabApp = dynamic(() => import("./LabApp"), {
  ssr: false,
  loading: () => (
    <div role="status" className="grid min-h-[24rem] place-items-center rounded-xl border-2 border-dashed border-[var(--edge)] bg-[var(--surface)] text-sm font-semibold text-[var(--muted)]">
      {T.ui.loadingLab}
    </div>
  ),
});

export function LabLoader() {
  return <LabApp />;
}
