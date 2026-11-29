"use client";

import { useEffect, useMemo, useRef, useState, type DragEvent } from "react";
import { PILLARS, checkLink, checkPlacement, fmtTime, itemTitle, type ItemKey, type LinkKind, type Slot } from "./logic";
import type { TabProps } from "./MysteryView";
import { placeName, suspectName } from "./progress";
import { linkMessages, pillarName, placementMessages, T } from "./text";
import { btn, btnSmall, card, select, tag } from "./ui";

const POOL = "pool";

export function BoardTab({ m, progress, update }: TabProps) {
  const items: ItemKey[] = useMemo(
    () => [...progress.evidence.map((id) => `e:${id}` as ItemKey), ...progress.statements.map((id) => `s:${id}` as ItemKey)],
    [progress.evidence, progress.statements],
  );
  const slots: Slot[] = useMemo(() => [...m.suspects.map((s) => `suspect:${s.id}` as Slot), ...PILLARS.map((p) => `pillar:${p}` as Slot)], [m.suspects]);

  const [linkFrom, setLinkFrom] = useState<ItemKey | null>(null);
  const [pending, setPending] = useState<{ a: ItemKey; b: ItemKey } | null>(null);
  const [checked, setChecked] = useState(false);
  const [dragOver, setDragOver] = useState<string | null>(null);

  const boardRef = useRef<HTMLDivElement>(null);
  const cards = useRef(new Map<string, HTMLElement>());
  const lines = useRef(new Map<string, SVGLineElement>());

  const placement = (k: ItemKey): string => (slots.includes(progress.placements[k] as Slot) ? progress.placements[k] : POOL);
  const links = progress.links.filter((l) => items.includes(l.a as ItemKey) && items.includes(l.b as ItemKey));

  // Provázky se kreslí přímo do SVG podle skutečných poloh karet; nedrží se ve stavu.
  useEffect(() => {
    const board = boardRef.current;
    if (!board) return;
    const draw = () => {
      const box = board.getBoundingClientRect();
      for (const l of links) {
        const line = lines.current.get(`${l.a}|${l.b}`);
        const ea = cards.current.get(l.a);
        const eb = cards.current.get(l.b);
        if (!line || !ea || !eb) continue;
        const ra = ea.getBoundingClientRect();
        const rb = eb.getBoundingClientRect();
        line.setAttribute("x1", String(ra.left - box.left + ra.width / 2));
        line.setAttribute("y1", String(ra.top - box.top + ra.height / 2));
        line.setAttribute("x2", String(rb.left - box.left + rb.width / 2));
        line.setAttribute("y2", String(rb.top - box.top + rb.height / 2));
      }
    };
    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(board);
    window.addEventListener("resize", draw);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", draw);
    };
  });

  const touch = () => setChecked(false);
  const place = (k: ItemKey, slot: string) => {
    touch();
    update((p) => {
      const next = { ...p.placements };
      if (slot === POOL) delete next[k];
      else next[k] = slot;
      return { ...p, placements: next };
    });
  };
  const addLink = (a: ItemKey, b: ItemKey, kind: LinkKind) => {
    touch();
    update((p) => (p.links.some((l) => (l.a === a && l.b === b) || (l.a === b && l.b === a)) ? { ...p, links: p.links.map((l) => ((l.a === a && l.b === b) || (l.a === b && l.b === a) ? { a, b, kind } : l)) } : { ...p, links: [...p.links, { a, b, kind }] }));
    setPending(null);
    setLinkFrom(null);
  };
  const removeLink = (a: string, b: string) => {
    touch();
    update((p) => ({ ...p, links: p.links.filter((l) => !(l.a === a && l.b === b)) }));
  };

  const onDrop = (e: DragEvent, slot: string) => {
    e.preventDefault();
    setDragOver(null);
    const k = e.dataTransfer.getData("text/plain") as ItemKey;
    if (items.includes(k)) place(k, slot);
  };
  const dropProps = (slot: string) => ({
    onDragOver: (e: DragEvent) => {
      e.preventDefault();
      setDragOver(slot);
    },
    onDragLeave: () => setDragOver((d) => (d === slot ? null : d)),
    onDrop: (e: DragEvent) => onDrop(e, slot),
  });

  const slotLabel = (s: Slot) => (s.startsWith("suspect:") ? suspectName(m, s.slice(8)) : T.pillars[s.slice(7) as (typeof PILLARS)[number]].name);

  const renderCard = (k: ItemKey) => {
    const isEv = k.startsWith("e:");
    const st = !isEv ? m.statements.find((s) => s.id === k.slice(2)) : undefined;
    const current = placement(k);
    const isFrom = linkFrom === k;
    return (
      <li
        key={k}
        ref={(el) => {
          if (el) cards.current.set(k, el);
          else cards.current.delete(k);
        }}
        draggable
        onDragStart={(e) => {
          e.dataTransfer.setData("text/plain", k);
          e.dataTransfer.effectAllowed = "move";
        }}
        className={`cursor-grab rounded-lg border-2 bg-[var(--surface)] p-2 text-xs shadow-sm active:cursor-grabbing ${isFrom ? "border-[var(--accent-500)]" : "border-[var(--border-soft)]"}`}
      >
        <p className="flex items-center gap-2">
          <span className={tag}>{isEv ? T.board.cardEvidence : T.board.cardStatement}</span>
          {st && (
            <span className="tabular-nums text-[var(--faint)]">
              {fmtTime(st.from)}–{fmtTime(st.to)}
            </span>
          )}
        </p>
        <p className="mt-1 text-sm font-semibold leading-snug">{isEv ? itemTitle(m, k) : `${suspectName(m, st?.suspectId ?? "")}: ${placeName(m, st?.placeId ?? "")}`}</p>
        {st && <p className="mt-0.5 leading-snug text-[var(--muted)]">{st.text}</p>}
        <div className="mt-2 grid gap-1">
          <label className="grid gap-0.5">
            <span className="text-[11px] text-[var(--faint)]">{T.board.place}</span>
            <select className={select} value={current} onChange={(e) => place(k, e.target.value)}>
              <option value={POOL}>{T.board.noPlace}</option>
              {slots.map((s) => (
                <option key={s} value={s}>
                  {s.startsWith("suspect:") ? `${T.board.suspectSlot}: ` : `${T.board.pillarSlot}: `}
                  {slotLabel(s)}
                </option>
              ))}
            </select>
          </label>
          {linkFrom === null ? (
            <button type="button" className={btnSmall} onClick={() => setLinkFrom(k)}>
              {T.board.link}
            </button>
          ) : isFrom ? (
            <button type="button" className={btnSmall} onClick={() => setLinkFrom(null)}>
              {T.board.cancelLink}
            </button>
          ) : (
            <button type="button" className={`${btnSmall} !bg-[var(--brand-100)]`} onClick={() => setPending({ a: linkFrom, b: k })}>
              {T.board.linkTo}
            </button>
          )}
        </div>
      </li>
    );
  };

  const report = checked
    ? {
        placements: items
          .filter((k) => placement(k) !== POOL)
          .map((k) => ({ k, res: checkPlacement(m, k, placement(k) as Slot, placementMessages, (p) => pillarName(p)) })),
        links: links.map((l) => ({ l, res: checkLink(m, l.a as ItemKey, l.b as ItemKey, l.kind, linkMessages) })),
      }
    : null;

  if (items.length === 0) {
    return (
      <section className={card}>
        <h3 className="text-lg font-bold">{T.board.title}</h3>
        <p className="mt-2 text-sm text-[var(--faint)]">{T.board.empty}</p>
      </section>
    );
  }

  const pool = items.filter((k) => placement(k) === POOL);

  return (
    <section className={card}>
      <h3 className="text-lg font-bold">{T.board.title}</h3>
      <p className="mt-1 max-w-3xl text-sm text-[var(--muted)]">{T.board.lead}</p>

      {linkFrom && (
        <p role="status" className="mt-3 rounded-lg bg-[var(--brand-50)] px-3 py-2 text-sm">
          {T.board.linkingFrom(itemTitle(m, linkFrom))}
        </p>
      )}
      {pending && (
        <div role="group" aria-label={T.board.kindAsk} className="mt-3 flex flex-wrap items-center gap-2 rounded-lg border-2 border-[var(--accent-500)] px-3 py-2">
          <span className="text-sm font-semibold">{T.board.kindAsk}</span>
          <button type="button" className={btn} onClick={() => addLink(pending.a, pending.b, "contradicts")}>
            {T.board.contradicts}
          </button>
          <button type="button" className={btn} onClick={() => addLink(pending.a, pending.b, "supports")}>
            {T.board.supports}
          </button>
          <button type="button" className={btnSmall} onClick={() => setPending(null)}>
            {T.board.cancelLink}
          </button>
        </div>
      )}

      <div ref={boardRef} className="relative mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
        <div {...dropProps(POOL)} className={`rounded-xl border-2 border-dashed p-3 ${dragOver === POOL ? "border-[var(--brand-500)] bg-[var(--brand-50)]" : "border-[var(--border-soft)]"}`}>
          <h4 className="mb-2 text-sm font-bold">{T.board.pool}</h4>
          <ul className="grid gap-2">{pool.map(renderCard)}</ul>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {slots.map((s) => {
            const inSlot = items.filter((k) => placement(k) === s);
            return (
              <div
                key={s}
                {...dropProps(s)}
                role="group"
                aria-label={`${s.startsWith("suspect:") ? T.board.suspectSlot : T.board.pillarSlot}: ${slotLabel(s)}`}
                className={`min-h-24 rounded-xl border-2 p-3 ${dragOver === s ? "border-[var(--brand-500)] bg-[var(--brand-50)]" : "border-[var(--border-soft)]"}`}
              >
                <h4 className="text-sm font-bold">{slotLabel(s)}</h4>
                <p className="mb-2 text-[11px] text-[var(--faint)]">
                  {s.startsWith("suspect:") ? m.suspects.find((x) => x.id === s.slice(8))?.role : T.pillars[s.slice(7) as (typeof PILLARS)[number]].desc}
                </p>
                {inSlot.length === 0 ? <p className="text-xs text-[var(--faint)]">{T.board.drop}</p> : <ul className="grid gap-2">{inSlot.map(renderCard)}</ul>}
              </div>
            );
          })}
        </div>
        <svg className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" aria-hidden>
          {links.map((l) => (
            <line
              key={`${l.a}|${l.b}`}
              ref={(el) => {
                if (el) lines.current.set(`${l.a}|${l.b}`, el);
                else lines.current.delete(`${l.a}|${l.b}`);
              }}
              stroke={l.kind === "contradicts" ? "var(--danger)" : "var(--accent-green)"}
              strokeWidth={3}
              strokeDasharray={l.kind === "contradicts" ? "7 5" : undefined}
              strokeLinecap="round"
              opacity={0.85}
            />
          ))}
        </svg>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <div>
          <h4 className="font-bold">{T.board.links}</h4>
          {links.length === 0 ? (
            <p className="mt-1 text-sm text-[var(--faint)]">{T.board.noLinks}</p>
          ) : (
            <ul className="mt-2 grid gap-2">
              {links.map((l) => (
                <li key={`${l.a}|${l.b}`} className="flex items-center justify-between gap-2 rounded-lg bg-[var(--surface-muted)] px-3 py-2 text-xs">
                  <span className="leading-snug">
                    <strong>{itemTitle(m, l.a as ItemKey)}</strong>
                    <span className={l.kind === "contradicts" ? " text-[var(--danger)]" : " text-[var(--accent-green)]"}> {l.kind === "contradicts" ? T.board.contradicts : T.board.supports} </span>
                    <strong>{itemTitle(m, l.b as ItemKey)}</strong>
                  </span>
                  <button type="button" className={btnSmall} onClick={() => removeLink(l.a, l.b)} aria-label={T.board.removeLink}>
                    {T.board.removeLink}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div>
          <button type="button" className={btn} onClick={() => setChecked(true)}>
            {T.board.check}
          </button>
          {report && (
            <div className="mt-3" aria-live="polite">
              <h4 className="font-bold">{T.board.checkResult}</h4>
              {report.placements.length === 0 && report.links.length === 0 ? (
                <p className="mt-1 text-sm text-[var(--faint)]">{T.board.nothingToCheck}</p>
              ) : (
                <ul className="mt-2 grid gap-2">
                  {report.placements.map(({ k, res }) => (
                    <li key={`p-${k}`} className={`rounded-lg border-l-4 bg-[var(--surface-muted)] px-3 py-2 text-xs leading-relaxed ${res.ok ? "border-[var(--accent-green)]" : "border-[var(--danger)]"}`}>
                      <strong>{res.ok ? T.board.ok : T.board.notOk}</strong> · {itemTitle(m, k)}: {res.text}
                    </li>
                  ))}
                  {report.links.map(({ l, res }) => (
                    <li key={`l-${l.a}|${l.b}`} className={`rounded-lg border-l-4 bg-[var(--surface-muted)] px-3 py-2 text-xs leading-relaxed ${res.ok ? "border-[var(--accent-green)]" : "border-[var(--danger)]"}`}>
                      <strong>{res.ok ? T.board.ok : T.board.notOk}</strong> · {T.board.linkTitle}: {res.text}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
