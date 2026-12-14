"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { fill } from "@/i18n/profile";
import { getRoomEditorText, getRoomText } from "@/i18n/room";
import { ALL_FURNITURE, FURNITURE, ROOM_LAYOUT, ROOM_PERKS, ROOM_SLOT_POS, furnitureSprite, roomEndlessBonus, roomXpBonus, type FurnitureDef, type RoomState } from "@/lib/room";
import { Room3DView } from "@/components/Room3DView";
import { closeRoomDetail, getRoom3dText } from "@/i18n/room3d";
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

type Action = { action: "buy" | "use"; id: string } | { action: "place"; slot: number; id: string | null };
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

// Vykreslené kusy jsou větší než jejich políčka. Při přesunu mají přednost
// jen volná místa, aby průhledný okraj nábytku neblokoval sousední dlaždici.
function RoomFloor({ locale, data, selected, editing, preview, celebrate, busy, onPick, onPreview }: {
  locale: Locale;
  data: Data;
  selected: string | null;
  editing: boolean;
  busy: boolean;
  onPick: (id: string) => void;
  preview: number | null;
  celebrate: boolean;
  onPreview: (slot: number, keyboard: boolean) => void;
}) {
  const e = getRoomEditorText(locale);
  const ghost = selected && preview !== null ? ROOM_LAYOUT.furn[selected] : null;
  return (
    <div className="room-stage relative isolate w-full" data-celebrate={celebrate} style={{ aspectRatio: ROOM_LAYOUT.aspect }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/room/iso.webp?v=2" alt="" aria-hidden draggable={false} className="pointer-events-none absolute inset-0 h-full w-full select-none" />
      <RoomAmbient />
      {editing && selected && ghost && preview !== null && (
        <div className="room-ghost" style={{
          left: `${ROOM_SLOT_POS[preview][0]}%`, top: `${ROOM_SLOT_POS[preview][1]}%`,
          width: `${ghost.w}%`, transform: `translate(-50%, -${ghost.o * 100}%)`,
        }}>
          <Piece id={selected} className="h-full w-full" />
        </div>
      )}
      {data.room.placed.map((id, slot) => {
        const [x, y] = ROOM_SLOT_POS[slot];
        const target = fill(e.slot, slot + 1);
        if (!id) {
          if (!editing) return null;
          return (
            <button type="button" className="room-target" key={slot} data-slot={slot}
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
        const label = [item.names[locale], target, ready && e.readyBadge].filter(Boolean).join(" · ");
        return (
          <button key={slot} type="button" className="room-piece" data-slot={slot} data-ready={ready}
            aria-label={label} title={label} aria-pressed={selected === id} disabled={busy || editing}
            onClick={() => onPick(id)}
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
  const [view3d, setView3d] = useState(true);
  const [shelf, setShelf] = useState<Shelf | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [preview, setPreview] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ error: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const pending = useRef(false);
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
  const stock = FURNITURE.filter((f) => !room.owned.includes(f.id));
  const activeShelf = shelf ?? (owned.length ? "mine" : "shop");
  const items = activeShelf === "mine" ? owned : stock;
  const ready = owned.filter((f) => ROOM_PERKS[f.id]?.daily && room.placed.includes(f.id) && room.used[f.id] !== day);
  const free = room.placed.flatMap((id, slot) => id ? [] : [slot]);
  const slot = selected ? room.placed.indexOf(selected) : -1;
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

  function pick(id: string) {
    if (pending.current || editing) return;
    returnTo.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setSelected(id);
    setFeedback(null);
    requestAnimationFrame(() => reveal(inspector.current));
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

  async function post(action: Action) {
    if (pending.current) return;
    if (action.action === "place" && action.id && !free.includes(action.slot)) return;
    pending.current = true;
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/pokoj", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(action),
      });
      const next = await res.json();
      if (!res.ok || !next.loggedIn) {
        const error = next.error === "not-enough-points" ? t.notEnough : next.error === "parental" ? e.parental
          : next.error === "used-today" ? t3.usedToday : t.actionError;
        setFeedback({ error: true, text: error });
        return;
      }
      setData(next);
      setEditing(false);
      setPreview(null);
      if (action.action === "buy") setShelf("mine");
      const text = action.action === "use" ? fill(t3.gained, next.gained)
        : action.action === "buy" ? e.purchased : action.id ? e.placed : e.stored;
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
      const first = document.querySelector<HTMLButtonElement>(".room-stage .room-target");
      first?.focus({ preventScroll: true });
      first?.parentElement?.scrollIntoView({ block: "nearest", behavior: prefersReducedMotion() ? "instant" : "smooth" });
    });
  }

  function previewSlot(slot: number, keyboard: boolean) {
    setPreview(slot);
    setFeedback(null);
    if (keyboard) requestAnimationFrame(() => reveal(inspector.current?.querySelector<HTMLButtonElement>('[data-action="confirm-place"]') ?? null));
  }

  const place = (slot: number) => {
    if (item && room.owned.includes(item.id)) void post({ action: "place", slot, id: item.id });
  };
  const button = "btn-bouncy room-action";
  const primary = button + " room-buy";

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
          <p>{e.editHint}</p>
          <button type="button" className={primary} data-action="confirm-place" disabled={busy || preview === null}
            onClick={() => preview !== null && place(preview)}>
            {slot >= 0 ? e.move : t.place}{preview !== null ? ` · ${fill(e.slot, preview + 1)}` : ""}
          </button>
          <div className="room-slot-keys">
            {free.map((index) => (
              <button type="button" key={index} className={button} disabled={busy} aria-label={fill(e.slot, index + 1)}
                aria-pressed={preview === index} onClick={(event) => previewSlot(index, event.detail === 0)}>{index + 1}</button>
            ))}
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
        {free.length > 0 && (
          <button type="button" data-action="move" className={button} disabled={busy} onClick={chooseSlot}>
            {e.move}{view3d ? " · 2D" : ""}
          </button>
        )}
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
          if (event.key === "Escape" && selected && !event.defaultPrevented) cancel();
        }}>
          <div className="room-studio">
            <div className="room-scene">
              <div className="room-modes" role="group" aria-label={e.switchView}>
                <button type="button" className={button} aria-pressed={!view3d} disabled={busy || editing} onClick={() => setView3d(false)}>{t3.view2d}</button>
                <button type="button" className={button} aria-pressed={view3d} disabled={busy || editing} onClick={() => setView3d(true)}>{t3.view3d}</button>
                <span className="room-counter">{e.inRoom} · {room.placed.length - free.length}/{room.placed.length}</span>
              </div>
              {view3d ? (
                <Room3DView locale={locale} room={room} selectedId={selected} onPick={pick} onFail={() => setView3d(false)} />
              ) : (
                <RoomFloor locale={locale} data={data} selected={selected} editing={editing} busy={busy} preview={preview}
                  celebrate={feedback?.error === false} onPick={pick} onPreview={previewSlot} />
              )}
            </div>

            <section ref={inspector} tabIndex={-1} aria-label={item?.names[locale] ?? fill(e.ready, ready.length)} className="room-inspector">
              {item ? (
                <>
                  <div className="room-object">
                    <Piece key={item.id} id={item.id} className="room-thumb" />
                    <div>
                      <h2>{item.names[locale]}</h2>
                      <p>{benefits(item, locale)}</p>
                      {room.owned.includes(item.id) && <strong>{slot >= 0 ? e.inRoom : e.stored}{item.craft ? ` · ${e.use2d}` : ""}</strong>}
                    </div>
                  </div>
                  {feedback && <p className="room-feedback" role={feedback.error ? "alert" : "status"}>{feedback.text}</p>}
                  <div className="room-actions">
                    {itemActions(item)}
                    <button type="button" className={button} data-action="cancel" disabled={busy} aria-keyshortcuts="Escape" onClick={cancel}>
                      {editing || !room.owned.includes(item.id) ? e.cancel : closeRoomDetail[locale]}
                    </button>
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
            </section>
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
