"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

export const EXIT_MS = 180; // 160ms of paint, plus one frame to establish the closing style.
const listeners = new Set<() => void>();
let stopWatching: (() => void) | undefined;

function motionEnabled() {
  return typeof window !== "undefined" &&
    document.documentElement.dataset.motion !== "off" &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!stopWatching) {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const notify = () => listeners.forEach((callback) => callback());
    media.addEventListener("change", notify);
    const observer = new MutationObserver(notify);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-motion"] });
    stopWatching = () => {
      media.removeEventListener("change", notify);
      observer.disconnect();
    };
  }
  return () => {
    listeners.delete(listener);
    if (!listeners.size) {
      stopWatching?.();
      stopWatching = undefined;
    }
  };
}

const serverMotion = () => false;
const exitProps = { "data-ui-exit": true, inert: true, "aria-hidden": true } as const;
const presentProps = {} as Partial<typeof exitProps>;

export function useExitMotionEnabled() {
  return useSyncExternalStore(subscribe, motionEnabled, serverMotion);
}

/**
 * Keep the last open value for an exit frame, not for interaction. Pass a stable
 * key or state value; the real open state still governs focus and side effects.
 */
export function useExitPresence<T>(value: T | null) {
  const allowsMotion = useExitMotionEnabled();
  const [retained, setRetained] = useState(value);

  if (value !== null && !Object.is(retained, value)) setRetained(value);
  if (value === null && retained !== null && !allowsMotion) setRetained(null);

  const closing = value === null && retained !== null && allowsMotion;
  useEffect(() => {
    if (!closing) return;
    const timeout = window.setTimeout(() => setRetained(null), EXIT_MS);
    return () => window.clearTimeout(timeout);
  }, [closing]);

  return { value: value ?? (closing ? retained : null), closing, exitProps: closing ? exitProps : presentProps };
}
