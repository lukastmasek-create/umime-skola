"use client";

import { useEffect, useState } from "react";
import type { Locale } from "@/i18n/config";
import { getSocialText } from "@/i18n/social";
import { fill } from "@/i18n/profile";
import { LeaderboardStage } from "@/components/LeaderboardStage";
import { LeaderboardLeagueHistory } from "@/components/LeaderboardLeagueHistory";
import { ArenaEmblemFallback } from "@/components/LeaderboardRankList";
import type { StageEntry } from "@/components/LeaderboardStage3D";
import type { ArenaAppearance } from "@/lib/arena-appearance";

type League = { loggedIn: true; tier: number; movement: number; rank: number; size: number; promote: number; demote: number; endsAt: string; rows: { id: string; name: string | null; me: boolean; xp: number; arenaAppearance?: ArenaAppearance | null }[] };
type State = { kind: "loading" | "guest" | "error" } | { kind: "ready"; league: League };

export function LeaderboardLeague({ locale }: { locale: Locale }) {
  const t = getSocialText(locale), cs = locale === "cs";
  const [state, setState] = useState<State>({ kind: "loading" });
  const [version, setVersion] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/liga?arena=1", { cache: "no-store", signal: controller.signal }).then(async res => {
      if (!res.ok) throw new Error("league");
      const value = await res.json();
      if (controller.signal.aborted) return;
      if (value.loggedIn === false) setState({ kind: "guest" });
      else if (value.loggedIn === true && Array.isArray(value.rows)) setState({ kind: "ready", league: value });
      else setState({ kind: "error" });
    }).catch(() => { if (!controller.signal.aborted) setState({ kind: "error" }); });
    return () => controller.abort();
  }, [version]);
  useEffect(() => {
    const timer = window.setInterval(() => { if (!document.hidden) setVersion(v => v + 1); }, 75_000);
    return () => window.clearInterval(timer);
  }, []);
  if (state.kind !== "ready") return <section className="card p-6">
    <p role="status">{state.kind === "loading" ? (cs ? "Načítám ligu…" : "Loading league…") : state.kind === "guest" ? t.loginNeeded : (cs ? "Liga není dostupná." : "League unavailable.")}</p>
    {state.kind === "error" && <button type="button" className="arena-control" onClick={() => { setState({ kind: "loading" }); setVersion(v => v + 1); }}>{cs ? "Zkusit znovu" : "Try again"}</button>}
  </section>;
  const league = state.league;
  const entries: StageEntry[] = league.rows.map(row => ({ id: row.id, name: row.name ?? row.id, value: row.xp + " XP", ...(row.arenaAppearance ? row.arenaAppearance : { avatar: null, kind: "emblem" as const }) }));
  const cohortKey = league.endsAt + ":" + league.tier + ":" + league.rows.map(r => r.id).sort().join(",");
  return <section className="arena-league">
    <div className="arena-league-hero">
      <p className="arena-kicker">{t.league}</p><h2>{t.tiers[league.tier] ?? t.league}</h2>
      <p>{fill(t.place, league.rank)} / {league.size} · {fill(t.leagueEnds, new Date(league.endsAt).toLocaleString(locale, { dateStyle: "medium", timeStyle: "short" }))}</p>
      {league.movement !== 0 && <p>{league.movement > 0 ? t.movedUp : t.movedDown}</p>}
      <button type="button" className="arena-control" onClick={() => setVersion(v => v + 1)}>{cs ? "Obnovit" : "Refresh"}</button>
    </div>
    {entries.length > 0 && <div className="arena-competition-stage"><LeaderboardStage key={cohortKey} entries={entries} locale={locale} highlightId={league.rows.find(r => r.me)?.id} label={t.league} transformLabel={cs ? "Proměnit" : "Transform"} fallback={<ArenaEmblemFallback entries={entries}/>}/></div>}
    <LeaderboardLeagueHistory locale={locale}/>
    <ol className="arena-league-list">
      {league.rows.map((row, i) => <li key={row.id} data-self={row.me || undefined} data-zone={i < league.promote ? "promotion" : league.demote > 0 && i >= league.rows.length - league.demote ? "relegation" : undefined}>
        <span className="arena-league-rank">#{i + 1}</span><span>{row.name ?? row.id}</span><strong>{row.xp} XP</strong>
        {i < league.promote && <small>▲ {t.promoteZone}</small>}
        {league.demote > 0 && i >= league.rows.length - league.demote && <small>▼ {t.demoteZone}</small>}
      </li>)}
    </ol>
  </section>;
}
