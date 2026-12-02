"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Settings } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { motionTokens, popupMotion } from "@/lib/motion";
import { useMotionPreference } from "./useMotionPreference";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Group, Tab } from "@/lib/navigation";
import { useAccount } from "@/lib/use-account";
import { isLocale, locales, localeNames, tr8, type Locale } from "@/i18n/config";
import { setLocaleCookie } from "@/lib/locale-cookie";
import { SketchIcon, type SketchIconKind } from "@/components/SketchIcons";

type MenuText = { menu: string; closeMenu: string; languages: string };

export function useVisibleNavigation(groups: Group[]) {
  const [account] = useAccount();
  const guest = account?.loggedIn === false;
  return useMemo(() => guest ? groups : groups.map((group) =>
    group.key === "settings" ? { ...group, items: group.items.filter((tab) => !tab.guestOnly) } : group,
  ), [groups, guest]);
}

// Každá skupina v navigaci má ručně kreslenou SVG ikonu (src/components/SketchIcons.tsx).
export const GROUP_SVG_ICON: Record<string, SketchIconKind> = {
  town: "town",
  courses: "courses",
  settings: "gear",
  games: "gamepad",
  shop: "shop",
  study: "study",
  extras: "extras",
  together: "people",
  boards: "trophy",
  info: "info",
};

function GroupIcon({ id, size }: { id: string; size: number }) {
  const className = `nav-ico sketch-nav-ico nav-ico-${id} shrink-0`;
  if (id === "settings") return <Settings size={size} className={className} aria-hidden="true" />;
  const kind = GROUP_SVG_ICON[id];
  if (!kind) return null;
  return <SketchIcon kind={kind} size={size} className={className} />;
}

// Na širokých obrazovkách zůstávají v liště jen tyto skupiny, ostatní jsou v tlačítku Menu.
const PRIMARY_GROUPS = new Set(["courses", "games", "study"]);
const NAV_LABEL = tr8("Hlavní navigace", "Main navigation", "Hauptnavigation", "Главная навигация", "Головна навігація", "メインナビゲーション", "Navegación principal", "Navigation principale");

