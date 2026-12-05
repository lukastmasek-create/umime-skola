import type { Question } from "@/features/zavod-promen/questions";
import { FORM_IDS, makeRng, shuffle, type FormId } from "@/features/zavod-promen/track";

export type Mode = "archery" | "dodge";
export const ROUNDS = 8;
export const FORMS_EVERY = 2;
export const LETTERS = ["A", "B", "C"] as const;
export type AnswerIndex = 0 | 1 | 2;
export const ANSWER_INDEXES: readonly AnswerIndex[] = [0, 1, 2];
export const ARCHERY_LIMIT = 20;
export const ARROW_FLIGHT = 0.27;
const JUMP_DURATION = 0.86;
const TARGET_PAUSE = 0.36;
const HEIGHTS = ["low", "middle", "high"] as const;
type Height = (typeof HEIGHTS)[number];

export const MODES = {
  archery: {
    path: "lukostrelba",
    title: "Lukostřelba",
    description: "Namiř luk a tref letící terč se správnou odpovědí.",
  },
  dodge: {
    path: "uhni",
    title: "Uhni!",
    description: "Vyhni se terčům s chybnými odpověďmi. Správný terč nech, ať tě trefí.",
  },
} satisfies Record<Mode, { path: string; title: string; description: string }>;

export const ARENAS = {
  walk: { name: "Lesní mýtina", color: "#88e0aa" },
  car: { name: "Pouštní silnice", color: "#ffd24d" },
  boat: { name: "Modrá řeka", color: "#71ccff" },
  plane: { name: "Nebeské ostrovy", color: "#c5adff" },
} satisfies Record<FormId, { name: string; color: string }>;

export type Target = { answer: AnswerIndex; height: Height };
export type Play = {
  question: Question;
  index: number;
  form: FormId;
  elapsed: number;
  lane: number;
  jumpAt: number;
  crouched: boolean;
  nextTarget: number;
  wave: Target[];
  travel: number;
  shot: { answer: AnswerIndex; at: number } | null;
  collisions: number;
  resolved: boolean;
};

export type Result = { outcome: "correct" | "wrong" | "missed"; question: Question; hits: number };
export type Move = "left" | "right" | "jump" | "crouch";
export type Position = { x: number; y: number };

export function createPlay(question: Question, index: number, seed: number): Play {
  const phase = Math.floor(index / FORMS_EVERY);
  const rng = makeRng(seed + index);
  const heights = shuffle(HEIGHTS, rng);
  return {
    question, index, form: FORM_IDS[phase], elapsed: 0, lane: 0, jumpAt: -Infinity, crouched: false,
    nextTarget: 0, wave: shuffle(ANSWER_INDEXES, rng).map((answer, i) => ({ answer, height: heights[i] })),
    travel: 4.5 - phase * 0.35, shot: null, collisions: 0, resolved: false,
  };
}

export function archeryPosition(answer: AnswerIndex, time: number, form: FormId, still: boolean): Position {
  const phase = time * { walk: 1.15, car: 1.8, boat: 1.35, plane: 2.1 }[form] + answer * 2.1;
  const vertical = [36, 24, 40][answer];
  return {
    x: 17 + 33 * answer + (still ? 0 : Math.sin(phase) * 2.8),
    y: vertical + (still ? 0 : Math.cos(phase * 0.88) * (form === "boat" ? 9 : 6)),
  };
}

export function targetProgress(play: Play) {
  return (play.elapsed - TARGET_PAUSE - play.nextTarget * (play.travel + TARGET_PAUSE)) / play.travel;
}

const DODGE_Y = { low: 72, middle: 64, high: 53 } satisfies Record<Height, number>;

export function dodgePosition(height: Height, progress: number): Position {
  return { x: 50, y: 29 + progress ** 1.3 * (DODGE_Y[height] - 29) };
}

export function jumpHeight(play: Play) {
  const progress = (play.elapsed - play.jumpAt) / JUMP_DURATION;
  return progress >= 0 && progress < 1 ? Math.sin(Math.PI * progress) * 1.35 : 0;
}

export function jump(play: Play) {
  if (play.elapsed - play.jumpAt >= JUMP_DURATION) play.jumpAt = play.elapsed;
}

export function finish(play: Play, outcome: Result["outcome"]): Result {
  play.resolved = true;
  return { outcome, question: play.question, hits: play.collisions };
}

export function advance(play: Play, mode: Mode, delta: number, moves: ReadonlySet<Move>): Result | "collision" | null {
  play.elapsed += delta;
  if (mode === "archery") {
    if (play.shot) {
      if (play.elapsed - play.shot.at >= ARROW_FLIGHT) {
        return finish(play, play.question.correct === play.shot.answer ? "correct" : "wrong");
      }
      return null;
    }
    return play.elapsed >= ARCHERY_LIMIT ? finish(play, "missed") : null;
  }

  const direction = Number(moves.has("right")) - Number(moves.has("left"));
  play.lane += (direction - play.lane) * (1 - Math.exp(-delta * 15));
  const lift = jumpHeight(play);
  play.crouched = moves.has("crouch") && lift < 0.12;
  if (targetProgress(play) < 1) return null;

  const target = play.wave[play.nextTarget++];
  const hit = Math.abs(play.lane) < 0.58 && !(target.height === "high" && play.crouched)
    && !(target.height === "low" && lift >= 0.62);
  if (target.answer === play.question.correct) return finish(play, hit ? "correct" : "missed");
  if (!hit) return null;

  play.collisions += 1;
  return "collision";
}
