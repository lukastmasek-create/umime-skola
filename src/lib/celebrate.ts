// Oslavný výbuch konfet v paletě webu: krátký a šťavnatý. Hlavní sprška čtverečků a koleček
// a hned po ní pár hvězdiček, které vyletí výš a pomaleji dosednou. Celé to trvá zhruba 1,5 s.
// Při omezení pohybu (systém nebo přepínač „Animace“, data-motion="off") se nic nespustí.

import confetti from "canvas-confetti";
import { prefersReducedMotion } from "@/lib/motion";

/** Konfety v barvách webu: zlatá, korálová, nebeská, mátová, fialová a krémová. */
export const CELEBRATE_COLORS = ["#ffc933", "#ff8a6b", "#8fd0ff", "#7ee0b0", "#b49cff", "#fff2d4"];

export type CelebrateOptions = {
  /** Počátek ve zlomcích okna (0..1), jako u canvas-confetti. */
  origin?: { x: number; y: number };
  /** Síla: 1 = běžná odměna, 2+ = velká (level, výhra). */
  power?: number;
  colors?: string[];
};

export function celebrate({ origin = { x: 0.5, y: 0.5 }, power = 1, colors = CELEBRATE_COLORS }: CelebrateOptions = {}) {
  if (typeof window === "undefined" || prefersReducedMotion()) return;
  const p = Math.max(0.4, Math.min(3, power));
  const base = {
    origin,
    colors,
    disableForReducedMotion: true,
    zIndex: 80,
  };
  // hlavní sprška: rychlý start, silný odpor vzduchu, krátká životnost
  void confetti({
    ...base,
    particleCount: Math.round(34 * p),
    spread: 58 + 14 * p,
    startVelocity: 26 + 6 * p,
    decay: 0.9,
    gravity: 1.15,
    ticks: 140,
    scalar: 0.85,
    shapes: ["square", "circle"],
  });
  // hvězdičky: méně, výš a pomaleji
  void confetti({
    ...base,
    particleCount: Math.round(8 * p),
    spread: 36 + 10 * p,
    startVelocity: 34 + 6 * p,
    decay: 0.92,
    gravity: 0.8,
    ticks: 170,
    scalar: 1.1,
    shapes: ["star"],
    colors: [colors[0], "#fff2d4"],
  });
}
