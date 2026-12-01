"use client";

import Link from "next/link";
import { ChevronLeft, Settings } from "lucide-react";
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
  const [collapsed, setCollapsed] = useState(false);
  const navId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const toggleLabel = collapsed ? t.expandSidebar : t.collapseSidebar;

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
    <div className="dash-side-nav" data-collapsed={collapsed || undefined}>
      <button
        type="button"
        className="dash-sidebar-toggle"
        aria-label={toggleLabel}
        title={toggleLabel}
        aria-expanded={!collapsed}
        aria-controls={navId}
        onClick={() => setCollapsed((v) => !v)}
      >
        <ChevronLeft size={20} aria-hidden="true" />
      </button>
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
      <div className="dash-nav-clip">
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
          <Link href={settingsHref} className="dash-customize" onClick={() => setOpen(false)}>
            <Settings size={22} aria-hidden="true" />
            <span>{settingsLabel}</span>
          </Link>
        </nav>
      </div>
    </div>
  );
}
