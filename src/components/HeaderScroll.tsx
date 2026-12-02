"use client";

import { useEffect, useRef } from "react";
import { useMotionPreference } from "./useMotionPreference";

export function HeaderScroll() {
  const progressRef = useRef<HTMLSpanElement>(null);
  const reduced = useMotionPreference();

  useEffect(() => {
    const progress = progressRef.current;
    const header = progress?.closest("header");
    const scroller = document.scrollingElement;
    if (!progress || !header || !scroller) return;

    let frame = 0;
    let lastProgress = -1;
    const update = () => {
      frame = 0;
      const top = scroller.scrollTop;
      const range = reduced ? 0 : scroller.scrollHeight - scroller.clientHeight;
      // The header's height changes when it compacts. Use two thresholds to avoid flicker.
      const threshold = header.hasAttribute("data-scrolled") ? 16 : 32;
      header.toggleAttribute("data-scrolled", top > threshold);
      if (reduced) return;

      const value = range > 0 ? Math.max(0, Math.min(1, top / range)) : 0;
      if (value !== lastProgress) {
        progress.style.setProperty("--site-scroll-progress", String(value));
        lastProgress = value;
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    const resize = !reduced && typeof ResizeObserver !== "undefined" ? new ResizeObserver(schedule) : null;
    resize?.observe(document.body);
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("pageshow", schedule);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      resize?.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("pageshow", schedule);
    };
  }, [reduced]);

  return <span ref={progressRef} className="site-scroll-progress" aria-hidden="true" />;
}
