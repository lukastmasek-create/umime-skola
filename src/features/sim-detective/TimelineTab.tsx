"use client";

import { useMemo, useState } from "react";
import { findConflicts, fmtTime } from "./logic";
import type { TabProps } from "./MysteryView";
import { placeName, suspectName } from "./progress";
import { T } from "./text";
import { btn, card, tag } from "./ui";

export function TimelineTab({ m, progress }: TabProps) {
  const [checked, setChecked] = useState(false);
  const shown = useMemo(() => m.statements.filter((s) => progress.statements.includes(s.id)).sort((a, b) => a.from - b.from || a.to - b.to), [m, progress.statements]);
  const conflicts = useMemo(() => findConflicts(shown), [shown]);
  const inConflict = new Set(checked ? conflicts.flatMap((c) => [c.a.id, c.b.id]) : []);

  const rows = m.suspects.filter((s) => shown.some((x) => x.suspectId === s.id));
  const lo = Math.min(m.crime.from, ...shown.map((s) => s.from)) - 5;
  const hi = Math.max(m.crime.to, ...shown.map((s) => s.to)) + 5;
  const pct = (v: number) => ((v - lo) / (hi - lo)) * 100;

  return (
    <section className={card}>
      <h3 className="text-lg font-bold">{T.timeline.title}</h3>
      <p className="mt-1 max-w-3xl text-sm text-[var(--muted)]">{T.timeline.lead}</p>

      {shown.length === 0 ? (
        <p className="mt-4 text-sm text-[var(--faint)]">{T.timeline.empty}</p>
      ) : (
        <>
          <div className="mt-4 overflow-x-auto" aria-hidden>
            <div className="relative min-w-[520px]">
              <div
                className="absolute inset-y-0 rounded bg-[var(--accent-yellow)]/20"
                style={{ left: `${pct(m.crime.from)}%`, width: `${pct(m.crime.to) - pct(m.crime.from)}%` }}
                title={T.timeline.crimeWindow}
              />
              {rows.map((s) => (
                <div key={s.id} className="relative mb-1 h-9 border-b border-[var(--border-soft)]">
                  <span className="absolute left-1 top-0 z-10 text-[11px] font-bold text-[var(--muted)]">{s.name}</span>
                  {shown
                    .filter((x) => x.suspectId === s.id)
                    .map((x) => (
                      <div
                        key={x.id}
                        className={`absolute bottom-1 h-4 rounded-sm border text-[10px] leading-4 ${x.verified ? "border-[var(--brand-500)] bg-[var(--brand-500)] text-white" : "border-dashed border-[var(--faint)] bg-[var(--surface-muted)] text-[var(--muted)]"} ${inConflict.has(x.id) ? "!border-[var(--danger)] !border-2 ring-2 ring-[var(--danger)]" : ""}`}
                        style={{ left: `${pct(x.from)}%`, width: `${Math.max(1.5, pct(x.to) - pct(x.from))}%` }}
                        title={`${fmtTime(x.from)}–${fmtTime(x.to)} ${placeName(m, x.placeId)}`}
                      >
                        <span className="block overflow-hidden whitespace-nowrap px-1">{placeName(m, x.placeId)}</span>
                      </div>
                    ))}
                </div>
              ))}
              <div className="mt-1 flex justify-between text-[10px] text-[var(--faint)]">
                <span>{fmtTime(lo)}</span>
                <span>{T.timeline.crimeWindow}: {fmtTime(m.crime.from)}–{fmtTime(m.crime.to)}</span>
                <span>{fmtTime(hi)}</span>
              </div>
            </div>
          </div>

          <ol className="mt-4 grid gap-2">
            {shown.map((s) => (
              <li
                key={s.id}
                className={`rounded-lg border-l-4 bg-[var(--surface-muted)] px-3 py-2 text-sm ${inConflict.has(s.id) ? "border-[var(--danger)]" : s.verified ? "border-[var(--brand-500)]" : "border-[var(--border-soft)]"}`}
              >
                <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="font-bold tabular-nums">
                    {fmtTime(s.from)}–{fmtTime(s.to)}
                  </span>
                  <span className="font-semibold">{suspectName(m, s.suspectId)}</span>
                  <span className="text-[var(--muted)]">
                    {T.timeline.where}: {placeName(m, s.placeId)}
                  </span>
                  <span className={tag}>{s.verified ? T.timeline.verified : T.timeline.claimed}</span>
                </p>
                <p className="mt-1 leading-relaxed">
                  „{s.text}“ <span className="text-xs text-[var(--faint)]">({s.source})</span>
                </p>
              </li>
            ))}
          </ol>

          <div className="mt-5">
            <button type="button" className={btn} onClick={() => setChecked(true)}>
              {T.timeline.checkButton}
            </button>
            <p className="mt-1 text-xs text-[var(--faint)]">{T.timeline.checkHint}</p>
            {checked && (
              <ul className="mt-3 grid gap-2" aria-live="polite">
                {conflicts.length === 0 && <li className="text-sm text-[var(--muted)]">{T.timeline.noConflicts}</li>}
                {conflicts.map((c) => {
                  const who = suspectName(m, c.a.suspectId);
                  const from = Math.max(c.a.from, c.b.from);
                  const to = Math.min(c.a.to, c.b.to);
                  return (
                    <li key={`${c.a.id}-${c.b.id}`} className="rounded-lg border-l-4 border-[var(--danger)] bg-[var(--surface-muted)] px-3 py-2 text-sm leading-relaxed">
                      {c.kind === "lie" ? T.timeline.lie(who, fmtTime(from), fmtTime(to), c.minutes) : T.timeline.dispute(who, c.minutes)}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </>
      )}
    </section>
  );
}
