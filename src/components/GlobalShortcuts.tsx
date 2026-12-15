"use client";

import { useExitPresence } from "@/lib/use-exit-presence";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { getShortcutsEnabled, subscribeToShortcutsChange } from "@/lib/shortcut-preference";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { Group } from "@/lib/navigation";
import type { Locale } from "@/i18n/config";
import { getSettingsLookText, type SettingsLookText } from "@/i18n/settings-look";
import { getShortcutOverlayText } from "@/i18n/shortcut-overlay";
import { SketchIcon } from "@/components/SketchIcons";
import { GROUP_SVG_ICON, isActiveTab, useVisibleNavigation } from "@/components/NavTabs";

// Zkratky G + písmeno: stránka, kterou písmeno otevře. Když už na ní jste, zobrazí se její sekce (záložky).
type DestinationLabel = "scHome" | "scCourses" | "scQuiz" | "scBoards" | "scShop" | "scSettings";
const LETTERS: Record<string, { path: string; label: DestinationLabel }> = {
  H: { path: "", label: "scHome" },
  K: { path: "/kurzy/zakladni", label: "scCourses" },
  D: { path: "/denni-kviz", label: "scQuiz" },
  Z: { path: "/zebricky", label: "scBoards" },
  O: { path: "/obchod", label: "scShop" },
  N: { path: "/nastaveni", label: "scSettings" },
};

const ARROWS = ["ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight"];
const KBD = "rounded-md border border-[var(--edge)] bg-[var(--surface)] px-1.5 font-mono text-xs font-bold";

// Štítek se zkratkou (číslo nebo písmeno) na dlaždici nebo podsekci.
function ShortcutKey({ children }: { children: string | number }) {
  return (
    <kbd className="flex h-6 min-w-6 shrink-0 items-center justify-center rounded-md border border-[var(--edge)] bg-[var(--surface)] px-1 font-mono text-xs font-bold text-[var(--foreground)]">
      {children}
    </kbd>
  );
}

