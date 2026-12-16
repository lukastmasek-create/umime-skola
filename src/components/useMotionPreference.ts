"use client";

import { useSyncExternalStore } from "react";
import { prefersReducedMotion } from "@/lib/motion";

const listeners = new Set<() => void>();
let media: MediaQueryList | undefined;
let observer: MutationObserver | undefined;

function notifyListeners() {
  for (const listener of [...listeners]) listener();
}

function subscribe(notify: () => void) {
  listeners.add(notify);
  if (!media) {
    media = window.matchMedia("(prefers-reduced-motion: reduce)");
    media.addEventListener("change", notifyListeners);
    observer = new MutationObserver(notifyListeners);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-motion"] });
  }

  return () => {
    listeners.delete(notify);
    if (listeners.size) return;
    media?.removeEventListener("change", notifyListeners);
    observer?.disconnect();
    media = undefined;
    observer = undefined;
  };
}

function getSnapshot() {
  if (!media) return prefersReducedMotion();
  return media.matches || document.documentElement.dataset.motion === "off";
}

export function useMotionPreference() {
  return useSyncExternalStore(subscribe, getSnapshot, () => true);
}

type MotionSource = "system" | "site" | "on";

function getMotionSource(): MotionSource {
  if ((media ?? window.matchMedia("(prefers-reduced-motion: reduce)")).matches) return "system";
  return document.documentElement.dataset.motion === "off" ? "site" : "on";
}

/** Settings need to show which preference is keeping motion off. */
export function useMotionSource() {
  return useSyncExternalStore<MotionSource | null>(subscribe, getMotionSource, () => null);
}
