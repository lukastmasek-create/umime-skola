import type { Scene } from "../kit/scenes";

// What a pet reacts to. Everything is derived from the beat's scene so the characters respond to what is on screen.
export type Look = { at: number; x?: number; y?: number; cam?: boolean };

// Moments (beat-local seconds) where something pops onto the card: the pet gives a small nod and hop.
export function sceneTaps(s: Scene): number[] {
  switch (s.type) {
    case "quiz": return [0.15, ...s.answers.map((_, i) => 0.45 + i * 0.12)];
    case "pips": return Array.from({ length: s.lit }, (_, k) => 0.45 + k * 0.2);
    case "rows": return s.rows.map((_, i) => 0.1 + i * 0.13);
    case "steps":
      if (s.phase === "first") return [0.2, 0.7];
      if (s.phase === "climb") return [0.9, 1.5];
      if (s.phase === "all") return [0.15, 0.55, 0.97, 1.39, 1.81];
      return [0.9];
    case "chat": return s.messages.flatMap((m) => (m.from === "me" ? [m.at] : [m.at, ...m.lines.map((_, k) => m.at + 0.25 + k * 0.55)]));
    case "chips": return s.chips.map((_, i) => 0.3 + i * 0.1);
    case "notebook": return [0.5];
    case "badge": return [0.15];
    case "end": return [0.35, 0.5, 0.8];
  }
}

// Where the pet looks, in screen pixels (1080x1920). Quiz: the question, then the answer that gets revealed, then the viewer.
export function sceneLook(s: Scene, dur: number): Look[] {
  if (s.type === "quiz") {
    const shown = s.picked ?? s.correct;
    return [{ at: 0, x: 540, y: 810 }, { at: s.revealAt - 0.55, x: 540, y: 1045 + 155 * shown }, { at: s.revealAt + 0.9, cam: true }];
  }
  if (s.type === "pips") return [{ at: 0, x: 540, y: 1000 }, { at: 0.45 + (s.lit - 1) * 0.2 + 0.5, cam: true }];
  if (s.type === "steps") return [{ at: 0, x: 540, y: 1250 }, { at: dur * 0.7, cam: true }];
  if (s.type === "end") return [{ at: 0, x: 540, y: 1000 }, { at: 0.9, cam: true }];
  return [{ at: 0, x: 540, y: 1100 }, { at: Math.max(0.6, dur * 0.6), cam: true }];
}
