"use client";

import { useState } from "react";
import type { TabProps } from "./MysteryView";
import { discover } from "./progress";
import { T } from "./text";
import { btn, btnSmall, card, tag } from "./ui";
import type { Choice } from "./types";

interface Line {
  who: "you" | "them";
  text: string;
}

export function WitnessesTab({ m, progress, update, notify }: TabProps) {
  const [witnessId, setWitnessId] = useState(m.witnesses[0].id);
  const [nodeId, setNodeId] = useState("start");
  const [log, setLog] = useState<Record<string, Line[]>>({});
  const witness = m.witnesses.find((w) => w.id === witnessId) ?? m.witnesses[0];
  const node = witness.nodes[nodeId] ?? witness.nodes.start;
  const lines = log[witness.id] ?? [];

  const choose = (c: Choice) => {
    const newStatements = (c.reveals ?? []).filter((id) => !progress.statements.includes(id));
    const newEvidence = (c.gives ?? []).filter((id) => !progress.evidence.includes(id));
    if (newStatements.length || newEvidence.length) {
      update((p) => discover(m, p, { statements: c.reveals, evidence: c.gives }));
      const bits: string[] = [];
      if (newStatements.length) bits.push(`${T.witnesses.newStatements}: ${newStatements.map((id) => m.statements.find((s) => s.id === id)?.text).join(" ")}`);
      if (newEvidence.length) bits.push(`${T.witnesses.newEvidence}: ${newEvidence.map((id) => m.evidence.find((e) => e.id === id)?.title).join(", ")}`);
      notify(bits.join(" · "));
    }
    const next = c.next ?? "start";
    const reply = witness.nodes[next]?.say;
    setLog((l) => ({
      ...l,
      [witness.id]: [...(l[witness.id] ?? []), { who: "you", text: c.text }, ...(reply && next !== "start" ? [{ who: "them" as const, text: reply }] : [])],
    }));
    setNodeId(next);
  };

  const choices = node.choices.filter((c) => !c.requires || progress.evidence.includes(c.requires));
  const isHub = nodeId === "start";

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
      <section className={card}>
        <h3 className="mb-3 text-lg font-bold">{T.witnesses.pick}</h3>
        <ul className="grid gap-2">
          {m.witnesses.map((w) => (
            <li key={w.id}>
              <button
                type="button"
                aria-pressed={w.id === witness.id}
                onClick={() => {
                  setWitnessId(w.id);
                  setNodeId("start");
                }}
                className={`${btn} w-full !justify-start text-left ${w.id === witness.id ? "!bg-[var(--brand-100)]" : ""}`}
              >
                <span>
                  <span className="block">{w.name}</span>
                  <span className="block text-xs font-normal text-[var(--faint)]">{w.role}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>
      <section className={card} aria-live="polite">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-lg font-bold">{witness.name}</h3>
          <span className={tag}>{witness.suspectId ? T.witnesses.suspectTag : T.witnesses.witnessTag}</span>
        </div>
        <p className="mt-1 text-sm italic text-[var(--muted)]">{witness.intro}</p>
        {lines.length > 0 && (
          <ul className="mt-4 grid max-h-64 gap-2 overflow-y-auto pr-1" aria-label="Dosavadní rozhovor">
            {lines.slice(-8).map((l, i) => (
              <li key={i} className={`max-w-[92%] rounded-xl px-3 py-2 text-sm leading-relaxed ${l.who === "you" ? "ml-auto bg-[var(--brand-50)]" : "bg-[var(--surface-muted)]"}`}>
                <span className="mr-1 text-xs font-bold text-[var(--faint)]">{l.who === "you" ? "Ty" : witness.name}:</span>
                {l.text}
              </li>
            ))}
          </ul>
        )}
        {isHub && (
          <p className="mt-4 rounded-xl bg-[var(--surface-muted)] px-3 py-2 text-sm leading-relaxed">
            {lines.length === 0 ? node.say : T.witnesses.askNext}
          </p>
        )}
        <div className="mt-4 grid gap-2">
          {choices.map((c, i) => (
            <button key={i} type="button" className={`${btn} !justify-start text-left`} onClick={() => choose(c)}>
              {c.requires && <span className="mr-2 text-xs font-bold text-[var(--notice-text)]">{T.witnesses.showEvidence}:</span>}
              {c.text.replace(/^Ukázat /, "")}
            </button>
          ))}
          {!isHub && (
            <button type="button" className={btnSmall} onClick={() => setNodeId("start")}>
              {T.witnesses.back}
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
