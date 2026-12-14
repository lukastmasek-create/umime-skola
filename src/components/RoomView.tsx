"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import Link from "next/link";
import { fill } from "@/i18n/profile";
import { getRoomEditorText, getRoomText } from "@/i18n/room";
import { ALL_FURNITURE, FURNITURE, ROOM_LAYOUT, ROOM_PERKS, ROOM_SLOT_POS, furnitureSprite, roomEndlessBonus, roomXpBonus, type FurnitureDef, type RoomState } from "@/lib/room";
import { Room3DView } from "@/components/Room3DView";
import { closeRoomDetail, getRoom3dText } from "@/i18n/room3d";
import { RoomBriefs, briefProgress, type RoomBrief } from "@/components/RoomBriefs";
import { roomBriefs } from "@/i18n/room-briefs";
import { RoomLanterns } from "@/components/RoomLanterns";
import { RoomHeading } from "@/components/RoomHeading";
import { RoomCardCollection } from "@/components/RoomCardCollection";
import { prefersReducedMotion } from "@/lib/motion";
import type { Locale } from "@/i18n/config";
import "./room-editor.css";

type Data = { loggedIn: true; points: number; day: string; room: RoomState; cards: Record<string, number> };

// Obrázek nábytku z Blenderu; když chybí, zobrazí se emoji.
function Piece({ id, className = "" }: { id: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  const def = ALL_FURNITURE.find((f) => f.id === id);
  if (failed) {
    return (
      <span aria-hidden className={`flex items-center justify-center ${className}`}>
        {def?.icon ?? "❔"}
      </span>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img loading="lazy" decoding="async" src={furnitureSprite(id)} alt="" aria-hidden draggable={false} onError={() => setFailed(true)} className={`pointer-events-none select-none object-contain ${className}`} />
  );
}

const poly = (pts: [number, number][]) => `polygon(${pts.map(([x, y]) => `${x}% ${y}%`).join(",")})`;

// Živý pokoj: za oknem plují mraky, dovnitř padá sluneční paprsek s tančícím prachem a lampa jemně pulzuje.
function RoomAmbient() {
  const beam = ROOM_LAYOUT.beam;
  const bx = Math.min(...beam.map((p) => p[0]));
  const bw = Math.max(...beam.map((p) => p[0])) - bx;
  const by = Math.min(...beam.map((p) => p[1]));
  const bh = Math.max(...beam.map((p) => p[1])) - by;
  const pane = ROOM_LAYOUT.pane;
  const px = Math.min(...pane.map((p) => p[0]));
  const pw = Math.max(...pane.map((p) => p[0])) - px;
  const py = Math.min(...pane.map((p) => p[1]));
  const ph = Math.max(...pane.map((p) => p[1])) - py;
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <div className="absolute inset-0" style={{ clipPath: poly(ROOM_LAYOUT.pane) }}>
        <div className="absolute overflow-hidden" style={{ left: `${px}%`, top: `${py}%`, width: `${pw}%`, height: `${ph}%`, background: "linear-gradient(180deg,#5db8ff 0%,#b8e6ff 100%)" }}>
          <span className="room-cloud absolute left-0 top-[12%] h-[34%] w-[38%]" />
          <span className="room-cloud absolute left-0 top-[48%] h-[28%] w-[30%]" style={{ animationDuration: "46s", animationDelay: "-22s" }} />
        </div>
      </div>
      <div className="room-beam absolute inset-0" style={{ clipPath: poly(beam) }} />
      <div className="absolute" style={{ left: `${bx}%`, top: `${by}%`, width: `${bw}%`, height: `${bh}%` }}>
        {Array.from({ length: 12 }, (_, i) => (
          <span key={i} className="room-mote absolute block h-[3px] w-[3px] rounded-full bg-[#fff6cf]" style={{ left: `${(i * 37) % 90 + 4}%`, top: `${(i * 53) % 70 + 15}%`, animationDelay: `${-i * 0.9}s`, animationDuration: `${7 + (i % 4)}s` }} />
        ))}
      </div>
      <span className="room-lamp absolute h-[16%] w-[11%] -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ left: `${ROOM_LAYOUT.lamp[0]}%`, top: `${ROOM_LAYOUT.lamp[1]}%` }} />
    </div>
  );
}

type LayoutAction =
  | { action: "place"; slot: number; id: string | null }
  | { action: "swap"; slot: number; id: string; otherId: string };
type Action = { action: "buy" | "use"; id: string } | LayoutAction;
type Feedback = { error: boolean; text: string };
type LayoutUndo = { action: LayoutAction; expected: RoomState["placed"] };

// Only offer a single inverse edit when it would restore exactly the previous layout.
// Never post a whole replacement room: the server validates ownership and the current slots.
function inverseLayout(action: LayoutAction, before: RoomState["placed"], after: RoomState["placed"]): LayoutAction | undefined {
  const { id, slot } = action;
  const from = id === null ? -1 : before.indexOf(id);
  const restored = [...after];
  if (restored.length !== before.length || restored[slot] !== id || (from >= 0 && restored[from] !== before[slot])) return;
  restored[slot] = before[slot];
  if (from >= 0) restored[from] = id;
  if (before.some((value, i) => value !== restored[i])) return;
  if (action.action === "swap") return { ...action, slot: from };
  if (from >= 0) return { action: "place", slot: from, id };
  return { action: "place", slot, id: before[slot] };
}
type RoomTab = "room" | "cards";
type Shelf = "mine" | "shop";

function benefits(item: FurnitureDef, locale: Locale) {
  const t = getRoom3dText(locale);
  const p = ROOM_PERKS[item.id];
  if (!p) return getRoomEditorText(locale).decoration;
  return [
    p.daily && fill(t.perkDaily, p.daily),
    p.xpGame && fill(t.perkXpGame, p.xpGame),
    p.xpTest && fill(t.perkXpTest, p.xpTest),
    p.endless && fill(t.perkEndless, Math.round(p.endless * 100)),
  ].filter(Boolean).join(" · ") || t.go[item.id];
}

function reveal(node: HTMLElement | null) {
  if (!node) return;
  node.focus({ preventScroll: true });
  node.scrollIntoView({ block: "nearest", behavior: prefersReducedMotion() ? "instant" : "smooth" });
}

// Arrow navigation stays on the floor. No selection or transaction until activation.
function navigateFloor(event: KeyboardEvent<HTMLButtonElement>) {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  const keys = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"];
  if (!keys.includes(event.key)) return;
  const floor = event.currentTarget.parentElement;
  if (!floor) return;
  const buttons = Array.from(floor.querySelectorAll<HTMLButtonElement>("button[data-slot]:enabled"));
  const at = buttons.indexOf(event.currentTarget);
  if (at < 0) return;
  event.preventDefault();
  const backward = event.key === "ArrowLeft" || event.key === "ArrowUp";
  const step = backward ? -1 : 1;
  let next = buttons[(at + step + buttons.length) % buttons.length];
  if (event.key === "Home") next = buttons[0];
  if (event.key === "End") next = buttons[buttons.length - 1];
  if (event.key === "ArrowUp" || event.key === "ArrowDown") {
    const rowNeighbor = Number(event.currentTarget.dataset.slot) + 4 * step;
    next = buttons.find((b) => Number(b.dataset.slot) === rowNeighbor) ?? next;
  }
  next.focus({ preventScroll: true });
}

function PreviewPiece({ id, slot }: { id: string; slot: number }) {
  const ghost = ROOM_LAYOUT.furn[id];
  if (!ghost) return null;
  const [x, y] = ROOM_SLOT_POS[slot];
  return (
    <div className="room-ghost" aria-hidden style={{
      width: `${ghost.w}%`,
      transform: `translate(${(x / ghost.w - .5) * 100}%, ${(y / ROOM_LAYOUT.aspect / ghost.w - ghost.o) * 100}%)`,
    }}>
      <Piece id={id} className="h-full w-full" />
    </div>
  );
}

function RoomFloor({ locale, data, selected, editing, preview, celebrate, busy, targetSlots, onPick, onPreview }: {
  locale: Locale;
  data: Data;
  selected: string | null;
  editing: boolean;
  busy: boolean;
  onPick: (id: string) => void;
  preview: number | null;
  celebrate: boolean;
  targetSlots: number[];
  onPreview: (slot: number, keyboard: boolean) => void;
}) {
  const e = getRoomEditorText(locale);
  const canArrange = !!selected && data.room.owned.includes(selected);
  const source = selected ? data.room.placed.indexOf(selected) : -1;
  const swapId = preview !== null ? data.room.placed[preview] : null;
  return (
    <div className="room-stage relative isolate w-full" role="group" aria-label={e.inRoom}
      data-editing={editing} data-swapping={!!swapId} data-celebrate={celebrate} style={{ aspectRatio: ROOM_LAYOUT.aspect }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/room/iso.webp?v=2" alt="" aria-hidden draggable={false} className="pointer-events-none absolute inset-0 h-full w-full select-none" />
      <RoomAmbient />
      {editing && selected && preview !== null && <PreviewPiece id={selected} slot={preview} />}
      {editing && swapId && source >= 0 && <PreviewPiece id={swapId} slot={source} />}
      {data.room.placed.map((id, slot) => {
        const [x, y] = ROOM_SLOT_POS[slot];
        const goal = targetSlots.includes(slot);
        const target = fill(e.slot, slot + 1) + (goal ? ` · ${roomBriefs.title[locale]}` : "");
        if (!id) {
          // A selected, owned piece can be previewed directly without first pressing Move.
          if (!canArrange) return null;
          return (
            <button type="button" className="room-target" key={slot} data-slot={slot} data-brief={goal} onKeyDown={navigateFloor}
              style={{ left: `${x}%`, top: `${y}%` }}
              disabled={busy} aria-label={target} aria-pressed={slot === preview} onClick={(event) => onPreview(slot, event.detail === 0)}>
              {slot + 1}
            </button>
          );
        }
        const item = ALL_FURNITURE.find((f) => f.id === id);
        const lay = ROOM_LAYOUT.furn[id];
        if (!item || !lay) return null;
        const ready = !!ROOM_PERKS[id]?.daily && data.room.used[id] !== data.day;
        const swap = editing && source >= 0 && source !== slot;
        const label = [swap && e.swap, item.names[locale], target, !editing && ready && e.readyBadge].filter(Boolean).join(" · ");
        return (
          <button key={slot} type="button" className="room-piece" data-slot={slot} data-brief={goal && swap} data-ready={ready && !editing} data-swap={swap} onKeyDown={navigateFloor}
            aria-label={label} title={label} aria-pressed={swap ? preview === slot : selected === id} disabled={busy || (editing && !swap)}
            onClick={(event) => swap ? onPreview(slot, event.detail === 0) : onPick(id)}
            style={{
              left: `${x}%`, top: `${y}%`, width: `${lay.w}%`,
              transform: `translate(-50%, -${lay.o * 100}%)`, zIndex: Math.round(y),
            }}>
            <Piece id={id} className="h-full w-full" />
          </button>
        );
      })}
    </div>
  );
}

export function RoomView({ locale, initialTab = "room" }: { locale: Locale; initialTab?: RoomTab }) {
  const t = getRoomText(locale);
  const e = getRoomEditorText(locale);
  const t3 = getRoom3dText(locale);
  const [data, setData] = useState<Data | null | "guest" | "error">(null);
  const [tab, setTab] = useState<RoomTab>(initialTab);
  const [view3d, setView3d] = useState(false);
  const [brief, setBrief] = useState<RoomBrief | null>(null);
  const [shelf, setShelf] = useState<Shelf | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [preview, setPreview] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  // The last confirmed layout edit belongs to the room, not to the current
  // selection or its short-lived notification.
  const [undo, setUndo] = useState<LayoutUndo | null>(null);
  const [busy, setBusy] = useState(false);
  const pending = useRef(false);
  const scene = useRef<HTMLDivElement>(null);
  const inspector = useRef<HTMLElement>(null);
  const shelfTabs = useRef<HTMLDivElement>(null);
  const returnTo = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/pokoj", { signal: controller.signal })
      .then((r) => r.json())
      .then((d) => setData(d.loggedIn === false ? "guest" : d.error ? "error" : d))
      .catch(() => { if (!controller.signal.aborted) setData("error"); });
    return () => controller.abort();
  }, []);

  if (data === "guest") return <RoomHeading locale={locale} points={null} guest tab={initialTab} />;
  if (data === null || data === "error") {
    return (
      <>
        <RoomHeading locale={locale} points={null} />
        {data === null && <div className="card h-48 animate-pulse" aria-hidden />}
        {data === "error" && <p role="alert" className="card p-6 text-[var(--muted)]">{t.loadError}</p>}
      </>
    );
  }

  const { room, points, day } = data;
  const item = ALL_FURNITURE.find((f) => f.id === selected);
  const owned = ALL_FURNITURE.filter((f) => room.owned.includes(f.id));
  const progress = briefProgress(brief, room);
  const stock = FURNITURE.filter((f) => !room.owned.includes(f.id));
  const activeShelf = shelf ?? (owned.length ? "mine" : "shop");
  const items = activeShelf === "mine" ? owned : stock;
  const ready = owned.filter((f) => ROOM_PERKS[f.id]?.daily && room.placed.includes(f.id) && room.used[f.id] !== day);
  const free = room.placed.flatMap((id, slot) => id ? [] : [slot]);
  const slot = selected ? room.placed.indexOf(selected) : -1;
  const targetSlots = progress?.pieces.some(({ id }) => id === selected) && !progress.matches.includes(slot) ? progress.targets : [];
  const swapItem = preview === null ? undefined : ALL_FURNITURE.find((f) => f.id === room.placed[preview]);
  const bonusTest = roomXpBonus(room, "test");
  const bonusGame = roomXpBonus(room, "game");
  const bonusEndless = Math.round(roomEndlessBonus(room) * 100);

  function showFurniture() {
    setShelf(owned.length ? "mine" : "shop");
    requestAnimationFrame(() => {
      const tabs = shelfTabs.current;
      tabs?.querySelector<HTMLButtonElement>('[aria-pressed="true"]')?.focus({ preventScroll: true });
      tabs?.scrollIntoView({ block: "start", behavior: prefersReducedMotion() ? "instant" : "smooth" });
    });
  }

  function pick(id: string, arrange = false) {
    if (pending.current || editing) return;
    returnTo.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setSelected(id);
    setFeedback(null);
    if (arrange && (free.length || room.placed.includes(id))) {
      chooseSlot();
      return;
    }
    requestAnimationFrame(() => {
      const floor = scene.current?.querySelector<HTMLElement>(".room-stage");
      const panel = inspector.current;
      if (!floor || !panel || !room.owned.includes(id)) return reveal(panel);
      // On phones show the floor and the selected item's actions together, even
      // when the piece was picked from the bottom of a long inventory.
      panel.focus({ preventScroll: true });
      const rect = floor.getBoundingClientRect();
      const stacked = panel.getBoundingClientRect().top >= rect.bottom;
      if (rect.top < 90 || rect.bottom > window.innerHeight - (stacked ? 210 : 0)) {
        floor.scrollIntoView({ block: "start", behavior: prefersReducedMotion() ? "instant" : "smooth" });
      }
    });
  }

  function cancel() {
    if (pending.current) return;
    setEditing(false);
    setPreview(null);
    setFeedback(null);
    if (!editing) setSelected(null);
    requestAnimationFrame(() => reveal(!editing && returnTo.current?.isConnected ? returnTo.current : inspector.current));
  }

  function changeTab(next: RoomTab) {
    if (pending.current || next === tab) return;
    setEditing(false);
    setPreview(null);
    setSelected(null);
    setFeedback(null);
    setTab(next);
  }

  async function post(action: Action, restoring?: LayoutUndo) {
    if (pending.current) return;
    if (action.action === "place" && action.id && !free.includes(action.slot)) return;
    if (action.action === "swap" && (!room.placed.includes(action.id) || room.placed[action.slot] !== action.otherId)) return;
    const layout = action.action === "place" || action.action === "swap" ? action : null;
    pending.current = true;
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/pokoj", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(layout ? { ...layout, expected: restoring?.expected ?? room.placed } : action),
      });
      const next = await res.json();
      if (!res.ok || !next.loggedIn) {
        if (next.error === "layout-changed" && next.loggedIn) {
          setData(next);
          setEditing(false);
          setPreview(null);
          setUndo(null);
          setFeedback({ error: true, text: e.stale });
          return;
        }
        const error = next.error === "not-enough-points" ? t.notEnough : next.error === "parental" ? e.parental
          : next.error === "used-today" ? t3.usedToday : t.actionError;
        setFeedback({ error: true, text: error });
        return;
      }
      setData(next);
      setEditing(false);
      setPreview(null);
      if (action.action === "buy") setShelf("mine");
      const text = restoring ? e.undone : action.action === "use" ? fill(t3.gained, next.gained)
        : action.action === "buy" ? e.purchased : action.action === "swap" ? e.swapped : action.id ? e.placed : e.stored;
      const placed: RoomState["placed"] = next.room.placed;
      if (layout) {
        const inverse = !restoring && inverseLayout(layout, room.placed, placed);
        setUndo(inverse ? { action: inverse, expected: placed } : null);
      } else if (undo && undo.expected.some((id, i) => placed[i] !== id)) {
        // A purchase can auto-place furniture; a reward can reveal a newer
        // layout from another tab. Never rebase an old edit onto either.
        setUndo(null);
      }
      setFeedback({ error: false, text });
    } catch {
      setFeedback({ error: true, text: t.actionError });
    } finally {
      pending.current = false;
      setBusy(false);
      requestAnimationFrame(() => reveal(inspector.current));
    }
  }

  function chooseSlot() {
    setView3d(false);
    setEditing(true);
    setFeedback(null);
    requestAnimationFrame(() => {
      const first = scene.current?.querySelector<HTMLButtonElement>('.room-stage [data-brief="true"]:enabled')
        ?? scene.current?.querySelector<HTMLButtonElement>(".room-target:enabled")
        ?? scene.current?.querySelector<HTMLButtonElement>(".room-piece[data-swap=true]:enabled");
      first?.focus({ preventScroll: true });
      first?.parentElement?.scrollIntoView({ block: "nearest", behavior: prefersReducedMotion() ? "instant" : "smooth" });
    });
  }

  function previewSlot(index: number, keyboard: boolean) {
    if (pending.current || !selected || !room.owned.includes(selected)) return;
    if (!free.includes(index) && (!editing || slot < 0 || slot === index)) return;
    setEditing(true);
    setPreview(index);
    setFeedback(null);
    if (keyboard) requestAnimationFrame(() => reveal(inspector.current?.querySelector<HTMLButtonElement>('[data-action="confirm-place"]') ?? null));
  }

  const place = (index: number) => {
    if (!item || !room.owned.includes(item.id)) return;
    if (swapItem && preview === index && slot >= 0) {
      void post({ action: "swap", slot: index, id: item.id, otherId: swapItem.id });
    } else {
      void post({ action: "place", slot: index, id: item.id });
    }
  };
  const undoAction = undo?.action;
  const undoNames = undo && ALL_FURNITURE.filter(({ id }) =>
    id === (undoAction?.id ?? undo.expected[undo.action.slot]) ||
    (undoAction?.action === "swap" && id === undoAction.otherId)
  ).map((f) => f.names[locale]).join(" ↔ ");
  const button = "btn-bouncy room-action";
  const primary = button + " room-buy";
  const cancelButton = (
    <button type="button" className={button} data-action="cancel" disabled={busy} aria-keyshortcuts="Escape" onClick={cancel}>
      {editing || (item && !room.owned.includes(item.id)) ? e.cancel : closeRoomDetail[locale]}
    </button>
  );

  function itemActions(f: FurnitureDef) {
    if (!room.owned.includes(f.id)) {
      return (
        <>
          <div className="room-receipt" id="room-receipt">
            <span>{fill(t.points, points)}</span>
            <strong>{fill(t.buy, f.price)}</strong>
            <span>{points >= f.price ? fill(e.remaining, points - f.price) : fill(e.missing, f.price - points)}</span>
          </div>
          {free.length === 0 && <p>{e.buyStored}</p>}
          <button type="button" data-action="buy" className={primary} aria-describedby="room-receipt" disabled={busy || points < f.price}
            onClick={() => post({ action: "buy", id: f.id })}>{e.confirm}</button>
        </>
      );
    }
    if (editing) {
      return (
        <>
          {swapItem && preview !== null && (
            <div className="room-receipt room-swap-preview" id="room-swap-preview" role="status">
              <strong>{f.names[locale]} → {fill(e.slot, preview + 1)}</strong>
              <strong>{swapItem.names[locale]} → {fill(e.slot, slot + 1)}</strong>
            </div>
          )}
          <button type="button" className={primary} data-action="confirm-place" disabled={busy || preview === null}
            aria-describedby={swapItem ? "room-swap-preview" : undefined} onClick={() => preview !== null && place(preview)}>
            {swapItem ? e.swap : slot >= 0 ? e.move : t.place}{!swapItem && preview !== null ? ` · ${fill(e.slot, preview + 1)}` : ""}
          </button>
          {cancelButton}
          <p>{slot >= 0 ? e.swapHint : e.editHint}</p>
          <div className="room-slot-keys">
            {room.placed.map((id, index) => {
              if (index === slot || (id && slot < 0)) return null;
              const other = id && ALL_FURNITURE.find((def) => def.id === id);
              const target = targetSlots.includes(index);
              const spot = fill(e.slot, index + 1);
              const label = [spot, other && `${e.swap}: ${other.names[locale]}`, target && roomBriefs.title[locale]].filter(Boolean).join(" · ");
              return (
                <button type="button" key={index} className={button} disabled={busy} aria-label={label} title={label}
                  data-brief={target} data-swap={!!other} aria-pressed={preview === index} onClick={(event) => previewSlot(index, event.detail === 0)}>{index + 1}</button>
              );
            })}
          </div>
        </>
      );
    }
    if (slot < 0) {
      return free.length > 0 ? (
        <button type="button" data-action="place" className={primary} disabled={busy}
          onClick={() => view3d && !f.craft ? place(free[0]) : chooseSlot()}>
          {t.place}{view3d && f.craft ? " · 2D" : ""}
        </button>
      ) : <p>{e.full}</p>;
    }
    const perk = ROOM_PERKS[f.id];
    return (
      <>
        {perk?.daily && (room.used[f.id] === day ? <p className="room-done">{t3.usedToday}</p> : (
          <button type="button" data-action="use" className={primary} disabled={busy}
            onClick={() => post({ action: "use", id: f.id })}>{t3.use[f.id]}</button>
        ))}
        {perk?.link && t3.go[f.id] && (
          <Link className={primary} href={`/${locale}${perk.link}`}>{t3.go[f.id]}</Link>
        )}
        <button type="button" data-action="move" className={button} disabled={busy} onClick={chooseSlot}>
          {free.length ? e.move : e.swap}{view3d ? " · 2D" : ""}
        </button>
        <button type="button" data-action="store" className={button} disabled={busy}
          onClick={() => post({ action: "place", slot, id: null })}>{e.store}</button>
      </>
    );
  }

  return (
    <>
      <RoomHeading locale={locale} points={points} tab={tab} onTab={changeTab} />
      {tab === "cards" ? <RoomCardCollection locale={locale} cards={data.cards} /> : (
        <div className="room-editor" onKeyDown={(event) => {
          if (event.defaultPrevented) return;
          if (event.key === "Escape" && selected) cancel();
          if (undo && !editing && !busy && (event.ctrlKey || event.metaKey) && !event.shiftKey && !event.altKey &&
              event.key.toLowerCase() === "z" && (event.target === inspector.current || event.target instanceof HTMLButtonElement)) {
            event.preventDefault();
            if (!event.repeat) void post(undo.action, undo);
          }
        }}>
          <div className="room-studio">
            <div className="room-scene" ref={scene}>
              <div className="room-modes">
                <div className="room-view-switch" role="group" aria-label={e.switchView}>
                  <button type="button" className={button} aria-pressed={!view3d} disabled={busy || editing} onClick={() => setView3d(false)}>{t3.view2d}</button>
                  <button type="button" className={button} aria-pressed={view3d} disabled={busy || editing} onClick={() => setView3d(true)}>{t3.view3d}</button>
                </div>
                {!view3d && <RoomLanterns locale={locale} busy={busy} />}
                <span className="room-counter">{e.inRoom} · {room.placed.length - free.length}/{room.placed.length}</span>
              </div>
              {view3d ? (
                <Room3DView locale={locale} room={room} selectedId={selected} onPick={pick} onFail={() => setView3d(false)} />
              ) : (
                <RoomFloor locale={locale} data={data} selected={selected} editing={editing} busy={busy} preview={preview}
                  targetSlots={targetSlots} celebrate={feedback?.error === false} onPick={pick} onPreview={previewSlot} />
              )}
            </div>

            <section ref={inspector} tabIndex={-1} aria-label={item?.names[locale] ?? fill(e.ready, ready.length)} className="room-inspector">
              {feedback && <p className="room-feedback" role={feedback.error ? "alert" : "status"}>{feedback.text}</p>}
              {item ? (
                <>
                  <div className="room-object" data-editing={editing}>
                    <Piece key={item.id} id={item.id} className="room-thumb" />
                    <div>
                      <h2>{item.names[locale]}</h2>
                      {!editing && <p>{benefits(item, locale)}</p>}
                      {!editing && room.owned.includes(item.id) && <strong>{slot >= 0 ? e.inRoom : e.stored}{item.craft ? ` · ${e.use2d}` : ""}</strong>}
                    </div>
                  </div>
                  <div className="room-actions">
                    {itemActions(item)}
                    {!editing && cancelButton}
                  </div>
                </>
              ) : (
                <>
                  <h2>{fill(e.ready, ready.length)}</h2>
                  <p>{owned.length ? e.selectHint : e.empty}</p>
                  {(ready.length ? ready.slice(0, 3) : (owned.length ? owned : stock).slice(0, 1)).map((f) => (
                    <button type="button" className="room-suggestion" key={f.id} onClick={() => pick(f.id)}>
                      <Piece id={f.id} className="room-thumb" />
                      <span>
                        <strong>{ready.length ? t3.use[f.id] : f.names[locale]}</strong>
                        {room.owned.includes(f.id) ? benefits(f, locale) : fill(t.buy, f.price)}
                      </span>
                    </button>
                  ))}
                  <button type="button" className={button} aria-controls="room-shelf" onClick={showFurniture}>
                    {owned.length ? e.mine : e.shop} <span aria-hidden className="ml-2">↓</span>
                  </button>
                </>
              )}
              {undo && !editing && (
                <button type="button" className={button} data-action="undo" disabled={busy}
                  aria-keyshortcuts="Control+z Meta+z" onClick={() => post(undo.action, undo)}>
                  {e.undo}
                  <span>{undoNames}</span>
                </button>
              )}
            </section>
            <RoomBriefs locale={locale} room={room} owned={owned} progress={progress} disabled={busy || editing}
              onChange={setBrief} onArrange={(id) => pick(id, true)} />
            {!editing && (bonusTest > 0 || bonusGame > 0 || bonusEndless > 0) && (
              <div className="room-bonuses">
                <strong>{t3.bonuses}</strong>
                {bonusTest > 0 && <span>{fill(t3.perkXpTest, bonusTest)}</span>}
                {bonusGame > 0 && <span>{fill(t3.perkXpGame, bonusGame)}</span>}
                {bonusEndless > 0 && <span>{fill(t3.perkEndless, bonusEndless)}</span>}
              </div>
            )}
          </div>

          <section aria-label={t.shop} id="room-shelf" className="room-shelf">
            <div ref={shelfTabs} role="group" aria-label={t.shop} className="room-shelf-tabs">
              {(["mine", "shop"] as const).map((key) => (
                <button type="button" className={button} key={key} aria-pressed={key === activeShelf} disabled={busy || editing}
                  onClick={() => { setShelf(key); setSelected(null); setFeedback(null); }}>
                  {e[key]} · {key === "mine" ? owned.length : stock.length}
                </button>
              ))}
            </div>
            {items.length > 0 ? (
              <ul>
                {items.map((f) => {
                  const inRoom = room.placed.includes(f.id);
                  const status = ready.includes(f) ? e.readyBadge : inRoom ? e.inRoom : e.stored;
                  return (
                    <li key={f.id}>
                      <button type="button" className="room-tile-choice" aria-pressed={selected === f.id} data-item={f.id}
                        data-ready={ready.includes(f)} disabled={busy || editing} onClick={() => pick(f.id)}>
                        <Piece id={f.id} className="room-thumb" />
                        <strong>{f.names[locale]}</strong>
                        <span>{benefits(f, locale)}</span>
                        <span className="room-tile-label">{activeShelf === "shop" ? fill(t.buy, f.price) : status}{f.craft ? ` · ${e.use2d}` : ""}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : <p className="room-hint">{activeShelf === "mine" ? e.empty : e.allOwned}</p>}
          </section>
        </div>
      )}
    </>
  );
}
