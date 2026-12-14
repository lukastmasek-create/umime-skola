"use client";

import Link from "next/link";
import { useCallback, useEffect, useId, useState } from "react";
import { tr8, type Locale } from "@/i18n/config";
import { ACHIEVEMENT_TEXT, DAILY_TEXT, GAME_LABEL, HUB_TEXT, WEEKLY_TEXT, fill, tr } from "@/i18n/hub";
import { EVENT_TEXT, eventLabel } from "@/i18n/events";
import { notifyAccountChanged } from "@/lib/account-events";
import { authEntryHref } from "@/lib/auth-next";
import type { AchievementView, DailyView, GameKey } from "@/lib/idle/hub";

type EventBonus = { total: number; events: string[]; focus: boolean };
type Payload = {
  points: number;
  daily: DailyView[];
  weekly?: DailyView[];
  events?: Record<"base" | "city" | "farm" | "pets", EventBonus>;
  achievements: AchievementView[];
  reward?: number;
};

type Kind = "daily" | "weekly" | "achievement";
const GAMES: GameKey[] = ["farm", "city", "base", "pets", "learn"];
const ROUTES: Record<GameKey, string> = {
  base: "stale-hry/zakladna", pets: "stale-hry/mazlicci",
  city: "stale-hry/mesto", farm: "stale-hry/farma", learn: "kurzy",
};
const RETRY = tr8("Zkusit znovu", "Try again", "Erneut versuchen", "Повторить", "Спробувати ще", "再試行", "Volver a intentar", "Réessayer");
const fmtNum = (n: number, locale: Locale) => n.toLocaleString(locale);
const ready = (task: DailyView) => task.done && !task.claimed;

function Row({
  text, task, busy, onClaim, locale,
}: {
  text: string;
  task: DailyView | AchievementView;
  busy: boolean;
  onClaim: () => void;
  locale: Locale;
}) {
  const labelId = useId();
  const game = "game" in task ? task.game : GAMES.find((key) => task.metric?.startsWith(key));
  const { progress, target, reward, done, claimed } = task;
  return (
    <li className="idle-quest" data-state={claimed ? "claimed" : done ? "ready" : "active"}>
      <p id={labelId}>{text}</p>
      <div className="idle-quest-total">
        <span>{fmtNum(progress, locale)} / {fmtNum(target, locale)}</span>
        <strong>+{reward} {tr(HUB_TEXT.points, locale)}</strong>
      </div>
      <div className="idle-quest-bar" role="progressbar" aria-labelledby={labelId} aria-valuemin={0} aria-valuemax={target} aria-valuenow={progress}>
        <span style={{ transform: `scaleX(${target ? Math.min(1, progress / target) : 0})` }} />
      </div>
      {claimed ? (
        <strong className="idle-claimed">{tr(HUB_TEXT.claimed, locale)}</strong>
      ) : done ? (
        <button type="button" onClick={onClaim} disabled={busy} aria-describedby={labelId} className="game-library-action game-library-action-gold">
          <span>{tr(HUB_TEXT.claim, locale)}</span>
        </button>
      ) : game && (
        <Link href={`/${locale}/${ROUTES[game]}`} aria-describedby={labelId} className="game-library-action">
          <span>{tr(GAME_LABEL[game], locale)}</span>
        </Link>
      )}
    </li>
  );
}

