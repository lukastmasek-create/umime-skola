"use client";

import { useEffect, useId, useState } from "react";
import Link from "next/link";
import { Avatar } from "@/components/Avatar";
import { PixelGlyph, type GlyphName } from "@/components/home-world/PixelGlyph";
import { fillText, getHomeWorldPanelsText, pluralLabel, type PluralForms } from "@/i18n/home-world-panels";
import { useAccount } from "@/lib/use-account";
import type { Locale } from "@/i18n/config";
import "./dashboard.css";

type Overview = { streak: number; completedCourses: number; badges: number };
// undefined = načítá se, null = nedostupné (chyba nebo nepřihlášený).
type OverviewState = Overview | null | undefined;

// Panel „Váš dashboard“: úroveň a postup z useAccount(), série/kurzy/odznaky z /api/domov-prehled.
export function HomeWorldDashboard({ locale }: { locale: Locale }) {
  const [account] = useAccount();
  const t = getHomeWorldPanelsText(locale).dashboard;
  const headingId = useId();
  const loggedIn = account?.loggedIn === true;
  const [overview, setOverview] = useState<OverviewState>(undefined);

  useEffect(() => {
    if (!loggedIn) return;
    let alive = true;
    fetch("/api/domov-prehled", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: unknown) => {
        if (!alive) return;
        const d = data as Partial<Overview> & { loggedIn?: boolean } | null;
        if (d && d.loggedIn && typeof d.streak === "number" && typeof d.completedCourses === "number" && typeof d.badges === "number") {
          setOverview({ streak: d.streak, completedCourses: d.completedCourses, badges: d.badges });
        } else {
          setOverview(null);
        }
      })
      .catch(() => alive && setOverview(null));
    return () => {
      alive = false;
    };
  }, [loggedIn]);

  const fmt = (n: number) => n.toLocaleString(locale);
  const loading = account === null || (loggedIn && overview === undefined);
  const stats: OverviewState = loggedIn ? overview : null;

  const tiles: { key: keyof Overview; glyph: GlyphName; forms: PluralForms }[] = [
    { key: "streak", glyph: "flame", forms: t.streak },
    { key: "completedCourses", glyph: "trophy", forms: t.courses },
    { key: "badges", glyph: "gem", forms: t.badges },
  ];

  return (
    <section className="uh-wrap uh-dash" aria-labelledby={headingId}>
      <div className="uh-frame">
        <div className="uh-frame-in uh-dash-grid">
          <div className="uh-dash-intro">
            <div className="uh-dash-head">
              <PixelGlyph name="lamp" size={40} className="uh-dash-lamp" />
              <h2 id={headingId} className="uh-h2 uh-dash-title">{t.title}</h2>
            </div>
            <p className="uh-dash-text">{t.text}</p>
            <Link href={`/${locale}/prehled`} className="uh-dash-cta">
              {t.cta} <span className="uh-dash-cta-arrow" aria-hidden>→</span>
            </Link>
          </div>

          <div className="uh-dash-panel" aria-busy={loading || undefined}>
            {loading && <span className="uh-sr">{t.loading}</span>}

            <div className="uh-dash-level">
              {account === null ? (
                <div className="uh-dash-level-row" aria-hidden>
                  <span className="uh-skel uh-skel-avatar" />
                  <span className="uh-dash-level-body">
                    <span className="uh-skel uh-skel-line" />
                    <span className="uh-skel uh-skel-bar" />
                    <span className="uh-skel uh-skel-line uh-skel-short" />
                  </span>
                </div>
              ) : account.loggedIn ? (
                <div className="uh-dash-level-row">
                  <span className="uh-dash-avatar">
                    <Avatar id={account.avatar} icon={account.icon} size={56} />
                  </span>
                  <span className="uh-dash-level-body">
                    <span className="uh-dash-level-name">{fillText(t.level, { n: fmt(account.level) })}</span>
                    <span
                      className="uh-dash-bar"
                      role="progressbar"
                      aria-label={t.levelLabel}
                      aria-valuenow={Math.round(account.percent)}
                      aria-valuemin={0}
                      aria-valuemax={100}
                    >
                      <span className="uh-dash-bar-fill" style={{ width: `${Math.max(0, Math.min(100, account.percent))}%` }} />
                    </span>
                    <span className="uh-dash-xp">
                      {fillText(t.xp, { a: fmt(account.intoLevel), b: fmt(account.neededForNext) })}
                    </span>
                  </span>
                </div>
              ) : (
                <div className="uh-dash-level-row">
                  <span className="uh-dash-avatar uh-dash-avatar-guest">
                    <PixelGlyph name="people" size={34} />
                  </span>
                  <span className="uh-dash-level-body">
                    <span className="uh-dash-guest">{t.guestText}</span>
                    <span className="uh-dash-guest-links">
                      <Link href={`/${locale}/prihlaseni`} className="uh-dash-link uh-dash-link-gold">{t.login}</Link>
                      <Link href={`/${locale}/registrace`} className="uh-dash-link">{t.register}</Link>
                    </span>
                  </span>
                </div>
              )}
            </div>

            <ul className="uh-dash-tiles">
              {tiles.map((tile) => {
                const value = stats ? stats[tile.key] : null;
                return (
                  <li key={tile.key} className={`uh-dash-tile uh-dash-tile--${tile.key}`}>
                    <PixelGlyph name={tile.glyph} size={26} className="uh-dash-tile-ic" />
                    {loading ? (
                      <span className="uh-dash-tile-body" aria-hidden>
                        <span className="uh-skel uh-skel-num" />
                        <span className="uh-skel uh-skel-line uh-skel-short" />
                      </span>
                    ) : (
                      <span className="uh-dash-tile-body">
                        <span className="uh-dash-num">
                          {value === null ? (
                            <>
                              <span aria-hidden>—</span>
                              {loggedIn && <span className="uh-sr">{t.unavailable}</span>}
                            </>
                          ) : (
                            fmt(value)
                          )}
                        </span>
                        <span className="uh-dash-label">{pluralLabel(locale, tile.forms, value)}</span>
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
