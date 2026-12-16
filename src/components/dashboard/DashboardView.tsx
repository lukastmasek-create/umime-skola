"use client";

import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { Avatar } from "@/components/Avatar";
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

type SubLink = { key: string; href: string; label: string };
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
  pet: { owned: number; species: string; name: string; level: number; percent: number; mood: string } | null;
  cards: { unique: number; total: number } | null;
  days: { day: string; xp: number }[] | null;
  friends: { groups: number; people: number } | null;
};
type Load<T> = "loading" | "error" | T;

const DASHBOARD_ART = {
  courses: "/home/overview/night-village/courses.webp?v=2",
  games: "/home/overview/night-village/games.webp?v=2",
  boards: "/home/overview/night-village/boards.webp?v=2",
  pets: "/home/overview/night-village/pets.webp?v=2",
  inventory: "/home/overview/night-village/inventory.webp?v=2",
  achievements: "/home/overview/night-village/achievements.webp?v=2",
  friends: "/home/overview/night-village/friends.webp?v=2",
  shop: "/home/overview/night-village/shop.webp?v=2",
};

const nf = (locale: Locale, n: number) => new Intl.NumberFormat(locale).format(n);

const readRecovery = {
  tasks: tr8("Úkoly se nenačetly", "Tasks couldn’t load", "Aufgaben konnten nicht geladen werden", "Не удалось загрузить задания", "Не вдалося завантажити завдання", "課題を読み込めませんでした", "No se pudieron cargar las tareas", "Impossible de charger les tâches"),
  details: tr8("Aktivita a další údaje se nenačetly", "Activity and other details couldn’t load", "Aktivität und weitere Daten konnten nicht geladen werden", "Не удалось загрузить активность и другие данные", "Не вдалося завантажити активність та інші дані", "学習履歴などを読み込めませんでした", "No se pudieron cargar la actividad y otros datos", "Impossible de charger l’activité et les autres données"),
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
  // A null chart is a supported *partial* response, not an outage of this request.
  return value.days === null || (Array.isArray(value.days) && value.days.every((day) =>
    isRecord(day) && typeof day.day === "string" && /^\d{4}-\d{2}-\d{2}$/.test(day.day) &&
    Number.isFinite(Date.parse(day.day)) && typeof day.xp === "number" && Number.isFinite(day.xp)
  ));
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
    void reload();
    return () => {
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
  courseLinks,
  gameLinks,
  daily,
  auth,
  settingsLabel,
}: {
  settingsLabel: string;
  locale: Locale;
  courseLinks: SubLink[];
  gameLinks: SubLink[];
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
            <ReadRetry failed={extra === "error"} title={readRecovery.details[locale]} loading={t.loading} retryLabel={dailyQuizRetryLabel[locale]} target="dash-recovered-activity" reload={reloadExtra} />
          </div>
        )}
        {cue.kind !== "idle" && (
          <div className="dashboard-companion-slot"><CourseCompanion cue={cue} locale={locale} light settings={false} /></div>
        )}
        <div className={`dash-layout${guest ? " dash-layout--guest" : ""}`}>
          <div className="dash-primary">
            <h2 className="sr-only">{t.destinations}</h2>
            <ul className="dash-cards">
              <BigCard
                tone="courses"
                href={hrefs.courses}
                art={DASHBOARD_ART.courses}
                title={t.nav.courses}
                desc={t.desc.courses}
                action={t.continueCourses}
                icon="book"
                links={courseLinks}
                linkIcons
              />
              <BigCard
                tone="games"
                href={hrefs.games}
                art={DASHBOARD_ART.games}
                title={t.nav.games}
                desc={t.desc.games}
                action={t.playGames}
                icon="gamepad"
                links={gameLinks}
              />
              {(["boards", "pets", "inventory", "achievements", "friends", "shop"] as const).map((key) => (
                <SmallCard key={key} tone={key} href={hrefs[key]} title={t.nav[key]} desc={t.desc[key]} stat={stats[key]} compactStat={key === "achievements" && s ? `${achievementsDone} / ${s.achievements.length}` : undefined} open={t.open} />
              ))}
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
              <RecommendPanel t={t} snap={s} extra={x} hrefs={hrefs} p={p} loading={!account || snap === "loading"} />
              <ActivityPanel t={t} locale={locale} extra={extra} />
              <PetPanel t={t} extra={extra} href={hrefs.pets} />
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

