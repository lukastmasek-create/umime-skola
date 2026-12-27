"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { normalizeCustomMap, normalizeCustom, EMPTY_CUSTOM } from "@/lib/avatar-custom";
import { DEFAULT_AVATAR } from "@/lib/avatars";
import { isAvatarTransition } from "@/lib/avatar-transition";
import { isBannerId, isFrameId } from "@/lib/cosmetics";
import { notifyAccountChanged } from "@/lib/account-events";
import { applyOp, conflictingFields, diffAppearance, hasChanges, type Appearance, type SaveOp } from "@/lib/appearance-draft";

export type DraftFailReason = "conflict" | "network" | "partial" | "validation";
export type DraftSaveResult = { ok: true } | { ok: false; reason: DraftFailReason; failed: string[] };
export type DraftStatus = "idle" | "saving" | "error" | "conflict" | "saved";

// Odpověď GET /api/profil → Appearance (stejně jako ji skládá rodič z uloženého profilu).
function appearanceFromRemote(data: Record<string, unknown>): Appearance {
  return {
    avatar: typeof data.avatar === "string" ? data.avatar : DEFAULT_AVATAR,
    title: typeof data.title === "string" ? data.title : null,
    frame: isFrameId(data.frame) ? data.frame : null,
    banner: isBannerId(data.banner) ? data.banner : null,
    custom: normalizeCustomMap(data.custom),
    transition: isAvatarTransition(data.avatarTransition) ? data.avatarTransition : "auto",
  };
}

