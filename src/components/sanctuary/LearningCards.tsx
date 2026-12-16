"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { Avatar } from "@/components/Avatar";
import { LevelBadge } from "@/components/LevelBadge";
import { profileBannerBackground } from "@/components/ProfileBanner";
import { DailyChallenges, type Snapshot } from "@/components/DailyChallenges";
import { HudFrame } from "./HudFrame";
import { CelebrationBurst, useCelebration, type CelebrationInput } from "./CelebrationBurst";
import type { SanctuaryProfileData } from "./types";
import { AVATARS } from "@/lib/avatars";
import { TITLES } from "@/lib/titles";
import { SHOP_ITEMS } from "@/lib/shop";
import { isBannerId, isFrameId, EMPTY_FAVORITES } from "@/lib/cosmetics";
import { unlockLabel } from "@/lib/unlock-label";
import { fillHud, getHudText } from "@/i18n/sanctuary-hud";
import type { Locale } from "@/i18n/config";
import "./hud-cards.css";
import "./learning-cards.css";

type CardProps = { locale: Locale; delay?: number };

function Title({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h2 id={id} className="sx-title">
      {children}
    </h2>
  );
}

// ---------------------------------------------------------------------------------------------
// Procvičuj a opakuj: stejné vstupy, zlatá vede na procvičování.
// `reviewDue` je nepovinné (rodič ho předá jen tehdy, když už snímek má); bez něj se počet nezobrazí.
export function PracticeCard({ locale, delay = 0, reviewDue }: CardProps & { reviewDue?: number | null }) {
  const t = getHudText(locale);
  return (
    <HudFrame className="sx-learning" tone="sky" delay={delay} aria-labelledby="sx-practice-title">
      <Title id="sx-practice-title">
        {t.practiceTitle}
      </Title>
      <div className="sx-hc-actions">
        <Link href={`/${locale}/kurzy`} className="sx-btn sx-hc-action" data-variant="primary">
          <span className="sx-hc-action-label">{t.practice}</span>
          <span className="sx-learning-hint">{t.practiceHint}</span>
        </Link>
        <Link href={`/${locale}/opakovani`} className="sx-btn sx-hc-action">
          <span className="sx-hc-action-label">{t.review}</span>
          <span className="sx-learning-hint">
            {typeof reviewDue === "number" && reviewDue > 0 ? fillHud(t.reviewDue, { n: reviewDue }) : t.reviewHint}
          </span>
        </Link>
      </div>
    </HudFrame>
  );
}

// ---------------------------------------------------------------------------------------------
// Postup: úroveň, XP, ukazatel, pořadí, body a další odměna. Čísla jsou jen ze serveru (profile).
export function ProgressCard({
  locale,
  profile,
  celebration,
  children,
  delay = 0,
}: CardProps & { profile: SanctuaryProfileData; celebration: CelebrationInput; children?: ReactNode }) {
  const t = getHudText(locale);
  const active = useCelebration(celebration);
  const { level, xp, intoLevel, neededForNext, percent, rank, players, points } = profile;
  const ready = level != null && xp != null && intoLevel != null && neededForNext != null && percent != null;
  const format = new Intl.NumberFormat(locale).format;
  const pct = ready ? Math.max(0, Math.min(100, percent)) : 0;

  return (
    <HudFrame
      className="sx-learning"
      tone="gold"
      delay={delay}
      aria-labelledby="sx-progress-title"
      data-celebrating={active ? "true" : undefined}
      data-flash={active?.reduced ? "true" : undefined}
    >
      <Title id="sx-progress-title">
        <span>{t.progressTitle}</span>
        {level != null && <span className="sx-learning-level">{t.level} {format(level)}</span>}
      </Title>
      <CelebrationBurst active={active} />
      <div className="sx-hc-stack">
        {profile.degraded && (
          <p className="sx-notice" data-kind="error" role="status">
            {t.unavailable}
          </p>
        )}
        {ready ? (
          <div className="sx-hc-stack sx-learning-progress">
            <div className="sx-hc-prog-head">
              <LevelBadge level={level} locale={locale} size={46} />
              <p className="sx-hc-xp">
                {format(xp)}
                <small>{t.xp}</small>
              </p>
            </div>
            <div className="sx-hc-meterwrap">
              <div
                className="sx-meter"
                role="progressbar"
                aria-label={t.progressLabel}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(pct)}
                aria-valuetext={fillHud(t.xpInLevel, { a: format(intoLevel), b: format(neededForNext) })}
              >
                <div className="sx-meter-fill" style={{ ["--v" as string]: pct / 100 }} />
              </div>
              <p className="sx-learning-to-next">
                {fillHud(t.xpToNext, { n: format(Math.max(0, neededForNext - intoLevel)) })}
              </p>
              {active && !active.reduced && (
                <span key={active.id} className="sx-cel-xp sx-deco" aria-hidden="true">
                  {fillHud(t.gain, { n: active.xp })}
                </span>
              )}
              <span className="sx-hc-sr" role="status">
                {active ? fillHud(t.gainAnnounce, { n: active.xp }) : ""}
              </span>
            </div>
          </div>
        ) : profile.degraded ? null : (
          <div role="status" aria-label={t.loading} aria-busy="true" className="sx-hc-stack">
            <span className="sx-skel sx-hc-skel" style={{ height: "3.5rem" }} />
            <span className="sx-skel sx-hc-skel" style={{ height: "1.1rem" }} />
            <span className="sx-skel sx-hc-skel" style={{ height: "1.2rem", width: "70%" }} />
          </div>
        )}

        <dl className="sx-hc-stats">
          <div>
            <dt>{t.points}</dt>
            <dd>
              {points != null ? format(points) : <span aria-label={t.unavailable}>—</span>}
            </dd>
          </div>
          {rank != null && (
            <div>
              <dt>{t.rankLabel}</dt>
              <dd>
                <Link href={`/${locale}/zebricky`} className="sx-hc-link">
                  <span>{players != null ? fillHud(t.rank, { n: format(rank), m: format(players) }) : fillHud(t.rankShort, { n: format(rank) })}</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </dd>
            </div>
          )}
        </dl>
        {children}
      </div>
    </HudFrame>
  );
}

