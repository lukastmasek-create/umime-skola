"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { closeRoomDetail, getRoom3dText } from "@/i18n/room3d";
import { getAvatarModel } from "@/lib/avatars3d";
import { getHeroLook } from "@/lib/hero";
import { FURNITURE, ROOM_PERKS, roomEndlessBonus, roomXpBonus, type RoomState } from "@/lib/room";
import { useAccount } from "@/lib/use-account";
import type { RoomHandle } from "@/lib/town3d/room3d";
import type { Locale } from "@/i18n/config";

// Živý 3D pokoj: nábytek na svých místech, avatar chodí po pokoji; karta vybraného nábytku ukáže bonus a akci.
export function Room3DView({
  locale,
  room,
  day,
  busy,
  onUse,
  onFail,
}: {
  locale: Locale;
  room: RoomState;
  day: string;
  busy: boolean;
  onUse: (id: string) => Promise<number | null>;
  onFail: () => void;
}) {
  const t = getRoom3dText(locale);
  const [account] = useAccount();
  const avatar = account && account.loggedIn ? getAvatarModel(account.avatar) : null;
  const box = useRef<HTMLDivElement>(null);
  const tip = useRef<HTMLDivElement>(null);
  const handle = useRef<RoomHandle | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [gained, setGained] = useState<string | null>(null);
  const placedKey = room.placed.filter(Boolean).join(",");
  const failRef = useRef(onFail);
  useEffect(() => {
    failRef.current = onFail;
  });

  useEffect(() => {
    const el = box.current;
    if (!el || account === null) return;
    let alive = true;
    let h: RoomHandle | null = null;
    void import("@/lib/town3d/room3d").then(({ createRoom3D }) => {
      if (!alive) return;
      h = createRoom3D(el, { avatar, look: getHeroLook(), onPick: (id) => setPicked(id), onArrive: () => {} });
      if (!h) return failRef.current();
      handle.current = h;
      h.setPlaced(placedKey.split(",").filter(Boolean));
      h.labels((items) => {
        const lbl = tip.current;
        if (!lbl) return;
        const on = items.find((i) => i.visible);
        lbl.style.display = on ? "" : "none";
        if (on) {
          lbl.textContent = FURNITURE.find((f) => f.id === on.id)?.names[locale] ?? on.id;
          lbl.style.transform = `translate(clamp(6px, ${on.x}px - 50%, 100cqw - 100% - 6px), clamp(6px, ${on.y}px - 100%, 100cqh - 100% - 6px))`;
        }
      });
    });
    return () => {
      alive = false;
      h?.dispose();
      handle.current = null;
    };
    // stav nábytku se posílá zvlášť (setPlaced), scéna se kvůli němu nestaví znovu
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [avatar, account === null, locale]);
  useEffect(() => {
    handle.current?.setPlaced(placedKey.split(",").filter(Boolean));
  }, [placedKey]);

  const def = picked ? FURNITURE.find((f) => f.id === picked) : null;
  const perk = picked ? ROOM_PERKS[picked] : undefined;
  const isPlaced = picked ? room.placed.includes(picked) : false;
  const usedToday = picked ? room.used[picked] === day : false;
  const xpTest = roomXpBonus(room, "test");
  const xpGame = roomXpBonus(room, "game");
  const endless = Math.round(roomEndlessBonus(room) * 100);

  return (
    <div className="flex flex-col gap-4">
      <div className="room-viewport relative overflow-hidden">
        <div ref={box} className="absolute inset-0 bg-[#2a2340]" />
        <div ref={tip} className="pointer-events-none absolute left-0 top-0 max-w-[90%] rounded-lg border-2 border-[#16132b] bg-[#3a2a1a] px-2 py-0.5 text-xs font-extrabold text-[#ffe8b8]" style={{ display: "none" }} />
      </div>
      {def && (
        <div className="card p-4">
          <div className="flex items-center justify-between gap-3">
            <p className="font-extrabold">
              {def.names[locale]}
            </p>
            <button type="button" onClick={() => setPicked(null)} className="btn-bouncy room-action shrink-0" aria-label={closeRoomDetail[locale]}>
              ✕
            </button>
          </div>
          <ul className="mt-2 text-sm text-[var(--muted)]">
            {perk?.xpTest ? <li>{t.perkXpTest.replace("{n}", String(perk.xpTest))}</li> : null}
            {perk?.xpGame ? <li>{t.perkXpGame.replace("{n}", String(perk.xpGame))}</li> : null}
            {perk?.endless ? <li>{t.perkEndless.replace("{n}", String(Math.round(perk.endless * 100)))}</li> : null}
            {perk?.daily ? <li>{t.perkDaily.replace("{n}", String(perk.daily))}</li> : null}
          </ul>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            {!isPlaced && <span className="text-xs font-semibold">{t.notPlaced}</span>}
            {isPlaced && perk?.daily && (
              <button
                type="button"
                disabled={busy || usedToday}
                onClick={async () => {
                  const n = await onUse(def.id);
                  if (n) {
                    setGained(t.gained.replace("{n}", String(n)));
                    window.setTimeout(() => setGained(null), 2200);
                  }
                }}
                className="btn-bouncy room-action room-buy"
              >
                {usedToday ? t.usedToday : t.use[def.id]}
              </button>
            )}
            {perk?.link && t.go[def.id] && (
              <Link href={`/${locale}${perk.link}`} className="btn-bouncy room-action room-buy">
                {t.go[def.id]}
              </Link>
            )}
            {gained && <span role="status" className="text-sm font-extrabold text-[var(--success-text)]">{gained}</span>}
          </div>
        </div>
      )}
      <div className="card grid gap-3 p-4">
        <p className="text-[var(--muted)]">{t.hint}</p>
        {(xpTest > 0 || xpGame > 0 || endless > 0) && (
          <p className="flex flex-wrap items-center gap-3 text-sm font-bold">
            <span>{t.bonuses}:</span>
            {xpTest > 0 && <span className="room-points">{t.perkXpTest.replace("{n}", String(xpTest))}</span>}
            {xpGame > 0 && <span className="room-points">{t.perkXpGame.replace("{n}", String(xpGame))}</span>}
            {endless > 0 && <span className="room-points">{t.perkEndless.replace("{n}", String(endless))}</span>}
          </p>
        )}
      </div>
    </div>
  );
}
