"use client";

import { useEffect, useRef } from "react";
import { ForestFireflies } from "@/components/ForestFireflies";

function dissolve(progress: number, start: number, end: number) {
  const t = Math.max(0, Math.min(1, (progress - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

export function HomeForestBackdrop() {
  const forest = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const backdrop = forest.current;
    const home = backdrop?.parentElement;
    if (!backdrop || !home) return;
    const header = document.querySelector(".site-header");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let headerHeight = 0;
    let frame = 0;

    function paint() {
      frame = 0;
      if (!backdrop) return;
      const { top, height } = backdrop.getBoundingClientRect();
      const travel = Math.max(1, height - (window.innerHeight - headerHeight));
      const progress = Math.max(0, Math.min(1, (headerHeight - top) / travel));
      backdrop.style.setProperty("--meadow-opacity", dissolve(progress, .06, .36).toFixed(3));
      backdrop.style.setProperty("--lake-opacity", dissolve(progress, .52, .9).toFixed(3));
    }

    function queuePaint() {
      if (!frame) frame = requestAnimationFrame(paint);
    }

    const syncHeaderHeight = () => {
      if (!header) return;
      headerHeight = header.getBoundingClientRect().height;
      home.style.setProperty("--home-header-height", `${headerHeight}px`);
      if (backdrop.hasAttribute("data-cinematic")) queuePaint();
    };
    const headerSize = new ResizeObserver(syncHeaderHeight);
    if (header) headerSize.observe(header, { box: "border-box" });
    syncHeaderHeight();

    const size = new ResizeObserver(queuePaint);
    function syncMotion() {
      if (!backdrop) return;
      const moving = !reduced.matches && document.documentElement.dataset.motion !== "off";
      backdrop.toggleAttribute("data-cinematic", moving);
      if (moving) {
        size.observe(backdrop);
        window.addEventListener("scroll", queuePaint, { passive: true });
        window.addEventListener("resize", queuePaint);
        queuePaint();
      } else {
        size.disconnect();
        window.removeEventListener("scroll", queuePaint);
        window.removeEventListener("resize", queuePaint);
        cancelAnimationFrame(frame);
        frame = 0;
      }
    }

    const setting = new MutationObserver(syncMotion);
    setting.observe(document.documentElement, { attributes: true, attributeFilter: ["data-motion"] });
    reduced.addEventListener("change", syncMotion);
    syncMotion();
    return () => {
      headerSize.disconnect();
      home.style.removeProperty("--home-header-height");
      size.disconnect();
      setting.disconnect();
      reduced.removeEventListener("change", syncMotion);
      window.removeEventListener("scroll", queuePaint);
      window.removeEventListener("resize", queuePaint);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={forest} className="hp-home-forest" aria-hidden="true">
      <div className="hp-landscape-planes">
        <span className="hp-home-scene hp-scene-glade" />
        <span className="hp-home-scene hp-scene-meadow" />
        <span className="hp-home-scene hp-scene-lake" />
      </div>
      <ForestFireflies />
    </div>
  );
}
