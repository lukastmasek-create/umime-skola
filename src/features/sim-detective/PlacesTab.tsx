"use client";

import { useState } from "react";
import type { TabProps } from "./MysteryView";
import { discover } from "./progress";
import { T } from "./text";
import { btn, btnSmall, card, tag } from "./ui";

export function EvidenceList({ m, ids }: { m: TabProps["m"]; ids: string[] }) {
  if (ids.length === 0) return <p className="text-sm text-[var(--faint)]">{T.places.noEvidence}</p>;
  return (
    <ul className="grid gap-2">
      {ids.map((id) => {
        const e = m.evidence.find((x) => x.id === id);
        if (!e) return null;
        return (
          <li key={id} className="rounded-lg border-l-4 border-[var(--brand-500)] bg-[var(--surface-muted)] px-3 py-2 text-sm">
            <p className="font-bold">{e.title}</p>
            <p className="mt-1 leading-relaxed text-[var(--muted)]">{e.text}</p>
          </li>
        );
      })}
    </ul>
  );
}

export function PlacesTab({ m, progress, update, notify }: TabProps) {
  const [placeId, setPlaceId] = useState(m.places[0].id);
  const place = m.places.find((p) => p.id === placeId) ?? m.places[0];

  const inspect = (spotId: string) => {
    const spot = place.spots.find((s) => s.id === spotId);
    if (!spot) return;
    const key = `${place.id}/${spot.id}`;
    const isNew = !!spot.evidenceId && !progress.evidence.includes(spot.evidenceId);
    update((p) => {
      const withSpot = p.inspected.includes(key) ? p : { ...p, inspected: [...p.inspected, key] };
      return spot.evidenceId ? discover(m, withSpot, { evidence: [spot.evidenceId] }) : withSpot;
    });
    if (isNew) notify(`${T.places.foundEvidence}: ${m.evidence.find((e) => e.id === spot.evidenceId)?.title}`);
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
      <section className={card}>
        <h3 className="mb-3 text-lg font-bold">{T.places.pick}</h3>
        <div className="flex flex-wrap gap-2" role="group" aria-label={T.places.pick}>
          {m.places.map((p) => (
            <button key={p.id} type="button" aria-pressed={p.id === place.id} onClick={() => setPlaceId(p.id)} className={`${btn} ${p.id === place.id ? "!bg-[var(--brand-100)]" : ""}`}>
              {p.name}
              {p.id === m.crime.placeId && <span className="ml-2 text-[11px] font-normal text-[var(--faint)]">({T.places.crimeScene})</span>}
            </button>
          ))}
        </div>
        <p className="mt-4 leading-relaxed text-[var(--muted)]">{place.intro}</p>
        <ul className="mt-4 grid gap-3">
          {place.spots.map((s) => {
            const done = progress.inspected.includes(`${place.id}/${s.id}`);
            return (
              <li key={s.id} className="rounded-xl border-2 border-[var(--border-soft)] p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold">{s.label}</span>
                  <button type="button" className={btnSmall} onClick={() => inspect(s.id)} aria-label={`${done ? T.places.inspected : T.places.inspect}: ${s.label}`}>
                    {done ? T.places.inspected : T.places.inspect}
                  </button>
                </div>
                {done && (
                  <p className="mt-2 text-sm leading-relaxed">
                    {s.note}
                    {s.evidenceId && (
                      <span className={`${tag} ml-2`}>{T.places.foundEvidence}: {m.evidence.find((e) => e.id === s.evidenceId)?.title}</span>
                    )}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      </section>
      <section className={card}>
        <h3 className="mb-3 text-lg font-bold">{T.places.evidenceBox}</h3>
        <EvidenceList m={m} ids={progress.evidence} />
      </section>
    </div>
  );
}
