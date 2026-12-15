"use client";

import { useExitPresence } from "@/lib/use-exit-presence";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { Avatar } from "@/components/Avatar";
import { getProfileText } from "@/i18n/profile";
import { getDashboardText } from "@/i18n/dashboard";
import { getHomeText } from "@/i18n/home";
import { useAccount } from "@/lib/use-account";
import { bannerCss, isBannerId, isFrameId } from "@/lib/cosmetics";
import { tr8, type Locale } from "@/i18n/config";
import { getHudText } from "@/i18n/sanctuary-hud";
import { SketchIcon } from "@/components/SketchIcons";
import styles from "./HeaderAccount.module.css";

const streakLabel = tr8("Série", "Streak", "Serie", "Серия", "Серія", "連続記録", "Racha", "Série");

// Jen po otevření nabídky. Klíč podle účtu a kontrola odpovědi vyloučí sérii předchozího hráče.
function AccountStreak({ locale, userId }: { locale: Locale; userId?: string }) {
  const [days, setDays] = useState<number | "unavailable" | null>(null);
  const hud = getHudText(locale);

  useEffect(() => {
    if (!userId) return;
    const controller = new AbortController();
    const { signal } = controller;

    async function read() {
      try {
        const response = await fetch("/api/domov-prehled?streak=1", { signal, cache: "no-store" });
        if (!response.ok) throw new Error();
        const data = await response.json();
        if (data?.loggedIn !== true || data.userId !== userId || !Number.isSafeInteger(data.streak) || data.streak < 0) {
          throw new Error();
        }
        if (!signal.aborted) setDays(data.streak);
      } catch {
        if (!signal.aborted) setDays("unavailable");
      }
    }

    void read();
    return () => controller.abort();
  }, [userId]);

  return (
    <div className={styles.streak}>
      <dt>
        <svg width="18" height="18" viewBox="0 0 16 16" aria-hidden="true">
          <path fill="#ff8758" d="M7 0h2v2h2v3h2v3h2v5h-2v2h-2v1H5v-1H3v-2H1V8h2V5h2v3h2z" />
          <path fill="#ffda77" d="M8 7h1v3h2v4H9v1H7v-1H5v-3h2V9h1z" />
        </svg>
        {streakLabel[locale]}
      </dt>
      <dd>
        <span role="status">
          {!userId || days === "unavailable" ? (
            <><span aria-hidden>—</span><span className="sr-only">{hud.unavailable}</span></>
          ) : days === null ? (
            <><span aria-hidden>…</span><span className="sr-only">{hud.loading}</span></>
          ) : (
            new Intl.NumberFormat(locale, { style: "unit", unit: "day", unitDisplay: "long" }).format(days)
          )}
        </span>
      </dd>
    </div>
  );
}

