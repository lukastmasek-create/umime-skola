"use client";

import { useEffect, useState } from "react";
import type { Locale } from "@/i18n/config";
import { getSocialText } from "@/i18n/social";

type Row = { weekKey: string; startsAt: string; endsAt: string; tier: number; rank: number; size: number; xp: number };
type State = { kind: "loading" } | { kind: "error" } | { kind: "ready"; rows: Row[] };

function History({ locale }: { locale: Locale }) {
  const cs = locale === "cs", t = getSocialText(locale);
  const [state, setState] = useState<State>({ kind: "loading" });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const abort = new AbortController();
    fetch("/api/liga?history=1", { signal: abort.signal, cache: "no-store" }).then(async res => {
      if (!res.ok) throw new Error("history");
      const data = await res.json();
      if (!Array.isArray(data.history)) throw new Error("history");
      if (!abort.signal.aborted) setState({ kind: "ready", rows: data.history });
    }).catch(() => { if (!abort.signal.aborted) setState({ kind: "error" }); });
    return () => abort.abort();
  }, [attempt]);
  const format = (iso: string) => new Date(iso).toLocaleDateString(locale, { dateStyle: "medium", timeZone: "UTC" });
  return <div className="arena-history">
    <p className="arena-inspector-note">{cs ? "Pořadí se počítá z dochovaných ligových záznamů a ověřených XP. Nejde o neměnný archiv turnajů." : "These standings are reconstructed from retained league membership and verified XP, not immutable tournament archives."}</p>
    {state.kind === "loading" && <p role="status">{cs ? "Načítám historii…" : "Loading history…"}</p>}
    {state.kind === "error" && <p role="status">{cs ? "Historie není dostupná." : "History unavailable."} <button type="button" className="arena-control" onClick={() => { setState({ kind: "loading" }); setAttempt(n => n + 1); }}>{cs ? "Zkusit znovu" : "Retry"}</button></p>}
    {state.kind === "ready" && (state.rows.length ? <ol className="arena-history-list">{state.rows.map(row => <li key={row.weekKey}>
      <div><small>{format(row.startsAt)} – {format(new Date(new Date(row.endsAt).getTime() - 1).toISOString())} UTC</small><strong>{t.tiers[row.tier] ?? t.league}</strong></div>
      <span>#{row.rank} / {row.size}</span><b>{row.xp} XP</b>
    </li>)}</ol> : <p>{cs ? "Zatím nemáš žádné ukončené ligové týdny." : "You have no completed league weeks yet."}</p>)}
  </div>;
}
export function LeaderboardLeagueHistory({ locale }: { locale: Locale }) {
  const [open, setOpen] = useState(false);
  return <div className="arena-history-wrap">
    <button type="button" className="arena-control" aria-expanded={open} onClick={() => setOpen(v => !v)}>{locale === "cs" ? "Historie mých lig" : "My league history"}</button>
    {open && <History locale={locale}/>}
  </div>;
}
