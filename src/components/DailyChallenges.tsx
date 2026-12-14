"use client";

import { useEffect, useState } from "react";
import {CourseCompanion,useCompanionController} from "@/components/CourseCompanion";
import {CompanionLoading} from "@/components/CompanionMoments";
import {progressActionCue} from "@/lib/companion-reactions";
import { fill, getProfileText } from "@/i18n/profile";
import { getDailyText } from "@/i18n/daily";
import { getReviewText } from "@/i18n/review";
import { notifyAccountChanged } from "@/lib/account-events";
import { CARDS } from "@/lib/collection";
import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { QuestId, WeeklyId } from "@/lib/gamify";

export type Snapshot = {
  streak: {
    current: number;
    best: number;
    doneToday: boolean;
    freezes: number;
    maxFreezes: number;
    freezePrice: number;
    atRisk: boolean;
    usedProtection: "freeze" | "rescue" | null;
    rescuable: boolean;
  };
  pet: { name: string; species: string; hunger: number; happy: number } | null;
  cityCoins: number;
  reviewDue: number;
  todayXp: number;
  weekKey: string;
  weekly: { id: WeeklyId; target: number; bonusXp: number; progress: number; done: boolean; claimed: boolean }[];
  quests: { id: QuestId; target: number; bonusXp: number; progress: number; done: boolean; claimed: boolean }[];
  milestones: { id: string; days: number; bonusXp: number; reached: boolean; claimed: boolean }[];
  achievements: { id: string; icon: string; target: number; bonusXp: number; value: number; done: boolean; claimed: boolean }[];
};

type State = "loading" | "guest" | "error" | Snapshot;

const GOALS = [20, 50, 100] as const;

// Osobní denní cíl v XP: kroužek s postupem, tři úrovně náročnosti (volba se pamatuje v prohlížeči).
function DailyGoal({ t, xp, standalone }: { t: ReturnType<typeof getDailyText>; xp: number; standalone: boolean }) {
  const [level, setLevel] = useState<0 | 1 | 2>(1);
  useEffect(() => {
    const id = window.setTimeout(() => {
      try {
        const v = Number(window.localStorage.getItem("daily-goal"));
        if (v === 0 || v === 1 || v === 2) setLevel(v);
      } catch {}
    }, 0);
    return () => window.clearTimeout(id);
  }, []);
  function pick(l: 0 | 1 | 2) {
    setLevel(l);
    try {
      window.localStorage.setItem("daily-goal", String(l));
    } catch {}
  }
  const goal = GOALS[level];
  const pct = Math.min(1, xp / goal);
  const done = xp >= goal;
  const R = 26;
  const C = 2 * Math.PI * R;
  return (
    <div className={standalone ? "sx-task-goal" : "flex flex-wrap items-center gap-4 rounded-2xl border-2 border-[var(--edge)] bg-[var(--surface-muted)] p-3"}>
      <svg width="64" height="64" viewBox="0 0 64 64" role="img" aria-label={`${t.goal.title}: ${Math.round(pct * 100)} %`} className={done ? "goal-done" : undefined}>
        <circle cx="32" cy="32" r={R} fill="none" stroke="var(--edge)" strokeWidth="7" opacity="0.35" />
        <circle cx="32" cy="32" r={R} fill="none" stroke={done ? "var(--accent-yellow)" : "var(--brand-500)"} strokeWidth="7" strokeLinecap="round" strokeDasharray={`${C * pct} ${C}`} transform="rotate(-90 32 32)" style={{ transition: "stroke-dasharray 0.6s ease" }} />
        <text x="32" y="37" textAnchor="middle" fontSize="16" fontWeight="800" fill="var(--foreground)">
          {done ? "✓" : `${Math.round(pct * 100)}%`}
        </text>
      </svg>
      <div className="min-w-0 flex-1">
        <p className="font-extrabold">{t.goal.title}</p>
        <p className="text-sm font-semibold text-[var(--muted)]">{done ? t.goal.done : t.goal.progress.replace("{a}", String(xp)).replace("{b}", String(goal))}</p>
      </div>
      <div className="flex gap-1.5" role="group" aria-label={t.goal.hint}>
        {([0, 1, 2] as const).map((l) => (
          <button key={l} type="button" onClick={() => pick(l)} aria-pressed={level === l} className={standalone ? "sx-btn" : "pill px-3 py-1 text-xs font-bold"} style={standalone ? undefined : { background: level === l ? "var(--accent-500)" : "var(--surface)", color: level === l ? "#fff" : undefined }}>
            {GOALS[l]} · {t.goal.levels[l]}
          </button>
        ))}
      </div>
    </div>
  );
}