export function HeaderAccount({
  locale,
  loginLabel,
  registerLabel,
  linkClass,
}: {
  locale: Locale;
  loginLabel: string;
  registerLabel: string;
  linkClass: string;
}) {
  const [account] = useAccount();
  const pathname = usePathname();
  const [openedPath, setOpenedPath] = useState<string | null>(null);
  const open = openedPath !== null && openedPath === pathname;
  const panel = useExitPresence(open ? true : null);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const t = getProfileText(locale);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(e: PointerEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpenedPath(null);
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        setOpenedPath(null);
        triggerRef.current?.focus();
      }
    }
    function onFocusIn(e: FocusEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpenedPath(null);
    }
    rootRef.current?.querySelector<HTMLElement>('[role="dialog"]')?.focus();
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("focusin", onFocusIn);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("focusin", onFocusIn);
    };
  }, [open]);

  function close() {
    setOpenedPath(null);
    triggerRef.current?.focus();
  }

  if (!account) {
    return <span className="inline-block h-9 w-[50px] max-w-full sm:w-40" aria-hidden />;
  }

  if (!account.loggedIn) {
    return (
      <>
        <Link href={`/${locale}/prihlaseni`} aria-label={loginLabel} className={`chrome-header-action inline-flex min-h-11 items-center justify-center whitespace-nowrap ${linkClass}`}>
          <SketchIcon kind="user" size={18} className="shrink-0 min-[480px]:hidden" />
          <span className="hidden min-[480px]:inline">{loginLabel}</span>
        </Link>
        <Link
          href={`/${locale}/registrace`}
          className="chrome-header-action header-register hidden sm:inline-flex whitespace-nowrap bg-[var(--brand-fill)] px-2.5 py-1.5 text-xs font-bold text-white sm:px-4 sm:text-sm"
        >
          <SketchIcon kind="rocket" size={18} className="hidden shrink-0 sm:inline-block" />
          {registerLabel}
        </Link>
      </>
    );
  }

  const frame = isFrameId(account.frame) ? account.frame : null;
  const banner = isBannerId(account.banner) ? account.banner : null;
  const level = `${t.level} ${account.level}`;

  // Na mobilu se panel váže k hlavičce (sticky = vztažný prvek), takže ho lze roztáhnout přes šířku obrazovky.
  // Od sm výše se váže k tlačítku a je zarovnaný doprava.
  return (
    <div ref={rootRef} className="static sm:relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpenedPath(open ? null : pathname)}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-controls="header-account-panel"
        aria-label={account.degraded ? t.nav : `${t.nav}, ${level}`}
        className="chrome-header-action flex min-h-11 items-center justify-center gap-2 rounded-xl border-2 border-[var(--edge)] bg-[var(--surface)] p-[5px] text-sm font-bold hover:bg-[var(--surface-muted)] md:py-0.5 md:pl-0.5 md:pr-3"
      >
        <Avatar id={account.avatar} icon={account.icon} size={26} frame={frame} />
        {/* Na telefonech a menších tabletech zůstane jen avatar, úroveň čte čtečka z aria-label. */}
        {!account.degraded && <span className="hidden md:inline" aria-hidden>{level}</span>}
      </button>

      {panel.value && (
        <div
          {...panel.exitProps}
          id="header-account-panel"
          role="dialog"
          tabIndex={-1}
          aria-label={t.nav}
          className="acct-pop chrome-menu-enter absolute inset-x-4 top-full z-50 sm:inset-x-auto sm:left-auto sm:right-0 sm:w-[min(19rem,calc(100vw-2rem))]"
        >
          <div className={styles.identity}>
            <div
              aria-hidden
              className={styles.banner}
              data-banner={banner ?? undefined}
              style={banner ? { background: bannerCss(banner) } : undefined}
            />
            <button type="button" className={`acct-close ${styles.close}`} aria-label={getHomeText(locale).closeMenu} onClick={close}>
              <SketchIcon kind="close" size={18} />
            </button>
            <div className={styles.player}>
              <span className={styles.portrait}>
                <Avatar id={account.avatar} icon={account.icon} size={56} frame={frame} />
              </span>
              <p className="acct-name">{account.name ?? t.anonymous}</p>
            </div>
            {account.degraded ? (
              <p className="acct-level">{t.degraded}</p>
            ) : (
              <dl className={styles.stats}>
                <div>
                  <dt><SketchIcon kind="level" size={18} />{t.level}</dt>
                  <dd>{account.level}</dd>
                </div>
                <AccountStreak key={account.userId} userId={account.userId} locale={locale} />
              </dl>
            )}
          </div>
          <nav className="acct-actions" aria-label={t.nav}>
            <Link href={`/${locale}/profil`} className="acct-link" data-primary onNavigate={close}>
              <SketchIcon kind="idcard" size={20} />
              {t.fullProfile}
              <span className="acct-arrow" aria-hidden>→</span>
            </Link>
            <Link href={`/${locale}/prehled`} className="acct-link" onNavigate={close}>
              <SketchIcon kind="home" size={20} />
              {getDashboardText(locale).menuLink}
            </Link>
            <Link href={`/${locale}/nastaveni`} className="acct-link" onNavigate={close}>
              <SketchIcon kind="gear" size={20} />
              {t.settings}
            </Link>
          </nav>
          <button type="button" className="acct-link acct-logout" onClick={() => signOut({ callbackUrl: `/${locale}` })}>
            <SketchIcon kind="logout" size={20} />
            {t.logout}
          </button>
        </div>
      )}
    </div>
  );
}
