"use client";

import { useExitPresence } from "@/lib/use-exit-presence";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { Check, Settings } from "lucide-react";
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
  const className = "nav-ico shrink-0";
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
function LanguageLinks({ locale, onPick, onKeepLanguage }: { locale: Locale; onPick: () => void; onKeepLanguage: () => void }) {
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
          onNavigate={(event) => {
            if (l === locale) {
              event.preventDefault();
              onKeepLanguage();
            }
            setLocaleCookie(l);
            onPick();
          }}
          className="chrome-menu-link"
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

function MenuLink({ tab, pathname, onPick }: { tab: Tab; pathname: string | null; onPick: () => void }) {
  return (
    <Link
      href={tab.href}
      prefetch={false}
      onNavigate={onPick}
      aria-current={isActiveTab(pathname, tab) ? "page" : undefined}
      className="chrome-menu-link"
    >
      <span>{tab.label}</span>
      <span aria-hidden className="chrome-menu-arrow">→</span>
    </Link>
  );
}

// Řada hlavních rozbalovacích skupin pod logem (jen na širokých obrazovkách);
// ostatní skupiny a celou navigaci na užších obrazovkách nabízí MobileMenu.
export function NavTabs({ groups }: { groups: Group[] }) {
  const pathname = usePathname();
  const [opened, setOpened] = useState<{ key: string; path: string | null } | null>(null);
  const rootRef = useRef<HTMLElement>(null);
  const pendingFocus = useRef<"first" | "last" | null>(null);
  const localeSegment = pathname?.split("/")[1] ?? "cs";
  const locale = isLocale(localeSegment) ? localeSegment : "cs";
  // Nabídka se zavře po přechodu na jinou stránku, kliknutí mimo i klávesou Escape.
  const openKey = opened && opened.path === pathname ? opened.key : null;
  const panel = useExitPresence(openKey);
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
    const openGroup = rootRef.current?.querySelector(`[data-nav-group="${openKey}"]`);
    function onFocusIn(e: FocusEvent) {
      // Tabbing to a different group closes this one without moving focus back.
      if (openGroup && !openGroup.contains(e.target as Node)) setOpened(null);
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

  return (
    <nav ref={rootRef} aria-label={NAV_LABEL[locale]} className="header-primary-nav min-w-0 flex-nowrap items-center">
      {groups.filter((group) => PRIMARY_GROUPS.has(group.key)).map((group) => {
        const open = openKey === group.key;
        const active = group.items.some((tab) => isActiveTab(pathname, tab));
        return (
          <div key={group.key} className="relative" data-nav-group={group.key}>
            <button
              id={`nav-trigger-${group.key}`}
              type="button"
              aria-expanded={open}
              data-active={active || undefined}
              aria-controls={`nav-panel-${group.key}`}
              onClick={() => setOpenKey(open ? null : group.key)}
              onKeyDown={(event) => {
                if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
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
              className="chrome-header-action nav-group flex items-center gap-1 px-2 py-1.5"
            >
              <GroupIcon id={group.key} size={18} />
              {group.label}
              <span aria-hidden className="chrome-menu-caret"><SketchIcon kind="chevron" size={12} /></span>
            </button>
            {panel.value === group.key && (
              <div {...panel.exitProps} id={`nav-panel-${group.key}`} role="group" aria-labelledby={`nav-trigger-${group.key}`} className="chrome-dropdown chrome-nav-dropdown absolute left-0 top-full z-50"
                onKeyDown={(event) => {
                  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
                  if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
                  const links = Array.from(event.currentTarget.querySelectorAll<HTMLAnchorElement>("a"));
                  const current = links.indexOf(document.activeElement as HTMLAnchorElement);
                  if (current < 0 || !links.length) return;
                  event.preventDefault();
                  const next = event.key === "Home" ? 0 : event.key === "End" ? links.length - 1 :
                    (current + (event.key === "ArrowDown" ? 1 : -1) + links.length) % links.length;
                  links[next]?.focus();
                }}>
                <div className="chrome-nav-heading" aria-hidden="true">
                  <GroupIcon id={group.key} size={28} />
                  <span>{group.label}</span>
                </div>
                {group.items.map((tab) => (
                  <MenuLink key={tab.key} tab={tab} pathname={pathname} onPick={() => setOpenKey(null)} />
                ))}
              </div>
            )}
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
  const [openedPath, setOpenedPath] = useState<string | null>(null);
  const open = openedPath !== null && openedPath === pathname;
  const setOpen = (value: boolean) => setOpenedPath(value ? pathname : null);
  const [openKey, setOpenKey] = useState<string | null>(null);
  const [langOpen, setLangOpen] = useState(false);
  const menu = useExitPresence(open ? true : null);
  const groupPanel = useExitPresence(openKey);
  const languagePanel = useExitPresence(langOpen ? true : null);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const languageTriggerRef = useRef<HTMLButtonElement>(null);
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

  function closeLanguageLinks(event: ReactKeyboardEvent<HTMLElement>) {
    if (event.key !== "Escape" || !langOpen) return;
    event.preventDefault();
    event.stopPropagation();
    setLangOpen(false);
    languageTriggerRef.current?.focus();
  }

  function toggleMenu() {
    setOpen(!open);
    if (open) return; // Keep nested content in place while the sheet exits.
    let currentGroup: string | null = null;
    let longestMatch = 0;
    const primaryNav = menuRef.current?.closest("header")?.querySelector(".header-primary-nav");
    const primaryNavVisible = Boolean(primaryNav?.getClientRects().length);
    for (const group of visibleGroups) {
      if (primaryNavVisible && PRIMARY_GROUPS.has(group.key)) continue;
      for (const tab of group.items) {
        const length = tab.href.split(/[?#]/)[0].length;
        if (length > longestMatch && isActiveTab(pathname, tab)) {
          currentGroup = group.key;
          longestMatch = length;
        }
      }
    }
    setOpenKey(currentGroup);
    setLangOpen(false);
  }

  return (
    <div ref={menuRef}>
      <button
        ref={triggerRef}
        type="button"
        onClick={toggleMenu}
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? t.closeMenu : t.menu}
        className="chrome-header-action flex min-h-11 items-center justify-center gap-1.5 bg-[var(--surface)] px-2.5 py-1.5 text-sm font-bold sm:gap-2 sm:px-3"
      >
        <span aria-hidden><SketchIcon kind={open ? "close" : "menu"} size={18} /></span>
        <span className="hidden xl:inline">{open ? t.closeMenu : t.menu}</span>
      </button>

      {menu.value && (
        <nav
          {...menu.exitProps}
          id="mobile-menu"
          aria-label={t.menu}
          className="site-menu chrome-menu-enter absolute inset-x-0 top-full z-40"
        >
          <div className="menu-cards">
            {visibleGroups.map((group) => {
              const expanded = open && openKey === group.key;
              const active = group.items.some((tab) => isActiveTab(pathname, tab));
              return (
                <div key={group.key} data-nav-group={group.key} className={`menu-card ${PRIMARY_GROUPS.has(group.key) ? "header-primary-group" : ""}`}>
                  <button
                    type="button"
                    aria-expanded={expanded}
                    aria-controls={`menu-group-${group.key}`}
                    data-active={active || undefined}
                    onClick={() => {
                      setOpenKey(expanded ? null : group.key);
                      if (group.key !== "settings") setLangOpen(false);
                    }}
                    className="menu-card-trigger"
                  >
                    <span className="menu-card-icon"><GroupIcon id={group.key} size={22} /></span>
                    <span className="menu-card-label">{group.label}</span>
                    <span aria-hidden className="chrome-menu-caret"><SketchIcon kind="chevron" size={16} /></span>
                  </button>
                  {groupPanel.value === group.key && (
                    <div {...groupPanel.exitProps} id={`menu-group-${group.key}`} className="menu-items chrome-menu-enter">
                      {group.items.map((tab) => (
                        <MenuLink key={tab.key} tab={tab} pathname={pathname} onPick={() => setOpen(false)} />
                      ))}
                      {group.key === "settings" && (
                        <>
                          <button
                            type="button"
                            ref={languageTriggerRef}
                            aria-expanded={open && expanded && langOpen}
                            aria-controls="menu-languages"
                            onClick={() => setLangOpen(!langOpen)}
                            onKeyDown={closeLanguageLinks}
                            className="chrome-menu-link"
                          >
                            {t.languages}
                            <span aria-hidden className="chrome-menu-caret"><SketchIcon kind="chevron" size={16} /></span>
                          </button>
                          {languagePanel.value && (
                            <div {...languagePanel.exitProps} id="menu-languages" className="menu-languages chrome-menu-enter" onKeyDown={closeLanguageLinks}>
                              <LanguageLinks locale={locale} onPick={() => setOpen(false)} onKeepLanguage={() => triggerRef.current?.focus({ preventScroll: true })} />
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
}

export function HeaderShop({ locale, label }: { locale: Locale; label: string }) {
  const pathname = usePathname();
  const href = `/${locale}/pro`;
  return (
    <Link href={href} prefetch={false} aria-label={label} aria-current={pathname === href ? "page" : undefined} className="chrome-header-action header-shop inline-flex min-h-11 shrink-0 items-center justify-center whitespace-nowrap">
      <span className="min-[75rem]:hidden">PRO</span>
      <span className="hidden min-[75rem]:inline">{label}</span>
    </Link>
  );
}
