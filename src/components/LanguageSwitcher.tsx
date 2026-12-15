"use client";

import { useExitPresence } from "@/lib/use-exit-presence";

import { SketchIcon } from "@/components/SketchIcons";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { locales, localeNames, localeFlags, tr8, type Locale } from "@/i18n/config";
import { setLocaleCookie } from "@/lib/locale-cookie";

const LANGUAGE_LABEL = tr8("Jazyk", "Language", "Sprache", "Язык", "Мова", "言語", "Idioma", "Langue");

export function LanguageSwitcher({ current }: { current: Locale }) {
  const pathname = usePathname();
  const [openedPath, setOpenedPath] = useState<string | null>(null);
  const open = openedPath !== null && openedPath === pathname;
  const panel = useExitPresence(open ? true : null);
  const ref = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const keyboardOpen = useRef<"first" | "last" | null>(null);

  useEffect(() => {
    if (!open) return;
    function onClick(e: PointerEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpenedPath(null);
      }
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        setOpenedPath(null);
        triggerRef.current?.focus();
      }
    }
    function onFocusIn(e: FocusEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpenedPath(null);
    }
    if (keyboardOpen.current) {
      const links = ref.current?.querySelectorAll<HTMLAnchorElement>("#language-menu a");
      (keyboardOpen.current === "last" ? links?.[links.length - 1] : links?.[0])?.focus();
      keyboardOpen.current = null;
    }
    document.addEventListener("pointerdown", onClick);
    document.addEventListener("keydown", onKey);
    document.addEventListener("focusin", onFocusIn);
    return () => {
      document.removeEventListener("pointerdown", onClick);
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("focusin", onFocusIn);
    };
  }, [open]);

  // Odkaz na stejnou stránku v jiném jazyce. Při kliknutí se zachovají i parametry (filtry) a kotva.
  function hrefFor(locale: Locale) {
    const rest = pathname?.replace(/^\/(cs|en|de|ru|uk|ja|es|fr)(?=\/|$)/, "") || "";
    // Links render only while this client-opened disclosure is visible. Putting
    // the suffix in href also preserves filters for modified/new-tab clicks.
    const suffix = typeof window === "undefined" ? "" : `${window.location.search}${window.location.hash}`;
    return `/${locale}${rest}${suffix}`;
  }

  return (
    <div className="relative" ref={ref}>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpenedPath(open ? null : pathname)}
        onKeyDown={(event) => {
          if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
          event.preventDefault();
          const position = event.key === "ArrowUp" ? "last" : "first";
          if (open) {
            const links = ref.current?.querySelectorAll<HTMLAnchorElement>("#language-menu a");
            (position === "last" ? links?.[links.length - 1] : links?.[0])?.focus();
          } else {
            keyboardOpen.current = position;
            setOpenedPath(pathname);
          }
        }}
        className="chrome-header-action flex min-h-11 items-center justify-center gap-1.5 rounded-lg border-2 border-[var(--edge)] bg-[var(--surface)] px-2.5 py-1 text-sm font-semibold hover:bg-[var(--surface-muted)]"
        aria-label={`${LANGUAGE_LABEL[current]}: ${localeNames[current]}`}
        aria-expanded={open}
        aria-controls="language-menu"
      >
        <span className="text-base leading-none" aria-hidden>{localeFlags[current]}</span>
        <span>{current.toUpperCase()}</span>
        <span aria-hidden className="chrome-menu-caret"><SketchIcon kind="chevron" size={12} /></span>
      </button>
      {panel.value && (
        <div {...panel.exitProps} id="language-menu" className="chrome-dropdown chrome-language-dropdown absolute right-0 top-full z-50"
          onKeyDown={(event) => {
            if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
            const links = Array.from(event.currentTarget.querySelectorAll<HTMLAnchorElement>("a"));
            const currentIndex = links.indexOf(document.activeElement as HTMLAnchorElement);
            if (currentIndex < 0 || !links.length) return;
            event.preventDefault();
            const next = event.key === "Home" ? 0 : event.key === "End" ? links.length - 1 :
              (currentIndex + (event.key === "ArrowDown" ? 1 : -1) + links.length) % links.length;
            links[next]?.focus();
          }}>
          {locales.map((locale) => (
            <Link
              key={locale}
              href={hrefFor(locale)}
              prefetch={false}
              hrefLang={locale}
              lang={locale}
              aria-current={locale === current ? "true" : undefined}
              onNavigate={(event) => {
                if (locale === current) {
                  event.preventDefault();
                  triggerRef.current?.focus({ preventScroll: true });
                }
                setOpenedPath(null);
                setLocaleCookie(locale);
              }}
              className="chrome-menu-link"
            >
              <span className="text-base leading-none" aria-hidden>{localeFlags[locale]}</span>
              {localeNames[locale]}
              {locale === current && (
                <svg
                  aria-hidden="true"
                  focusable="false"
                  className="ms-auto size-4 shrink-0"
                  viewBox="0 0 16 16"
                  fill="none"
                >
                  <path d="m3 8 3.25 3.25L13 4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
