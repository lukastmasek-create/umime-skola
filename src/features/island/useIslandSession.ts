"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { applyIslandAction, createIslandState, normalizeIslandState } from "./engine";
import type { IslandAction, IslandEnvelope, IslandState } from "./types";

type SessionStatus = "loading" | "saved" | "saving" | "offline" | "conflict" | "error" | "local";

const ENDPOINT = "/api/exp/ostrov";
const REQUEST_TIMEOUT_MS = 15_000;

class SessionFailure extends Error {
  constructor(message: string, readonly offline = false) {
    super(message);
    this.name = "SessionFailure";
  }
}

async function readEnvelope(response: Response): Promise<IslandEnvelope> {
  if (!response.ok) {
    if (response.status === 404) throw new SessionFailure("Ostrov je dostupný jen přihlášenému správci. Přihlas se a načti jej znovu.");
    if (response.status === 429) throw new SessionFailure("Chvilku vyčkej a zkus znovu načíst uložený postup.");
    if (response.status >= 500) throw new SessionFailure("Uložený postup teď není dostupný. Zkus načtení znovu; poslední zobrazený stav zůstává zachovaný.", true);
    throw new SessionFailure("Akci se nepodařilo potvrdit. Načti uložený postup znovu a potom akci zopakuj.");
  }
  const raw: unknown = await response.json();
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw new SessionFailure("Server vrátil neplatné uložení. Zkus načtení znovu.");
  const envelope = raw as Record<string, unknown>;
  const state = normalizeIslandState(envelope.state);
  const revision = envelope.revision;
  if (!state || envelope.persistent !== true || (revision !== null && (
    typeof revision !== "string" || revision.length > 32 || !Number.isFinite(Date.parse(revision))
    || new Date(revision).toISOString() !== revision
  ))) {
    throw new SessionFailure("Uložený postup se nepodařilo přečíst. Zkus načtení znovu.");
  }
  return { state, revision, persistent: true };
}

function failureDetails(error: unknown): { status: "offline" | "error"; message: string } {
  if (error instanceof SessionFailure) return { status: error.offline ? "offline" : "error", message: error.message };
  const offline = !navigator.onLine || error instanceof TypeError || (error instanceof Error && error.name === "AbortError");
  return {
    status: offline ? "offline" : "error",
    message: offline
      ? "Spojení se přerušilo. Nic neopakujeme automaticky; načti postup a potom pokračuj."
      : "Postup se nepodařilo načíst. Poslední zobrazený stav zůstává zachovaný; zkus to znovu.",
  };
}

function localKey(userKey: string): string {
  return `ush:island:v1:${userKey}`;
}

