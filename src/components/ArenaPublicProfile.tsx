"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { Locale } from "@/i18n/config";
import { getSocialText } from "@/i18n/sanctuary-social";
import type { PublicView } from "@/lib/social/projection";
import { REACTION_KINDS, type ReactionCounts, type ReactionKind } from "@/lib/social/reactions";
import { CompanionEncounter } from "@/components/CompanionMoments";

type ProfileData = {
  profile: PublicView;
  reactions: ReactionCounts | null;
  viewer: { canReact: boolean; myReactions: ReactionKind[] };
};
type State = { kind: "loading" } | { kind: "unavailable" } | { kind: "ready"; data: ProfileData };
const SYMBOLS: Record<ReactionKind, string> = { star: "★", clap: "✧", fire: "✦", heart: "♥" };
const TITLES: Record<string, [string,string]> = {
  "first-test": ["První test","First test"], "tests-10": ["10 testů","10 tests"], "first-game": ["První hra","First game"], "games-10": ["10 her","10 games"],
  "first-escape": ["První úniková místnost","First escape room"], "escape-all": ["9 únikových místností","9 escape rooms"], "streak-7": ["Série 7 dní","7-day streak"],
  "streak-30": ["Série 30 dní","30-day streak"], "level-5": ["Úroveň 5","Level 5"], "level-10": ["Úroveň 10","Level 10"],
};
export function ArenaPublicProfile({ slug, locale, onReaction, hideAchievements = false }: { slug: string; locale: Locale; onReaction: () => void; hideAchievements?: boolean }) {
  const t = getSocialText(locale), cs = locale === "cs";
  const [state, setState] = useState<State>({ kind: "loading" });
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const [encounter, setEncounter] = useState<{ kind: ReactionKind; seq: number } | null>(null);
  const lock = useRef(false), alive = useRef(false), seq = useRef(0);
  const base = "/api/verejny-profil/" + encodeURIComponent(slug);
  useEffect(() => {
    const abort = new AbortController();
    alive.current = true;
    fetch(base, { signal: abort.signal, cache: "no-store" }).then(async response => {
      if (!response.ok) throw new Error("unavailable");
      const data = await response.json() as ProfileData;
      if (!abort.signal.aborted) setState({ kind: "ready", data });
    }).catch(() => { if (!abort.signal.aborted) setState({ kind: "unavailable" }); });
    return () => { alive.current = false; abort.abort(); };
  }, [base]);
  useEffect(() => {
    if (!encounter) return;
    const timeout = window.setTimeout(() => setEncounter(null), 2400);
    return () => window.clearTimeout(timeout);
  }, [encounter]);
  async function react(kind: ReactionKind) {
    if (state.kind !== "ready" || !state.data.viewer.canReact || lock.current) return;
    lock.current = true; setBusy(true); setNote("");
    try {
      const response = await fetch(base + "/reakce", { method: "POST", cache: "no-store", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind }) });
      const reply = await response.json();
      if (!alive.current) return;
      if (!response.ok) {
        setNote(cs ? "Reakci se nepodařilo uložit." : "Could not save reaction.");
        if (response.status === 404) setState({ kind: "unavailable" });
        return;
      }
      setState(current => {
        if (current.kind !== "ready") return current;
        const mine = new Set(current.data.viewer.myReactions);
        if (reply.active) mine.add(kind); else mine.delete(kind);
        return { kind: "ready", data: { ...current.data, reactions: reply.reactions, viewer: { ...current.data.viewer, myReactions: [...mine] } } };
      });
      if (reply.active === true) { setEncounter({ kind, seq: ++seq.current }); onReaction(); }
    } catch { if (alive.current) setNote(cs ? "Reakci se nepodařilo uložit." : "Could not save reaction."); }
    finally { lock.current = false; if (alive.current) setBusy(false); }
  }
  if (state.kind === "loading") return <p className="arena-inspector-note" role="status">{cs ? "Načítám veřejný profil…" : "Loading public profile…"}</p>;
  if (state.kind === "unavailable") return <p className="arena-inspector-note" role="status">{cs ? "Veřejný profil není dostupný." : "Public profile unavailable."}</p>;
  const { profile, reactions, viewer } = state.data;
  return <section className="arena-public-profile">
    {!hideAchievements && profile.achievements !== undefined && <ArenaAchievementGrid locale={locale} achievements={profile.achievements} total={profile.achievementTotal}/>}
    {reactions && <div>
      <h3>{t.reactionsTitle}</h3>
      <div className="arena-toolbar">
        {REACTION_KINDS.map(kind => <button key={kind} type="button" className="arena-control" disabled={busy || !viewer.canReact} aria-pressed={viewer.myReactions.includes(kind)} onClick={() => void react(kind)}>
          <span aria-hidden="true">{SYMBOLS[kind]}</span> {t.reactionNames[kind]} · {reactions[kind]}
        </button>)}
      </div>
      {encounter && <CompanionEncounter key={encounter.seq} target={profile.avatar} custom={profile.custom} frame={profile.frame} kind={encounter.kind} label={t.reactionNames[encounter.kind]}/>}
      {note && <p role="status">{note}</p>}
    </div>}
    <Link className="arena-control arena-profile-link" href={`/${locale}/hrac/${encodeURIComponent(slug)}`}>{cs ? "Veřejný profil" : "Public profile"} ↗</Link>
  </section>;
}

type Achievement = { id: string; icon: string };
export function ArenaAchievementGrid({ locale, achievements, total }: { locale: Locale; achievements: Achievement[]; total?: number }) {
  const cs = locale === "cs", t = getSocialText(locale);
  return <div>
    <h3>{t.achievements} ({achievements.length}/{total ?? achievements.length})</h3>
    <div className="arena-achievements">{achievements.map(a => <div key={a.id} className="arena-achievement">
      <span aria-hidden="true">{a.icon}</span><small>{TITLES[a.id]?.[cs ? 0 : 1] ?? a.id}</small>
    </div>)}</div>
    {achievements.length === 0 && <p className="arena-inspector-note">{cs ? "Zatím žádné splněné úspěchy." : "No completed achievements yet."}</p>}
  </div>;
}

export function ArenaOwnAchievements({ locale }: { locale: Locale }) {
  const cs = locale === "cs";
  const [data, setData] = useState<{ achievements: Achievement[]; achievementTotal: number } | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const abort = new AbortController();
    fetch("/api/zebricky/vlastni-uspechy", { signal: abort.signal, cache: "no-store" }).then(async res => {
      if (!res.ok) throw new Error("achievements");
      const value = await res.json();
      if (!Array.isArray(value.achievements)) throw new Error("achievements");
      if (!abort.signal.aborted) setData(value);
    }).catch(() => { if (!abort.signal.aborted) setFailed(true); });
    return () => abort.abort();
  }, []);
  return <section className="arena-public-profile">
    <p className="arena-kicker">{cs ? "Moje soukromá vitrína" : "My private trophy collection"}</p>
    {data ? <ArenaAchievementGrid locale={locale} achievements={data.achievements} total={data.achievementTotal}/> :
      <p role="status">{failed ? (cs ? "Úspěchy nejsou dostupné." : "Achievements unavailable.") : (cs ? "Načítám úspěchy…" : "Loading achievements…")}</p>}
  </section>;
}