// Koncept vzhledu: drží rozpracované změny, na server nic neposílá, dokud se nezavolá save().
// `message` je krátký kód (conflict | network | partial | validation | saved), text k němu si skládá UI.
export function useAppearanceDraft(opts: {
  persisted: Appearance | null;
  snapshotRef: { current: (() => string | null) | null };
  onSaved: () => void;
}) {
  const { persisted, snapshotRef, onSaved } = opts;
  const [draft, setDraftState] = useState<Appearance | null>(null);
  // Po částečném uložení je uložená podoba nová, i když ji rodič ještě nenačetl.
  const [override, setOverride] = useState<Appearance | null>(null);
  const [status, setStatus] = useState<DraftStatus>("idle");
  const [message, setMessage] = useState<string | null>(null);
  const [failed, setFailed] = useState<string[]>([]);
  const [pendingNavigation, setPendingNavigation] = useState<string | null>(null);

  const base = override ?? persisted;
  const baseRef = useRef<Appearance | null>(base);
  const draftRef = useRef<Appearance | null>(null);
  // Podoba, ze které koncept vznikl; podle ní se pozná změna provedená jinde.
  const openedRef = useRef<Appearance | null>(null);
  const onSavedRef = useRef(onSaved);
  const savingRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const dirty = !!(draft && base && hasChanges(base, draft));
  const dirtyRef = useRef(false);
  useLayoutEffect(() => {
    baseRef.current = base;
    onSavedRef.current = onSaved;
    dirtyRef.current = dirty;
  });

  // Rodič načetl nový profil: částečný přepis už není potřeba.
  const persistedKey = useMemo(() => (persisted ? JSON.stringify(persisted) : ""), [persisted]);
  const [previousKey, setPreviousKey] = useState(persistedKey);
  if (previousKey !== persistedKey) {
    setPreviousKey(persistedKey);
    setOverride(null);
  }

  useEffect(() => () => { if (timerRef.current) clearTimeout(timerRef.current); }, []);

  const patch = useCallback((p: Partial<Appearance> | ((a: Appearance) => Appearance)) => {
    const from = draftRef.current ?? baseRef.current;
    if (!from) return;
    if (!draftRef.current) openedRef.current = baseRef.current;
    const next = typeof p === "function" ? p(from) : { ...from, ...p };
    draftRef.current = next;
    setDraftState(next);
    setStatus((s) => (s === "saving" ? s : "idle"));
    setMessage((m) => (m === "saved" ? null : m));
  }, []);

  const discard = useCallback(() => {
    draftRef.current = null;
    openedRef.current = null;
    setDraftState(null);
    setOverride(null);
    setStatus("idle");
    setMessage(null);
    setFailed([]);
  }, []);

  const run = useCallback(async (force: boolean): Promise<DraftSaveResult> => {
    const d = draftRef.current;
    let b = baseRef.current;
    if (!d || !b) return { ok: true };
    if (savingRef.current) return { ok: false, reason: "network", failed: [] };
    savingRef.current = true;
    setStatus("saving");
    setMessage(null);
    const fail = (reason: DraftFailReason, keys: string[]): DraftSaveResult => {
      savingRef.current = false;
      setFailed(keys);
      setStatus(reason === "conflict" ? "conflict" : "error");
      setMessage(reason);
      return { ok: false, reason, failed: keys };
    };

    // (a) Změnilo se něco jinde od chvíle, kdy se začalo upravovat?
    if (!force) {
      try {
        const res = await fetch("/api/profil", { cache: "no-store" });
        if (!res.ok) return fail("network", []);
        const data = (await res.json()) as Record<string, unknown>;
        if (data && data.loggedIn !== false) {
          const conflicts = conflictingFields(openedRef.current ?? b, appearanceFromRemote(data), d);
          if (conflicts.length > 0) return fail("conflict", conflicts);
        }
      } catch {
        return fail("network", []);
      }
    }

    // (b) Požadavky po jednom; při selhání zůstanou hotové kroky uložené.
    const ops: SaveOp[] = diffAppearance(b, d);
    let done = 0;
    for (const op of ops) {
      const body: Record<string, unknown> = { ...op.body };
      if (op.kind === "custom" && op.avatarId === d.avatar) {
        // Malá ikonka přebarvené postavy pro hlavičku a žebříčky; bez úprav se ikonka smaže (stejně jako dřív).
        const next = normalizeCustom(d.custom[op.avatarId] ?? EMPTY_CUSTOM);
        const changed = Object.keys(next.colors).length > 0 || next.pattern !== "none" || next.hidden.length > 0;
        let icon: string | null = null;
        if (changed) {
          try {
            icon = snapshotRef.current?.() ?? null;
          } catch {
            icon = null;
          }
        }
        if (!(changed && !icon)) body.icon = icon;
      }
      let res: Response;
      try {
        res = await fetch("/api/profil", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      } catch {
        res = new Response(null, { status: 599 });
      }
      if (!res.ok) {
        const rest = ops.slice(done).map((o) => o.key);
        const reason: DraftFailReason = done > 0 ? "partial" : res.status >= 400 && res.status < 500 ? "validation" : "network";
        if (done > 0) {
          setOverride(b);
          openedRef.current = b;
          notifyAccountChanged();
          onSavedRef.current();
        }
        return fail(reason, rest);
      }
      b = applyOp(b, op, d);
      baseRef.current = b;
      done += 1;
    }

    // (c) Hotovo.
    savingRef.current = false;
    draftRef.current = null;
    openedRef.current = null;
    setDraftState(null);
    setOverride(null);
    setFailed([]);
    setStatus("saved");
    setMessage("saved");
    notifyAccountChanged();
    onSavedRef.current();
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setStatus((s) => (s === "saved" ? "idle" : s));
      setMessage((m) => (m === "saved" ? null : m));
    }, 3500);
    return { ok: true };
  }, [snapshotRef]);

  const save = useCallback(() => run(false), [run]);
  const overwrite = useCallback(() => run(true), [run]);

  // Hlídání odchodu ze stránky, dokud jsou neuložené změny.
  const anchorRef = useRef<HTMLAnchorElement | null>(null);
  const bypassRef = useRef(false);
  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (!dirtyRef.current) return;
      e.preventDefault();
      e.returnValue = "";
    };
    const onClick = (e: MouseEvent) => {
      if (!dirtyRef.current || bypassRef.current || e.defaultPrevented) return;
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
      let url: URL;
      try {
        url = new URL(a.href, window.location.href);
      } catch {
        return;
      }
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname && url.search === window.location.search) return; // jen #hash
      e.preventDefault();
      e.stopPropagation();
      // This capture handler runs before the guide's onNavigate. A native
      // modal would otherwise keep the unsaved-changes prompt inert behind it.
      a.closest<HTMLDialogElement>("dialog.home-guide-dialog[open]")?.close("navigate");
      anchorRef.current = a;
      setPendingNavigation(url.pathname + url.search + url.hash);
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload);
      document.removeEventListener("click", onClick, true);
    };
  }, []);

  const cancelNavigation = useCallback(() => {
    const link = anchorRef.current;
    anchorRef.current = null;
    setPendingNavigation(null);
    // The confirmation has no Radix trigger. Return to the visible editing
    // control after its focus trap unmounts, never to a closed guide link.
    requestAnimationFrame(() => {
      if (!dirtyRef.current) return;
      const drawer = document.querySelector<HTMLElement>('[data-sx-drawer-open="true"]');
      const picker = drawer?.querySelector<HTMLSelectElement>(".wd-picker");
      const tab = drawer?.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]');
      const target = picker?.getClientRects().length ? picker : tab ?? drawer ?? link;
      target?.focus();
    });
  }, []);

  // Přejde na odkaz, který byl zadržen (volající nejdřív koncept uloží nebo zahodí).
  const confirmNavigation = useCallback(() => {
    const a = anchorRef.current;
    const url = pendingNavigation;
    anchorRef.current = null;
    setPendingNavigation(null);
    bypassRef.current = true;
    try {
      if (a && a.isConnected) a.click();
      else if (url) window.location.assign(url);
    } finally {
      bypassRef.current = false;
    }
  }, [pendingNavigation]);

  return {
    draft,
    effective: draft ?? base,
    dirty,
    patch,
    save,
    overwrite,
    discard,
    status,
    message,
    failed,
    pendingNavigation,
    confirmNavigation,
    cancelNavigation,
  };
}

export type AppearanceDraftApi = ReturnType<typeof useAppearanceDraft>;
