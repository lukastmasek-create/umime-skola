"use client";

import { useEffect, useId, useState } from "react";
import Link from "next/link";
import { Avatar } from "@/components/Avatar";
import { PixelGlyph, type GlyphName } from "@/components/home-world/PixelGlyph";
import { fillText, getHomeWorldPanelsText, pluralLabel, type PluralForms } from "@/i18n/home-world-panels";
import { getHomeJourneyText } from "@/i18n/home-journey";
import { useAccount, type Account } from "@/lib/use-account";
import { notifyAccountChanged } from "@/lib/account-events";
import type { Locale } from "@/i18n/config";
import "./dashboard.css";

type Overview = { streak: number; completedCourses: number; badges: number };
// undefined = načítá se, null = nedostupné (chyba nebo nepřihlášený).
type OverviewState = Overview | null | undefined;
type OverviewResult = { account: Account; attempt: number; value: Overview | null };
const validCount = (value: unknown): value is number => typeof value === "number" && Number.isSafeInteger(value) && value >= 0;

// Panel „Váš dashboard“: úroveň a postup z useAccount(), série/kurzy/odznaky z /api/domov-prehled.
export function HomeWorldDashboard({ locale }: { locale: Locale }) {
  const [account] = useAccount();
  const t = getHomeWorldPanelsText(locale).dashboard;
  const journey = getHomeJourneyText(locale);
  const headingId = useId();
  const loggedIn = account?.loggedIn === true;
  const guest = account?.loggedIn === false;
  const profile = account?.loggedIn && !account.degraded ? account : null;
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<OverviewResult | null>(null);
  // An old account's result must never appear while a fresh account is loading.
  const overview: OverviewState = result?.account === account && result?.attempt === attempt ? result.value : undefined;

  useEffect(() => {
    if (!account?.loggedIn) return;
    let disposed = false;
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 12_000);
    const finish = (value: Overview | null) => {
      if (!disposed) setResult({ account, attempt, value });
    };
    fetch("/api/domov-prehled", { cache: "no-store", signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: unknown) => {
        const d = data as Partial<Overview> & { loggedIn?: boolean } | null;
        if (d?.loggedIn && validCount(d.streak) && validCount(d.completedCourses) && validCount(d.badges)) {
          finish({ streak: d.streak, completedCourses: d.completedCourses, badges: d.badges });
        } else {
          finish(null);
        }
      })
      .catch(() => finish(null))
      .finally(() => window.clearTimeout(timeout));
    return () => {
      disposed = true;
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [account, attempt]);

  const fmt = (n: number) => n.toLocaleString(locale);
  const loading = account === null || (loggedIn && overview === undefined);
  const stats: OverviewState = loggedIn ? overview : null;
  const failed = loggedIn && (overview === null || account?.degraded);
  const next = encodeURIComponent(`/${locale}/prehled`);
  const retry = () => {
    setAttempt((value) => value + 1);
    if (account?.loggedIn && account.degraded) notifyAccountChanged();
  };

  const tiles: { key: keyof Overview; glyph: GlyphName; forms: PluralForms }[] = [
    { key: "streak", glyph: "flame", forms: t.streak },
    { key: "completedCourses", glyph: "trophy", forms: t.courses },
    { key: "badges", glyph: "gem", forms: t.badges },
  ];

  return (
    <section id="prehled" className="uh-wrap uh-dash" aria-labelledby={headingId}>
      <div className="uh-frame">
        <div className="uh-frame-in uh-dash-grid">
          <div className="uh-dash-intro">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="reference-dash-art" src="/home/reference/explorer.webp" width={384} height={341} alt="" loading="lazy" />
            <div className="uh-dash-head">
              <PixelGlyph name="crown" size={40} className="uh-dash-lamp" />
              <h2 id={headingId} className="uh-h2 uh-dash-title">{t.title}</h2>
            </div>
            <p className="uh-dash-text">{t.text}</p>

          </div>

          {!guest && <div className="uh-dash-panel" aria-busy={loading || undefined}>
            {loading && <span className="uh-sr">{t.loading}</span>}
            <>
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
              ) : profile ? (
                <div className="uh-dash-level-row">
                  <span className="uh-dash-avatar">
                    <Avatar id={profile.avatar} icon={profile.icon} size={56} />
                  </span>
                  <span className="uh-dash-level-body">
                    <span className="uh-dash-level-name">{fillText(t.level, { n: fmt(profile.level) })}</span>
                    <span
                      className="uh-dash-bar"
                      role="progressbar"
                      aria-label={t.levelLabel}
                      aria-valuenow={Math.round(Math.max(0, Math.min(100, profile.percent)))}
                      aria-valuemin={0}
                      aria-valuemax={100}
                    >
                      <span className="uh-dash-bar-fill" style={{ width: `${Math.max(0, Math.min(100, profile.percent))}%` }} />
                    </span>
                    <span className="uh-dash-xp">
                      {fillText(t.xp, { a: fmt(profile.intoLevel), b: fmt(profile.neededForNext) })}
                    </span>
                  </span>
                </div>
              ) : (
                <div className="uh-dash-level-row">
                  <span className="uh-dash-avatar uh-dash-avatar-guest">
                    <PixelGlyph name="people" size={34} />
                  </span>
                  <span className="uh-dash-level-body">
                    <span className="uh-dash-guest">{t.unavailable}</span>
                  </span>
                </div>
              )}
            </div>

            <ul className="uh-dash-tiles">
              {tiles.map((tile) => {
                const value = stats ? stats[tile.key] : null;
                return (
                  <li key={tile.key} className="uh-dash-tile">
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
            {failed && (
              <div className="uh-dash-feedback">
                <p role="status">{loading ? t.loading : journey.dashError}</p>
                <button type="button" className="uh-retry" onClick={retry} disabled={loading}>{journey.retry}</button>
              </div>
            )}
            </>
          </div>}
            <Link href={`/${locale}/prehled`} className="uh-dash-cta">
              {t.cta} <span aria-hidden>→</span>
            </Link>
        </div>
      </div>
      {guest && <div className="uh-frame reference-guest-frame"><div className="uh-dash-panel uh-dash-panel--guest"><div className="uh-dash-guest-card">
                <span className="uh-dash-avatar uh-dash-avatar-guest">
                  <PixelGlyph name="people" size={34} />
                </span>
                <div className="uh-dash-guest-copy">
                  <h3 className="uh-dash-guest-title">{journey.guestTitle}</h3>
                  <p className="uh-dash-guest">{journey.guestHint}</p>
                  <div className="uh-dash-guest-links">
                    <Link href={`/${locale}/prihlaseni?next=${next}`} className="uh-dash-link uh-dash-link-gold">{t.login}</Link>
                    <Link href={`/${locale}/registrace?next=${next}`} className="uh-dash-link">{t.register}</Link>
                  </div>
                </div>
              </div></div></div>}
    </section>
  );
}