export function useIslandSession(userKey: string, serverPersistence: boolean) {
  const identity = `${serverPersistence ? "server" : "local"}:${userKey}`;
  const [state, setState] = useState<IslandState | null>(null);
  const [stateIdentity, setStateIdentity] = useState(identity);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<SessionStatus>("loading");
  const [error, setError] = useState<string | null>(null);
  const [reload, setReload] = useState(0);
  const stateRef = useRef<IslandState | null>(null);
  const revisionRef = useRef<string | null>(null);
  const busyRef = useRef(false);
  const syncedRef = useRef(false);
  const epochRef = useRef(0);
  const identityRef = useRef("");
  const requestRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const epoch = ++epochRef.current;
    requestRef.current?.abort();
    const controller = new AbortController();
    requestRef.current = controller;
    const changedUser = identityRef.current !== identity;
    identityRef.current = identity;
    if (changedUser) {
      stateRef.current = null;
      revisionRef.current = null;
    }
    busyRef.current = true;
    syncedRef.current = false;

    const current = () => epochRef.current === epoch && identityRef.current === identity;
    const timeout = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    async function load() {
      // Bootstrap browser storage/network state after the effect has installed
      // its cancellation guard. Obsolete Strict Mode/user sessions do no work.
      await Promise.resolve();
      if (!current()) return;
      if (changedUser) {
        setStateIdentity(identity);
        setState(null);
        setReady(false);
      }
      setBusy(true);
      setStatus("loading");
      setError(null);
      try {
        if (!serverPersistence) {
          let restored: IslandState | null = null;
          let warning: string | null = null;
          try {
            const raw = window.localStorage.getItem(localKey(userKey));
            if (raw !== null) {
              try {
                restored = normalizeIslandState(JSON.parse(raw));
              } catch {
                restored = null;
              }
              if (!restored) warning = "Místní uložení není platné. Ostrov začíná znovu; nový postup se uloží při další akci.";
            }
          } catch {
            warning = "Prohlížeč nepovolil místní uložení. Hrát můžeš, ale postup zůstane jen v této otevřené stránce.";
          }
          // A storage retry must not roll back unsaved in-memory progress from
          // this session to an older browser save (for example after quota errors).
          const next = stateRef.current ?? restored ?? createIslandState();
          if (!current()) return;
          stateRef.current = next;
          revisionRef.current = null;
          syncedRef.current = true;
          setState(next);
          setStatus("local");
          setError(warning);
          return;
        }

        const result = await readEnvelope(await fetch(ENDPOINT, {
          method: "GET",
          credentials: "same-origin",
          cache: "no-store",
          signal: controller.signal,
        }));
        if (!current()) return;
        stateRef.current = result.state;
        revisionRef.current = result.revision;
        syncedRef.current = true;
        setState(result.state);
        setStatus("saved");
      } catch (reason) {
        if (!current()) return;
        const failure = failureDetails(reason);
        syncedRef.current = false;
        setStatus(failure.status);
        setError(failure.message);
      } finally {
        window.clearTimeout(timeout);
        if (current()) {
          busyRef.current = false;
          setBusy(false);
          setReady(true);
          if (requestRef.current === controller) requestRef.current = null;
        }
      }
    }

    void load();
    return () => {
      epochRef.current += 1;
      requestRef.current?.abort();
      window.clearTimeout(timeout);
      syncedRef.current = false;
    };
  }, [identity, reload, serverPersistence, userKey]);

  const dispatch = useCallback(async (action: IslandAction): Promise<boolean> => {
    const before = stateRef.current;
    if (!before || busyRef.current || !syncedRef.current || identityRef.current !== identity) return false;
    // Reject contextual no-ops before sending, without showing predicted
    // progress. Callers use true for applied-action feedback and rewards.
    const candidate = applyIslandAction(before, action);
    if (candidate === before) return false;
    const epoch = epochRef.current;
    const current = () => epochRef.current === epoch && identityRef.current === identity;

    if (!serverPersistence) {
      const next = candidate;
      stateRef.current = next;
      setState(next);
      setStatus("local");
      try {
        window.localStorage.setItem(localKey(userKey), JSON.stringify(next));
        setError(null);
      } catch {
        setError("Místní uložení není dostupné. Postup zůstává v této stránce, ale po jejím zavření se může ztratit.");
      }
      return true;
    }

    // Keep confirmed state visible; rewards and costs appear only after the
    // server has applied and saved the action. Never replay a timed-out POST.
    busyRef.current = true;
    setBusy(true);
    setStatus("saving");
    setError(null);
    const submittedRevision = revisionRef.current;
    const controller = new AbortController();
    requestRef.current = controller;
    const timeout = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    try {
      const response = await fetch(ENDPOINT, {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, revision: submittedRevision }),
        signal: controller.signal,
      });
      if (!current()) return false;
      if (response.status === 409) {
        const canonical = await readEnvelope(await fetch(ENDPOINT, {
          method: "GET",
          credentials: "same-origin",
          cache: "no-store",
          signal: controller.signal,
        }));
        if (!current()) return false;
        stateRef.current = canonical.state;
        revisionRef.current = canonical.revision;
        syncedRef.current = true;
        setState(canonical.state);
        setStatus("conflict");
        setError("V jiné kartě se změnil postup. Načetli jsme aktuální uložení; poslední akci prosím zopakuj.");
        return false;
      }
      const result = await readEnvelope(response);
      if (!current()) return false;
      stateRef.current = result.state;
      revisionRef.current = result.revision;
      syncedRef.current = true;
      setState(result.state);
      setStatus("saved");
      return result.revision !== submittedRevision;
    } catch (reason) {
      if (!current()) return false;
      // The server might have committed a POST before its response was lost.
      // Require a GET before any further action so it cannot be double-awarded.
      syncedRef.current = false;
      const failure = failureDetails(reason);
      setStatus(failure.status);
      setError(failure.message);
      return false;
    } finally {
      window.clearTimeout(timeout);
      if (current()) {
        busyRef.current = false;
        setBusy(false);
        if (requestRef.current === controller) requestRef.current = null;
      }
    }
  }, [identity, serverPersistence, userKey]);

  const retry = useCallback(() => {
    if (busyRef.current) return;
    syncedRef.current = false;
    setReload((value) => value + 1);
  }, []);

  const sameUser = stateIdentity === identity;
  return {
    state: sameUser ? state : null,
    ready: sameUser && ready,
    busy: !sameUser || busy,
    status: sameUser ? status : "loading" as SessionStatus,
    error: sameUser ? error : null,
    dispatch,
    retry,
  };
}
