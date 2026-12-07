import { spring } from "remotion";
import { FPS } from "../theme";
import { useBeat } from "./ctx";

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const easeOut = (p: number) => 1 - Math.pow(1 - clamp01(p), 3);
export const easeInOut = (p: number) => {
  const x = clamp01(p);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
export const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

type Cfg = { damping?: number; stiffness?: number; mass?: number };
const SOFT: Cfg = { damping: 13, stiffness: 130, mass: 0.8 };

// Spring on a time in seconds (negative time = not started yet).
export const sp = (t: number, cfg: Cfg = SOFT) => (t <= 0 ? 0 : spring({ frame: t * FPS, fps: FPS, config: cfg }));
export const useSp = (delay = 0, cfg: Cfg = SOFT) => sp(useBeat().t - delay, cfg);
