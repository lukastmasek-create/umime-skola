"use client";

import { useSyncExternalStore } from "react";
import { prefersReducedMotion } from "@/lib/motion";

function subscribe(notify: () => void) {
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  const observer = new MutationObserver(notify);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-motion"] });
  media.addEventListener("change", notify);
  return () => { observer.disconnect(); media.removeEventListener("change", notify); };
}

export function useMotionPreference() {
  return useSyncExternalStore(subscribe, prefersReducedMotion, () => true);
}
