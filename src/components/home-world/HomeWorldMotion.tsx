"use client";

import { useSyncExternalStore } from "react";
import { useMotionPreference } from "@/components/useMotionPreference";
import { getHomeJourneyText } from "@/i18n/home-journey";
import type { Locale } from "@/i18n/config";

const query = "(prefers-reduced-motion: reduce)";
function subscribeSystemMotion(notify: () => void) {
  const media = window.matchMedia(query);
  media.addEventListener("change", notify);
  return () => media.removeEventListener("change", notify);
}
const systemSnapshot = () => window.matchMedia(query).matches;
const serverSnapshot = () => true;

export function HomeWorldMotion({ locale }: { locale: Locale }) {
  const reduced = useMotionPreference();
  const systemReduced = useSyncExternalStore(subscribeSystemMotion, systemSnapshot, serverSnapshot);
  const t = getHomeJourneyText(locale);
  const toggle = () => {
    const root = document.documentElement;
    if (root.dataset.motion === "off") {
      root.removeAttribute("data-motion");
      try { localStorage.removeItem("motion"); } catch { /* The in-memory preference still works. */ }
    } else {
      root.dataset.motion = "off";
      try { localStorage.setItem("motion", "off"); } catch { /* The in-memory preference still works. */ }
    }
  };
  return (
    <button className="journey-motion" type="button" onClick={toggle} disabled={systemReduced} title={systemReduced ? t.systemMotion : undefined} aria-pressed={reduced} aria-label={systemReduced ? t.systemMotion : reduced ? t.resume : t.pause}>
      <svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true" shapeRendering="crispEdges"><path d={reduced ? "M3 2h2v12H3zM5 3h2v10H5zM7 4h2v8H7zM9 5h2v6H9zM11 6h2v4h-2z" : "M3 2h4v12H3zM10 2h4v12h-4z"} /></svg>
      <span>{reduced ? t.still : t.pause}</span>
    </button>
  );
}
