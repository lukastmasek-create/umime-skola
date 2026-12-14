"use client";

import { useEffect, useRef, useState } from "react";
import { Minus, Plus, RotateCcw, RotateCw, Scan } from "lucide-react";
import { getRoom3dText, roomCamera } from "@/i18n/room3d";
import { getAvatarModel } from "@/lib/avatars3d";
import { getHeroLook } from "@/lib/hero";
import { ALL_FURNITURE, roomPlaced, type RoomState } from "@/lib/room";
import { useAccount } from "@/lib/use-account";
import type { CameraAction, RoomHandle } from "@/lib/town3d/room3d";
import type { Locale } from "@/i18n/config";
import "./room-camera.css";

const controls = [
  ["left", RotateCcw, "ArrowLeft"],
  ["right", RotateCw, "ArrowRight"],
  ["reset", Scan, "Home"],
  ["out", Minus, "-"],
  ["in", Plus, "+"],
] as const;

// 3D i 2D používají stejný výběr a stejný panel nábytku. Kamera na výběru nezávisí.
export function Room3DView({
  locale,
  room,
  selectedId,
  onPick,
  onFail,
}: {
  locale: Locale;
  room: RoomState;
  selectedId: string | null;
  onPick: (id: string) => void;
  onFail: () => void;
}) {
  const [account] = useAccount();
  const avatar = account?.loggedIn ? getAvatarModel(account.avatar) : null;
  const waiting = account === null;
  const box = useRef<HTMLDivElement>(null);
  const tip = useRef<HTMLDivElement>(null);
  const handle = useRef<RoomHandle | null>(null);
  const [ready, setReady] = useState(false);
  const placedKey = roomPlaced(room).join(",");
  const selected = room.placed.includes(selectedId) ? selectedId : null;
  const crafted = ALL_FURNITURE.some((f) => f.id === selected && f.craft);
  // Import scény může doběhnout až po dalších úpravách pokoje.
  const current = useRef({ onPick, onFail, placedKey, selected });
  useEffect(() => {
    current.current = { onPick, onFail, placedKey, selected };
  });
  useEffect(() => {
    handle.current?.setPlaced(placedKey.split(",").filter(Boolean));
  }, [placedKey]);
  useEffect(() => {
    handle.current?.select(selected);
  }, [selected]);

  useEffect(() => {
    const el = box.current;
    if (!el || waiting) return;
    let alive = true;
    const fail = () => {
      if (alive) current.current.onFail();
    };
    void import("@/lib/town3d/room3d").then(({ createRoom3D }) => {
      if (!alive) return;
      setReady(false);
      const h = createRoom3D(el, {
        avatar,
        look: getHeroLook(),
        onPick: (id) => current.current.onPick(id),
        onReady: () => { if (alive) setReady(true); },
        onFail: fail,
        onLabel: (label) => {
          const lbl = tip.current;
          if (!lbl || !alive) return;
          lbl.hidden = !label;
          if (!label) return;
          const name = ALL_FURNITURE.find((f) => f.id === label.id)?.names[locale] ?? label.id;
          if (lbl.textContent !== name) lbl.textContent = name;
          lbl.style.transform = `translate(clamp(6px, ${label.x}px - 50%, 100cqw - 100% - 6px), clamp(6px, ${label.y}px - 100%, 100cqh - 100% - 6px))`;
        },
      });
      if (!h) return fail();
      handle.current = h;
      h.setPlaced(current.current.placedKey.split(",").filter(Boolean));
      h.select(current.current.selected);
    }).catch(fail);
    return () => {
      alive = false;
      handle.current?.dispose();
      handle.current = null;
      if (tip.current) tip.current.hidden = true;
    };
  }, [avatar, waiting, locale]);

  return (
    <div className="room-scene-3d">
      <div className="room-viewport relative overflow-hidden" aria-busy={!ready}>
        <div ref={box} aria-hidden="true" className="absolute inset-0" />
        {!ready && <p className="room-3d-loading" role="status">{roomCamera.loading[locale]}</p>}
        <div ref={tip} className="room-3d-label" aria-hidden="true" hidden />
      </div>
      <div
        className="room-camera"
        role="group"
        aria-label={roomCamera.camera[locale]}
        onKeyDown={(e) => {
          if (e.altKey || e.ctrlKey || e.metaKey) return;
          const action: CameraAction | undefined = controls.find(([, , key]) => key === e.key)?.[0];
          if (!action) return;
          e.preventDefault();
          handle.current?.camera(action);
        }}
      >
        {controls.map(([action, Icon, key]) => (
          <button
            key={action}
            type="button"
            className="btn-bouncy room-action"
            data-camera={action}
            disabled={!ready}
            aria-label={roomCamera[action][locale]}
            title={`${roomCamera[action][locale]} (${key})`}
            aria-keyshortcuts={key === "+" ? "Plus" : key}
            onClick={() => handle.current?.camera(action)}
          >
            <Icon size={21} strokeWidth={2.5} aria-hidden="true" />
            {action === "reset" && <span>{roomCamera.reset[locale]}</span>}
          </button>
        ))}
      </div>
      <p className="room-camera-hint">{crafted ? roomCamera.only2d[locale] : getRoom3dText(locale).hint}</p>
    </div>
  );
}
