"use client";

import { useEffect, useRef, useState } from "react";
import { CatRunner } from "@/components/HomeSceneRunners";
import { HomeWorldRobot } from "./HomeWorldRobot";
import type { Locale } from "@/i18n/config";
import { getHomeJourneyText } from "@/i18n/home-journey";

export function HomeWorldMascot({ locale }: { locale: Locale }) {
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
    <div ref={guideRef} className="journey-guide" data-greeting={greeting ? "true" : undefined}>
      <p className="journey-speech" aria-live="polite">{greeting ? t.greeting : ""}</p>
      <button type="button" onClick={wave} className="journey-mascot" aria-label={t.wave}>
        <svg viewBox="-69 -95 142 110" width="340" height="263" aria-hidden="true" focusable="false" shapeRendering="crispEdges">
          <path d="M-55 8H64v5H-55zM-45 3H53v5H-45z" fill="#071528" opacity=".8" />
          <HomeWorldRobot />
          <g transform="translate(43 4) scale(.68)"><CatRunner /></g>
        </svg>
      </button>
      <span className="journey-guide-label">{t.guide}</span>
    </div>
  );
}
