"use client";

import Image from "next/image";
import type { CSSProperties } from "react";
import manifest from "@/lib/escape/voxel-art.json";
import type { Hotspot, Room } from "@/lib/escape/types";
import { RoomRelief } from "./RoomRelief";
import "./escape-voxel.css";

const ART = "/escape/voxel";
const WIDTH = 1200;
const HEIGHT = 675;
const patchesByRoom: Record<string, Record<string, readonly number[]>> = manifest;
const itemCubeColors = ["#79e8bc", "#c5ffe4", "#75def1"];
const exitCubeColors = ["#ffda78", "#fff2be", "#eca94a"];

export function voxelArt(roomId: string, file: string) {
  return `${ART}/${roomId}/${file}.webp`;
}

function hotspotStyle({ x, y, w, h }: Hotspot): CSSProperties {
  return {
    left: `${(x / 800) * 100}%`,
    top: `${(y / 450) * 100}%`,
    width: `${(w / 800) * 100}%`,
    height: `${(h / 450) * 100}%`,
  };
}

function CubeBurst({ exit = false }: { exit?: boolean }) {
  const count = exit ? 64 : 26;
  const colors = exit ? exitCubeColors : itemCubeColors;
  return (
    <span className="escape-cube-burst" data-exit={exit} aria-hidden="true">
      {Array.from({ length: count }, (_, index) => {
        const angle = (index / count) * 2 * Math.PI;
        const distance = (exit ? 29 : 10) * (0.55 + ((index * 7) % 13) / 14);
        const style = {
          "--cube-color": colors[index % colors.length],
          "--cube-size": `${3 + (index % 5) * (exit ? 1.5 : 1)}px`,
          "--cube-x": `${Math.cos(angle) * distance}cqw`,
          "--cube-y": `${Math.sin(angle) * distance * 0.7 - 2}cqw`,
          "--cube-delay": `${(index % (exit ? 13 : 7)) * 25}ms`,
          "--cube-turn": `${(index % 2 ? -1 : 1) * (120 + index * 13)}deg`,
        } as CSSProperties;
        return <i key={index} style={style} />;
      })}
    </span>
  );
}

export function RoomScene({
  room,
  solved = [],
  used = [],
  danger = 0,
  selectedItem = null,
  completed = false,
  onHotspot,
}: {
  room: Room;
  solved?: string[];
  used?: string[];
  danger?: number;
  selectedItem?: string | null;
  completed?: boolean;
  onHotspot?: (hotspot: Hotspot) => void;
}) {
  const door = room.hotspots.find((hotspot) => hotspot.id === "door");
  const patches = patchesByRoom[room.id] ?? {};
  const showDamage = !completed && danger >= 40;
  const active = [
    ...solved,
    ...used,
    showDamage && (danger >= 70 ? "critical" : "danger"),
  ];

  return (
    <div
      className="escape-voxel-scene"
      data-completed={completed}
      data-using-item={selectedItem !== null}
      aria-hidden={!onHotspot || undefined}
    >
      <div className="escape-voxel-art" aria-hidden="true">
        <Image
          src={voxelArt(room.id, "room")}
          alt=""
          width={WIDTH}
          height={HEIGHT}
          loading="eager"
          unoptimized
        />
        {(onHotspot || completed) && Object.entries(patches).map(([id, [x, y, width, height]]) => (
          <Image
            key={id}
            className="escape-voxel-patch"
            data-state={id}
            data-visible={active.includes(id)}
            src={voxelArt(room.id, id)}
            alt=""
            width={width}
            height={height}
            style={{
              left: `${(x / WIDTH) * 100}%`,
              top: `${(y / HEIGHT) * 100}%`,
              width: `${(width / WIDTH) * 100}%`,
              height: `${(height / HEIGHT) * 100}%`,
            }}
            loading="eager"
            unoptimized
          />
        ))}
        <RoomRelief room={room} solved={solved} used={used} completed={completed} playing={!!onHotspot} />
      </div>
      {showDamage && <div className="escape-voxel-danger" style={{ opacity: (danger - 40) / 100 }} aria-hidden="true" />}
      {onHotspot && room.hotspots.map((hotspot) => {
        const done = hotspot.kind === "puzzle" ? solved.includes(hotspot.puzzleId) : used.includes(hotspot.id);
        const marked = hotspot.kind === "puzzle" || hotspot.kind === "use";
        return (
          <button
            key={hotspot.id}
            type="button"
            className="escape-voxel-hotspot"
            style={hotspotStyle(hotspot)}
            data-kind={hotspot.kind}
            data-solved={done}
            aria-label={hotspot.label}
            title={hotspot.label}
            onClick={() => onHotspot(hotspot)}
          >
            {marked && <span className="escape-voxel-marker" aria-hidden="true">{done ? "✓" : ""}</span>}
            {done && <CubeBurst />}
          </button>
        );
      })}
      {completed && door && (
        <div className="escape-voxel-exit" style={hotspotStyle(door)} aria-hidden="true">
          <span className="escape-voxel-exit-light" />
          <CubeBurst exit />
        </div>
      )}
    </div>
  );
}
