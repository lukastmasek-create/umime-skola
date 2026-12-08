"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Locale } from "@/i18n/config";
import { getSocialText } from "@/i18n/social";

type Row = { weekKey: string; startsAt: string; endsAt: string; tier: number; rank: number; size: number; xp: number };
type State = { kind: "loading" } | { kind: "error" } | { kind: "ready"; rows: Row[] };

function History({ locale }: { locale: Locale }) {
  const cs = locale === "cs", t = getSocialText(locale);
  const [state, setState] = useState<State>({ kind: "loading" });
  const [attempt, setAttempt] = useState(0);
  const retryRef = useRef<HTMLButtonElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const focusResults = useRef(false);
  useLayoutEffect(() => {
    if (state.kind !== "ready" || !focusResults.current) return;
    focusResults.current = false;
    if (document.activeElement === document.body) resultsRef.current?.focus({ preventScroll: true });
  }, [state]);
  useEffect(() => {
    const abort = new AbortController();
    fetch("/api/liga?history=1", { signal: abort.signal, cache: "no-store" }).then(async res => {
      if (!res.ok) throw new Error("history");
      const data = await res.json();
      if (!Array.isArray(data.history)) throw new Error("history");
      if (!abort.signal.aborted) {
        focusResults.current = !!retryRef.current && retryRef.current === document.activeElement;
        setState({ kind: "ready", rows: data.history });
      }
    }).catch(() => { if (!abort.signal.aborted) setState({ kind: "error" }); });
    return () => abort.abort();
  }, [attempt]);
  const format = (iso: string) => new Date(iso).toLocaleDateString(locale, { dateStyle: "medium", timeZone: "UTC" });
  return <div className="arena-history">
    <p className="arena-inspector-note">{cs ? "Pořadí se počítá z dochovaných ligových záznamů a ověřených XP. Nejde o neměnný archiv turnajů." : "These standings are reconstructed from retained league membership and verified XP, not immutable tournament archives."}</p>
    {state.kind !== "ready" && <div>
      <p role="status">{state.kind === "loading"
        ? (cs ? "Načítám historii…" : "Loading history…")
        : (cs ? "Historie není dostupná." : "History unavailable.")}</p>
      {(attempt > 0 || state.kind === "error") && <button
        ref={retryRef}
        type="button"
        className="arena-control arena-history-retry"
        aria-disabled={state.kind === "loading" || undefined}
        onClick={() => {
          if (state.kind !== "error") return;
          setState({ kind: "loading" });
          setAttempt(n => n + 1);
        }}
      >{cs ? "Zkusit znovu" : "Retry"}</button>}
    </div>}
    {state.kind === "ready" && <div ref={resultsRef} className="arena-history-results" role="region" aria-label={cs ? "Historie mých lig" : "My league history"} tabIndex={-1}>
      {state.rows.length ? <ol className="arena-history-list">{state.rows.map(row => <li key={row.weekKey}>
      <div><small>{format(row.startsAt)} – {format(new Date(new Date(row.endsAt).getTime() - 1).toISOString())} UTC</small><strong>{t.tiers[row.tier] ?? t.league}</strong></div>
      <span>#{row.rank} / {row.size}</span><b>{row.xp} XP</b>
    </li>)}</ol> : <p>{cs ? "Zatím nemáš žádné ukončené ligové týdny." : "You have no completed league weeks yet."}</p>}
    </div>}
  </div>;
}
export function LeaderboardLeagueHistory({ locale }: { locale: Locale }) {
  const [open, setOpen] = useState(false);
  return <div className="arena-history-wrap">
    <button type="button" className="arena-control" aria-expanded={open} onClick={() => setOpen(v => !v)}>{locale === "cs" ? "Historie mých lig" : "My league history"}</button>
    {open && <History locale={locale}/>}
  </div>;
}
