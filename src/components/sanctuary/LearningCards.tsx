"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { BookOpen, ChevronDown, Coins, Flame, Gift, Heart, History, Sparkles, Target, Trophy } from "lucide-react";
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
import { nextLevelUnlock } from "@/lib/next-unlock";
import { fillHud, getHudText } from "@/i18n/sanctuary-hud";
import type { Locale } from "@/i18n/config";
import "./hud-cards.css";

type CardProps = { locale: Locale; delay?: number };

function Title({ id, icon, children }: { id: string; icon: ReactNode; children: ReactNode }) {
  return (
    <h2 id={id} className="sx-title">
      {icon}
      {children}
    </h2>
  );
}

// ---------------------------------------------------------------------------------------------
// Procvičuj a opakuj: dvě stejně velké hlavní akce, obyčejné odkazy bez zpoždění navigace.
// `reviewDue` je nepovinné (rodič ho předá jen tehdy, když už snímek má); bez něj se počet nezobrazí.
export function PracticeCard({ locale, delay = 0, reviewDue }: CardProps & { reviewDue?: number | null }) {
  const t = getHudText(locale);
  return (
    <HudFrame tone="sky" delay={delay} aria-labelledby="sx-practice-title">
      <Title id="sx-practice-title" icon={<BookOpen size={22} aria-hidden="true" />}>
        {t.practiceTitle}
      </Title>
      <div className="sx-hc-actions">
        <Link href={`/${locale}/kurzy`} className="sx-btn sx-hc-action" data-variant="primary">
          <BookOpen aria-hidden="true" />
          <span className="sx-hc-action-label">{t.practice}</span>
          <span className="sx-hc-action-sub">{t.practiceHint}</span>
        </Link>
        <Link href={`/${locale}/opakovani`} className="sx-btn sx-hc-action" data-variant="primary">
          <Target aria-hidden="true" />
          <span className="sx-hc-action-label">{t.review}</span>
          <span className="sx-hc-action-sub">{t.reviewHint}</span>
          {typeof reviewDue === "number" && reviewDue > 0 && <span className="sx-hc-due">{fillHud(t.reviewDue, { n: reviewDue })}</span>}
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
  delay = 0,
}: CardProps & { profile: SanctuaryProfileData; celebration: CelebrationInput }) {
  const t = getHudText(locale);
  const active = useCelebration(celebration);
  const { level, xp, intoLevel, neededForNext, percent, rank, players, points } = profile;
  const ready = level != null && xp != null && intoLevel != null && neededForNext != null && percent != null;
  const pct = ready ? Math.max(0, Math.min(100, percent)) : 0;
  const upcoming = level != null ? nextLevelUnlock(level) : null;

  return (
    <HudFrame
      tone="gold"
      delay={delay}
      aria-labelledby="sx-progress-title"
      data-celebrating={active ? "true" : undefined}
      data-flash={active?.reduced ? "true" : undefined}
    >
      <Title id="sx-progress-title" icon={<Sparkles size={22} aria-hidden="true" />}>
        {t.progressTitle}
      </Title>
      <CelebrationBurst active={active} />
      <div className="sx-hc-stack">
        {profile.degraded && (
          <p className="sx-notice" data-kind="error" role="status">
            {t.unavailable}
          </p>
        )}
        {ready ? (
          <>
            <div className="sx-hc-prog-head">
              <LevelBadge level={level} locale={locale} size={56} />
              <p className="sx-hc-xp" aria-label={`${xp} ${t.xp}`}>
                {xp}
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
                aria-valuetext={fillHud(t.xpInLevel, { a: intoLevel, b: neededForNext })}
              >
                <div className="sx-meter-fill" style={{ ["--v" as string]: pct / 100 }} />
              </div>
              {active && !active.reduced && (
                <span key={active.id} className="sx-cel-xp sx-deco" aria-hidden="true">
                  {fillHud(t.gain, { n: active.xp })}
                </span>
              )}
              <span className="sx-hc-sr" role="status">
                {active ? fillHud(t.gainAnnounce, { n: active.xp }) : ""}
              </span>
            </div>
            <p className="sx-hc-hint">
              {fillHud(t.xpInLevel, { a: intoLevel, b: neededForNext })} · <strong>{fillHud(t.xpToNext, { n: Math.max(0, neededForNext - intoLevel) })}</strong>
            </p>
          </>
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
              <Coins size={18} aria-hidden="true" />
              {points != null ? points : <span aria-label={t.unavailable}>—</span>}
            </dd>
          </div>
          {rank != null && (
            <div>
              <dt>{t.rankLabel}</dt>
              <dd>
                <Link href={`/${locale}/zebricky`} className="sx-hc-link">
                  <Trophy size={18} aria-hidden="true" />&nbsp;{players != null ? fillHud(t.rank, { n: rank, m: players }) : fillHud(t.rankShort, { n: rank })} <span aria-hidden="true">→</span>
                </Link>
              </dd>
            </div>
          )}
        </dl>

        {upcoming && level != null && (
          <p className="sx-hc-upcoming">
            <Gift size={20} aria-hidden="true" />
            <span>
              <span className="sx-muted">{t.upcoming}: </span>
              <strong>{fillHud(t.upcomingAt, { name: upcoming.names[locale], n: upcoming.level })}</strong>
            </span>
          </p>
        )}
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
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        if (data.loggedIn === false) setState("guest");
        else if (data.error) setState("error");
        else setState(data);
      })
      .catch(() => !cancelled && setState("error"));
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const snap = typeof state === "object" ? state : null;
  const ready = snap ? readyCount(snap) : 0;
  const streakText = snap
    ? snap.streak.doneToday
      ? t.streakDone
      : snap.streak.atRisk
        ? t.streakRisk
        : t.streakNone
    : "";

  return (
    <HudFrame tone="coral" delay={delay} aria-labelledby="sx-daily-title">
      <Title id="sx-daily-title" icon={<Flame size={22} aria-hidden="true" />}>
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
          <div className="sx-hc-daily-head">
            <span className="sx-chip">
              <Flame size={18} className="sx-hc-flame" aria-hidden="true" />
              {fillHud(t.streakDays, { n: snap.streak.current })}
            </span>
            <span className="sx-hc-hint" style={{ fontWeight: 700, color: snap.streak.atRisk ? "#ffb4a6" : undefined }}>
              {streakText}
            </span>
          </div>
          <div className="sx-hc-row" style={{ marginTop: "0.6rem" }}>
            <span className="sx-hc-hint">{fillHud(t.todayXp, { n: snap.todayXp })}</span>
            <span className={`sx-chip${ready > 0 ? " sx-hc-ready" : ""}`}>{ready > 0 ? fillHud(t.ready, { n: ready }) : t.nothingReady}</span>
          </div>
          <div style={{ marginTop: "0.75rem" }}>
            <button
              type="button"
              className="sx-btn sx-hc-expand"
              data-variant="ghost"
              aria-expanded={expanded}
              aria-controls="sx-daily-body"
              onClick={() => setExpanded((v) => !v)}
            >
              {expanded ? t.collapse : t.expand}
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
  const names = unlocks.map((k) => unlockLabel(k, locale)).filter((x): x is string => !!x).slice(0, 8);
  return (
    <HudFrame tone="mint" delay={delay} aria-labelledby="sx-recent-title">
      <Title id="sx-recent-title" icon={<History size={22} aria-hidden="true" />}>
        {t.recentTitle}
      </Title>
      <p className="sx-hc-hint" style={{ marginBottom: "0.6rem" }}>
        {t.recentHint}
      </p>
      {names.length === 0 ? (
        <p className="sx-muted">{t.noRecent}</p>
      ) : (
        <ul className="sx-hc-list">
          {names.map((name, i) => (
            <li key={`${name}-${i}`} className="sx-chip">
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

export function FavoritesCard({ locale, profile, delay = 0 }: CardProps & { profile: SanctuaryProfileData }) {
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
      .map((x) => ({ key: `t-${x.id}`, name: x.names[locale], preview: <span className="sx-chip">{x.names[locale]}</span> })),
    ...favorites.frame
      .filter((f) => isFrameId(f))
      .map((f) => ({ key: `f-${f}`, name: itemName("frame", f, locale), preview: <Avatar id={avatarId} icon={profile.icon} size={56} frame={isFrameId(f) ? f : null} /> })),
    ...favorites.banner
      .filter(isBannerId)
      .map((b) => ({
        key: `b-${b}`,
        name: itemName("banner", b, locale),
        preview: <div className="sx-hc-swatch" style={{ background: profileBannerBackground(b) }} role="img" aria-label={itemName("banner", b, locale)} />,
      })),
  ];
  return (
    <HudFrame tone="violet" delay={delay} aria-labelledby="sx-fav-title">
      <Title id="sx-fav-title" icon={<Heart size={22} aria-hidden="true" />}>
        {t.favTitle}
      </Title>
      <p className="sx-hc-hint" style={{ marginBottom: "0.6rem" }}>
        {t.favHint}
      </p>
      {rows.length === 0 ? (
        <p className="sx-muted">{t.noFavorites}</p>
      ) : (
        <ul className="sx-hc-favs">
          {rows.map((r) => (
            <li key={r.key} className="sx-hc-fav">
              {r.preview}
              <span>{r.name}</span>
            </li>
          ))}
        </ul>
      )}
    </HudFrame>
  );
}
