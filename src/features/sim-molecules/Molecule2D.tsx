"use client";

import { getElement } from "./elements";
import type { AtomStatus, Molecule } from "./chem";

const STATUS_COLOR: Record<AtomStatus, string> = { ok: "#3ddc84", open: "#ffb020", odd: "#ffb020", over: "#ff4d4d" };

// Lehké 2D zobrazení: průmět scény do roviny (bez WebGL). Atomy lze vybírat myší i klávesnicí.
export function Molecule2D({
  molecule,
  selected,
  statuses,
  onToggleSelect,
  label,
}: {
  molecule: Molecule;
  selected: number[];
  statuses: Record<number, AtomStatus>;
  onToggleSelect: (id: number) => void;
  label: string;
}) {
  const W = 480;
  const H = 320;
  const atoms = molecule.atoms;
  const xs = atoms.map((a) => a.pos[0]);
  const ys = atoms.map((a) => a.pos[1]);
  const minX = Math.min(...xs, 0);
  const maxX = Math.max(...xs, 0);
  const minY = Math.min(...ys, 0);
  const maxY = Math.max(...ys, 0);
  const span = Math.max(maxX - minX, maxY - minY, 2.5);
  const k = Math.min(70, (Math.min(W, H) - 90) / span);
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  const sx = (x: number) => W / 2 + (x - cx) * k;
  const sy = (y: number) => H / 2 - (y - cy) * k;
  const byId = new Map(atoms.map((a) => [a.id, a] as const));
  const sorted = [...atoms].sort((a, b) => a.pos[2] - b.pos[2]);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-full w-full" role="group" aria-label={label}>
      {molecule.bonds.map((b, i) => {
        const A = byId.get(b.a);
        const B = byId.get(b.b);
        if (!A || !B) return null;
        const dx = sx(B.pos[0]) - sx(A.pos[0]);
        const dy = sy(B.pos[1]) - sy(A.pos[1]);
        const l = Math.hypot(dx, dy) || 1;
        const nx = -dy / l;
        const ny = dx / l;
        const offs = b.order === 1 ? [0] : b.order === 2 ? [-3.5, 3.5] : [-6, 0, 6];
        return (
          <g key={i} stroke="currentColor" strokeWidth={3} strokeLinecap="round" opacity={0.75}>
            {offs.map((o, j) => (
              <line key={j} x1={sx(A.pos[0]) + nx * o} y1={sy(A.pos[1]) + ny * o} x2={sx(B.pos[0]) + nx * o} y2={sy(B.pos[1]) + ny * o} />
            ))}
          </g>
        );
      })}
      {sorted.map((a) => {
        const el = getElement(a.symbol);
        const r = 11 + (el.radius / 100) * 9;
        const isSel = selected.includes(a.id);
        const st = statuses[a.id];
        const light = parseInt(el.color.slice(1), 16);
        const lum = 0.299 * ((light >> 16) & 255) + 0.587 * ((light >> 8) & 255) + 0.114 * (light & 255);
        return (
          <g
            key={a.id}
            role="button"
            tabIndex={0}
            aria-pressed={isSel}
            aria-label={`${el.name} (${a.symbol})${isSel ? ", vybrán" : ""}`}
            onClick={() => onToggleSelect(a.id)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onToggleSelect(a.id);
              }
            }}
            className="cursor-pointer outline-none focus-visible:[&>circle:first-child]:stroke-[#4da3ff]"
          >
            <circle cx={sx(a.pos[0])} cy={sy(a.pos[1])} r={r + 5} fill="none" stroke={isSel ? "#4da3ff" : st ? STATUS_COLOR[st] : "transparent"} strokeWidth={isSel ? 4 : 3} opacity={isSel ? 1 : 0.7} />
            <circle cx={sx(a.pos[0])} cy={sy(a.pos[1])} r={r} fill={el.color} stroke="rgba(0,0,0,0.35)" strokeWidth={1.5} />
            <text x={sx(a.pos[0])} y={sy(a.pos[1])} textAnchor="middle" dominantBaseline="central" fontSize={r > 14 ? 14 : 12} fontWeight={800} fill={lum > 150 ? "#111" : "#fff"}>
              {a.symbol}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
