"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { fill } from "@/i18n/profile";
import { getRoomText } from "@/i18n/room";
import { ALL_FURNITURE, FURNITURE, ROOM_LAYOUT, ROOM_SLOTS, ROOM_SLOT_POS, furnitureSprite, type RoomState } from "@/lib/room";
import { Room3DView } from "@/components/Room3DView";
import { getRoom3dText } from "@/i18n/room3d";
import { CARDS, collectionXpPercent, type Rarity } from "@/lib/collection";
import type { Locale } from "@/i18n/config";

type Data = { loggedIn: true; points: number; day: string; room: RoomState; cards: Record<string, number> };

const RARITY_STYLE: Record<Rarity, string> = {
  common: "var(--border-soft)",
  rare: "#4da3ff",
  epic: "#ffc933",
};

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

// Vlastní pokoj s nábytkem za body a sbírka karet za splněné výzvy.
export function RoomView({ locale, initialTab = "room" }: { locale: Locale; initialTab?: "room" | "cards" }) {
  const t = getRoomText(locale);
  const [data, setData] = useState<Data | null | "guest" | "error">(null);
  const [tab, setTab] = useState<"room" | "cards">(initialTab);
  const [selected, setSelected] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  // 3D pokoj je výchozí, izometrický obrázek zůstává jako jednodušší pohled a záloha bez WebGL
  const [view3d, setView3d] = useState(true);
  const t3 = getRoom3dText(locale);

  useEffect(() => {
    fetch("/api/pokoj")
      .then((r) => r.json())
      .then((d) => setData(d.loggedIn === false ? "guest" : d.error ? "error" : d))
      .catch(() => setData("error"));
  }, []);

  async function post(payload: Record<string, unknown>) {
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch("/api/pokoj", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const next = await res.json();
      if (res.ok) setData(next);
      else setMessage(next.error === "not-enough-points" ? t.notEnough : t.actionError);
    } catch {
      setMessage(t.actionError);
    } finally {
      setBusy(false);
    }
  }

  async function use(id: string): Promise<number | null> {
    setBusy(true);
    try {
      const res = await fetch("/api/pokoj", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "use", id }) });
      const next = await res.json();
      if (!res.ok) return null;
      setData(next);
      return next.gained ?? null;
    } catch {
      return null;
    } finally {
      setBusy(false);
    }
  }

  if (data === null) return <div className="card h-48 animate-pulse bg-[var(--surface-muted)]" aria-hidden />;
  if (data === "error") return <p className="card p-6 text-[var(--muted)]">{t.loadError}</p>;
  if (data === "guest") {
    return (
      <div className="card flex flex-col items-start gap-3 p-6">
        <p className="login-prompt-text">{t.loginNeeded}</p>
        <Link href={`/${locale}/prihlaseni`} className="login-prompt-action">
          {t.login}
        </Link>
      </div>
    );
  }

  const heading = { fontFamily: "var(--font-heading)" } as const;
  const cardTotal = Object.values(data.cards).reduce((a, b) => a + b, 0);

  return (
    <div className="flex flex-col gap-5">
      <div className="room-toolbar card flex flex-wrap items-center justify-between gap-4 p-4">
        <div role="group" aria-label={t.title} className="flex flex-wrap gap-3">
          <button type="button" className="btn-bouncy room-action" aria-pressed={tab === "room"} onClick={() => setTab("room")}>
            {t.roomTab}
          </button>
          <button type="button" className="btn-bouncy room-action" aria-pressed={tab === "cards"} onClick={() => setTab("cards")}>
            {t.cardsTab}
          </button>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {tab === "room" && (
            <button type="button" className="btn-bouncy room-action" onClick={() => setView3d((v) => !v)}>
              {view3d ? t3.view2d : t3.view3d}
            </button>
          )}
          <span className="room-points font-bold tabular-nums">{fill(t.points, data.points)}</span>
        </div>
      </div>
      {message && <p role="alert" className="card p-4 font-semibold text-[var(--danger)]">{message}</p>}

      {tab === "room" && view3d && <Room3DView locale={locale} room={data.room} day={data.day} busy={busy} onUse={use} onFail={() => setView3d(false)} />}
      {tab === "room" && (
        <>
          {!view3d && <p className="room-hint">{t.pickSlot}</p>}
          <div className={`${view3d ? "hidden" : ""} room-stage relative isolate mx-auto w-full max-w-4xl`} style={{ aspectRatio: ROOM_LAYOUT.aspect }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img loading="lazy" decoding="async" src="/room/iso.webp?v=2" alt="" aria-hidden draggable={false} className="pointer-events-none absolute inset-0 h-full w-full select-none drop-shadow-[0_26px_30px_rgba(0,0,0,0.45)]" />
            <RoomAmbient />
            {Array.from({ length: ROOM_SLOTS }, (_, slot) => {
              const id = data.room.placed[slot];
              const [x, y] = ROOM_SLOT_POS[slot];
              const lay = id ? ROOM_LAYOUT.furn[id] : null;
              const name = id ? (ALL_FURNITURE.find((f) => f.id === id)?.names[locale] ?? t.remove) : t.emptySlot;
              return (
                <button
                  key={slot}
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    if (selected) {
                      post({ action: "place", slot, id: selected });
                      setSelected(null);
                    } else if (id) post({ action: "place", slot, id: null });
                  }}
                  title={id ? `${name} · ${t.remove}` : t.emptySlot}
                  aria-label={id ? name : t.emptySlot}
                  className="group absolute aspect-square"
                  style={{
                    left: `${x}%`,
                    top: `${y}%`,
                    width: `${lay ? lay.w : 11}%`,
                    transform: `translate(-50%, -${(lay ? lay.o : 0.5) * 100}%)`,
                    zIndex: Math.round(y),
                  }}
                >
                  {/* Prázdné místo na podlaze: izometrická dlaždice, při vybraném kusu zvýrazněná */}
                  {!id && (
                    <span
                      className={`room-tile absolute inset-[8%] rounded-lg border-2 border-dashed transition-all ${
                        selected ? "border-white bg-white/30 shadow-[0_0_18px_rgba(255,255,255,0.7)]" : "border-white/45 group-hover:border-white group-hover:bg-white/20"
                      }`}
                    />
                  )}
                  {id && <Piece id={id} className="h-full w-full transition-transform duration-200 group-hover:-translate-y-2 group-hover:scale-[1.04]" />}
                </button>
              );
            })}
          </div>

          <h2 className="text-lg font-extrabold" style={heading}>
            {t.shop}
          </h2>
          <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,17rem),1fr))] gap-4">
            {ALL_FURNITURE.map((f) => {
              const owned = data.room.owned.includes(f.id);
              const placed = data.room.placed.includes(f.id);
              // Nábytek z craftování se v obchodě neprodává, ukáže se až po vyrobení (a jen ve 2D pokoji).
              if (f.craft && (!owned || view3d)) return null;
              return (
                <li key={f.id} className="card flex flex-wrap items-center gap-3 p-4">
                  <div className="flex min-w-0 flex-[1_1_11rem] items-center gap-3">
                    <Piece id={f.id} className="h-12 w-12 shrink-0 text-3xl" />
                    <span className="min-w-0 font-semibold">{f.names[locale]}</span>
                  </div>
                  {owned ? (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        placed
                          ? post({ action: "place", slot: data.room.placed.indexOf(f.id), id: null })
                          : view3d
                            ? // ve 3D má každý kus své místo: obsadí slot podle pořadí v katalogu
                              post({ action: "place", slot: FURNITURE.indexOf(f), id: f.id })
                            : setSelected(selected === f.id ? null : f.id)
                      }
                      className="btn-bouncy room-action grow"
                      aria-pressed={!view3d && !placed ? selected === f.id : undefined}
                    >
                      {placed ? t.remove : t.place}
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={busy || data.points < f.price}
                      onClick={() => post({ action: "buy", id: f.id })}
                      className="btn-bouncy room-action room-buy grow"
                    >
                      {fill(t.buy, f.price)}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </>
      )}

      {tab === "cards" && (
        <>
          <div className="card grid gap-3 p-4 sm:p-5">
            <p className="text-[var(--muted)]">{t.cardsHint}</p>
            <div className="flex flex-wrap items-center gap-3 font-bold">
              <p>{fill(t.cardsProgress, `${CARDS.filter((c) => data.cards[c.id]).length} / ${CARDS.length}`)} ({cardTotal})</p>
              <p className="room-points">{fill(t.cardsXpBonus, collectionXpPercent(data.cards))}</p>
            </div>
          </div>
          <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,9rem),1fr))] gap-4">
            {CARDS.map((c) => {
              const n = data.cards[c.id] ?? 0;
              return (
                <li
                  key={c.id}
                  className="card flex flex-col items-center gap-2 p-4 text-center"
                  style={{ borderColor: RARITY_STYLE[c.rarity] }}
                >
                  <span className="text-4xl" aria-hidden={n > 0}>
                    {n ? c.icon : "?"}
                  </span>
                  {n > 0 && <span className="font-bold">{c.names[locale]}</span>}
                  <span className="text-sm text-[var(--muted)]">
                    {t.rarity[c.rarity]}
                    {n > 1 ? ` · ×${n}` : ""}
                  </span>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}
