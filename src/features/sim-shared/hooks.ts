"use client";
import { useCallback, useEffect, useState, type RefObject } from "react";

/** Uživatel si nepřeje pohyb (prefers-reduced-motion). */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return reduced;
}

/** Prvek je vidět ve výřezu a karta prohlížeče je aktivní. Mimo to se animace zastaví. */
export function useActive(ref: RefObject<Element | null>): boolean {
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver((entries) => {
      const last = entries[entries.length - 1];
      if (last) setInView(last.isIntersecting);
    });
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
  useEffect(() => {
    const update = () => setTabVisible(!document.hidden);
    update();
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);
  return inView && tabVisible;
}

/** Šířka prvku v pixelech (ResizeObserver). */
export function useElementWidth(ref: RefObject<Element | null>, fallback = 640): number {
  const [width, setWidth] = useState(fallback);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width;
      if (w && w > 0) setWidth(Math.floor(w));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return width;
}

interface HistoryState<T> {
  past: T[];
  present: T;
  future: T[];
}

export interface HistoryApi<T> {
  present: T;
  canUndo: boolean;
  canRedo: boolean;
  /** Nový stav s položkou v historii (volitelně s jiným základem, např. stavem před tažením). */
  push: (next: T, base?: T) => void;
  /** Průběžná změna bez záznamu do historie (tažení). */
  replace: (next: T) => void;
  undo: () => void;
  redo: () => void;
  /** Nový výchozí stav, historie se smaže. */
  reset: (next: T) => void;
}

export function useHistory<T>(initial: T, limit = 100): HistoryApi<T> {
  const [state, setState] = useState<HistoryState<T>>({ past: [], present: initial, future: [] });
  const push = useCallback(
    (next: T, base?: T) =>
      setState((s) => ({ past: [...s.past, base ?? s.present].slice(-limit), present: next, future: [] })),
    [limit],
  );
  const replace = useCallback((next: T) => setState((s) => ({ ...s, present: next })), []);
  const undo = useCallback(
    () =>
      setState((s) => {
        if (s.past.length === 0) return s;
        const prev = s.past[s.past.length - 1];
        return { past: s.past.slice(0, -1), present: prev, future: [s.present, ...s.future] };
      }),
    [],
  );
  const redo = useCallback(
    () =>
      setState((s) => {
        if (s.future.length === 0) return s;
        const [next, ...rest] = s.future;
        return { past: [...s.past, s.present], present: next, future: rest };
      }),
    [],
  );
  const reset = useCallback((next: T) => setState({ past: [], present: next, future: [] }), []);
  return {
    present: state.present,
    canUndo: state.past.length > 0,
    canRedo: state.future.length > 0,
    push,
    replace,
    undo,
    redo,
    reset,
  };
}
