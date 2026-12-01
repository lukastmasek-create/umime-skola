"use client";

import Link from "next/link";
import { Settings } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { DashSprite, type DashSpriteKind } from "./DashSprites";
import type { DashboardText } from "@/i18n/dashboard";

export type DashNavKey = keyof DashboardText["nav"];

export const NAV_ICONS: Record<DashNavKey, DashSpriteKind> = {
  overview: "home",
  courses: "book",
  games: "gamepad",
  boards: "trophy",
  pets: "paw",
  inventory: "chest",
  achievements: "star",
  friends: "friends",
  shop: "shop",
};

// Postranní navigace přehledu. Od 1024 px je stále vidět a lepí se pod hlavičku webu;
// na menších šířkách je to sbalitelný panel ovládaný tlačítkem (aria-expanded).
export function DashSidebar({
  t,
  hrefs,
  settingsHref,
  settingsLabel,
}: {
  t: DashboardText;
  hrefs: Record<DashNavKey, string>;
  settingsHref: string;
  settingsLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const navId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const keys = Object.keys(NAV_ICONS) as DashNavKey[];
  return (
    <div className="dash-side-nav">
      <button
        ref={buttonRef}
        type="button"
        className="dash-menu-btn"
        aria-expanded={open}
        aria-controls={navId}
        onClick={() => setOpen((v) => !v)}
      >
        <DashSprite kind={open ? "close" : "menu"} size={22} />
        <span>{t.menu}</span>
        <span className="dash-menu-current">
          <DashSprite kind="home" size={20} />
          {t.nav.overview}
        </span>
      </button>
      <nav id={navId} className="dash-nav" data-open={open || undefined} aria-label={t.navLabel}>
        <ul>
          {keys.map((key) => (
            <li key={key}>
              <Link
                href={hrefs[key]}
                className="dash-nav-link"
                aria-current={key === "overview" ? "page" : undefined}
                onClick={() => setOpen(false)}
              >
                <DashSprite kind={NAV_ICONS[key]} size={28} />
                <span>{t.nav[key]}</span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="dash-nav-art" aria-hidden="true" />
        <Link href={settingsHref} className="dash-customize" onClick={() => setOpen(false)}>
          <Settings size={22} aria-hidden="true" />
          <span>{settingsLabel}</span>
        </Link>
      </nav>
    </div>
  );
}