export function isActiveTab(pathname: string | null, tab: Tab) {
  if (!pathname || tab.noActive) return false;
  const path = tab.href.split(/[?#]/)[0];
  return pathname === path || (!tab.exact && pathname.startsWith(`${path}/`));
}

// Odkazy na jazyky: přepnou jazyk a zůstanou na stejné stránce.
function LanguageLinks({ locale, className, onPick }: { locale: Locale; className: (active: boolean) => string; onPick?: () => void }) {
  const pathname = usePathname();
  const rest = pathname?.replace(/^\/(cs|en|de|ru|uk|ja|es|fr)(?=\/|$)/, "") || "";
  // This component mounts only inside an opened menu. Include the current filters
  // and anchor in the actual link, including when it is opened in another tab.
  const suffix = typeof window === "undefined" ? "" : `${window.location.search}${window.location.hash}`;
  return (
    <>
      {locales.map((l) => (
        <Link
          key={l}
          href={`/${l}${rest}${suffix}`}
          prefetch={false}
          hrefLang={l}
          lang={l}
          aria-current={l === locale ? "true" : undefined}
          onClick={() => {
            setLocaleCookie(l);
            onPick?.();
          }}
          className={className(l === locale)}
        >
          {localeNames[l]}
          {l === locale && (
            <Check aria-hidden="true" focusable="false" className="ms-auto size-4 shrink-0" />
          )}
        </Link>
      ))}
    </>
  );
}

// Řada hlavních rozbalovacích skupin pod logem (jen na širokých obrazovkách);
// ostatní skupiny a celou navigaci na užších obrazovkách nabízí MobileMenu.
export function NavTabs({ groups }: { groups: Group[] }) {
  const reduced = useMotionPreference();
  const pathname = usePathname();
  const [opened, setOpened] = useState<{ key: string; path: string | null } | null>(null);
  const rootRef = useRef<HTMLElement>(null);
  const pendingFocus = useRef<"first" | "last" | null>(null);
  const localeSegment = pathname?.split("/")[1] ?? "cs";
  const locale = isLocale(localeSegment) ? localeSegment : "cs";
  // Nabídka se zavře po přechodu na jinou stránku, kliknutí mimo i klávesou Escape.
  const openKey = opened && opened.path === pathname ? opened.key : null;
  const setOpenKey = (key: string | null) => setOpened(key ? { key, path: pathname } : null);

  useEffect(() => {
    if (!openKey) return;
    function onPointerDown(e: PointerEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpened(null);
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        setOpened(null);
        rootRef.current?.querySelector<HTMLButtonElement>(`#nav-trigger-${openKey}`)?.focus();
      }
    }
    function onFocusIn(e: FocusEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpened(null);
    }
    if (pendingFocus.current) {
      const links = rootRef.current?.querySelectorAll<HTMLAnchorElement>(`#nav-panel-${openKey} a`);
      const target = pendingFocus.current === "last" ? links?.[links.length - 1] : links?.[0];
      pendingFocus.current = null;
      target?.focus();
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("focusin", onFocusIn);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("focusin", onFocusIn);
    };
  }, [openKey]);

  const itemClass = (active: boolean) =>
    `flex items-center gap-2 whitespace-nowrap rounded-lg border-2 px-3 py-2 text-sm font-semibold ${
      active
        ? "border-[var(--edge)] bg-[var(--accent-yellow)] text-[#16132b]"
        : "border-transparent text-[var(--muted)] hover:border-[var(--edge)] hover:text-[var(--foreground)]"
    }`;

  return (
    <nav ref={rootRef} aria-label={NAV_LABEL[locale]} className="header-primary-nav min-w-0 flex-nowrap items-center">
      {groups.filter((group) => PRIMARY_GROUPS.has(group.key)).map((group) => {
        const open = openKey === group.key;
        const active = group.items.some((tab) => isActiveTab(pathname, tab));
        return (
          <div key={group.key} className="relative">
            <button
              id={`nav-trigger-${group.key}`}
              type="button"
              aria-expanded={open}
              aria-controls={`nav-panel-${group.key}`}
              onClick={() => setOpenKey(open ? null : group.key)}
              onKeyDown={(event) => {
                if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
                event.preventDefault();
                const position = event.key === "ArrowUp" ? "last" : "first";
                if (open) {
                  const links = rootRef.current?.querySelectorAll<HTMLAnchorElement>(`#nav-panel-${group.key} a`);
                  (position === "last" ? links?.[links.length - 1] : links?.[0])?.focus();
                } else {
                  pendingFocus.current = position;
                  setOpenKey(group.key);
                }
              }}
              className={`nav-group flex items-center gap-1 whitespace-nowrap rounded-lg border-2 px-2 py-1.5 text-sm font-semibold ${
                active || open
                  ? "border-[var(--edge)] bg-[var(--accent-yellow)] text-[#16132b]"
                  : "border-transparent text-[var(--muted)] hover:border-[var(--edge)] hover:text-[var(--foreground)]"
              }`}
            >
              <GroupIcon id={group.key} size={18} />
              {group.label}
              <span aria-hidden className={`nav-caret ${open ? "nav-caret-open" : ""}`}><SketchIcon kind="chevron" size={14} /></span>
            </button>
            <AnimatePresence>
            {open && (
              <motion.div key={group.key} {...popupMotion(reduced)} id={`nav-panel-${group.key}`} role="group" aria-labelledby={`nav-trigger-${group.key}`} className="nav-panel absolute left-0 top-full z-50 mt-1 flex min-w-60 flex-col gap-1 rounded-2xl border-2 border-[var(--edge)] bg-[var(--surface)] p-2 shadow-[0_6px_0_var(--shadow-ink)]"
                onKeyDown={(event) => {
                  if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
                  const links = Array.from(event.currentTarget.querySelectorAll<HTMLAnchorElement>("a"));
                  const current = links.indexOf(document.activeElement as HTMLAnchorElement);
                  if (current < 0 || !links.length) return;
                  event.preventDefault();
                  const next = event.key === "Home" ? 0 : event.key === "End" ? links.length - 1 :
                    (current + (event.key === "ArrowDown" ? 1 : -1) + links.length) % links.length;
                  links[next]?.focus();
                }}>
                <div className="mb-1 flex items-center gap-3 rounded-xl bg-[var(--surface-muted)] px-3 py-2">
                  <GroupIcon id={group.key} size={44} />
                  <span className="text-base font-extrabold" style={{ fontFamily: "var(--font-heading)" }}>
                    {group.label}
                  </span>
                </div>
                {group.items.map((tab, i) => (
                  <Link
                    key={tab.key}
                    href={tab.href}
                    onClick={() => setOpenKey(null)}
                    aria-current={isActiveTab(pathname, tab) ? "page" : undefined}
                    className={`nav-item ${itemClass(isActiveTab(pathname, tab))}`}
                    style={{ ["--d" as string]: `${i * 45}ms` }}
                  >
                    {tab.label}
                  </Link>
                ))}
              </motion.div>
            )}
            </AnimatePresence>
          </div>
        );
      })}
    </nav>
  );
}

// Tlačítko Menu a rozbalovací panel pro telefony a menší okna: skupiny se
// rozklikávají, otevřená je vždy jen jedna.
export function MobileMenu({ locale, groups, t }: { locale: Locale; groups: Group[]; t: MenuText }) {
  const pathname = usePathname();
  const reduced = useMotionPreference();
  const [openedPath, setOpenedPath] = useState<string | null>(null);
  const open = openedPath !== null && openedPath === pathname;
  const setOpen = (value: boolean) => setOpenedPath(value ? pathname : null);
  const [openKey, setOpenKey] = useState<string | null>(null);
  const [langOpen, setLangOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const visibleGroups = useVisibleNavigation(groups);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") { e.preventDefault(); setOpenedPath(null); triggerRef.current?.focus(); }
    }
    function onOutside(e: PointerEvent) {
      if (!menuRef.current?.contains(e.target as Node)) setOpenedPath(null);
    }
    function onFocusIn(e: FocusEvent) {
      if (!menuRef.current?.contains(e.target as Node)) setOpenedPath(null);
    }
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onOutside);
    document.addEventListener("focusin", onFocusIn);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onOutside);
      document.removeEventListener("focusin", onFocusIn);
    };
  }, [open]);

  function toggleMenu() {
    setOpen(!open);
    let currentGroup: string | null = null;
    let longestMatch = 0;
    // At 1200px and up the primary groups already live in the header.
    if (!open && !window.matchMedia("(min-width: 1200px)").matches) {
      for (const group of visibleGroups) {
        for (const tab of group.items) {
          const length = tab.href.split(/[?#]/)[0].length;
          if (length > longestMatch && isActiveTab(pathname, tab)) {
            currentGroup = group.key;
            longestMatch = length;
          }
        }
      }
    }
    setOpenKey(currentGroup);
  }

  const itemClass = (active: boolean) =>
    `flex items-center gap-2 rounded-xl border-2 px-4 py-3 text-sm font-bold ${
      active ? "border-[var(--edge)] bg-[var(--accent-yellow)] text-[#16132b]" : "border-[var(--border-soft)] bg-[var(--surface-muted)]"
    }`;

  return (
    <div ref={menuRef}>
      <button
        ref={triggerRef}
        type="button"
        onClick={toggleMenu}
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? t.closeMenu : t.menu}
        className="btn-bouncy flex min-h-11 items-center justify-center gap-1.5 bg-[var(--surface)] px-2.5 py-1.5 text-sm font-bold sm:gap-2 sm:px-3"
      >
        <span aria-hidden><SketchIcon kind={open ? "close" : "menu"} size={20} /></span>
        <span className="hidden xl:inline">{open ? t.closeMenu : t.menu}</span>
      </button>

      <AnimatePresence>
      {open && (
        <motion.div
          key="mobile-menu"
          {...popupMotion(reduced)}
          id="mobile-menu"
          role="navigation"
          aria-label={t.menu}
          className="site-menu absolute inset-x-0 top-full z-40 max-h-[calc(100dvh-5rem)] overflow-y-auto border-b-2 border-[var(--edge)] bg-[var(--surface)] px-4 pb-5 pt-4"
        >
          <div className="menu-cards mx-auto flex max-w-[84rem] flex-wrap items-start justify-center gap-3">
            {visibleGroups.map((group) => {
              const expanded = openKey === group.key;
              const active = group.items.some((tab) => isActiveTab(pathname, tab));
              return (
                <div key={group.key} className={`menu-card w-full sm:w-[calc(50%-0.375rem)] lg:w-[14rem] ${PRIMARY_GROUPS.has(group.key) ? "header-primary-group" : ""}`}>
                  <button
                    type="button"
                    aria-expanded={expanded}
                    aria-controls={`menu-group-${group.key}`}
                    onClick={() => setOpenKey(expanded ? null : group.key)}
                    className={`flex w-full items-center justify-between gap-3 rounded-xl border-2 px-4 py-4 text-sm font-bold ${
                      active ? "border-[var(--edge)] bg-[var(--accent-yellow)] text-[#16132b]" : "border-[var(--edge)] bg-[var(--surface)]"
                    }`}
                  >
                    <span className="nav-group flex min-w-0 items-center gap-3 text-start">
                      <GroupIcon id={group.key} size={28} />
                      {group.label}
                    </span>
                    <span aria-hidden className="shrink-0"><SketchIcon kind={expanded ? "chevronUp" : "chevron"} size={16} /></span>
                  </button>
                  <AnimatePresence initial={false}>
                  {expanded && (
                    <motion.div key={group.key}
                      initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: reduced ? 0 : motionTokens.duration.normal, ease: motionTokens.easing.smooth }}
                      id={`menu-group-${group.key}`} className="menu-items mt-2 grid grid-cols-1 gap-1 overflow-hidden">
                      {group.items.map((tab) => (
                        <Link
                          key={tab.key}
                          href={tab.href}
                          onClick={() => setOpen(false)}
                          aria-current={isActiveTab(pathname, tab) ? "page" : undefined}
                          className={itemClass(isActiveTab(pathname, tab))}
                        >
                          {tab.label}
                        </Link>
                      ))}
                      {group.key === "settings" && (
                        <>
                          <button
                            type="button"
                            aria-expanded={langOpen}
                            aria-controls="menu-languages"
                            onClick={() => setLangOpen(!langOpen)}
                            className="mt-1 flex min-h-11 w-full items-center justify-between gap-2 rounded-xl border-2 border-[var(--border-soft)] bg-[var(--surface-muted)] px-3 py-2.5 text-left text-sm font-bold"
                          >
                            {t.languages}
                            <span aria-hidden><SketchIcon kind={langOpen ? "chevronUp" : "chevron"} size={16} /></span>
                          </button>
                          <AnimatePresence initial={false}>
                          {langOpen && (
                            <motion.div key="menu-languages" id="menu-languages"
                              initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: reduced ? 0 : motionTokens.duration.normal, ease: motionTokens.easing.smooth }}
                              className="grid grid-cols-1 gap-1 overflow-hidden">
                              <LanguageLinks locale={locale} className={itemClass} onPick={() => setOpen(false)} />
                            </motion.div>
                          )}
                          </AnimatePresence>
                        </>
                      )}
                    </motion.div>
                  )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </motion.div>
      )}
      </AnimatePresence>
    </div>
  );
}

export function HeaderShop({ locale, label }: { locale: Locale; label: string }) {
  const pathname = usePathname();
  const href = `/${locale}/pro`;
  return (
    <Link href={href} aria-label={label} aria-current={pathname === href ? "page" : undefined} className="header-shop inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 px-2 sm:px-3">
      <GroupIcon id="shop" size={20} />
      <span className="hidden md:inline">{label}</span>
    </Link>
  );
}
