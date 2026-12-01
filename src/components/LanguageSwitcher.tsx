"use client";

import { SketchIcon } from "@/components/SketchIcons";

import { useState, useRef, useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { popupMotion } from "@/lib/motion";
import { useMotionPreference } from "./useMotionPreference";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { locales, localeNames, localeFlags, tr8, type Locale } from "@/i18n/config";
import { setLocaleCookie } from "@/lib/locale-cookie";

const LANGUAGE_LABEL = tr8("Jazyk", "Language", "Sprache", "Язык", "Мова", "言語", "Idioma", "Langue");

export function LanguageSwitcher({ current }: { current: Locale }) {
  const reduced = useMotionPreference();
  const pathname = usePathname();
  const [openedPath, setOpenedPath] = useState<string | null>(null);
  const open = openedPath !== null && openedPath === pathname;
  const ref = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const keyboardOpen = useRef(false);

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
      keyboardOpen.current = false;
      ref.current?.querySelector<HTMLAnchorElement>("#language-menu a")?.focus();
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
          if (event.key !== "ArrowDown") return;
          event.preventDefault();
          if (open) ref.current?.querySelector<HTMLAnchorElement>("#language-menu a")?.focus();
          else {
            keyboardOpen.current = true;
            setOpenedPath(pathname);
          }
        }}
        className="flex min-h-11 items-center justify-center gap-1.5 rounded-lg border-2 border-[var(--edge)] bg-[var(--surface)] px-2.5 py-1 text-sm font-semibold hover:bg-[var(--surface-muted)]"
        aria-label={`${LANGUAGE_LABEL[current]}: ${localeNames[current]}`}
        aria-expanded={open}
        aria-controls="language-menu"
      >
        <span className="text-base leading-none" aria-hidden>{localeFlags[current]}</span>
        <span>{current.toUpperCase()}</span>
        <span className="text-[var(--muted)]"><SketchIcon kind="chevron" size={14} /></span>
      </button>
      <AnimatePresence>
      {open && (
        <motion.div key="language-menu" {...popupMotion(reduced)} id="language-menu" className="absolute right-0 z-50 mt-2 w-44 overflow-hidden rounded-xl border-2 border-[var(--edge)] bg-[var(--surface)] p-1.5 shadow-[4px_4px_0_var(--shadow-ink)]"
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
              onClick={() => {
                setOpenedPath(null);
                setLocaleCookie(locale);
              }}
              className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors ${
                locale === current
                  ? "bg-[var(--brand-50)] text-[var(--brand-700)]"
                  : "hover:bg-[var(--surface-muted)]"
              }`}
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
        </motion.div>
      )}
      </AnimatePresence>
    </div>
  );
}