// ---------------------------------------------------------------------------------------------
// Denní úkoly: kompaktní souhrn, po rozbalení celé DailyChallenges (načte se líně, sdílí už načtený snímek).
type DailyState = "loading" | "guest" | "error" | Snapshot;

export function readyCount(s: Snapshot): number {
  return (
    s.quests.filter((q) => q.done && !q.claimed).length +
    s.weekly.filter((w) => w.done && !w.claimed).length +
    s.milestones.filter((m) => m.reached && !m.claimed).length +
    s.achievements.filter((a) => a.done && !a.claimed).length
  );
}

export function DailyCard({
  locale,
  onClaimed,
  defaultExpanded = false,
  delay = 0,
}: CardProps & { onClaimed?: (result: { id: string; gained: number }) => void; defaultExpanded?: boolean }) {
  const t = getHudText(locale);
  const [state, setState] = useState<DailyState>("loading");
  const [attempt, setAttempt] = useState(0);
  const [expanded, setExpanded] = useState(defaultExpanded);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/denni-vyzvy")
      .then((r) => {
        if (!r.ok) throw new Error("daily");
        return r.json();
      })
      .then((data) => {
        if (cancelled) return;
        if (data?.loggedIn === false) setState("guest");
        else if (data?.error || !data?.streak || !Number.isFinite(data.todayXp) || !Array.isArray(data.quests) || !Array.isArray(data.weekly)
          || !Array.isArray(data.milestones) || !Array.isArray(data.achievements)) setState("error");
        else setState(data);
      })
      .catch(() => !cancelled && setState("error"));
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const snap = typeof state === "object" ? state : null;
  const ready = snap ? readyCount(snap) : 0;
  return (
    <HudFrame className="sx-learning" tone="coral" delay={delay} aria-labelledby="sx-daily-title">
      <Title id="sx-daily-title">
        {t.dailyTitle}
      </Title>

      {state === "loading" && (
        <div role="status" aria-label={t.loading} aria-busy="true" className="sx-hc-stack">
          <span className="sx-skel sx-hc-skel" style={{ height: "2rem", width: "60%" }} />
          <span className="sx-skel sx-hc-skel" style={{ height: "1.2rem", width: "80%" }} />
        </div>
      )}
      {state === "guest" && <p className="sx-notice">{t.guest}</p>}
      {state === "error" && (
        <div className="sx-hc-stack">
          <p className="sx-notice" data-kind="error" role="alert">
            {t.error}
          </p>
          <button
            type="button"
            className="sx-btn"
            onClick={() => {
              setState("loading");
              setAttempt((a) => a + 1);
            }}
          >
            {t.retry}
          </button>
        </div>
      )}

      {snap && (
        <>
          <div className="sx-learning-daily">
            <div className="sx-learning-today">
              <strong>{fillHud(t.todayXp, { n: snap.todayXp.toLocaleString(locale) })}</strong>
              <span>{snap.streak.current ? fillHud(t.streakDays, { n: snap.streak.current }) : t.streakNone}</span>
            </div>
            <p className="sx-learning-claim" data-ready={ready > 0} role="status">
              {ready > 0 ? fillHud(t.ready, { n: ready }) : t.nothingReady}
            </p>
            <button
              type="button"
              className="sx-btn sx-hc-expand"
              data-variant={ready > 0 && !expanded ? "primary" : "ghost"}
              aria-expanded={expanded}
              aria-controls="sx-daily-body"
              onClick={() => setExpanded((v) => !v)}
            >
              <span>{expanded ? t.collapse : t.expand}</span>
              <ChevronDown size={18} aria-hidden="true" />
            </button>
          </div>
          <div id="sx-daily-body" className="sx-hc-daily-body" hidden={!expanded}>
            {expanded && (
              <DailyChallenges
                locale={locale}
                variant="tabs"
                showAchievements
                embedded
                initialSnapshot={snap}
                onSnapshot={setState}
                onClaimed={onClaimed}
              />
            )}
          </div>
        </>
      )}
    </HudFrame>
  );
}

