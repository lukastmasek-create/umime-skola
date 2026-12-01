"use client";

import { useEffect, useRef, useState } from "react";
import { RobotRunner, CatRunner } from "@/components/HomeSceneRunners";
import type { Locale } from "@/i18n/config";
import { getHomeJourneyText } from "@/i18n/home-journey";

export function HomeWorldMascot({ locale, illustrated = false }: { locale: Locale; illustrated?: boolean }) {
  const t = getHomeJourneyText(locale);
  const [greeting, setGreeting] = useState(false);
  const guideRef = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  useEffect(() => {
    const guide = guideRef.current;
    if (!guide) return;
    let inView = typeof IntersectionObserver === "undefined";
    const syncVisibility = () => {
      guide.dataset.active = inView && !document.hidden ? "true" : "false";
    };
    const observer = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      syncVisibility();
    });
    syncVisibility();
    observer?.observe(guide);
    document.addEventListener("visibilitychange", syncVisibility);
    return () => {
      observer?.disconnect();
      document.removeEventListener("visibilitychange", syncVisibility);
      delete guide.dataset.active;
    };
  }, []);
  function wave() {
    if (timer.current) clearTimeout(timer.current);
    setGreeting(true);
    timer.current = setTimeout(() => setGreeting(false), 3500);
  }
  return (
    <div ref={guideRef} className={`journey-guide${illustrated ? " reference-guide" : ""}`} data-greeting={greeting ? "true" : undefined}>
      <p className="journey-speech" aria-live="polite">{greeting ? t.greeting : ""}</p>
      <button type="button" onClick={wave} className="journey-mascot" aria-label={t.wave}>
        {!illustrated && <svg viewBox="-54 -77 125 95" width="250" height="190" aria-hidden="true" focusable="false" shapeRendering="crispEdges">
          <path d="M-48 8h105v5H-48zM-35 3h71v5h-71z" fill="#071528" opacity=".8" />
          <g className="journey-robot"><RobotRunner /></g>
          <g transform="translate(43 4) scale(.6)"><CatRunner /></g>
        </svg>}
      </button>
      {!illustrated && <span className="journey-guide-label">{t.guide}</span>}
    </div>
  );
}
