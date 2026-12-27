"use client";

import { deferInitialRead } from "@/lib/defer-initial-read";
import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Avatar } from "@/components/Avatar";
import { LobbyScene } from "@/components/LobbyScene";
import { CourseCompanion,useCompanionController } from "@/components/CourseCompanion";
import {progressActionCue} from "@/lib/companion-reactions";
import { ReturnNudgeSlot } from "@/components/ReturnNudge";
import { useAccount } from "@/lib/use-account";
import { notifyAccountChanged } from "@/lib/account-events";
import { isFrameId } from "@/lib/cosmetics";
import { fill } from "@/i18n/profile";
import { fillAB, getDashboardText, type DashboardText } from "@/i18n/dashboard";
import { tr8, type Locale } from "@/i18n/config";
import { dailyQuizRetryLabel } from "@/i18n/daily-quiz";
import type { QuestId, WeeklyId } from "@/lib/gamify";
import type { Snapshot } from "@/components/DailyChallenges";
import { DashSidebar, NAV_ICONS, type DashNavKey } from "./DashSidebar";
import { DashSprite, type DashSpriteKind } from "./DashSprites";
import "./dashboard.css";

type DailyLabels = {
  quests: string;
  questNames: Record<QuestId, string>;
  weeklyNames: Record<WeeklyId, string>;
  achievementNames: Record<string, string>;
  claim: string;
  claimed: string;
  bonus: string;
};
type Extra = {
  rank: number | null;
  pet: { owned: number } | null;
  cards: { unique: number; total: number } | null;
  friends: { people: number } | null;
};
type Load<T> = "loading" | "error" | T;

// Use the very same horizons and pixel illustrations as the home lobby.
// Where the lobby has no matching subject, put the navigation sprite in front.
const destinations = [
  ["courses", "review"],
  ["games", "city"],
  ["boards", "boards"],
  ["pets", "pets"],
  ["inventory", "economy"],
  ["achievements", "escape"],
  ["friends", "together"],
  ["shop", "shop"],
] as const;
type Destination = (typeof destinations)[number];

const nf = (locale: Locale, n: number) => new Intl.NumberFormat(locale).format(n);

