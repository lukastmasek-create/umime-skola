"use client";

import { ELEMENTS, type Element, type ElementCategory } from "./elements";
import { T } from "./text";

const TINT: Record<ElementCategory, string> = {
  nekov: "rgba(61,220,132,0.22)",
  polokov: "rgba(45,190,200,0.22)",
  kov: "rgba(90,140,255,0.22)",
  prechodny: "rgba(255,160,60,0.22)",
  vzacny: "rgba(190,110,255,0.22)",
};

export function PeriodicTable({ onAdd, onInspect, active }: { onAdd: (el: Element) => void; onInspect: (el: Element) => void; active: string }) {
  return (
    <div className="overflow-x-auto pb-1" role="group" aria-label={T.tableLabel}>
      <div
        className="grid gap-[3px]"
        style={{ gridTemplateColumns: "repeat(18, minmax(34px, 1fr))", gridTemplateRows: "repeat(6, auto)", minWidth: 680 }}
      >
        {ELEMENTS.map((el) => (
          <button
            key={el.symbol}
            type="button"
            onClick={() => onAdd(el)}
            onMouseEnter={() => onInspect(el)}
            onFocus={() => onInspect(el)}
            aria-label={T.addAtom(el.name, el.symbol)}
            style={{ gridColumn: el.group, gridRow: el.period, background: TINT[el.category], outlineColor: el.color }}
            className={`flex min-h-[40px] flex-col items-center justify-center rounded-md border px-0.5 py-0.5 leading-none transition hover:brightness-125 focus-visible:outline focus-visible:outline-2 ${
              active === el.symbol ? "border-[var(--edge)] ring-2 ring-[#4da3ff]" : "border-[var(--edge)]/50"
            }`}
          >
            <span className="text-[9px] opacity-70">{el.z}</span>
            <span className="text-sm font-extrabold">{el.symbol}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
