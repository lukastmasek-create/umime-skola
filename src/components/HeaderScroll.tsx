"use client";

import { useEffect, useRef } from "react";
import { useMotionPreference } from "./useMotionPreference";

// Marks the sticky header as scrolled and drives the gold reading-progress line under it.
// Scroll and resize listeners are passive and only schedule one requestAnimationFrame; the frame
// reads scrollTop once and writes only when a value changed. The scrollable range is measured on
// resize (ResizeObserver), not on every scroll frame. Where CSS scroll-driven animations exist,
// smooth-motion.css animates the line on the compositor and this component only toggles the flag.
export function HeaderScroll() {
  const progressRef = useRef<HTMLSpanElement>(null);
  const reduced = useMotionPreference();

  useEffect(() => {
    const progress = progressRef.current;
    const header = progress?.closest("header");
    const scroller = document.scrollingElement;
    if (!progress || !header || !scroller) return;

    const cssDriven = typeof CSS !== "undefined" && typeof CSS.supports === "function" && CSS.supports("animation-timeline: scroll()");
    const trackProgress = !reduced && !cssDriven;

    let frame = 0;
    let range = -1;
    let lastProgress = -1;
    let scrolled = header.hasAttribute("data-scrolled");

    const update = () => {
      frame = 0;
      const top = scroller.scrollTop;
      // Separate thresholds keep the scrolled styling stable near the top.
      const next = top > (scrolled ? 16 : 32);
      if (next !== scrolled) {
        scrolled = next;
        header.toggleAttribute("data-scrolled", next);
      }
      if (!trackProgress) return;
      if (range < 0 || !resize) range = scroller.scrollHeight - scroller.clientHeight;
      const value = range > 0 ? Math.round(Math.max(0, Math.min(1, top / range)) * 1000) / 1000 : 0;
      if (value !== lastProgress) {
        progress.style.setProperty("--site-scroll-progress", String(value));
        lastProgress = value;
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const invalidateRange = () => {
      range = -1;
      schedule();
    };

    const resize = trackProgress && typeof ResizeObserver !== "undefined" ? new ResizeObserver(invalidateRange) : null;
    resize?.observe(document.body);
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", invalidateRange, { passive: true });
    window.addEventListener("pageshow", invalidateRange);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      resize?.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", invalidateRange);
      window.removeEventListener("pageshow", invalidateRange);
      progress.style.removeProperty("--site-scroll-progress");
    };
  }, [reduced]);

  return <span ref={progressRef} className="site-scroll-progress" aria-hidden="true" />;
}
