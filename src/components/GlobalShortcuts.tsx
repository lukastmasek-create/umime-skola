"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { motionTokens, popupMotion } from "@/lib/motion";
import { useMotionPreference } from "./useMotionPreference";
import { getShortcutsEnabled, subscribeToShortcutsChange } from "@/lib/shortcut-preference";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { Group } from "@/lib/navigation";
import type { Locale } from "@/i18n/config";
import { getSettingsLookText, type SettingsLookText } from "@/i18n/settings-look";
import { getShortcutOverlayText } from "@/i18n/shortcut-overlay";
import { SketchIcon } from "@/components/SketchIcons";
import { PcardTape } from "@/components/PcardArt";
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
  const rows: [string, string][] = Object.entries(LETTERS).map(([k, v]) => [k, destinations[v.label]]);
  return (
    <aside
      aria-label={text.overview}
      className="nav-panel pointer-events-auto fixed bottom-4 right-4 z-[95] w-64 max-w-[calc(100vw-2rem)] -rotate-1 rounded-2xl border-2 border-[var(--edge)] bg-[var(--surface)] p-4 pt-5 shadow-[0_6px_0_var(--shadow-ink)]"
    >
      <PcardTape />
      <p className="mb-2 text-sm font-extrabold" style={{ fontFamily: "var(--font-heading)" }}>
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

      {sections && (
        <div className="mt-3 border-t-2 border-dashed border-[var(--border-soft)] pt-3">
          <p className="mb-2 text-xs font-bold uppercase tracking-wide text-[var(--muted)]">{text.sections}</p>
          {sections.length === 0 ? (
            <p className="text-sm text-[var(--muted)]">{text.noSections}</p>
          ) : (
            <ul className="space-y-1.5 text-sm">
              {sections.slice(0, 9).map((s, i) => (
                <li key={i}>
                  <button type="button" onClick={() => onPick(s.el)} className="flex w-full items-center gap-2 rounded-lg px-1 py-1 text-left font-semibold hover:bg-[var(--surface-muted)]">
                    <ShortcutKey>{i + 1}</ShortcutKey>
                    <span className="truncate">{s.label}</span>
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
  const reduced = useMotionPreference();
  const router = useRouter();
  const pathname = usePathname();
  const groups = useVisibleNavigation(navigation);

  // Nabídka je otevřená jen na stránce, na které byla otevřena; po přechodu jinam se sama zavře.
  const [openPath, setOpenPath] = useState<string | null>(null);
  const open = openPath !== null && openPath === pathname;
  const [expanded, setExpanded] = useState<string | null>(null);
  // Sekce (záložky) aktuální stránky, pokud je jejich podmenu otevřené.
  const [sections, setSections] = useState<{ label: string; el: HTMLElement }[] | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);

  const show = useCallback(() => {
    returnFocus.current = document.activeElement as HTMLElement | null;
    setExpanded(null);
    setSections(null);
    setOpenPath(pathname ?? "");
  }, [pathname]);

  const close = useCallback(() => {
    if (!open) return;
    setOpenPath(null);
    setExpanded(null);
    setSections(null);
    returnFocus.current?.focus?.();
  }, [open]);

  // Vybere sekci (záložku) a nabídku zavře.
  const pick = useCallback((el: HTMLElement) => {
    el.click();
    setOpenPath(null);
    setExpanded(null);
    setSections(null);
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
      if (e.defaultPrevented || e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
      const el = e.target as HTMLElement | null;
      if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;
      if (e.key === "Escape") {
        // Esc zavře nejdřív podmenu sekcí, pak rozbalenou skupinu, až potom celou nabídku.
        if (open && sections) setSections(null);
        else if (open && expanded) setExpanded(null);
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
          setExpanded(null);
          setSections(sections ? null : readSections());
          return;
        }
        setOpenPath(null);
        setExpanded(null);
        setSections(null);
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
            setExpanded(null);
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
  }, [locale, router, open, expanded, sections, groups, pathname, show, close, pick]);

  // Fokus se přesune do nabídky (na dlaždice, nebo na podsekce po rozbalení skupiny).
  useEffect(() => {
    if (!open) return;
    const target = expanded ? "[data-sub] a" : "[data-tiles] button";
    panelRef.current?.querySelector<HTMLElement>(target)?.focus();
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
    if (!ARROWS.includes(e.key)) return;
    const items = Array.from(panelRef.current?.querySelectorAll<HTMLElement>("button:not([disabled]), a[href]") ?? []);
    const i = items.indexOf(document.activeElement as HTMLElement);
    if (i < 0) return;
    e.preventDefault();
    const step = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : -1;
    items[(i + step + items.length) % items.length].focus();
  };

  const current = groups.find((g) => g.key === expanded) ?? null;
  const text = getShortcutOverlayText(locale);

  return (
    <AnimatePresence>
    {open && <motion.div
      key="shortcuts"
      ref={panelRef}
      role="dialog"
      aria-modal="true"
      aria-label={t.menu}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      transition={{ duration: reduced ? 0 : motionTokens.duration.fast }}
      className="fixed inset-0 z-[90] flex items-start justify-center overflow-y-auto bg-[rgba(8,12,30,0.55)] p-3 pt-[8vh] sm:p-6"
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <motion.div
        {...popupMotion(reduced)}
        onKeyDown={onArrow}
        className="nav-panel w-full max-w-3xl rounded-3xl border-2 border-[var(--edge)] bg-[var(--surface)] p-4 shadow-[0_8px_0_var(--shadow-ink)] sm:p-6"
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <p className="text-lg font-extrabold" style={{ fontFamily: "var(--font-heading)" }}>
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
              className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[var(--edge)] bg-[var(--surface-muted)]"
            >
              <SketchIcon kind="close" size={18} />
            </button>
          </div>
        </div>

        <div data-tiles className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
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
                onClick={() => setExpanded(isOpen ? null : group.key)}
                className={`relative flex flex-col items-center gap-2 rounded-2xl border-2 px-2 py-4 text-center transition-all ${
                  isOpen || active
                    ? "border-[var(--edge)] bg-[var(--accent-yellow)] text-[#16132b]"
                    : "border-[var(--border-soft)] bg-[var(--surface-muted)] text-[var(--foreground)]"
                } ${shortcutOn ? "hover:-translate-y-0.5" : expanded ? "opacity-40" : ""}`}
              >
                {shortcutOn && i < 9 && <ShortcutKey>{i + 1}</ShortcutKey>}
                <SketchIcon kind={GROUP_SVG_ICON[group.key]} size={56} />
                <span className="text-sm font-bold leading-tight">{group.label}</span>
              </button>
            );
          })}
        </div>

        {current && (
          <div className="mt-4 rounded-2xl border-2 border-[var(--border-soft)] bg-[var(--surface-muted)] p-3">
            <p className="mb-2 px-1 text-sm font-extrabold" style={{ fontFamily: "var(--font-heading)" }}>
              {current.label}
            </p>
            <div data-sub className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {current.items.map((tab, i) => {
                const isActive = isActiveTab(pathname, tab);
                return (
                  <Link
                    key={tab.key}
                    href={tab.href}
                    onClick={close}
                    aria-current={isActive ? "page" : undefined}
                    className={`flex items-center gap-3 rounded-xl border-2 px-3 py-2.5 text-sm font-bold ${
                      isActive
                        ? "border-[var(--edge)] bg-[var(--accent-yellow)] text-[#16132b]"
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
      </motion.div>

      <ShortcutCard sections={sections} onPick={pick} text={text} menuLabel={t.menu} destinations={getSettingsLookText(locale)} />
    </motion.div>}
    </AnimatePresence>
  );
}
