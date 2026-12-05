"use client";

import { useEffect, useMemo, useState } from "react";
import { prefersReducedMotion } from "@/lib/motion";
import "./hud-cards.css";

// Oslava získaných XP uvnitř karty: zlatý záblesk, pixelové částice a „+N XP“ letící k ukazateli.
// Spouští se výhradně ze vstupu `celebration` (rodič ho nastaví až po potvrzení serverem), nikdy z odhadu klienta.

export const CELEBRATION_MS = 1600;
export const PARTICLES = 22; // strop 24 DOM prvků
const COLORS = ["#ffe5a3", "#f4c76b", "#fff7dc", "#a78bfa", "#ffd23a"];

export type CelebrationInput = { id: number; xp: number } | null;
export type ActiveCelebration = { id: number; xp: number; reduced: boolean };

// Stav oslavy odvozený z vlastnosti: nové `id` spustí oslavu, po ~1,6 s zmizí. Starý `celebration` při
// prvním vykreslení se nepřehrává znovu (např. po přepnutí sekce).
export function useCelebration(celebration: CelebrationInput): ActiveCelebration | null {
  const [seen, setSeen] = useState<number | null>(celebration?.id ?? null);
  const [active, setActive] = useState<ActiveCelebration | null>(null);
  if (celebration && celebration.id !== seen) {
    setSeen(celebration.id);
    setActive({ id: celebration.id, xp: celebration.xp, reduced: prefersReducedMotion() });
  }
  const activeId = active?.id;
  useEffect(() => {
    if (activeId == null) return;
    const timer = window.setTimeout(() => setActive((cur) => (cur && cur.id === activeId ? null : cur)), CELEBRATION_MS);
    return () => window.clearTimeout(timer);
  }, [activeId]);
  return active;
}

// Deterministické „náhodné“ číslo ze semínka (id oslavy), ať vykreslení zůstává čisté.
function rng(seed: number) {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

type Particle = { dx: number; dy: number; rot: number; delay: number; size: number; color: string };

export function CelebrationBurst({ active }: { active: ActiveCelebration | null }) {
  const particles = useMemo<Particle[]>(() => {
    if (!active || active.reduced) return [];
    const rand = rng(active.id);
    return Array.from({ length: PARTICLES }, (_, i) => {
      const angle = (i / PARTICLES) * Math.PI * 2 + rand() * 0.5;
      const dist = 46 + rand() * 70;
      return {
        dx: Math.round(Math.cos(angle) * dist),
        dy: Math.round(Math.sin(angle) * dist * 0.8 - 14),
        rot: Math.round((rand() - 0.5) * 360),
        delay: Math.round(rand() * 120),
        size: 4 + Math.round(rand() * 3) * 2,
        color: COLORS[i % COLORS.length],
      };
    });
  }, [active]);

  if (!active || active.reduced) return null;
  return (
    <span key={active.id} className="sx-cel sx-deco" aria-hidden="true">
      <span className="sx-cel-light" />
      {particles.map((p, i) => (
        <span
          key={i}
          className="sx-cel-p"
          style={{
            ["--dx" as string]: `${p.dx}px`,
            ["--dy" as string]: `${p.dy}px`,
            ["--rot" as string]: `${p.rot}deg`,
            width: p.size,
            height: p.size,
            background: p.color,
            animationDelay: `${p.delay}ms`,
          }}
        />
      ))}
    </span>
  );
}
