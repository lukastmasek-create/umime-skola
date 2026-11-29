"use client";

import { useState } from "react";
import { PILLARS, evaluateAccusation, type Accusation, type Verdict } from "./logic";
import type { TabProps } from "./MysteryView";
import { accuseMessages, T } from "./text";
import { btn, btnPrimary, card } from "./ui";

const NONE = "__accident";

export function AccuseTab({ m, progress, update }: TabProps) {
  const [suspect, setSuspect] = useState<string | null>(null);
  const [motive, setMotive] = useState<string | null>(null);
  const [picked, setPicked] = useState<string[]>([]);
  const [verdict, setVerdict] = useState<{ v: Verdict; acc: Accusation } | null>(null);
  const [error, setError] = useState("");

  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  const submit = () => {
    if (suspect === null) return setError(T.accuse.needSuspect);
    if (suspect !== NONE && motive === null) return setError(T.accuse.needMotive);
    if (picked.length === 0) return setError(T.accuse.needEvidence);
    setError("");
    const acc: Accusation = { suspectId: suspect === NONE ? null : suspect, motiveId: suspect === NONE ? null : motive, evidenceIds: picked };
    const v = evaluateAccusation(m, acc, { evidence: progress.evidence, statements: progress.statements }, accuseMessages);
    setVerdict({ v, acc });
    update((p) => (!p.best || v.stars > p.best.stars ? { ...p, best: { grade: v.grade, stars: v.stars } } : p));
  };

  if (verdict) {
    const { v, acc } = verdict;
    const g = T.accuse.grades[v.grade];
    const techniques = [...new Set(v.issues.map((i) => i.technique))];
    const solved = v.grade !== "D";
    return (
      <section className={card} aria-live="polite">
        <h3 className="text-xl font-bold">
          {T.accuse.resultTitle}: {g.title}
          <span className="ml-3 text-base text-[var(--accent-yellow)]" aria-label={T.stars(v.stars)}>
            <span aria-hidden>{"★".repeat(v.stars)}{"☆".repeat(3 - v.stars)}</span>
          </span>
        </h3>
        <p className="mt-2 max-w-3xl leading-relaxed">{g.text}</p>

        {acc.suspectId !== null && (
          <div className="mt-4">
            <h4 className="font-bold">{T.accuse.pillarsTitle}</h4>
            <ul className="mt-2 grid gap-2 sm:grid-cols-3">
              {PILLARS.map((p) => (
                <li key={p} className={`rounded-lg border-2 px-3 py-2 text-sm ${v.pillars[p] ? "border-[var(--accent-green)]" : "border-[var(--danger)]"}`}>
                  <p className="font-bold">{T.pillars[p].name}</p>
                  <p className="text-xs text-[var(--muted)]">{T.pillars[p].desc}</p>
                  <p className="mt-1 font-semibold">{v.pillars[p] ? `${T.accuse.pillarProven}: ${m.evidence.find((e) => e.id === v.pillars[p])?.title}` : T.accuse.pillarMissing}</p>
                </li>
              ))}
            </ul>
            {v.culpritCorrect && <p className="mt-2 text-sm font-semibold">{v.motiveCorrect ? T.accuse.motiveCorrect : T.accuse.motiveWrong}</p>}
          </div>
        )}

        {v.issues.length > 0 && (
          <div className="mt-4">
            <h4 className="font-bold">{T.accuse.issuesTitle}</h4>
            <ul className="mt-2 grid gap-2">
              {v.issues.map((i, k) => (
                <li key={k} className={`rounded-lg border-l-4 bg-[var(--surface-muted)] px-3 py-2 text-sm leading-relaxed ${i.severity === "mistake" ? "border-[var(--danger)]" : "border-[var(--accent-yellow)]"}`}>
                  <span className="mr-2 text-xs font-bold uppercase tracking-wide text-[var(--faint)]">
                    {i.severity === "mistake" ? T.accuse.mistake : T.accuse.tip} · {T.techniques[i.technique].name}
                  </span>
                  {i.text}
                </li>
              ))}
            </ul>
          </div>
        )}

        {techniques.length > 0 && (
          <div className="mt-4">
            <h4 className="font-bold">{T.techniqueTitle}</h4>
            <dl className="mt-2 grid gap-2 sm:grid-cols-2">
              {techniques.map((t) => (
                <div key={t} className="rounded-lg bg-[var(--surface-muted)] px-3 py-2 text-sm">
                  <dt className="font-bold">{T.techniques[t].name}</dt>
                  <dd className="mt-1 leading-relaxed text-[var(--muted)]">{T.techniques[t].text}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}

        {acc.suspectId !== null && !v.culpritCorrect && (
          <p className="mt-4 rounded-lg bg-[var(--surface-muted)] px-3 py-2 text-sm leading-relaxed">
            <strong>{T.accuse.whyNot}:</strong> {m.wrong[acc.suspectId]}
          </p>
        )}
        {acc.suspectId === null && (
          <p className="mt-4 rounded-lg bg-[var(--surface-muted)] px-3 py-2 text-sm leading-relaxed">{m.wrong.accident}</p>
        )}

        {solved && (
          <div className="mt-4 rounded-xl border-2 border-[var(--accent-green)] p-4">
            <h4 className="font-bold">{T.accuse.explainTitle}</h4>
            <p className="mt-2 leading-relaxed">{m.epilogue}</p>
            <ul className="mt-3 grid gap-1 text-sm text-[var(--muted)]">
              {m.suspects
                .filter((s) => s.id !== m.solution.culpritId)
                .map((s) => (
                  <li key={s.id}>
                    <strong>{s.name}:</strong> {m.wrong[s.id]}
                  </li>
                ))}
            </ul>
          </div>
        )}

        <button type="button" className={`${btn} mt-5`} onClick={() => setVerdict(null)}>
          {T.accuse.again}
        </button>
      </section>
    );
  }

  return (
    <section className={card}>
      <h3 className="text-lg font-bold">{T.accuse.title}</h3>
      <p className="mt-1 max-w-3xl text-sm text-[var(--muted)]">{T.accuse.lead}</p>

      <fieldset className="mt-4">
        <legend className="font-bold">{T.accuse.whoLabel}</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {[...m.suspects.map((s) => ({ id: s.id, label: s.name, sub: s.role })), { id: NONE, label: T.accuse.accident, sub: "" }].map((s) => (
            <label key={s.id} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border-2 border-[var(--border-soft)] px-3 py-2 has-[:checked]:border-[var(--brand-500)] has-[:checked]:bg-[var(--brand-50)]">
              <input type="radio" name="suspect" value={s.id} checked={suspect === s.id} onChange={() => setSuspect(s.id)} className="size-4 accent-[var(--brand-500)]" />
              <span>
                <span className="block text-sm font-semibold">{s.label}</span>
                {s.sub && <span className="block text-xs text-[var(--faint)]">{s.sub}</span>}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {suspect !== NONE && (
        <fieldset className="mt-4">
          <legend className="font-bold">{T.accuse.motiveLabel}</legend>
          <div className="mt-2 grid gap-2">
            {m.motives.map((o) => (
              <label key={o.id} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border-2 border-[var(--border-soft)] px-3 py-2 has-[:checked]:border-[var(--brand-500)] has-[:checked]:bg-[var(--brand-50)]">
                <input type="radio" name="motive" value={o.id} checked={motive === o.id} onChange={() => setMotive(o.id)} className="size-4 accent-[var(--brand-500)]" />
                <span className="text-sm">{o.text}</span>
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <fieldset className="mt-4">
        <legend className="font-bold">{T.accuse.evidenceLabel}</legend>
        {progress.evidence.length === 0 ? (
          <p className="mt-2 text-sm text-[var(--faint)]">{T.accuse.noEvidence}</p>
        ) : (
          <div className="mt-2 grid gap-2">
            {progress.evidence.map((id) => {
              const e = m.evidence.find((x) => x.id === id);
              if (!e) return null;
              return (
                <label key={id} className="flex min-h-11 cursor-pointer items-start gap-3 rounded-xl border-2 border-[var(--border-soft)] px-3 py-2 has-[:checked]:border-[var(--brand-500)] has-[:checked]:bg-[var(--brand-50)]">
                  <input type="checkbox" checked={picked.includes(id)} onChange={() => toggle(id)} className="mt-1 size-4 accent-[var(--brand-500)]" />
                  <span>
                    <span className="block text-sm font-semibold">{e.title}</span>
                    <span className="block text-xs leading-relaxed text-[var(--muted)]">{e.text}</span>
                  </span>
                </label>
              );
            })}
          </div>
        )}
      </fieldset>

      {error && (
        <p role="alert" className="mt-3 text-sm font-semibold text-[var(--danger)]">
          {error}
        </p>
      )}
      <button type="button" className={`${btnPrimary} mt-4`} onClick={submit} disabled={progress.evidence.length === 0}>
        {T.accuse.submit}
      </button>
    </section>
  );
}
