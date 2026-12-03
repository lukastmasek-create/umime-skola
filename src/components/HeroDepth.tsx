"use client";

import { useEffect, useRef, type PointerEvent, type ReactNode } from "react";
import { prefersReducedMotion } from "@/lib/motion";

// Pointer depth for the homepage hero: publishes --hx / --hy (-1..1, centre = 0) on the hero section (the wrapper's
// parent, so the motes layer inherits them too) so CSS can
// shift the title's extrusion, the motes and the dashboard card against the pointer. Mouse only, one write per frame.
export function HeroDepth({ className, children }: { className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const frame = useRef(0);

  function reset() {
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    ref.current?.parentElement?.style.removeProperty("--hx");
    ref.current?.parentElement?.style.removeProperty("--hy");
  }

  useEffect(() => reset, []);

  function move(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse" || prefersReducedMotion() || frame.current) return;
    const { clientX, clientY } = event;
    frame.current = requestAnimationFrame(() => {
      frame.current = 0;
      const el = ref.current;
      const target = el?.parentElement;
      if (!el || !target) return;
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const clamp = (n: number) => Math.max(-1, Math.min(1, n));
      target.style.setProperty("--hx", clamp(((clientX - rect.left) / rect.width - 0.5) * 2).toFixed(3));
      target.style.setProperty("--hy", clamp(((clientY - rect.top) / rect.height - 0.5) * 2).toFixed(3));
    });
  }

  return (
    <div ref={ref} className={className} onPointerMove={move} onPointerLeave={reset}>
      {children}
    </div>
  );
}