// Keep the numbers readable even when the decorative fill cannot be seen.
function ChallengeProgress({ name, progress, target }: { name: string; progress: number; target: number }) {
  const width = target > 0 ? Math.max(0, Math.min(100, (progress / target) * 100)) : 0;
  return (
    <div className="min-w-0 flex-[1_1_100%] sm:flex-[1_1_0%]">
      <p className="break-words text-sm font-semibold">
        {name} <span className="inline-block whitespace-nowrap text-xs font-bold tabular-nums text-[var(--muted)]">{progress} / {target}</span>
      </p>
      <div aria-hidden="true" className="mt-1 h-2.5 overflow-hidden rounded-full border-2 border-[var(--edge)] bg-[var(--surface-muted)]">
        <div className="h-full bg-[var(--brand-fill)]" style={{ width: `${width}%` }} />
      </div>
    </div>
  );
}

type Section = "daily" | "weekly" | "more";

// Denní série, výzvy s odměnou a úspěchy. Ukazuje se na úvodní stránce a v profilu.
// variant "tabs" (profil) rozdělí obsah na podzáložky Denní / Týdenní / Milníky a úspěchy.
export function DailyChallenges({
  locale,
  showAchievements = false,
  variant = "stacked",
  onClaimed,
  initialSnapshot,
  onSnapshot,
  embedded = false,
}: {
  locale: Locale;
  showAchievements?: boolean;
  variant?: "stacked" | "tabs";
  /** Voláno jen po úspěšném vyzvednutí odměny (POST vrátil ok) s XP, které server připsal. */
  onClaimed?: (result: { id: string; gained: number }) => void;
  /** Už načtený snímek (např. z karty Denní úkoly); komponenta pak nenačítá znovu. */
  initialSnapshot?: Snapshot;
  /** Voláno s čerstvým snímkem z odpovědi serveru po každé úspěšné akci. */
  onSnapshot?: (snapshot: Snapshot) => void;
  /** Bez vlastního rámečku `card`, pro vložení do jiného panelu. */
  embedded?: boolean;
}) {
  const t = getDailyText(locale);
  const {cue,emit}=useCompanionController();
  const [state, setState] = useState<State>(initialSnapshot ?? "loading");
  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [section, setSection] = useState<Section>("daily");

  useEffect(() => {
    if (initialSnapshot) return;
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function claim(id: string) {
    const data = await post(id, { id });
    // Oslava se spouští jen z potvrzené odpovědi serveru (res.ok) a skutečně připsaných XP.
    if (data && typeof data.gained === "number" && data.gained > 0) onClaimed?.({ id, gained: data.gained });
  }

  async function post(key: string, payload: Record<string, string>): Promise<{ gained?: number } | null> {
    setBusy(key);
    try {
      const res = await fetch("/api/denni-vyzvy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok && !data.error) {
        const reaction=progressActionCue(typeof state==="object"?state:null,data as Snapshot,payload.id,data.gained);
        if(reaction)emit(reaction.event,reaction.id);
        setState(data);
        onSnapshot?.(data);
        notifyAccountChanged();
        const card = CARDS.find((c) => c.id === data.card);
        const b = data.collectionBonus as { points: number } | null;
        const bonus = b ? t.cardBonus.replace("{pts}", String(b.points)) : null;
        if (card) setNotice([fill(t.cardGot, `${card.icon} ${card.names[locale]}`), bonus].filter(Boolean).join(" · "));
        return data;
      }
    } catch {
      // zůstane tlačítko k opakování
    } finally {
      setBusy(null);
    }
    return null;
  }

  // Only the full profile Tasks tab uses the larger, layered layout. The
  // expandable Overview card keeps its compact controls, order and spacing.
  const standalone = variant === "tabs" && !embedded;
  if (state === "loading") return <div className={standalone ? "sx-task-state" : "card h-40 grid place-items-center"}><CompanionLoading locale={locale}/></div>;
  if (state === "guest" || state === "error") {
    return (
      <p className={standalone ? "sx-task-state" : "card p-5 text-sm text-[var(--muted)]"} role={state === "error" ? "alert" : "status"}>
        {state === "guest" ? t.guest : t.error}
      </p>
    );
  }

  const { streak, pet, cityCoins, reviewDue, todayXp, weekKey, quests, weekly, milestones, achievements } = state;
  const heading = { fontFamily: "var(--font-heading)" } as const;
  const tabsMode = variant === "tabs";
  const show = (s: Section) => !tabsMode || section === s;
  const readyDaily = quests.filter((q) => q.done && !q.claimed).length;
  const readyWeekly = weekly.filter((w) => w.done && !w.claimed).length;
  const readyMore =
    milestones.filter((m) => m.reached && !m.claimed).length + (showAchievements ? achievements.filter((a) => a.done && !a.claimed).length : 0);
  const sections: { id: Section; label: string; ready: number }[] = [
    { id: "daily", label: t.quests, ready: readyDaily },
    { id: "weekly", label: t.weekly, ready: readyWeekly },
    { id: "more", label: t.milestones, ready: readyMore },
  ];
  const emptyRow = standalone && <li className="sx-task-empty">{getProfileText(locale).emptyFilter}</li>;
  const claimButton = (id: string, ready: boolean, claimed: boolean) =>
    // Pevná šířka sloupce, ať jsou ukazatele ve všech řádcích stejně dlouhé.
    (
      <span className={standalone ? "sx-task-claim" : "flex w-24 shrink-0 justify-end"}>
        {claimed ? (
          <span className="text-xs font-bold text-[var(--muted)]">✓ {t.claimed}</span>
        ) : (
          <button
            type="button"
            disabled={!ready || busy === id}
            onClick={() => claim(id)}
            className={standalone ? "sx-btn" : "btn-bouncy bg-[var(--accent-500)] px-3 py-1.5 text-xs font-bold text-white disabled:opacity-40"}
            data-variant={standalone && ready ? "primary" : undefined}
          >
            {t.claim}
          </button>
        )}
      </span>
    );

  const dailyList = show("daily") && (
      <section>
        <h3 className="mb-2 text-sm font-bold text-[var(--muted)]">{t.quests}</h3>
        <ul className="flex flex-col gap-2">
          {quests.length === 0 && emptyRow}
          {quests.map((q) => (
            <li key={q.id} className="flex flex-wrap items-center justify-end gap-x-3 gap-y-1">
              <ChallengeProgress name={t.questNames[q.id]} progress={q.progress} target={q.target} />
              <span className={standalone ? "sx-task-bonus" : "w-14 shrink-0 text-right text-xs font-bold text-[var(--notice-text)]"}>{fill(t.bonus, q.bonusXp)}</span>
              {claimButton(`quest:${q.id}`, q.done, q.claimed)}
            </li>
          ))}
        </ul>
      </section>
  );

  return (
    <div className={standalone ? "sx-tasks" : `${embedded ? "" : "card p-5 sm:p-6 "}flex flex-col gap-5`}>
      <div className={standalone ? "sx-task-header" : "flex flex-wrap items-center justify-between gap-3"}>
        <h2 className="text-lg font-extrabold" style={heading}>
          {t.title}
        </h2>
        <div className="text-right">
          <p className="text-lg font-extrabold" style={heading}>
            {fill(t.streak, streak.current)}
          </p>
          <p className="text-xs font-semibold text-[var(--muted)]">
            {streak.doneToday ? t.streakToday : t.streakIdle} · {fill(t.streakBest, streak.best)}
          </p>
        </div>
      </div>

      {cue.kind !== "idle" && (
        <div className="companion-inline-slot"><CourseCompanion cue={cue} locale={locale} light settings={false}/></div>
      )}
      {tabsMode && (
        <div className="flex flex-wrap gap-2" role="tablist" aria-label={t.title}>
          {sections.map((s) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={section === s.id}
              onClick={() => setSection(s.id)}
              className={standalone ? "sx-btn" : `btn-bouncy flex items-center gap-2 px-3 py-1.5 text-sm font-bold ${
                section === s.id ? "bg-[var(--brand-fill)] text-white" : "bg-[var(--surface-muted)]"
              }`}
            >
              {s.label}
              {s.ready > 0 && <span className={standalone ? "sx-task-ready" : "rounded-full accent-fill px-1.5 text-xs"}>{s.ready}</span>}
            </button>
          ))}
        </div>
      )}

      {show("daily") && <DailyGoal t={t} xp={todayXp} standalone={standalone} />}
      {standalone && dailyList}

      {show("daily") && (notice || streak.usedProtection || streak.rescuable || (pet && (pet.hunger < 50 || pet.happy < 40)) || cityCoins > 0) && (
        <ul className="flex flex-col gap-1.5 text-sm font-semibold">
          {notice && <li>{notice}</li>}
          {streak.usedProtection && (
            <li>{streak.usedProtection === "freeze" ? t.freezeUsed : t.rescueUsed}</li>
          )}
          {streak.rescuable && <li>{t.rescueHint}</li>}
          {pet && (pet.hunger < 50 || pet.happy < 40) && (
            <li>
              {" "}
              <Link href={`/${locale}/stale-hry/mazlicci`} className="underline">
                {fill(t.petHungry, pet.name || "")}
              </Link>
            </li>
          )}
          {cityCoins > 0 && (
            <li>
              {" "}
              <Link href={`/${locale}/stale-hry/mesto`} className="underline">
                {fill(t.cityCoins, cityCoins)}
              </Link>
            </li>
          )}
        </ul>
      )}

      {show("daily") && (
        <>
      <div className={standalone ? "sx-task-practice" : "flex flex-wrap gap-2"}>
        <Link
          href={`/${locale}/opakovani`}
          data-variant={standalone && reviewDue > 0 ? "primary" : undefined}
          className={standalone ? "sx-btn" : `btn-bouncy px-4 py-2 text-sm font-bold ${reviewDue > 0 ? "accent-fill" : "bg-[var(--surface)]"}`}
        >
          {fill(getReviewText(locale).reviewCta, reviewDue)}
        </Link>
        <Link href={`/${locale}/mapa`} className={standalone ? "sx-btn" : "btn-bouncy bg-[var(--surface)] px-4 py-2 text-sm font-bold"}>
          {getReviewText(locale).mapNav}
        </Link>
      </div>

      <div className={standalone ? "sx-task-freeze" : "flex flex-wrap items-center gap-3 rounded-xl border-2 border-[var(--edge)] px-3 py-2"}>
        <span className="text-sm font-semibold">{fill(t.freezes, `${streak.freezes}/${streak.maxFreezes}`)}</span>
        <span className="min-w-0 flex-1 text-xs text-[var(--muted)]">{t.freezeInfo}</span>
        <button
          type="button"
          disabled={busy === "buy-freeze" || streak.freezes >= streak.maxFreezes}
          onClick={() => post("buy-freeze", { action: "buy-freeze" })}
          className={standalone ? "sx-btn" : "btn-bouncy shrink-0 bg-[var(--surface)] px-3 py-1.5 text-xs font-bold disabled:opacity-40"}
        >
          {fill(t.buyFreeze, streak.freezePrice)}
        </button>
      </div>
        </>
      )}

      {!standalone && dailyList}

      {show("weekly") && (
      <section>
        <h3 className="mb-2 text-sm font-bold text-[var(--muted)]">{t.weekly}</h3>
        <ul className="flex flex-col gap-2">
          {weekly.length === 0 && emptyRow}
          {weekly.map((w) => (
            <li key={w.id} className="flex flex-wrap items-center justify-end gap-x-3 gap-y-1">
              <ChallengeProgress name={t.weeklyNames[w.id]} progress={w.progress} target={w.target} />
              <span className={standalone ? "sx-task-bonus" : "w-14 shrink-0 text-right text-xs font-bold text-[var(--notice-text)]"}>{fill(t.bonus, w.bonusXp)}</span>
              {claimButton(`weekly:${w.id}:${weekKey}`, w.done, w.claimed)}
            </li>
          ))}
        </ul>
      </section>
      )}

      {show("more") && (
      <section>
        <h3 className="mb-2 text-sm font-bold text-[var(--muted)]">{t.milestones}</h3>
        <ul className="grid gap-2 sm:grid-cols-2">
          {milestones.length === 0 && emptyRow}
          {milestones.map((m) => (
            <li key={m.id} className="flex items-center gap-3 rounded-xl border-2 border-[var(--edge)] px-3 py-2">
              {!standalone && <span className={m.reached ? "text-xl" : "text-xl grayscale"} aria-hidden />}
              <span className={standalone ? "sx-task-days" : "min-w-0 flex-1 text-sm font-semibold"}>
                {fill(t.days, m.days)} <span className={standalone ? "sx-task-bonus" : "text-xs text-[var(--notice-text)]"}>{fill(t.bonus, m.bonusXp)}</span>
              </span>
              {claimButton(`milestone:${m.id}`, m.reached, m.claimed)}
            </li>
          ))}
        </ul>
      </section>
      )}

      {showAchievements && show("more") && (
        <section>
          <h3 className="mb-2 text-sm font-bold text-[var(--muted)]">{t.achievements}</h3>
          <ul className="grid gap-2 sm:grid-cols-2">
            {achievements.length === 0 && emptyRow}
            {achievements.map((a) => (
              <li
                key={a.id}
                className={`flex items-center gap-3 rounded-xl border-2 border-[var(--edge)] px-3 py-2 ${a.done ? "" : "opacity-60"}`}
              >
                {(!standalone || a.icon) && <span className={a.done ? "text-2xl" : "text-2xl grayscale"} aria-hidden>{a.icon}</span>}
                <span className={standalone ? "sx-task-achievement" : "min-w-0 flex-1 text-sm font-semibold"}>{t.achievementNames[a.id]}</span>
                <span className={standalone ? "sx-task-bonus" : "text-xs font-bold text-[var(--notice-text)]"}>{fill(t.bonus, a.bonusXp)}</span>
                {a.done ? (
                  claimButton(`achievement:${a.id}`, true, a.claimed)
                ) : (
                  <span className="text-xs font-bold text-[var(--muted)]">
                    {a.value}/{a.target}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

// Malý souhrn po dokončení testu, hry nebo únikovky: série a počet odměn
// k vyzvednutí s odkazem na výzvy. Nic neukazuje hostům ani při chybě.
export function DailyRecap({ locale, refreshKey = 0 }: { locale: Locale; refreshKey?: number }) {
  const t = getDailyText(locale);
  const [snap, setSnap] = useState<Snapshot | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/denni-vyzvy")
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled && data.loggedIn && !data.error) setSnap(data);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [refreshKey]);

  if (!snap) return null;
  const ready =
    snap.quests.filter((q) => q.done && !q.claimed).length +
    snap.weekly.filter((w) => w.done && !w.claimed).length +
    snap.milestones.filter((m) => m.reached && !m.claimed).length +
    snap.achievements.filter((a) => a.done && !a.claimed).length;

  return (
    <div className="card flex flex-wrap items-center justify-between gap-3 p-4">
      <div>
        <p className="font-extrabold" style={{ fontFamily: "var(--font-heading)" }}>
          {fill(t.streak, snap.streak.current)}
        </p>
        {ready > 0 && <p className="text-xs font-semibold text-[var(--notice-text)]">{fill(t.recapClaimable, ready)}</p>}
      </div>
      <a
        href={`/${locale}${ready > 0 ? "/profil" : ""}`}
        className="btn-bouncy bg-[var(--surface)] px-3 py-1.5 text-xs font-bold"
      >
        {t.recapOpen}
      </a>
    </div>
  );
}