const readRecovery = {
  tasks: tr8("Úkoly se nenačetly", "Tasks couldn’t load", "Aufgaben konnten nicht geladen werden", "Не удалось загрузить задания", "Не вдалося завантажити завдання", "課題を読み込めませんでした", "No se pudieron cargar las tareas", "Impossible de charger les tâches"),
  details: tr8("Údaje přehledu se nenačetly", "Overview details couldn’t load", "Übersichtsdaten konnten nicht geladen werden", "Не удалось загрузить данные обзора", "Не вдалося завантажити дані огляду", "概要データを読み込めませんでした", "No se pudieron cargar los datos del resumen", "Impossible de charger les données du tableau de bord"),
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function hasTaskData(value: Record<string, unknown>) {
  return isRecord(value.streak) && typeof value.streak.current === "number" &&
    typeof value.streak.best === "number" &&
    [value.quests, value.weekly, value.achievements].every((rows) => Array.isArray(rows) && rows.every(isRecord));
}

function hasOverviewData(value: Record<string, unknown>) {
  // The endpoint may return null for individual, temporarily unavailable stats.
  return (value.rank === null || Number.isFinite(value.rank)) &&
    (value.pet === null || (isRecord(value.pet) && Number.isFinite(value.pet.owned))) &&
    (value.cards === null || (isRecord(value.cards) && Number.isFinite(value.cards.unique) && Number.isFinite(value.cards.total))) &&
    (value.friends === null || (isRecord(value.friends) && Number.isFinite(value.friends.people)));
}

function useJson<T>(url: string, scope: string | null, valid: (data: Record<string, unknown>) => boolean) {
  const [entry, setEntry] = useState<{ scope: string; value: Load<T> }>();
  const request = useRef<AbortController | null>(null);
  const reload = useCallback(async () => {
    if (!scope || request.current) return false;
    const controller = new AbortController();
    request.current = controller;
    try {
      const res = await fetch(url, { signal: controller.signal, cache: "no-store" });
      if (!res.ok) throw new Error("unavailable");
      const data = await res.json();
      if (!isRecord(data) || data.loggedIn === false || data.error || !valid(data)) throw new Error("unavailable");
      if (controller.signal.aborted) return false;
      setEntry({ scope, value: data as T });
      return true;
    } catch {
      if (!controller.signal.aborted) setEntry({ scope, value: "error" });
      return false;
    } finally {
      if (request.current === controller) request.current = null;
    }
  }, [scope, url, valid]);
  useEffect(() => {
    const cancel = deferInitialRead(reload);
    return () => {
      cancel();
      request.current?.abort();
      request.current = null;
    };
  }, [reload]);
  const setState = useCallback((value: T) => {
    if (scope) setEntry((current) => current && current.scope !== scope ? current : { scope, value });
  }, [scope]);
  return [scope && entry?.scope === scope ? entry.value : "loading", setState, reload] as const;
}

function ReadRetry({ failed, title, loading, retryLabel, target, reload }: {
  failed: boolean;
  title: string;
  loading: string;
  retryLabel: string;
  target: string;
  reload: () => Promise<boolean>;
}) {
  const [pending, setPending] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const locked = useRef(false);
  if (!failed && !pending) return null;

  async function retry() {
    if (locked.current) return;
    locked.current = true;
    setPending(true);
    const ok = await reload();
    if (ok && button.current && document.activeElement === button.current) {
      document.getElementById(target)?.focus();
    }
    locked.current = false;
    setPending(false);
  }

  return (
    <section className="dash-read-retry" aria-labelledby={`${target}-retry`}>
      <h2 id={`${target}-retry`}>{title}</h2>
      <span className="sr-only" role="status">{pending ? loading : failed ? title : ""}</span>
      <button
        ref={button} type="button" className="dash-btn dash-btn--ghost" aria-disabled={pending || undefined}
        aria-describedby={`${target}-retry`} onClick={retry}
      >
          {pending ? loading : retryLabel}
      </button>
    </section>
  );
}

// Výšku lepivé hlavičky webu předá CSS proměnné, aby postranní panel začínal přesně pod ní.
function useHeaderOffset() {
  useEffect(() => {
    const header = document.querySelector<HTMLElement>(".site-header");
    if (!header) return;
    const set = () => document.documentElement.style.setProperty("--dash-top", `${header.offsetHeight}px`);
    set();
    const ro = new ResizeObserver(set);
    ro.observe(header);
    return () => {
      ro.disconnect();
      document.documentElement.style.removeProperty("--dash-top");
    };
  }, []);
}

export function DashboardView({
  locale,
  daily,
  auth,
  settingsLabel,
}: {
  settingsLabel: string;
  locale: Locale;
  daily: DailyLabels;
  auth: { login: string; register: string };
}) {
  const t = getDashboardText(locale);
  const {cue,emit}=useCompanionController();
  const [account] = useAccount();
  const guest = !!account && !account.loggedIn;
  const readScope = account?.loggedIn ? account.userId ?? "signed-in" : null;
  const [snap, setSnap, reloadSnap] = useJson<Snapshot>("/api/denni-vyzvy", readScope, hasTaskData);
  const [extra, , reloadExtra] = useJson<Extra>("/api/prehled", readScope, hasOverviewData);
  useHeaderOffset();

  const p = `/${locale}`;
  const hrefs: Record<DashNavKey, string> = {
    overview: `${p}/prehled`,
    courses: `${p}/kurzy`,
    games: `${p}#hrat`,
    boards: `${p}/zebricky`,
    pets: `${p}/stale-hry/mazlicci`,
    inventory: `${p}/profil#sbirka`,
    achievements: `${p}/profil#ukoly`,
    friends: `${p}/parta`,
    shop: `${p}/obchod`,
  };

  const s = typeof snap === "object" ? snap : null;
  const x = typeof extra === "object" ? extra : null;
  // Při výpadku databáze vrací profil náhradní nuly (degraded); ty se jako skutečné údaje neukazují.
  const me = account && account.loggedIn && !account.degraded ? account : null;
  const displayName = account && account.loggedIn ? account.name : null;
  const achievementsDone = s ? s.achievements.filter((a) => a.done).length : null;
  const onClaimSnapshot=useCallback((next:Snapshot,id:string,gained:unknown)=>{
    const reaction=progressActionCue(typeof snap==="object"?snap:null,next,id,gained);
    if(reaction)emit(reaction.event,reaction.id);
    setSnap(next);
  },[snap,setSnap,emit]);

  // Údaje na kartách destinací: jen skutečná data, jinak nic.
  const stats: Partial<Record<DashNavKey, string>> = {};
  if (x?.rank) stats.boards = fill(t.stat.rank, nf(locale, x.rank));
  if (x?.pet) stats.pets = x.pet.owned > 0 ? fill(t.stat.pets, x.pet.owned) : t.stat.noPet;
  if (x?.cards) stats.inventory = fillAB(t.stat.cards, x.cards.unique, x.cards.total);
  if (s && achievementsDone !== null) stats.achievements = fillAB(t.stat.achievements, achievementsDone, s.achievements.length);
  if (x?.friends) stats.friends = x.friends.people > 0 ? fill(t.stat.friends, x.friends.people) : t.stat.noFriends;
  if (me) stats.shop = fill(t.stat.points, nf(locale, me.points));

  return (
    <div className="dash">
      <ReturnNudgeSlot />
      <DashSidebar t={t} hrefs={hrefs} settingsHref={`${p}/nastaveni`} settingsLabel={settingsLabel} />
      <div className="dash-main">
        <Hero t={t} locale={locale} me={me} name={displayName} ready={!!account} guest={guest} snap={s} tasksUnavailable={snap === "error"} achievementsDone={achievementsDone} auth={auth} />

        {readScope && (
          <div className="dash-read-retries" key={readScope}>
            <ReadRetry failed={snap === "error"} title={readRecovery.tasks[locale]} loading={t.loading} retryLabel={dailyQuizRetryLabel[locale]} target="dash-recovered-tasks" reload={reloadSnap} />
            <ReadRetry failed={extra === "error"} title={readRecovery.details[locale]} loading={t.loading} retryLabel={dailyQuizRetryLabel[locale]} target="dash-recovered-details" reload={reloadExtra} />
          </div>
        )}
        {cue.kind !== "idle" && (
          <div className="dashboard-companion-slot"><CourseCompanion cue={cue} locale={locale} light settings={false} /></div>
        )}
        <div className={`dash-layout${guest ? " dash-layout--guest" : ""}`}>
          <div className="dash-primary">
            <h2 className="sr-only">{t.destinations}</h2>
            <ul className="dash-cards">
              {destinations.map((destination) => {
                const [key] = destination;
                return (
                  <DestinationCard
                    key={key}
                    destination={destination}
                    href={hrefs[key]}
                    t={t}
                    stat={stats[key]}
                    compactStat={key === "achievements" && s ? `${achievementsDone} / ${s.achievements.length}` : undefined}
                  />
                );
              })}
            </ul>

            {guest ? (
              <GuestPanel t={t} locale={locale} auth={auth} />
            ) : (
              <div className="dash-widgets">
                <DailyPanel t={t} daily={daily} snap={snap} locale={locale} onSnap={onClaimSnapshot} href={hrefs.achievements} />
                <WeeklyPanel t={t} daily={daily} snap={snap} locale={locale} onSnap={onClaimSnapshot} href={hrefs.achievements} />
              </div>
            )}
          </div>

          {!guest && (
            <div className="dash-aside">
              <ProfilePanel t={t} locale={locale} me={me} degraded={!!account && account.loggedIn && !!account.degraded} href={`${p}/profil`} />
              <ProgressPanel t={t} locale={locale} me={me} snap={s} extra={x} loading={!account || snap === "loading" || extra === "loading"} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ hero */

function Hero({
  t,
  locale,
  me,
  name: fullName,
  ready,
  guest,
  snap,
  tasksUnavailable,
  achievementsDone,
  auth,
}: {
  t: DashboardText;
  locale: Locale;
  me: Extract<NonNullable<ReturnType<typeof useAccount>[0]>, { loggedIn: true }> | null;
  name: string | null;
  ready: boolean;
  guest: boolean;
  snap: Snapshot | null;
  tasksUnavailable: boolean;
  achievementsDone: number | null;
  auth: { login: string; register: string };
}) {
  const name = fullName?.trim().split(/\s+/)[0];
  return (
    <section className="dash-hero" aria-label={t.title}>
      <div className="dash-hero-copy">
        <h1 className="dash-hero-title">
          {!ready ? (
            <>
              <span className="sr-only">{t.title}</span>
              <span className="dash-skel dash-skel--title" aria-hidden />
            </>
          ) : name && !guest ? (
            fill(t.welcome, name)
          ) : (
            t.welcomeGuest
          )}
        </h1>
        <p className="dash-hero-sub">{guest ? t.subtitleGuest : t.subtitle}</p>
        {me && (
          <ul className="dash-chips">
            {!tasksUnavailable && <li>
              <DashSprite kind="flame" size={20} />
              {snap ? (snap.streak.current > 0 ? fill(t.streakChip, snap.streak.current) : t.streakNone) : <span className="dash-skel dash-skel--chip" aria-hidden />}
            </li>}
            <li>
              <DashSprite kind="crown" size={20} />
              {fill(t.level, me.level)}
            </li>
            {!tasksUnavailable && <li>
              <DashSprite kind="star" size={20} />
              {achievementsDone !== null ? fill(t.achievementsChip, achievementsDone) : <span className="dash-skel dash-skel--chip" aria-hidden />}
            </li>}
            <li>
              <DashSprite kind="coin" size={20} />
              {fill(t.points, nf(locale, me.points))}
            </li>
          </ul>
        )}
        {guest && (
          <div className="dash-hero-actions">
            <Link href={`/${locale}/prihlaseni`} className="login-prompt-action">
              {auth.login}
            </Link>
            <Link href={`/${locale}/registrace`} className="dash-btn dash-btn--ghost">
              {auth.register}
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ destination cards */

function DestinationCard({ destination, href, t, stat, compactStat }: {
  destination: Destination;
  href: string;
  t: DashboardText;
  stat?: string;
  compactStat?: string;
}) {
  const [tone, scene] = destination;
  const action = tone === "courses" ? t.continueCourses : tone === "games" ? t.playGames : null;
  const useSprite = tone === "games" || tone === "inventory" || tone === "achievements";
  return (
    <li className={`dash-card dash-card--${action ? "big" : "small"}`} data-tone={tone}>
      <Link href={href} className="dash-card-link" data-motion-card>
        <span className="dash-card-art" aria-hidden="true">
          <LobbyScene name={scene}>
            {useSprite ? <DashSprite kind={NAV_ICONS[tone]} className="dash-card-emblem" /> : null}
          </LobbyScene>
          <span className="motion-card-corners" />
        </span>
        <div className="dash-card-body">
          <h3 className="dash-card-title">{t.nav[tone]}</h3>
          <p className="dash-card-desc">{t.desc[tone]}</p>
        </div>
        {action ? (
          <span className="dash-card-action">
            <span>{action}</span>
            <DashSprite kind="arrow" size={16} />
          </span>
        ) : (
          <span className="dash-card-foot">
            {stat ? (
              <span className="dash-card-stat" title={stat} aria-label={stat}>{compactStat ?? stat}</span>
            ) : (
              <span className="dash-card-stat dash-card-stat--plain">{t.open}</span>
            )}
            <DashSprite kind="arrow" size={14} />
          </span>
        )}
      </Link>
    </li>
  );
}

/* ------------------------------------------------------------------ panels */

function Panel({ icon, title, extra, children, className = "", tone, doneLabel, headingId }: { icon: DashSpriteKind; title: string; extra?: ReactNode; children: ReactNode; className?: string; tone?: string; doneLabel?: string; headingId?: string }) {
  return (
    <section className={`dash-panel ${className}`} data-tone={tone}>
      <header className="dash-panel-head">
        <DashSprite kind={icon} size={26} />
        <h2 id={headingId} tabIndex={headingId ? -1 : undefined}>{title}</h2>
        {extra !== undefined && <span className="dash-panel-extra">{extra}<span className="sr-only"> {doneLabel}</span></span>}
      </header>
      {children}
    </section>
  );
}

function PanelState({ state, t, rows = 3 }: { state: "loading" | "error"; t: DashboardText; rows?: number }) {
  if (state === "error") return <p className="dash-muted">{t.error}</p>;
  return (
    <div className="dash-skel-list" role="status" aria-busy="true">
      <span className="sr-only">{t.loading}</span>
      {Array.from({ length: rows }, (_, i) => (
        <span key={i} className="dash-skel dash-skel--row" aria-hidden />
      ))}
    </div>
  );
}

function Bar({ value, max, tone, label, valueText }: { value: number; max: number; tone?: string; label?: string; valueText?: string }) {
  // Maximální úroveň může mít max 0: pak je pruh plný.
  const safeMax = max > 0 ? max : 1;
  const now = max > 0 ? Math.min(Math.max(0, value), max) : 1;
  const pct = (now / safeMax) * 100;
  return (
    <span
      className="dash-bar"
      data-tone={tone}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={safeMax}
      aria-valuenow={now}
      aria-valuetext={valueText}
      aria-label={label}
    >
      <span style={{ width: `${pct}%` }} />
    </span>
  );
}

// Vyzvednutí odměny přes stávající /api/denni-vyzvy (stejně jako v profilu).
function useClaim(onSnap: (s: Snapshot,id:string,gained:unknown) => void, t: DashboardText) {
  const [busy, setBusy] = useState<string | null>(null);
  const claimLocked = useRef(false);
  const [failed, setFailed] = useState(false);
  const [live, setLive] = useState("");
  const focusAfterClaim = useRef<string | null>(null);
  async function claim(id: string, taskName: string, source: HTMLButtonElement) {
    // Keep the focused button available to the keyboard, but accept only one request per panel.
    if (claimLocked.current) return;
    claimLocked.current = true;
    setBusy(id);
    setFailed(false);
    try {
      const res = await fetch("/api/denni-vyzvy", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
      const data = await res.json();
      if (!res.ok || data.error) throw new Error("claim");
      focusAfterClaim.current = document.activeElement === source ? id : null;
      onSnap(data as Snapshot,id,data.gained);
      setLive(`${taskName}: ${fill(t.claimedLive, `+${data.gained ?? 0} XP`)}`);
      notifyAccountChanged();
    } catch {
      setFailed(true);
    } finally {
      claimLocked.current = false;
      setBusy(null);
    }
  }
  const takeFocus = useCallback((id: string) => {
    if (focusAfterClaim.current !== id) return false;
    focusAfterClaim.current = null;
    return true;
  }, []);
  return { busy, failed, live, claim, focusAfterClaim: takeFocus };
}

function TaskRow({
  name,
  progress,
  target,
  done,
  claimed,
  bonus,
  claimId,
  claimLabel,
  claimedLabel,
  busy,
  onClaim,
  focusAfterClaim,
  showBar,
  locale,
}: {
  name: string;
  progress: number;
  target: number;
  done: boolean;
  claimed: boolean;
  bonus: string;
  claimId: string;
  claimLabel: string;
  claimedLabel: string;
  busy: string | null;
  onClaim: (id: string, taskName: string, source: HTMLButtonElement) => void;
  focusAfterClaim: (id: string) => boolean;
  showBar?: boolean;
  locale: Locale;
}) {
  const row = useRef<HTMLLIElement>(null);
  useLayoutEffect(() => {
    if (!claimed || !focusAfterClaim(claimId)) return;
    // Keep the learner's place when the focused button becomes a claimed badge.
    if (document.activeElement === document.body) row.current?.focus({ preventScroll: true });
  }, [claimed, claimId, focusAfterClaim]);

  return (
    <li ref={row} tabIndex={claimed ? -1 : undefined} aria-label={claimed ? name : undefined} className="dash-task" data-done={done || undefined}>
      <span className="dash-task-check" aria-hidden>
        {done && <DashSprite kind="check" size={22} />}
      </span>
      <span className="dash-task-main">
        <span className="dash-task-name">{name}</span>
        {showBar ? (
          <span className="dash-task-bar">
            <Bar value={progress} max={target} tone={done ? "mint" : "gold"} label={name} />
            <span className="dash-task-count">
              {nf(locale, progress)} / {nf(locale, target)}
            </span>
          </span>
        ) : (
          target > 1 && (
            <span className="dash-task-count">
              {nf(locale, progress)} / {nf(locale, target)}
            </span>
          )
        )}
      </span>
      {done && !claimed ? (
        <button type="button" className="dash-claim" aria-label={`${claimLabel} ${bonus}: ${name}`} aria-disabled={busy !== null || undefined} aria-busy={busy === claimId} onClick={(e) => onClaim(claimId, name, e.currentTarget)}>
          {claimLabel} <span>{bonus}</span>
        </button>
      ) : (
        <span className={`dash-reward${claimed ? " dash-reward--claimed" : ""}`}>
          {claimed ? claimedLabel : bonus}
          {!claimed && <DashSprite kind="bolt" size={16} />}
        </span>
      )}
    </li>
  );
}

function DailyPanel({ t, daily, snap, locale, onSnap, href }: { t: DashboardText; daily: DailyLabels; snap: Load<Snapshot>; locale: Locale; onSnap: (s: Snapshot,id:string,gained:unknown) => void; href: string }) {
  const { busy, failed, live, claim, focusAfterClaim } = useClaim(onSnap, t);
  const s = typeof snap === "object" ? snap : null;
  return (
    <Panel icon="scroll" title={t.dailyTasks} headingId="dash-recovered-tasks" tone="gold" doneLabel={t.done} extra={s ? `${s.quests.filter((q) => q.done).length}/${s.quests.length}` : undefined}>
      {s ? (
        <ul className="dash-tasks">
          {s.quests.map((q) => (
            <TaskRow
              key={q.id}
              name={daily.questNames[q.id]}
              progress={q.progress}
              target={q.target}
              done={q.done}
              claimed={q.claimed}
              bonus={fill(daily.bonus, q.bonusXp)}
              claimId={`quest:${q.id}`}
              claimLabel={daily.claim}
              claimedLabel={daily.claimed}
              busy={busy}
              onClaim={claim}
              focusAfterClaim={focusAfterClaim}
              locale={locale}
            />
          ))}
        </ul>
      ) : (
        <PanelState state={snap === "error" ? "error" : "loading"} t={t} rows={4} />
      )}
      {failed && <p className="dash-error" role="alert">{t.claimFailed}</p>}
      <p className="sr-only" role="status">{live}</p>
      <Link href={href} className="dash-panel-link dash-panel-target">
        {t.allTasks} <DashSprite kind="arrow" size={12} />
      </Link>
    </Panel>
  );
}

function WeeklyPanel({ t, daily, snap, locale, onSnap, href }: { t: DashboardText; daily: DailyLabels; snap: Load<Snapshot>; locale: Locale; onSnap: (s: Snapshot,id:string,gained:unknown) => void; href: string }) {
  const { busy, failed, live, claim, focusAfterClaim } = useClaim(onSnap, t);
  const s = typeof snap === "object" ? snap : null;
  return (
    <Panel icon="target" title={t.weeklyGoals} tone="coral" doneLabel={t.done} extra={s ? `${s.weekly.filter((q) => q.done).length}/${s.weekly.length}` : undefined}>
      {s ? (
        <ul className="dash-tasks dash-tasks--weekly">
          {s.weekly.map((q) => (
            <TaskRow
              key={q.id}
              name={daily.weeklyNames[q.id]}
              progress={q.progress}
              target={q.target}
              done={q.done}
              claimed={q.claimed}
              bonus={fill(daily.bonus, q.bonusXp)}
              claimId={`weekly:${q.id}:${s.weekKey}`}
              claimLabel={daily.claim}
              claimedLabel={daily.claimed}
              busy={busy}
              onClaim={claim}
              focusAfterClaim={focusAfterClaim}
              showBar
              locale={locale}
            />
          ))}
        </ul>
      ) : (
        <PanelState state={snap === "error" ? "error" : "loading"} t={t} rows={4} />
      )}
      {failed && <p className="dash-error" role="alert">{t.claimFailed}</p>}
      <p className="sr-only" role="status">{live}</p>
      <Link href={href} className="dash-panel-link dash-panel-target">
        {t.allTasks} <DashSprite kind="arrow" size={12} />
      </Link>
    </Panel>
  );
}

type Me = Extract<NonNullable<ReturnType<typeof useAccount>[0]>, { loggedIn: true }> | null;

function ProfilePanel({ t, locale, me, degraded, href }: { t: DashboardText; locale: Locale; me: Me; degraded: boolean; href: string }) {
  return (
    <section className="dash-panel dash-profile" data-tone="gold" aria-label={me?.name ?? t.editProfile}>
      {me ? (
        <>
          <span className="dash-profile-avatar">
            <Avatar id={me.avatar} icon={me.icon} frame={isFrameId(me.frame) ? me.frame : null} size={72} />
          </span>
          <div className="dash-profile-main">
            <p className="dash-profile-name">{me.name ?? "—"}</p>
            <p className="dash-profile-level">{fill(t.level, me.level)}</p>
            <Bar value={me.intoLevel} max={me.neededForNext} tone="gold" label={fill(t.level, me.level)} valueText={fillAB(t.xpOf, nf(locale, me.intoLevel), nf(locale, me.neededForNext))} />
            <p className="dash-profile-xp">{fillAB(t.xpOf, nf(locale, me.intoLevel), nf(locale, me.neededForNext))}</p>
          </div>
          <Link href={href} className="dash-icon-btn dash-panel-target" aria-label={t.editProfile} title={t.editProfile}>
            <DashSprite kind="scroll" size={20} />
          </Link>
        </>
      ) : degraded ? (
        <p className="dash-muted">{t.error}</p>
      ) : (
        <PanelState state="loading" t={t} rows={2} />
      )}
    </section>
  );
}

function ProgressPanel({ t, locale, me, snap, extra, loading }: { t: DashboardText; locale: Locale; me: Me; snap: Snapshot | null; extra: Extra | null; loading: boolean }) {
  const profile = `/${locale}/profil`;
  const items: { icon: DashSpriteKind; value: string; label: string; tone: string; href: string }[] = [];
  if (me) items.push({ icon: "crown", value: nf(locale, me.level), label: t.progressStats.level, tone: "gold", href: `${profile}#prehled` });
  if (me) items.push({ icon: "bolt", value: nf(locale, me.xp), label: t.progressStats.xp, tone: "sky", href: `${profile}#prehled` });
  if (snap) items.push({ icon: "flame", value: nf(locale, snap.streak.current), label: t.progressStats.streak, tone: "coral", href: `${profile}#ukoly` });
  if (snap) items.push({ icon: "star", value: `${snap.achievements.filter((a) => a.done).length}/${snap.achievements.length}`, label: t.progressStats.achievements, tone: "gold", href: `${profile}#ukoly` });
  if (snap) items.push({ icon: "trophy", value: nf(locale, snap.streak.best), label: t.progressStats.best, tone: "violet", href: `${profile}#ukoly` });
  if (extra?.rank) items.push({ icon: "chart", value: fill(t.rankValue, nf(locale, extra.rank)), label: t.progressStats.rank, tone: "mint", href: `/${locale}/zebricky` });
  return (
    <Panel icon="chart" title={t.progress} headingId="dash-recovered-details" tone="violet">
      {items.length === 0 ? (
        <PanelState state={loading ? "loading" : "error"} t={t} rows={2} />
      ) : (
        <ul className="dash-stats">
          {items.map((it) => (
            <li key={it.label} data-tone={it.tone}>
              <Link href={it.href} className="dash-stat-link">
                <span className="dash-stat-icon" aria-hidden>
                  <DashSprite kind={it.icon} size={24} />
                  <span className="dash-stat-arrow">›</span>
                </span>
                <strong>{it.value}</strong>
                <span>{it.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

function GuestPanel({ t, locale, auth }: { t: DashboardText; locale: Locale; auth: { login: string; register: string } }) {
  return (
    <section className="dash-panel dash-guest" data-tone="violet">
      <DashSprite kind="chest" size={48} />
      <div>
        <h2>{t.guestTitle}</h2>
        <p className="login-prompt-text">{t.guestText}</p>
      </div>
      <div className="dash-hero-actions">
        <Link href={`/${locale}/prihlaseni`} className="login-prompt-action">
          {auth.login}
        </Link>
        <Link href={`/${locale}/registrace`} className="dash-btn dash-btn--ghost">
          {auth.register}
        </Link>
      </div>
    </section>
  );
}
