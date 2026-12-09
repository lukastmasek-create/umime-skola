"use client";

import { useEffect, useRef } from "react";
import { useMotionPreference } from "./useMotionPreference";

export function HeaderScroll() {
  const markerRef = useRef<HTMLSpanElement>(null);
  const reduced = useMotionPreference();

  useEffect(() => {
    const marker = markerRef.current;
    const header = marker?.closest("header");
    const scroller = document.scrollingElement;
    if (!marker || !header || !scroller) return;

    // CSS moves the marker when scroll timelines are available.
    const trackPosition = !reduced && !CSS.supports("animation-timeline: scroll()");

    let frame = 0;
    let range = -1;
    let lastPosition = -1;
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

      if (!trackPosition) return;
      if (range < 0 || !resize) {
        range = scroller.scrollHeight - scroller.clientHeight;
        marker.toggleAttribute("data-scrollable", range > 0);
      }
      const position = range > 0 ? Math.max(0, Math.min(1, top / range)) : 0;
      if (position !== lastPosition) {
        marker.style.setProperty("--site-scroll-position", String(position));
        lastPosition = position;
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const invalidateRange = () => {
      range = -1;
      schedule();
    };

    const resize = trackPosition && typeof ResizeObserver !== "undefined" ? new ResizeObserver(invalidateRange) : null;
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
      marker.removeAttribute("data-scrollable");
      marker.style.removeProperty("--site-scroll-position");
    };
  }, [reduced]);

  return (
    <span className="site-scroll-track" aria-hidden="true">
      <span ref={markerRef} className="site-scroll-marker" />
    </span>
  );
}
