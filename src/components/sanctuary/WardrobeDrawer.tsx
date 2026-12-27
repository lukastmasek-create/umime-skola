"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Check, Loader2, RotateCcw, Shuffle, X } from "lucide-react";
import { getProfileText } from "@/i18n/profile";
import { getCustomText } from "@/i18n/avatar-custom";
import { getProfileTabsText } from "@/i18n/profile-tabs";
import { getCraftText } from "@/i18n/craft";
import { getWardrobeText } from "@/i18n/sanctuary-wardrobe";
import { RECIPES } from "@/lib/craft";
import { AVATAR_TRANSITIONS, isAvatarTransition } from "@/lib/avatar-transition";
import { EMPTY_FAVORITES, type FavoriteKind } from "@/lib/cosmetics";
import {
  ACCESSORIES,
  EMPTY_CUSTOM,
  MAX_WORN,
  PALETTE,
  PATTERNS,
  SLOTS,
  TOGGLES,
  normalizeCustom,
  type AvatarCustom,
  type AvatarParts,
  type Slot,
  type Toggle,
} from "@/lib/avatar-custom";
import type { Appearance } from "@/lib/appearance-draft";
import type { Locale } from "@/i18n/config";
import { ColorEditor } from "./ColorEditor";
import { ConfirmUnsaved } from "./ConfirmUnsaved";
import { WardrobeTile } from "./WardrobeTile";
import { buildWardrobeEntries, type WardrobeKind } from "./WardrobeEntries";
import type { AppearanceDraftApi } from "./useAppearanceDraft";
import type { SanctuaryProfileData } from "./types";
import "./wardrobe.css";

export type WardrobeTab = "avatars" | "colors" | "titles" | "frames" | "banners" | "transform";
const TABS: WardrobeTab[] = ["avatars", "colors", "titles", "frames", "banners", "transform"];
const TAB_KIND: Partial<Record<WardrobeTab, WardrobeKind>> = { avatars: "avatar", titles: "title", frames: "frame", banners: "banner" };
const CLOSE_EVENT = "sx:drawer-request-close";

