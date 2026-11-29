"use client";

import { useId, useState } from "react";
import { fmt } from "../format";
import type { ParamDef } from "../types";
import { T } from "../text";

const decimals = (step: number) => {
  const s = String(step);
  const i = s.indexOf(".");
  return i < 0 ? 0 : s.length - i - 1;
};

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-blue)]";

export function ParamControl({ def, value, onChange }: { def: ParamDef; value: number; onChange: (v: number) => void }) {
  const id = useId();
  const [draft, setDraft] = useState<string | null>(null);
  const digits = decimals(def.step);

  if (def.choices) {
    const ch = def.choices;
    return (
      <fieldset className="min-w-0">
        <legend className="text-sm font-semibold text-[var(--foreground)]">{def.label}</legend>
        {ch.length <= 3 ? (
          <div className="mt-1 flex flex-wrap gap-2">
            {ch.map((c) => (
              <label
                key={c.value}
                className={`cursor-pointer rounded-md border-2 px-2.5 py-1 text-sm has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--accent-blue)] ${
                  c.value === value ? "border-[var(--edge)] bg-[var(--accent-yellow)] font-bold text-[#16132b]" : "border-[var(--grid-edge,rgba(120,120,140,0.5))] bg-[var(--surface)] text-[var(--foreground)]"
                }`}
              >
                <input type="radio" name={id} className="sr-only" checked={c.value === value} onChange={() => onChange(c.value)} />
                {c.label}
              </label>
            ))}
          </div>
        ) : (
          <select
            aria-label={def.label}
            value={value}
            onChange={(e) => onChange(Number(e.target.value))}
            className={`mt-1 w-full rounded-md border-2 border-[var(--edge)] bg-[var(--surface)] px-2 py-1.5 text-sm text-[var(--foreground)] ${focus}`}
          >
            {ch.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        )}
        {!def.live && <p className="mt-1 text-xs text-[var(--muted)]">{T.ui.paramsChanged}</p>}
      </fieldset>
    );
  }

  const commit = () => {
    if (draft !== null) {
      const n = Number(draft.replace(",", ".").replace("−", "-"));
      if (Number.isFinite(n)) onChange(n);
    }
    setDraft(null);
  };

  return (
    <div className="min-w-0">
      <label htmlFor={id} className="text-sm font-semibold text-[var(--foreground)]">
        {def.label}
      </label>
      <div className="mt-1 flex items-center gap-2">
        <input
          id={id}
          type="range"
          min={def.min}
          max={def.max}
          step={def.step}
          value={value}
          aria-valuetext={`${fmt(value, digits)} ${def.unit}`.trim()}
          onChange={(e) => onChange(Number(e.target.value))}
          className={`h-8 min-w-0 flex-1 cursor-pointer accent-[var(--accent-500)] ${focus}`}
        />
        <div className="flex shrink-0 items-center gap-1">
          <input
            type="text"
            inputMode="decimal"
            aria-label={`${def.label}, číselná hodnota`}
            value={draft ?? fmt(value, digits)}
            onFocus={(e) => e.currentTarget.select()}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => {
              if (e.key === "Enter") commit();
              if (e.key === "Escape") setDraft(null);
            }}
            className={`w-[4.6rem] rounded-md border-2 border-[var(--edge)] bg-[var(--surface)] px-1.5 py-1 text-right text-sm tabular-nums text-[var(--foreground)] ${focus}`}
          />
          {def.unit && <span className="w-12 text-xs text-[var(--muted)]">{def.unit}</span>}
        </div>
      </div>
      <p className="mt-0.5 text-xs text-[var(--muted)]">
        {def.hint ? `${def.hint} · ` : ""}
        {def.live ? T.ui.liveParam : T.ui.paramsChanged}
      </p>
    </div>
  );
}
