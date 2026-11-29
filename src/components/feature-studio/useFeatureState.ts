"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { FeatureId, FeatureState } from "@/lib/feature-studio/types";
import { REMOTE_STATE_FEATURES } from "@/lib/feature-studio/features";
import { defaultState } from "@/lib/feature-studio/state";

type SaveStatus = "loading" | "saved" | "saving" | "local" | "guest" | "offline" | "error";
type StateResponse = { loggedIn?: boolean; state?: unknown; updatedAt?: string | null; error?: string };

export function useFeatureState(feature: FeatureId) {
  const remote = REMOTE_STATE_FEATURES.has(feature);
  const [state, setState] = useState<FeatureState>(() => defaultState(feature));
  const [status, setStatus] = useState<SaveStatus>(remote ? "loading" : "local");
  const [loggedIn, setLoggedIn] = useState<boolean | null>(remote ? null : false);
  const [lastSaved, setLastSaved] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const loadedRef = useRef(!remote);
  const dirtyRef = useRef(false);
  const revisionRef = useRef(0);
  const failedRevisionRef = useRef(-1);
  const savingRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stateRef = useRef(state);

  useEffect(() => {
    let cancelled = false;
    loadedRef.current = false;
    dirtyRef.current = false;
    revisionRef.current = 0;
    failedRevisionRef.current = -1;

    if (remote) {
      queueMicrotask(() => {
        if (cancelled) return;
        setStatus("loading");
        setLoggedIn(null);
      fetch(`/api/learning-studio/state/${feature}`, { cache: "no-store" })
        .then(async (response) => {
          const data = await response.json().catch(() => ({})) as StateResponse;
          if (!response.ok) throw new Error(data.error ?? "load-failed");
          if (cancelled) return;
          if (!data.loggedIn) {
            setLoggedIn(false);
            setStatus("guest");
            return;
          }
          setLoggedIn(true);
          if (data.state && typeof data.state === "object" && !Array.isArray(data.state)) {
            const loadedState = data.state as FeatureState;
            stateRef.current = loadedState;
            setState(loadedState);
          }
          setLastSaved(data.updatedAt ?? null);
          loadedRef.current = true;
          setStatus("saved");
        })
        .catch(() => {
          if (!cancelled) {
            loadedRef.current = false;
            setLoggedIn(true);
            setStatus("error");
          }
        });
      });
      return () => { cancelled = true; };
    }

    queueMicrotask(() => {
      if (cancelled) return;
      setLoggedIn(false);
      try {
        const raw = window.localStorage.getItem(`ush:studio:${feature}:v1`);
        let loadedState = defaultState(feature);
        if (raw) {
          const parsed = JSON.parse(raw) as unknown;
          if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) loadedState = parsed as FeatureState;
        }
        stateRef.current = loadedState;
        setState(loadedState);
        loadedRef.current = true;
        setStatus("local");
      } catch {
        loadedRef.current = true;
        setStatus("offline");
      }
    });
    return () => { cancelled = true; };
  }, [feature, remote, reloadKey]);

  const update = useCallback((next: FeatureState | ((current: FeatureState) => FeatureState)) => {
    setState((current) => {
      const value = typeof next === "function" ? next(current) : next;
      stateRef.current = value;
      if (remote) {
        if (loggedIn) {
          revisionRef.current += 1;
          dirtyRef.current = true;
          setStatus((currentStatus) => currentStatus === "error" ? "error" : "saved");
        }
      } else {
        try {
          window.localStorage.setItem(`ush:studio:${feature}:v1`, JSON.stringify(value));
          setStatus("local");
        } catch {
          setStatus("offline");
        }
      }
      return value;
    });
  }, [feature, loggedIn, remote]);

  const flush = useCallback(async () => {
    if (!remote || !loggedIn || !loadedRef.current || !dirtyRef.current || savingRef.current) return false;
    const revision = revisionRef.current;
    const snapshot = stateRef.current;
    savingRef.current = true;
    setStatus("saving");
    try {
      const response = await fetch(`/api/learning-studio/state/${feature}`, {
        method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify({ state: snapshot }),
      });
      const result = await response.json().catch(() => ({})) as { ok?: boolean; error?: string; updatedAt?: string };
      if (!response.ok || !result.ok) throw new Error(result.error ?? "save-failed");
      if (revision === revisionRef.current) {
        dirtyRef.current = false;
        setLastSaved(result.updatedAt ?? new Date().toISOString());
        setStatus("saved");
      } else {
        setStatus("saved");
      }
      return true;
    } catch {
      failedRevisionRef.current = revision;
      setStatus("offline");
      return false;
    } finally {
      savingRef.current = false;
    }
  }, [feature, loggedIn, remote]);

  useEffect(() => {
    if (!remote || !loggedIn || !loadedRef.current || !dirtyRef.current || savingRef.current || failedRevisionRef.current === revisionRef.current) return;
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => { void flush(); }, 700);
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [feature, flush, loggedIn, remote, state, status]);

  const retry = useCallback(() => {
    if (remote && status === "error") {
      setReloadKey((value) => value + 1);
      return;
    }
    failedRevisionRef.current = -1;
    if (dirtyRef.current) setStatus("saved");
  }, [remote, status]);

  const saveNow = useCallback(async () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    failedRevisionRef.current = -1;
    return flush();
  }, [flush]);

  return { state, update, status, loggedIn, lastSaved, retry, saveNow, remote };
}
