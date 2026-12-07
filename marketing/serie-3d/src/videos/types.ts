import type { Accent } from "../theme";
import type { Scene } from "../kit/scenes";
import type { ModelId, Mood } from "../three/Pets";

// dur = estimated spoken length of the beat in seconds. Real timing comes from public/<id>.json (npm run align).
export type Pet = { model: ModelId; side: "l" | "r"; mood: Mood };
export type Beat = { dur: number; pet?: Pet; kicker?: string; head?: string[]; accent: Accent; scene: Scene; kicks?: number[] };
export type VideoSpec = { id: string; title: string; beats: Beat[] };

export const TAIL = 0.9;
export const estimateStarts = (v: VideoSpec) => {
  const starts: number[] = [];
  let acc = 0;
  for (const b of v.beats) {
    starts.push(acc);
    acc += b.dur;
  }
  return { starts, total: acc + TAIL };
};