export function WardrobeDrawer({
  open,
  locale,
  profile,
  api,
  parts,
  initialTab,
  onClose,
  onHighlightSlot,
  onToggleFavorite,
}: {
  open: boolean;
  locale: Locale;
  profile: SanctuaryProfileData;
  api: AppearanceDraftApi;
  parts: AvatarParts | null;
  initialTab?: WardrobeTab;
  onClose: () => void;
  onHighlightSlot: (slot: Slot | null) => void;
  onToggleFavorite: (kind: FavoriteKind, id: string, on: boolean) => void;
}) {
  const t = getProfileText(locale);
  const c = getCustomText(locale);
  const pt = getProfileTabsText(locale);
  const w = getWardrobeText(locale);

  const [tab, setTab] = useState<WardrobeTab>(initialTab ?? "avatars");
  const [slot, setSlot] = useState<Slot | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [modal, setModal] = useState(false);
  const rootRef = useRef<HTMLElement>(null);
  const alertRef = useRef<HTMLDivElement>(null);
  const confirmReturnRef = useRef<HTMLElement | null>(null);
  const tabRefs = useRef<Partial<Record<WardrobeTab, HTMLButtonElement | null>>>({});
  const highlightRef = useRef(onHighlightSlot);
  useLayoutEffect(() => { highlightRef.current = onHighlightSlot; }, [onHighlightSlot]);

  const eff = api.effective;
  const favorites = profile.favorites ?? EMPTY_FAVORITES;
  const unlocks = profile.unlocks ?? [];

  // Pod 1024 px se šuplík chová jako modální dialog.
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 1023.98px)");
    const sync = () => setModal(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // Focus the visible picker after initialTab has settled. On phones the
  // select replaces the grid; targeting a hidden tab leaves focus behind it.
  useEffect(() => {
    if (!open) return;
    const back = document.activeElement;
    const id = requestAnimationFrame(() => {
      const root = rootRef.current;
      if (!root) return;
      const picker = root.querySelector<HTMLSelectElement>(".wd-picker");
      const active = root.querySelector<HTMLButtonElement>('[role="tab"][aria-selected="true"]');
      const target = picker?.getClientRects().length ? picker : active;
      (target ?? root).focus({ preventScroll: true });
    });
    return () => {
      cancelAnimationFrame(id);
      if (back instanceof HTMLElement && back.isConnected) back.focus({ preventScroll: true });
    };
  }, [open]);

  useEffect(() => {
    if (!open || confirmOpen || (api.status !== "conflict" && api.status !== "error")) return;
    const id = requestAnimationFrame(() => {
      alertRef.current?.focus({ preventScroll: true });
      alertRef.current?.scrollIntoView({ block: "nearest" });
    });
    return () => cancelAnimationFrame(id);
  }, [open, confirmOpen, api.status]);

  const requestedTab = open ? initialTab : undefined;
  const [previousTab, setPreviousTab] = useState(requestedTab);
  if (previousTab !== requestedTab) {
    setPreviousTab(requestedTab);
    if (requestedTab) setTab(requestedTab);
  }
  if (!open && confirmOpen) setConfirmOpen(false);

  const requestClose = useCallback(() => {
    if (!api.dirty) { onClose(); return; }
    const focused = document.activeElement;
    confirmReturnRef.current = focused instanceof HTMLElement && rootRef.current?.contains(focused) ? focused : null;
    setConfirmOpen(true);
  }, [api.dirty, onClose, setConfirmOpen]);
  const requestCloseRef = useRef(requestClose);
  useLayoutEffect(() => { requestCloseRef.current = requestClose; }, [requestClose]);

  // Scrim stránky žádá zavření událostí na window.
  useEffect(() => {
    if (!open) return;
    const h = () => requestCloseRef.current();
    window.addEventListener(CLOSE_EVENT, h);
    return () => window.removeEventListener(CLOSE_EVENT, h);
  }, [open]);

  // There is no Radix trigger for Escape or scrim clicks. If the user
  // continues editing, put the keyboard back where they left off.
  function restoreEditingFocus(event: Event) {
    const root = rootRef.current;
    if (!root || root.inert) return;
    const back = confirmReturnRef.current;
    const target = back?.getClientRects().length && !back.closest("[inert]") ? back : root.querySelector<HTMLElement>(".wd-close");
    event.preventDefault();
    target?.focus({ preventScroll: true });
  }

  const activeSlot: Slot | null = parts ? (slot && parts.slots.includes(slot) ? slot : (parts.slots[0] ?? null)) : null;

  // Zvýraznění části na scéně jen na záložce Barvy.
  useEffect(() => {
    highlightRef.current(open && tab === "colors" ? activeSlot : null);
  }, [open, tab, activeSlot]);
  useEffect(() => () => highlightRef.current(null), []);

  if (!eff) return <aside ref={rootRef} className="wd" data-sx-drawer-open={open ? "true" : undefined} aria-hidden={!open} />;

  const avatarId = eff.avatar;
  const custom = normalizeCustom(eff.custom[avatarId] ?? EMPTY_CUSTOM);

  function updateCustom(fn: (c: AvatarCustom) => AvatarCustom) {
    api.patch((a: Appearance) => {
      const cur = normalizeCustom(a.custom[a.avatar] ?? EMPTY_CUSTOM);
      return { ...a, custom: { ...a.custom, [a.avatar]: normalizeCustom(fn(cur)) } };
    });
  }

  function randomize() {
    const pick = () => PALETTE[Math.floor(Math.random() * PALETTE.length)];
    updateCustom((cur) => ({
      ...cur,
      colors: Object.fromEntries((parts?.slots ?? []).filter((s) => s !== "eyes").map((s) => [s, pick()])),
      pattern: PATTERNS[Math.floor(Math.random() * PATTERNS.length)],
      patternColor: pick(),
    }));
  }

  function onRootKeyDown(e: KeyboardEvent<HTMLElement>) {
    // Události z potvrzovacího dialogu (portál) sem bublají přes strom Reactu; ty si řeší dialog sám.
    if (!rootRef.current?.contains(e.target as Node)) return;
    if (e.defaultPrevented) return;
    const radio = (e.target as HTMLElement).closest<HTMLButtonElement>('button[role="radio"]');
    if (radio && ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) {
      const group = radio.closest('[role="radiogroup"]');
      if (!group) return;
      const options = Array.from(group.querySelectorAll<HTMLButtonElement>('button[role="radio"]'));
      const step = e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 1;
      const next = options[(options.indexOf(radio) + step + options.length) % options.length];
      e.preventDefault();
      next.focus();
      next.click();
      return;
    }
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      requestClose();
      return;
    }
    if (e.key === "Tab" && modal) {
      const f = Array.from(rootRef.current.querySelectorAll<HTMLElement>("button, a[href], input, select, [tabindex]"))
        .filter((x) => x.tabIndex >= 0 && !x.matches(":disabled, input[type=radio]:not(:checked)")
          && !x.closest("[inert]") && x.getClientRects().length);
      if (f.length === 0) return;
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  }

  function onTabKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const keys = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Home", "End"];
    if (!keys.includes(e.key)) return;
    const i = TABS.indexOf(tab);
    const step = e.key === "ArrowUp" || e.key === "ArrowDown" ? 3 : e.key === "ArrowLeft" ? -1 : 1;
    const next = e.key === "Home" ? 0 : e.key === "End" ? TABS.length - 1 : (i + step + TABS.length) % TABS.length;
    e.preventDefault();
    setTab(TABS[next]);
    tabRefs.current[TABS[next]]?.focus();
  }

  const tabLabel: Record<WardrobeTab, string> = { avatars: t.avatars, colors: w.tabColors, titles: t.titles, frames: t.frames, banners: t.banners, transform: w.tabTransform };
  const saving = api.status === "saving";
  const statusText =
    api.status === "saving" ? w.saving
    : api.status === "saved" ? w.saved
    : api.message === "network" ? w.failedNetwork
    : api.message === "validation" ? w.failedValidation
    : api.message === "partial" ? w.failedPartial
    : api.status === "error" ? w.failedGeneric
    : "";
  const failedText = api.status === "error" ? statusText : "";

  async function confirmSave() {
    const r = await api.save();
    if (r.ok) {
      setConfirmOpen(false);
      onClose();
    } else if (r.reason === "conflict") setConfirmOpen(false);
  }

  const hintFor: Record<string, string> = { avatars: t.avatarsHint, titles: t.titlesHint, frames: t.framesHint, banners: t.bannersHint };
  const kind = TAB_KIND[tab];
  const noneTile = (label: string, current: boolean, onPick: () => void, preview: ReactNode) => (
    <li className="wd-tile" data-current={current || undefined}>
      <button type="button" className="wd-tile-main" aria-pressed={current} onClick={onPick}>
        <span className="wd-tile-preview">{preview}</span>
        <span className="wd-tile-copy">
          <span className="wd-tile-name">{label}</span>
          <span className="wd-tile-state">{current ? t.selected : t.choose}</span>
        </span>
      </button>
    </li>
  );

  function pick(k: WardrobeKind, id: string) {
    if (k === "avatar") api.patch({ avatar: id });
    else if (k === "title") api.patch({ title: id });
    else if (k === "frame") api.patch({ frame: id });
    else api.patch({ banner: id });
  }

  function panel() {
    if (tab === "colors") return colorsPanel();
    if (tab === "transform") {
      return (
        <div className="wd-stack">
          <p className="sx-muted wd-hint">{w.transformHint}</p>
          <div role="radiogroup" aria-label={c.transition} className="wd-radios">
            {AVATAR_TRANSITIONS.map((v) => (
              <label key={v} className="wd-radio" data-on={eff!.transition === v || undefined}>
                <input type="radio" name="wd-transition" value={v} checked={eff!.transition === v} onChange={() => isAvatarTransition(v) && api.patch({ transition: v })} />
                <span>{c.transitions[v]}</span>
              </label>
            ))}
          </div>
        </div>
      );
    }
    if (!kind) return null;
    const entries = buildWardrobeEntries(kind, locale, profile, eff!);
    return (
      <div className="wd-stack">
        <p className="sx-muted wd-hint">{hintFor[tab]}</p>
        <ul className="wd-grid">
          {kind === "frame" && noneTile(w.noneFrame, eff!.frame === null, () => api.patch({ frame: null }), <WardrobeNone kind="frame" />)}
          {kind === "banner" && noneTile(w.noneBanner, eff!.banner === null, () => api.patch({ banner: null }), <WardrobeNone kind="banner" />)}
          {entries.map((e, index) => (
            <WardrobeTile key={`${kind}:${e.id}:${index}`} entry={e} t={t} w={w} fav={favorites[kind].includes(e.id)} onPick={(id) => pick(kind, id)} onToggleFavorite={(id, on) => onToggleFavorite(kind, id, on)} />
          ))}
        </ul>
      </div>
    );
  }

  function colorsPanel() {
    const labels = { pad: w.pad, hue: w.hue, hex: w.hex, hexInvalid: w.hexInvalid, reset: c.reset, custom: pt.custom, contrastOn: w.contrastOn, contrastGood: w.contrastGood, contrastLow: w.contrastLow, current: w.currentColor, original: w.originalColor };
    const mine = ACCESSORIES.filter((a) => unlocks.includes(`acc:${a.id}`));
    const ct = getCraftText(locale);
    return (
      <div className="wd-stack">
        <p className="sx-muted wd-hint">{c.hint}</p>
        <div className="wd-row">
          <button type="button" className="sx-btn" data-variant="ghost" onClick={randomize} disabled={!parts || parts.slots.length === 0}>
            <Shuffle size={18} aria-hidden="true" /> {c.random}
          </button>
          <button type="button" className="sx-btn" data-variant="ghost" onClick={() => updateCustom(() => EMPTY_CUSTOM)}>
            <RotateCcw size={18} aria-hidden="true" /> {c.reset}
          </button>
        </div>

        {!parts && <p className="sx-muted">{w.partsLoading}</p>}
        {parts && parts.slots.length === 0 && <p className="sx-muted">{c.noParts}</p>}

        {parts && parts.slots.length > 0 && (
          <>
            <h3 className="wd-h3">{pt.pickPart}</h3>
            <div className="wd-row" role="radiogroup" aria-label={c.colors}>
              {SLOTS.filter((s) => parts.slots.includes(s)).map((s) => {
                const on = activeSlot === s;
                const color = custom.colors[s];
                return (
                  <button
                    key={s}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    tabIndex={on ? 0 : -1}
                    className="wd-chip"
                    data-on={on || undefined}
                    onClick={() => setSlot(s)}
                    onFocus={() => highlightRef.current(s)}
                    onMouseEnter={() => highlightRef.current(s)}
                    onMouseLeave={() => highlightRef.current(activeSlot)}
                    onBlur={() => highlightRef.current(activeSlot)}
                  >
                    <span aria-hidden="true" className="wd-dot" style={{ background: color ?? "conic-gradient(#ff5d73, #ffd24d, #3ddc97, #3fc1ff, #a87bff, #ff5d73)" }} />
                    {c.slots[s]}
                  </button>
                );
              })}
            </div>
            {activeSlot && (
              <>
                <h3 className="wd-h3">{pt.pickColor} · {c.slots[activeSlot]}</h3>
                <ColorEditor
                  key={`${avatarId}-${activeSlot}`}
                  idPrefix={`wd-slot-${activeSlot}`}
                  value={custom.colors[activeSlot]}
                  labels={labels}
                  shades={pt.shades}
                  onChange={(hex) =>
                    updateCustom((cur) => {
                      const colors = { ...cur.colors };
                      if (hex) colors[activeSlot] = hex;
                      else delete colors[activeSlot];
                      return { ...cur, colors };
                    })
                  }
                />
              </>
            )}

            <h3 className="wd-h3">{c.pattern}</h3>
            <div className="wd-row" role="radiogroup" aria-label={c.pattern}>
              {PATTERNS.map((p) => (
                <button key={p} type="button" role="radio" tabIndex={custom.pattern === p ? 0 : -1} aria-checked={custom.pattern === p} className="wd-chip" data-on={custom.pattern === p || undefined} onClick={() => updateCustom((cur) => ({ ...cur, pattern: p }))}>
                  {c.patterns[p]}
                </button>
              ))}
            </div>
            {custom.pattern !== "none" && (
              <>
                <h3 className="wd-h3">{c.patternColor}</h3>
                <ColorEditor
                  key={`${avatarId}-pattern`}
                  idPrefix="wd-pattern"
                  value={custom.patternColor === "#ffffff" ? undefined : custom.patternColor}
                  labels={{ ...labels, original: w.patternColorOriginal }}
                  shades={pt.shades}
                  onChange={(hex) => updateCustom((cur) => ({ ...cur, patternColor: hex ?? "#ffffff" }))}
                />
              </>
            )}

            {mine.length > 0 && (
              <>
                <h3 className="wd-h3">{ct.sections["avatar-acc"].title} <span className="sx-muted">({w.wornLimit} {MAX_WORN})</span></h3>
                <div className="wd-row">
                  {mine.map((a) => {
                    const on = custom.worn.includes(a.id);
                    const rec = RECIPES.find((r) => r.ref === a.id && r.category === "avatar-acc");
                    return (
                      <button
                        key={a.id}
                        type="button"
                        role="switch"
                        aria-checked={on}
                        className="wd-chip"
                        data-on={on || undefined}
                        onClick={() => updateCustom((cur) => ({ ...cur, worn: on ? cur.worn.filter((x) => x !== a.id) : [...cur.worn, a.id].slice(-MAX_WORN) }))}
                      >
                        <span aria-hidden="true">{rec?.icon}</span> {rec?.names[locale] ?? a.id}
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {parts.toggles.length > 0 && (
              <>
                <h3 className="wd-h3">{c.accessories}</h3>
                <div className="wd-row">
                  {TOGGLES.filter((x) => parts.toggles.includes(x)).map((tg: Toggle) => {
                    const on = !custom.hidden.includes(tg);
                    return (
                      <button
                        key={tg}
                        type="button"
                        role="switch"
                        aria-checked={on}
                        className="wd-chip"
                        data-on={on || undefined}
                        onClick={() => updateCustom((cur) => ({ ...cur, hidden: on ? [...cur.hidden, tg] : cur.hidden.filter((h) => h !== tg) }))}
                      >
                        {c.toggles[tg]}
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </>
        )}
      </div>
    );
  }

  return (
    <aside
      ref={rootRef}
      className="wd sx-frame"
      data-tone="violet"
      data-sx-drawer-open={open ? "true" : undefined}
      role={modal ? "dialog" : "complementary"}
      aria-modal={modal && open ? true : undefined}
      aria-label={w.title}
      inert={!open}
      aria-hidden={!open}
      tabIndex={-1}
      onKeyDown={onRootKeyDown}
    >
      <div className="wd-inner">
        <header className="wd-head">
          <h2 className="sx-title wd-title">{w.title}</h2>
          <div className="wd-status" role="status" aria-live="polite">
            {api.status === "saved" ? <span className="wd-saved"><Check size={16} aria-hidden="true" /> {w.saved}</span>
              : saving ? w.saving : api.dirty ? w.unsavedBadge : null}
          </div>
          <button type="button" className="sx-btn wd-close" data-variant="ghost" onClick={requestClose} aria-label={w.close} title={w.close}>
            <X size={20} aria-hidden="true" />
          </button>
        </header>

        <div className="wd-body">
          <div className="wd-picker-shell">
            <select
              className="wd-picker"
              value={tab}
              aria-label={w.tabsLabel}
              aria-controls="wd-panel"
              onChange={(e) => setTab(e.target.value as WardrobeTab)}
            >
              {TABS.map(id => <option key={id} value={id}>{tabLabel[id]}</option>)}
            </select>
          </div>
          <div className="wd-rail" role="tablist" aria-label={w.tabsLabel} onKeyDown={onTabKeyDown}>
            {TABS.map((id) => (
              <button
                key={id}
                ref={(el) => { tabRefs.current[id] = el; }}
                id={`wd-tab-${id}`}
                type="button"
                role="tab"
                aria-selected={tab === id}
                aria-controls="wd-panel"
                tabIndex={tab === id ? 0 : -1}
                className="wd-tab"
                onClick={() => setTab(id)}
              >
                {tabLabel[id]}
              </button>
            ))}
          </div>
          <div key={tab} id="wd-panel" className="wd-panel" role="tabpanel" aria-label={tabLabel[tab]} tabIndex={0} inert={saving}>
            {failedText && <div ref={alertRef} className="sx-notice" data-kind="error" role="alert" tabIndex={-1}>{failedText}</div>}
            {api.status === "conflict" && (
              <div ref={alertRef} className="sx-notice wd-conflict" role="alert" tabIndex={-1}>
                <strong>{w.conflictTitle}</strong>
                <p>{w.conflictBody}</p>
                <div className="wd-row">
                  <button type="button" className="sx-btn" data-variant="primary" onClick={() => void api.overwrite()}>{w.overwrite}</button>
                  <button type="button" className="sx-btn" data-variant="ghost" onClick={api.discard}>{w.loadCurrent}</button>
                </div>
              </div>
            )}
            {open && panel()}
          </div>
        </div>

        <div className="wd-head-actions">
          <button
            type="button"
            className="sx-btn wd-save"
            data-variant="primary"
            aria-disabled={!api.dirty || saving}
            aria-busy={saving}
            onClick={() => { if (api.dirty && !saving) void api.save(); }}
          >
            {saving && <Loader2 size={18} className="wd-spin" aria-hidden="true" />}
            <span>{saving ? w.saving : w.save}</span>
          </button>
          <button
            type="button"
            className="sx-btn wd-reset"
            data-variant="ghost"
            aria-disabled={!api.dirty || saving}
            onClick={() => { if (api.dirty && !saving) api.discard(); }}
            aria-label={w.resetToSaved}
            title={w.resetToSaved}
          >
            <RotateCcw size={18} aria-hidden="true" />
            <span className="wd-wide-only">{w.resetToSaved}</span>
          </button>
        </div>
      </div>

      <ConfirmUnsaved
        open={confirmOpen}
        locale={locale}
        busy={saving}
        message={failedText || null}
        onSave={() => void confirmSave()}
        onDiscard={() => { api.discard(); setConfirmOpen(false); onClose(); }}
        onContinue={() => setConfirmOpen(false)}
        onCloseAutoFocus={restoreEditingFocus}
      />
    </aside>
  );
}

function WardrobeNone({ kind }: { kind: "frame" | "banner" }) {
  return <span className="wd-none" data-kind={kind} aria-hidden="true" />;
}
