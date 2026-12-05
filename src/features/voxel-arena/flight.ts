import type { FormId } from "@/features/zavod-promen/track";
import type { AnswerIndex, Target } from "./game";

export type Flight = {
  answer: AnswerIndex;
  x: number;
  y: number;
  z: number;
  yaw: number;
  bank: number;
} & ({ kind: "archery" } | { kind: "dodge"; progress: number; heightScale: number });

export type Impact = { flight: Flight; kind: "pass" | "correct" | "wrong"; age: number };

const TEMPO: Record<FormId, number> = { walk: 1, car: 1.24, boat: 1.12, plane: 1.43 };
const DODGE_BANDS = { low: [0.31, 0.43], middle: [1.04, 0.70], high: [1.91, 0.68] } as const;
const FALLBACK_HEIGHT = { low: 76, middle: 68, high: 55 };

export function archeryFlight(answer: AnswerIndex, time: number, form: FormId, still: boolean): Flight {
  const phase = time * TEMPO[form];
  const sweep = Math.sin(phase * 1.27) * 3.4;
  const drift = Math.sin(phase * (1.7 + answer * 0.22) + answer * 2.3);
  const rise = [
    Math.sin(phase * 2.6 + 0.9) * 13,
    Math.cos(phase * 2.05) * 15,
    Math.sin(phase * 2.3 + 2.4) * 10 + Math.sin(phase * 4.65) * 3,
  ][answer];
  return {
    kind: "archery", answer,
    x: [17.5, 50, 82.5][answer] + (still ? 0 : sweep + drift * 3.25),
    y: [39, 28, 41][answer] + (still ? 0 : rise),
    z: -13 + (still ? 0 : Math.cos(phase * 1.9 + answer * 2) * 3.4),
    yaw: still ? 0 : drift * 0.40,
    bank: still ? 0 : Math.cos(phase * 2.3 + answer * 1.6) * 0.27,
  };
}

export function dodgeFlight(target: Target, progress: number, form: FormId, still: boolean): Flight {
  const bend = Math.max(0, Math.sin(Math.PI * progress));
  const weave = Math.cos(progress * Math.PI * 2.6 + target.answer * 2.2);
  const [height, heightScale] = DODGE_BANDS[target.height];
  return {
    kind: "dodge", answer: target.answer, progress, heightScale,
    x: still ? 0 : bend * target.entry * (2.1 + weave * 0.58),
    y: height + (form === "plane" ? 0.5 : 0) + (still ? 0 : bend * 0.26 * weave),
    z: 35 * (progress ** 1.64 - 1),
    yaw: still ? 0 : bend * (target.entry * 0.52 + weave * 0.18),
    bank: still ? 0 : bend * target.entry * 0.29,
  };
}

export function dodgeFallback(target: Target, flight: Flight, still: boolean) {
  const progress = flight.kind === "dodge" ? flight.progress : 0;
  const depth = progress ** 2.1;
  return {
    x: 50 + flight.x * 2.5,
    y: 29 + depth * (FALLBACK_HEIGHT[target.height] - 29),
    scale: still ? 1 : 0.75 + depth * 0.42,
  };
}