export function IdleHub({ locale }: { locale: Locale }) {
  const [data, setData] = useState<Payload | null>(null);
  const [login, setLogin] = useState(false);
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<{ message: string; error?: boolean } | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [kind, setKind] = useState<Kind>("daily");

  const load = useCallback(async () => {
    setError(false);
    try {
      const res = await fetch("/api/stale-hry/prehled", { cache: "no-store" });
      if (res.status === 401) return setLogin(true);
      if (!res.ok) return setError(true);
      const body = await res.json() as Payload;
      if (!Array.isArray(body?.daily) || !Array.isArray(body?.achievements)) return setError(true);
      setData(body);
    } catch {
      setError(true);
    }
  }, []);

  useEffect(() => {
    // Načtení přehledu při otevření stránky; stav se nastaví až po odpovědi serveru.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  async function claim(id: string) {
    setBusy(true);
    setToast(null);
    try {
      const res = await fetch("/api/stale-hry/prehled", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: "claim", kind, id }) });
      const body = await res.json() as Payload;
      if (res.ok && Array.isArray(body?.daily) && Array.isArray(body?.achievements)) {
        setData(body);
        setToast({ message: fill(tr(HUB_TEXT.got, locale), { n: body.reward ?? 0 }) });
        notifyAccountChanged();
      } else {
        await load();
        setToast({ message: tr(HUB_TEXT.error, locale), error: true });
      }
    } catch {
      setToast({ message: tr(HUB_TEXT.error, locale), error: true });
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    if (!toast || toast.error) return;
    const timeout = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(timeout);
  }, [toast]);

  const title = <h2 className="type-h2" id="hub-title">{tr(HUB_TEXT.title, locale)}</h2>;
  if (login) {
    return (
      <section className="idle-quest-guest" aria-labelledby="hub-title">
        <div>
          {title}
          <p className="login-prompt-text">{tr(HUB_TEXT.loginHint, locale)}</p>
        </div>
        <Link href={authEntryHref(locale, "prihlaseni", { next: `/${locale}/stale-hry#quests` })} className="game-library-action game-library-action-gold">
          <span>{tr(HUB_TEXT.login, locale)}</span>
        </Link>
      </section>
    );
  }
  if (error) return (
    <div className="idle-quest-guest">
      <p role="alert">{tr(HUB_TEXT.error, locale)}</p>
      <button type="button" onClick={load} className="game-library-action"><span>{RETRY[locale]}</span></button>
    </div>
  );
  if (!data) return <div aria-busy>{title}</div>;

  const nextPerMetric = new Map<string, AchievementView>();
  for (const a of data.achievements) {
    if (!a.claimed && !nextPerMetric.has(a.metric)) nextPerMetric.set(a.metric, a);
  }
  const visible = expanded ? data.achievements : [...nextPerMetric.values()];
  const groups = [
    { id: "daily", title: HUB_TEXT.daily, rows: data.daily },
    { id: "weekly", title: HUB_TEXT.weekly, rows: data.weekly ?? [] },
    { id: "achievement", title: HUB_TEXT.achievements, rows: data.achievements },
  ] as const;
  const events = (["farm", "city", "base", "pets"] as const).filter((g) => (data.events?.[g]?.total ?? 0) > 0);

  function renderRow(task: DailyView, template: Record<Locale, string>) {
    return (
      <Row
        key={task.id}
        task={task}
        locale={locale}
        text={fill(tr(template, locale), { n: fmtNum(task.target, locale) })}
        busy={busy}
        onClaim={() => claim(task.id)}
      />
    );
  }

  return (
    <section className="idle-quest-board" aria-labelledby="hub-title">
      {title}
      <div className="idle-quest-switch" role="group" aria-labelledby="hub-title">
        {groups.map((group) => {
          if (group.id === "weekly" && !group.rows.length) return null;
          const count = group.rows.filter(ready).length;
          return (
            <button key={group.id} type="button" className="game-library-action" aria-pressed={kind === group.id}
              onClick={() => { setKind(group.id); setToast(null); }}>
              <span>{tr(group.title, locale)}{count > 0 && <strong> · {tr(HUB_TEXT.claim, locale)}: {count}</strong>}</span>
            </button>
          );
        })}
      </div>

      {toast && <p role={toast.error ? "alert" : "status"}>{toast.message}</p>}
      {kind === "achievement" ? (
        <>
          <button type="button" className="game-library-action idle-quest-more" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
            <span>{tr(expanded ? HUB_TEXT.showLess : HUB_TEXT.showAll, locale)}</span>
          </button>
          {GAMES.map((g) => {
            const list = visible.filter((a) => a.game === g);
            return list.length ? (
              <div key={g} className="idle-achievements">
                <h3 className="type-h4">{tr(GAME_LABEL[g], locale)}</h3>
                <ul className="idle-quest-grid">
                  {list.map((a) => renderRow(a, ACHIEVEMENT_TEXT[a.metric]))}
                </ul>
              </div>
            ) : null;
          })}
        </>
      ) : (
        <>
          <p>{tr(kind === "daily" ? HUB_TEXT.dailyHint : HUB_TEXT.weeklyHint, locale)}</p>
          <ul className="idle-quest-grid">
            {(kind === "daily" ? data.daily : data.weekly ?? []).map((d) =>
              renderRow(d, kind === "daily" ? DAILY_TEXT[d.id] ?? HUB_TEXT.daily : WEEKLY_TEXT[d.id] ?? HUB_TEXT.weekly),
            )}
          </ul>
        </>
      )}

      {data.events && (
        <div className="idle-events">
          <h3 className="type-h3">{tr(EVENT_TEXT.title, locale)}</h3>
          {!events.length ? (
            <p>{tr(EVENT_TEXT.none, locale)}</p>
          ) : (
            <ul className="idle-quest-grid">
              {events.map((g) => {
                const e = data.events![g];
                return (
                  <li key={g}>
                    <Link href={`/${locale}/${ROUTES[g]}`} className="idle-event">
                      <span>
                        <strong>{tr(EVENT_TEXT.games[g], locale)}</strong>
                        <span>{eventLabel(e.events, e.focus, locale)}</span>
                      </span>
                      <strong>+{Math.round(e.total * 100)} %</strong>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
          <p>{tr(EVENT_TEXT.hint, locale)}</p>
        </div>
      )}
    </section>
  );
}
