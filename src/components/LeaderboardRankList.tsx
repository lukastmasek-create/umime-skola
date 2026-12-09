"use client";

import { Avatar } from "@/components/Avatar";
import { RewardImage } from "@/components/RewardImage";
import type { StageEntry } from "@/components/LeaderboardStage3D";
import type { Locale } from "@/i18n/config";
import { TROPHIES } from "@/lib/rewards";

export function LeaderboardRankList({ entries, moves, highlightId, locale, onInspect }: {
  entries: StageEntry[];
  moves: Record<string, number>;
  highlightId?: string;
  locale: Locale;
  onInspect: (id: string) => void;
}) {
  const cs = locale === "cs";
  return <section className="arena-ranking" aria-label={cs ? "Pořadí hráčů" : "Player standings"}>
    <h2>{cs ? "Výsledky turnaje" : "Ranked standings"}</h2>
    <ol className="arena-ranking-list">
      {entries.map((entry, i) => <li key={entry.id} data-self={entry.id === highlightId || undefined} data-medal={i < 3 ? i + 1 : undefined}>
        <span className="arena-rank-number">
          {i < 3 && <RewardImage name={TROPHIES[i]} size={36}/>}
          <span>#{i + 1}</span>
        </span>
        <span className="arena-rank-avatar"><Avatar id={entry.avatar} frame={entry.frame} size={42}/></span>
        <button type="button" className="arena-rank-inspect" onClick={() => onInspect(entry.id)}>
          <span>{entry.name}</span>
          <small>{cs ? "Prohlédnout postavu" : "Inspect character"}</small>
        </button>
        <div className="arena-rank-meta">
          {entry.stars !== undefined && <span className="arena-row-stars" aria-label={entry.stars + "/3"}>{"★".repeat(Math.max(0, Math.min(3, entry.stars)))}</span>}
          {moves[entry.id] !== undefined && <span className="arena-row-movement" data-up={moves[entry.id] > 0} aria-label={(moves[entry.id] > 0 ? (cs ? "Postup " : "Up ") : (cs ? "Sestup " : "Down ")) + Math.abs(moves[entry.id])}>{moves[entry.id] > 0 ? "▲" : "▼"}{Math.abs(moves[entry.id])}</span>}
          <strong className="arena-rank-value">{entry.value}</strong>
        </div>
      </li>)}
    </ol>
  </section>;
}

/** Fallback for anonymous competitors or aggregate school rows, never a made-up player avatar. */
export function ArenaEmblemFallback({ entries }: { entries: StageEntry[] }) {
  return <div className="arena-emblem-fallback">
    {entries.slice(0, 3).map((entry, i) => <div key={entry.id} className="arena-emblem-card" data-medal={i + 1}>
      <RewardImage name={TROPHIES[i]} size={60}/>
      <strong>#{i + 1}</strong><span>{entry.name}</span><b>{entry.value}</b>
    </div>)}
  </div>;
}