function BigCard({
  tone,
  href,
  art,
  title,
  desc,
  action,
  icon,
  links,
  linkIcons = false,
}: {
  tone: string;
  href: string;
  art: string;
  title: string;
  desc: string;
  action: string;
  icon: DashSpriteKind;
  links: SubLink[];
  linkIcons?: boolean;
}) {
  return (
    <li className="dash-card dash-card--big" data-tone={tone}>
      <Link href={href} className="dash-card-link" data-motion-card>
        <span className="dash-card-art">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={art} alt="" width={504} height={336} loading="eager" decoding="async" />
          <span className="motion-card-corners" aria-hidden="true" />
          <span className="dash-card-badge">
            <DashSprite kind={icon} size={34} />
          </span>
        </span>
        <div className="dash-card-body">
          <h3 className="dash-card-title">{title}</h3>
          <p className="dash-card-desc">{desc}</p>
          <span className="dash-card-action">
            <span>{action}</span>
            <DashSprite kind="arrow" size={16} />
          </span>
        </div>
      </Link>
      <ul className="dash-sublinks" aria-label={title}>
        {links.map((l) => (
          <li key={l.key}>
            <Link href={l.href}>
              {linkIcons && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={`/ikony/${l.key}.webp`} alt="" width={22} height={22} loading="lazy" />
              )}
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </li>
  );
}

function SmallCard({ tone, href, title, desc, stat, compactStat, open }: { tone: keyof typeof DASHBOARD_ART; href: string; title: string; desc: string; stat?: string; compactStat?: string; open: string }) {
  return (
    <li className="dash-card dash-card--small" data-tone={tone}>
      <Link href={href} className="dash-card-link" data-motion-card>
        <span className="dash-card-art">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={DASHBOARD_ART[tone]} alt="" width={504} height={336} loading="lazy" decoding="async" />
          <span className="motion-card-corners" aria-hidden="true" />
          <span className="dash-card-badge">
            <DashSprite kind={NAV_ICONS[tone]} size={26} />
          </span>
        </span>
        <div className="dash-card-body">
          <h3 className="dash-card-title">{title}</h3>
          <p className="dash-card-desc">{desc}</p>
          <span className="dash-card-foot">
            {stat ? <span className="dash-card-stat" title={stat} aria-label={stat}>{compactStat ?? stat}</span> : <span className="dash-card-stat dash-card-stat--plain">{open}</span>}
            <DashSprite kind="arrow" size={14} />
          </span>
        </div>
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
  return { busy, failed, live, claim, focusAfterClaim };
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
  focusAfterClaim: RefObject<string | null>;
  showBar?: boolean;
  locale: Locale;
}) {
  const row = useRef<HTMLLIElement>(null);
  useLayoutEffect(() => {
    if (!claimed || focusAfterClaim.current !== claimId) return;
    focusAfterClaim.current = null;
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

function PetPanel({ t, extra, href }: { t: DashboardText; extra: Load<Extra>; href: string }) {
  const pet = typeof extra === "object" ? extra.pet : null;
  const mood = pet && (["happy", "ok", "sad", "hungry"] as const).find((m) => m === pet.mood);
  return (
    <Panel icon="paw" title={t.pet} tone="mint" className="dash-pet">
      {typeof extra !== "object" ? (
        <PanelState state={extra} t={t} rows={3} />
      ) : pet && pet.species ? (
        <Link href={href} className="dash-pet-link dash-panel-target">
          <span className="dash-pet-stage">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/pets/${pet.species}-${mood ?? "ok"}.webp`} alt="" width={112} height={112} loading="lazy" />
          </span>
          <span className="dash-pet-name">{pet.name || t.nav.pets}</span>
          <span className="dash-pet-meta">
            {fill(t.petLevel, pet.level)}
            {mood && <> · {t.mood[mood]}</>}
          </span>
          <span className="dash-pet-bar">
            <DashSprite kind="heart" size={18} />
            <Bar value={pet.percent} max={100} tone="pink" label={t.petGrowth} valueText={`${pet.percent} %`} />
          </span>
        </Link>
      ) : (
        <div className="dash-pet-empty">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={DASHBOARD_ART.pets} alt="" width={504} height={336} loading="lazy" />
          <p>{t.petNone}</p>
          <Link href={href} className="dash-btn dash-btn--mint dash-panel-target">
            {t.petAdopt}
          </Link>
        </div>
      )}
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
    <Panel icon="chart" title={t.progress} tone="violet">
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

function RecommendPanel({ t, snap, extra, hrefs, p, loading }: { t: DashboardText; snap: Snapshot | null; extra: Extra | null; hrefs: Record<DashNavKey, string>; p: string; loading: boolean }) {
  const recs: { key: string; href: string; title: string; hint: string; icon: DashSpriteKind; art: string }[] = [];
  if (snap) {
    const claimable = [...snap.quests, ...snap.weekly].filter((q) => q.done && !q.claimed).length + snap.achievements.filter((a) => a.done && !a.claimed).length;
    if (claimable > 0) recs.push({ key: "claim", href: hrefs.achievements, title: fill(t.rec.claim, claimable), hint: t.rec.claimHint, icon: "chest", art: DASHBOARD_ART.inventory });
    if (snap.streak.atRisk) recs.push({ key: "streak", href: hrefs.courses, title: fill(t.rec.streak, snap.streak.current), hint: t.rec.streakHint, icon: "flame", art: DASHBOARD_ART.courses });
    if (snap.reviewDue > 0) recs.push({ key: "review", href: `${p}/opakovani`, title: fill(t.rec.review, snap.reviewDue), hint: t.rec.reviewHint, icon: "book", art: DASHBOARD_ART.courses });
    if (snap.pet && snap.pet.hunger < 40) recs.push({ key: "pet", href: hrefs.pets, title: fill(t.rec.pet, snap.pet.name || t.nav.pets), hint: t.rec.petHint, icon: "paw", art: DASHBOARD_ART.pets });
  }
  recs.push({ key: "quiz", href: `${p}/denni-kviz`, title: t.rec.quiz, hint: t.rec.quizHint, icon: "target", art: DASHBOARD_ART.games });
  recs.push({ key: "explore", href: hrefs.courses, title: t.rec.explore, hint: t.rec.exploreHint, icon: "book", art: DASHBOARD_ART.courses });
  const shown = recs.slice(0, 3);
  return (
    <Panel icon="target" title={t.recommended} tone="coral">
      {loading && !snap && !extra ? (
        <PanelState state="loading" t={t} rows={2} />
      ) : (
        <ul className="dash-recs">
          {shown.map((r) => (
            <li key={r.key}>
              <Link href={r.href} className="dash-rec">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={r.art} alt="" width={96} height={64} loading="lazy" />
                <span className="dash-rec-text">
                  <span className="dash-rec-title">{r.title}</span>
                  <span className="dash-rec-hint">
                    <DashSprite kind={r.icon} size={14} />
                    {r.hint}
                  </span>
                </span>
                <DashSprite kind="arrow" size={14} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

function ActivityPanel({ t, locale, extra }: { t: DashboardText; locale: Locale; extra: Load<Extra> }) {
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const days = typeof extra === "object" ? extra.days : null;
  if (!days) {
    return (
      <Panel icon="chart" title={t.activity} headingId="dash-recovered-activity" tone="sky">
        <PanelState state={extra === "loading" ? "loading" : "error"} t={t} rows={2} />
      </Panel>
    );
  }
  const week = days.slice(-7);
  const selected = week.find((d) => d.day === selectedDay);
  const prev = days.slice(0, 7).reduce((a, d) => a + d.xp, 0);
  const total = week.reduce((a, d) => a + d.xp, 0);
  const max = Math.max(1, ...week.map((d) => d.xp));
  const fmt = new Intl.DateTimeFormat(locale, { weekday: "short", timeZone: "UTC" });
  const delta = prev > 0 ? Math.round(((total - prev) / prev) * 100) : null;
  return (
    <Panel icon="chart" title={t.activity} headingId="dash-recovered-activity" tone="sky">
      <p className="dash-activity-hint">{t.activityHint}</p>
      <div className="dash-activity">
        <ol className="dash-chart">
          {week.map((d) => {
            const label = fmt.format(new Date(`${d.day}T12:00:00Z`));
            return (
              <li key={d.day}>
                <button
                  type="button"
                  className="dash-chart-select"
                  aria-label={fillAB(t.chartLabel, new Intl.DateTimeFormat(locale, { dateStyle: "full", timeZone: "UTC" }).format(new Date(`${d.day}T12:00:00Z`)), nf(locale, d.xp))}
                  aria-pressed={selectedDay === d.day}
                  onClick={() => setSelectedDay(selectedDay === d.day ? null : d.day)}
                >
                  <span className="dash-chart-col">
                    <span style={{ height: `${Math.max(d.xp > 0 ? 8 : 3, (d.xp / max) * 100)}%` }} data-empty={d.xp === 0 || undefined} />
                  </span>
                  <span className="dash-chart-day" aria-hidden>
                    {label}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
        <div className="dash-activity-sum" aria-live="polite" aria-atomic="true">
          <p>
            <DashSprite kind="clock" size={20} />
            <span>
              <strong>{nf(locale, selected ? selected.xp : total)} XP</strong>
              <small>{selected ? new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC" }).format(new Date(`${selected.day}T12:00:00Z`)) : t.weekXp}</small>
            </span>
          </p>
          {!selected && (
            <p data-trend={delta === null ? undefined : delta >= 0 ? "up" : "down"}>
              {delta === null ? <small>{t.noLastWeek}</small> : <small>{fill(t.vsLastWeek, `${delta >= 0 ? "+" : ""}${delta}`)}</small>}
            </p>
          )}
        </div>
      </div>
      <Link href={`/${locale}/profil#ukoly`} className="dash-panel-link dash-panel-target">
        {t.allTasks} <DashSprite kind="arrow" size={12} />
      </Link>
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
