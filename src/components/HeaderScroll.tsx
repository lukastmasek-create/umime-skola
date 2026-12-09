"use client";

import { useEffect } from "react";

export function HeaderScroll() {
  useEffect(() => {
    const header = document.querySelector("header.site-header");
    const scroller = document.scrollingElement;
    if (!header || !scroller) return;

    let frame = 0;
    let scrolled = header.hasAttribute("data-scrolled");

    const update = () => {
      frame = 0;
      // Separate thresholds keep the scrolled styling stable near the top.
      const next = scroller.scrollTop > (scrolled ? 16 : 32);
      if (next !== scrolled) {
        scrolled = next;
        header.toggleAttribute("data-scrolled", next);
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    window.addEventListener("pageshow", schedule);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("pageshow", schedule);
    };
  }, []);

  return null;
}