// Papírová karta s přehledem zkratek (styl jako karty na úvodní stránce).
function ShortcutCard({ sections, onPick, text, menuLabel, destinations }: {
  sections: { label: string; el: HTMLElement }[] | null;
  onPick: (el: HTMLElement) => void;
  text: ReturnType<typeof getShortcutOverlayText>;
  menuLabel: string;
  destinations: Pick<SettingsLookText, DestinationLabel>;
}) {
  const sectionPanel = useExitPresence(sections);
  const rows: [string, string][] = Object.entries(LETTERS).map(([k, v]) => [k, destinations[v.label]]);
  return (
    <aside
      aria-label={text.overview}
      className="shortcut-surface shortcut-guide"
    >
      <p className="mb-2 text-sm font-extrabold">
        {text.shortcuts}
      </p>
      <ul className="space-y-1.5 text-sm">
        <li className="flex items-center justify-between gap-2">
          <span>{menuLabel}</span>
          <span className="flex gap-1"><kbd className={KBD}>G</kbd></span>
        </li>
        {rows.map(([k, label]) => (
          <li key={k} className="flex items-center justify-between gap-2">
            <span>{label}</span>
            <span className="flex gap-1">
              <kbd className={KBD}>G</kbd>
              <kbd className={KBD}>{k}</kbd>
            </span>
          </li>
        ))}
        <li className="flex items-center justify-between gap-2 text-[var(--muted)]">
          <span>{text.menuGroup}</span>
          <kbd className={KBD}>1–9</kbd>
        </li>
      </ul>

      {sectionPanel.value && (
        <div {...sectionPanel.exitProps} data-sections className="mt-3 border-t-2 border-dashed border-[var(--border-soft)] pt-3">
          <p className="mb-2 text-xs font-bold uppercase tracking-wide text-[var(--muted)]">{text.sections}</p>
          {sectionPanel.value.length === 0 ? (
            <p className="text-sm text-[var(--muted)]">{text.noSections}</p>
          ) : (
            <ul className="space-y-1.5 text-sm">
              {sectionPanel.value.slice(0, 9).map((s, i) => (
                <li key={i}>
                  <button type="button" onClick={() => onPick(s.el)} className="flex min-h-11 w-full items-center gap-2 rounded-lg px-1 py-1 text-left font-semibold hover:bg-[var(--surface-muted)]">
                    <ShortcutKey>{i + 1}</ShortcutKey>
                    <span className="min-w-0">{s.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </aside>
  );
}

export function GlobalShortcuts({ locale, groups: navigation, t }: { locale: Locale; groups: Group[]; t: { menu: string; closeMenu: string } }) {
  const router = useRouter();
  const pathname = usePathname();
  const groups = useVisibleNavigation(navigation);

  // Nabídka je otevřená jen na stránce, na které byla otevřena; po přechodu jinam se sama zavře.
  const [openPath, setOpenPath] = useState<string | null>(null);
  const open = openPath !== null && openPath === pathname;
  const overlay = useExitPresence(open ? true : null);
  const [expanded, setExpanded] = useState<string | null>(null);
  const groupPanel = useExitPresence(expanded);
  // Sekce (záložky) aktuální stránky, pokud je jejich podmenu otevřené.
  const [sections, setSections] = useState<{ label: string; el: HTMLElement }[] | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const pressedBackdrop = useRef(false);

  const show = useCallback(() => {
    returnFocus.current = document.activeElement as HTMLElement | null;
    pressedBackdrop.current = false;
    setExpanded(null);
    setSections(null);
    setOpenPath(pathname ?? "");
  }, [pathname]);

  const close = useCallback(() => {
    if (!open) return;
    setOpenPath(null);
    returnFocus.current?.focus?.();
  }, [open]);

  const collapseGroup = useCallback(() => {
    const panel = panelRef.current;
    if (panel?.querySelector("[data-sub]")?.contains(document.activeElement)) {
      panel.querySelector<HTMLButtonElement>("[data-tiles] button[aria-expanded='true']")?.focus();
    }
    setExpanded(null);
  }, []);

  const collapseSections = useCallback(() => {
    const panel = panelRef.current;
    if (panel?.querySelector("[data-sections]")?.contains(document.activeElement)) {
      panel.querySelector<HTMLButtonElement>("[data-tiles] button")?.focus();
    }
    setSections(null);
  }, []);

  // Vybere sekci (záložku) a nabídku zavře.
  const pick = useCallback((el: HTMLElement) => {
    el.focus({ preventScroll: true });
    el.click();
    setOpenPath(null);
  }, []);

  // Klávesy po celém webu (ignoruje psaní do polí a kombinace s Ctrl/Cmd/Alt).
  useEffect(() => {
    // Sekce aktuální stránky = záložky v hlavním obsahu (role="tab").
    const readSections = () =>
      Array.from(document.querySelectorAll<HTMLElement>("main [role='tab']")).map((el) => ({
        label: (el.textContent ?? "").trim(),
        el,
      }));
    const onKey = (e: KeyboardEvent) => {
      // A held shortcut must not toggle twice, advance a submenu, or cascade Escape.
      if (e.repeat || e.defaultPrevented || e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
      const el = e.target as HTMLElement | null;
      if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;
      if (!open && el?.closest('dialog[open], [role="dialog"]')) return;
      if (e.key === "Escape") {
        // Esc zavře nejdřív podmenu sekcí, pak rozbalenou skupinu, až potom celou nabídku.
        if (open && sections) collapseSections();
        else if (open && expanded) collapseGroup();
        else close();
        return;
      }
      const k = e.key.toUpperCase();
      if ((!open && k !== "G") || !getShortcutsEnabled()) return;
      // Sekce aktuální stránky: číslice vybere záložku a nabídka se zavře.
      if (open && sections && /^[1-9]$/.test(e.key)) {
        e.preventDefault();
        const s = sections[Number(e.key) - 1];
        if (s) pick(s.el);
        return;
      }
      if (open && k.length === 1 && Object.prototype.hasOwnProperty.call(LETTERS, k)) {
        e.preventDefault();
        const target = LETTERS[k];
        const base = `/${locale}${target.path}`;
        const onPage = target.path === "" ? pathname === `/${locale}` : pathname === base || !!pathname?.startsWith(`${base}/`);
        if (onPage) {
          // Už jsme na této stránce: stisk otevře (nebo zavře) její sekce, bez přechodu.
          collapseGroup();
          if (sections) collapseSections();
          else setSections(readSections());
          return;
        }
        setOpenPath(null);
        router.push(base);
        return;
      }
      // Číslice: bez rozbalené skupiny vybírají skupinu, s rozbalenou jen její podsekce.
      // Zkratky ostatních skupin jsou v tu chvíli vypnuté.
      if (open && /^[1-9]$/.test(e.key)) {
        e.preventDefault();
        const n = Number(e.key) - 1;
        if (!expanded) {
          const group = groups[n];
          if (group) setExpanded(group.key);
        } else {
          const tab = groups.find((g) => g.key === expanded)?.items[n];
          if (tab) {
            setOpenPath(null);
            router.push(tab.href);
          }
        }
        return;
      }
      if (k === "G") {
        e.preventDefault();
        if (open) close();
        else show();
      }
    };
    window.addEventListener("keydown", onKey);
    const unsubscribe = subscribeToShortcutsChange(() => {
      if (!getShortcutsEnabled()) close();
    });
    return () => {
      window.removeEventListener("keydown", onKey);
      unsubscribe();
    };
  }, [locale, router, open, expanded, sections, groups, pathname, show, close, collapseGroup, collapseSections, pick]);

  // Focus the first tile on open, not every time a group closes.
  useEffect(() => {
    if (open) panelRef.current?.querySelector<HTMLElement>("[data-tiles] button")?.focus();
  }, [open]);

  useEffect(() => {
    if (open && expanded) panelRef.current?.querySelector<HTMLElement>("[data-sub] a")?.focus();
  }, [open, expanded]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const trap = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return;
      const items = Array.from(panelRef.current?.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex="0"]') ?? []).filter(el => el.getClientRects().length);
      const first = items[0], last = items.at(-1);
      if (!first || !last) return;
      if (event.shiftKey && (document.activeElement === first || !panelRef.current?.contains(document.activeElement))) {
        event.preventDefault(); last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !panelRef.current?.contains(document.activeElement))) {
        event.preventDefault(); first.focus();
      }
    };
    document.addEventListener("keydown", trap);
    return () => { document.body.style.overflow = previous; document.removeEventListener("keydown", trap); };
  }, [open]);

  // Šipky posouvají fokus mezi dlaždicemi a podpoložkami.
  const onArrow = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.defaultPrevented || e.nativeEvent.isComposing || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (!ARROWS.includes(e.key)) return;
    const items = Array.from(panelRef.current?.querySelectorAll<HTMLElement>("button:not([disabled]), a[href]") ?? []);
    const i = items.indexOf(document.activeElement as HTMLElement);
    if (i < 0) return;
    e.preventDefault();
    const step = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : -1;
    items[(i + step + items.length) % items.length].focus();
  };

  const current = groups.find((g) => g.key === groupPanel.value) ?? null;
  const text = getShortcutOverlayText(locale);

  if (!overlay.value) return null;

  return (
    <div
      {...overlay.exitProps}
      ref={panelRef}
      role="dialog"
      aria-modal={open || undefined}
      aria-label={t.menu}
      className="shortcut-overlay"
      onPointerDown={(e) => {
        if (e.isPrimary) pressedBackdrop.current = e.button === 0 && e.target === e.currentTarget;
      }}
      onPointerCancel={(e) => {
        if (e.isPrimary) pressedBackdrop.current = false;
      }}
      onClick={(e) => {
        // A drag between the backdrop and the panel can dispatch a click on their common ancestor.
        const releasedOnBackdrop = e.target === e.currentTarget
          && e.currentTarget.ownerDocument.elementFromPoint(e.clientX, e.clientY) === e.currentTarget;
        const dismiss = pressedBackdrop.current && e.detail > 0 && releasedOnBackdrop;
        pressedBackdrop.current = false;
        if (dismiss) close();
      }}
    >
      <div className="shortcut-layout" onKeyDown={onArrow}>
        <div className="shortcut-surface">
          <div className="mb-4 flex items-center justify-between gap-3">
            <p className="text-lg font-extrabold">
              {t.menu}
            </p>
            <div className="flex items-center gap-3">
              <span className="hidden text-xs text-[var(--muted)] sm:inline">
                {expanded || sections ? text.detailKeys : text.menuKeys} · {text.arrowKeys}
              </span>
              <button
                type="button"
                onClick={close}
                aria-label={t.closeMenu}
                className="flex size-11 shrink-0 items-center justify-center rounded-xl border-2 border-[var(--edge)] bg-[var(--surface-muted)]"
              >
                <SketchIcon kind="close" size={18} />
              </button>
            </div>
          </div>

          <div data-tiles className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
            {groups.map((group, i) => {
              const isOpen = expanded === group.key;
              // Když je některá skupina rozbalená, zkratky ostatních dlaždic jsou vypnuté.
              const shortcutOn = !expanded;
              const active = group.items.some((tab) => isActiveTab(pathname, tab));
              return (
                <button
                  key={group.key}
                  type="button"
                  aria-expanded={isOpen}
                  onClick={isOpen ? collapseGroup : () => setExpanded(group.key)}
                  className={`shortcut-tile relative flex min-w-0 flex-col items-center gap-2 rounded-xl border-2 px-2 py-3 text-center ${
                    isOpen || active
                      ? "border-[var(--edge)] accent-fill"
                      : "border-[var(--border-soft)] bg-[var(--surface-muted)] text-[var(--foreground)]"
                  }`}
                >
                  {shortcutOn && i < 9 && <ShortcutKey>{i + 1}</ShortcutKey>}
                  <SketchIcon kind={GROUP_SVG_ICON[group.key]} size={36} />
                  <span className="max-w-full text-sm font-bold leading-tight">{group.label}</span>
                </button>
              );
            })}
          </div>

          {current && (
            <div {...groupPanel.exitProps} className="mt-4 rounded-2xl border-2 border-[var(--border-soft)] bg-[var(--surface-muted)] p-3">
              <p className="mb-2 px-1 text-sm font-extrabold">
                {current.label}
              </p>
              <div data-sub className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {current.items.map((tab, i) => {
                  const isActive = isActiveTab(pathname, tab);
                  return (
                    <Link
                      key={tab.key}
                      href={tab.href}
                      prefetch={false}
                      onNavigate={close}
                      aria-current={isActive ? "page" : undefined}
                      className={`shortcut-tile flex min-h-11 min-w-0 items-center gap-3 rounded-xl border-2 px-3 py-2.5 text-sm font-bold ${
                        isActive
                          ? "border-[var(--edge)] accent-fill"
                          : "border-[var(--border-soft)] bg-[var(--surface)] text-[var(--foreground)] hover:border-[var(--edge)]"
                      }`}
                    >
                      {i < 9 && <ShortcutKey>{i + 1}</ShortcutKey>}
                      <span>{tab.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </div>
        <ShortcutCard sections={sections} onPick={pick} text={text} menuLabel={t.menu} destinations={getSettingsLookText(locale)} />
      </div>
    </div>
  );
}