// ---------------------------------------------------------------------------------------------
export function RecentCard({ locale, unlocks, delay = 0 }: CardProps & { unlocks: string[] }) {
  const t = getHudText(locale);
  // Server řadí od nejnovějšího; jen věci, které umíme pojmenovat.
  const names = unlocks.map((k) => unlockLabel(k, locale)).filter((x): x is string => !!x).slice(0, 5);
  return (
    <HudFrame className="sx-learning" tone="mint" delay={delay} aria-labelledby="sx-recent-title">
      <Title id="sx-recent-title">
        {t.recentTitle}
      </Title>
      {names.length === 0 ? (
        <div className="sx-hc-stack">
          <p className="sx-muted">{t.noRecent}</p>
          <Link className="sx-btn" href={`/${locale}/obchod`}>{t.openShop}</Link>
        </div>
      ) : (
        <ul className="sx-hc-list">
          {names.map((name, i) => (
            <li key={`${name}-${i}`} className="sx-learning-item">
              {name}
            </li>
          ))}
        </ul>
      )}
    </HudFrame>
  );
}

function itemName(kind: "frame" | "banner", ref: string, locale: Locale) {
  return SHOP_ITEMS.find((i) => i.kind === kind && i.ref === ref)?.names[locale] ?? ref;
}

export function FavoritesCard({ locale, profile, delay = 0, onOpenCollection }: CardProps & {
  profile: SanctuaryProfileData;
  onOpenCollection?: () => void;
}) {
  const t = getHudText(locale);
  const favorites = profile.favorites ?? EMPTY_FAVORITES;
  const avatarId = profile.avatar ?? "robot";
  const rows: { key: string; name: string; preview: ReactNode }[] = [
    ...favorites.avatar
      .map((id) => AVATARS.find((a) => a.id === id))
      .filter((a): a is (typeof AVATARS)[number] => !!a)
      .map((a) => ({ key: `a-${a.id}`, name: a.names[locale], preview: <Avatar id={a.id} size={56} /> })),
    ...favorites.title
      .map((id) => TITLES.find((x) => x.id === id))
      .filter((x): x is (typeof TITLES)[number] => !!x)
      .map((x) => ({ key: `t-${x.id}`, name: x.names[locale], preview: null })),
    ...favorites.frame
      .filter((f) => isFrameId(f))
      .map((f) => ({ key: `f-${f}`, name: itemName("frame", f, locale), preview: <Avatar id={avatarId} icon={profile.icon} size={56} frame={isFrameId(f) ? f : null} /> })),
    ...favorites.banner
      .filter(isBannerId)
      .map((b) => ({
        key: `b-${b}`,
        name: itemName("banner", b, locale),
        preview: <span className="sx-hc-swatch" style={{ background: profileBannerBackground(b) }} aria-hidden="true" />,
      })),
  ];
  // Keep the overview short even when many avatars, titles and frames are pinned.
  function tiles(items: typeof rows) {
    return (
      <ul className="sx-hc-favs">
        {items.map((r) => (
          <li key={r.key} className="sx-hc-fav">
            {r.preview && <span className="sx-learning-preview" aria-hidden="true">{r.preview}</span>}
            <span>{r.name}</span>
          </li>
        ))}
      </ul>
    );
  }
  return (
    <HudFrame className="sx-learning" tone="violet" delay={delay} aria-labelledby="sx-fav-title">
      <Title id="sx-fav-title">
        {t.favTitle}
      </Title>
      {rows.length === 0 ? <p className="sx-muted">{t.noFavorites}</p> : tiles(rows.slice(0, 4))}
      {rows.length > 4 && (
        <details className="sx-learning-more">
          <summary>{fillHud(t.moreFavorites, { n: rows.length - 4 })}</summary>
          {tiles(rows.slice(4))}
        </details>
      )}
      {onOpenCollection && (
        <button type="button" className="sx-btn sx-learning-collection" onClick={onOpenCollection}>
          {t.openCollection}
        </button>
      )}
    </HudFrame>
  );
}
