import type { Question } from "@/features/zavod-promen/questions";
import { FORM_IDS, makeRng, shuffle, type FormId } from "@/features/zavod-promen/track";

export type Mode = "archery" | "dodge";
export const QUESTIONS_PER_FORM = { archery: 2, dodge: 4 };
export const LANE_WIDTH = 3.3;
export const LANES_PER_SECOND = 4.6;
const LANES = [-1, 0, 1] as const;
export type Lane = typeof LANES[number];
export const LANE_NAMES = ["Vlevo", "Uprostřed", "Vpravo"] as const;
// Center above the running surface and vertical scale of each hull.
export const BANDS = { low: [0.61, 0.41], middle: [1.22, 0.56], high: [1.93, 0.56] } as const;
export const LETTERS = ["A", "B", "C"] as const;
export type AnswerIndex = 0 | 1 | 2;
export const ANSWER_INDEXES: readonly AnswerIndex[] = [0, 1, 2];
export const ARCHERY_LIMIT = 20;
// Score the input instant, independent of automatic draw and flight time.
export const GOLD_BONUS = 50;
export const GOLD_PERIOD = 4;
export const GOLD_START = 2.5;
export function isGolden(elapsed: number) {
  return elapsed % GOLD_PERIOD >= GOLD_START;
}

export function archeryRewards(results: readonly Result[]) {
  let streak = 0, best = 0, bonus = 0, last = 0, stars = 0;
  for (const result of results) {
    streak = result.outcome === "correct" ? streak + 1 : 0;
    best = Math.max(best, streak);
    if (result.golden) stars++;
    last = Math.max(0, Math.min(3, streak - 1)) * 10 + (result.golden ? GOLD_BONUS : 0);
    bonus += last;
  }
  return { streak, best, bonus, last, stars };
}

export const DRAW_TIME = 0.32;
export const ARROW_FLIGHT = 0.34;
const JUMP_DURATION = 0.86;
export const QUESTION_TIME = 3;
const TARGET_PAUSE = 0.36;
// Keep enough time to read word problems before the first answer appears.
export function dodgeReadTime(question: Question) {
  return question.prompt.length > 44 ? QUESTION_TIME + 1 : QUESTION_TIME;
}

export function dodgeRewards(results: readonly Result[]) {
  let streak = 0, best = 0, bonus = 0, last = 0;
  for (const result of results) {
    streak = result.outcome === "correct" && result.hits === 0 ? streak + 1 : 0;
    best = Math.max(best, streak);
    last = Math.max(0, Math.min(3, streak - 1)) * 10;
    bonus += last;
  }
  return { streak, best, bonus, last };
}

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
    description: "Přeběhni do pruhu se správnou odpovědí a chyť terč. Chybným terčům uhni.",
  },
} satisfies Record<Mode, { path: string; title: string; description: string }>;

export const ARENAS = {
  walk: { name: "Lesní mýtina", color: "#88e0aa" },
  car: { name: "Pouštní silnice", color: "#ffd24d" },
  boat: { name: "Modrá řeka", color: "#71ccff" },
  plane: { name: "Nebeské ostrovy", color: "#c5adff" },
} satisfies Record<FormId, { name: string; color: string }>;

export type Target = { answer: AnswerIndex; height: Height; lane: Lane };
export type Play = {
  question: Question;
  index: number;
  form: FormId;
  elapsed: number;
  lane: number;
  destination: number;
  duck: number;
  jumpAt: number;
  nextTarget: number;
  wave: Target[];
  readTime: number;
  targetStart: number;
  travel: number;
  draw?: { answer: AnswerIndex; start: number; pointer: number };
  shot: { golden: boolean; start: number; answer: AnswerIndex; at: number } | null;
  collisions: number;
  resolved: boolean;
};

export type Result = { golden?: boolean; outcome: "correct" | "wrong" | "missed"; question: Question; hits: number };
export type Move = "left" | "right" | "jump" | "crouch";

export function createPlay(question: Question, index: number, seed: number, mode: Mode, lane = 0): Play {
  const phase = Math.floor(index / QUESTIONS_PER_FORM[mode]);
  const rng = makeRng(seed + index);
  const lanes = shuffle(LANES, rng);
  const heights = shuffle(HEIGHTS, rng);
  const readTime = mode === "dodge" ? dodgeReadTime(question) : QUESTION_TIME;
  return {
    question, index, form: FORM_IDS[phase], elapsed: 0, lane, destination: lane, duck: 0, jumpAt: -Infinity,
    nextTarget: 0, wave: shuffle(ANSWER_INDEXES, rng).map((answer, i) => ({ answer, height: heights[i], lane: lanes[i] })),
    readTime, targetStart: readTime, travel: 3.8 - phase * 0.3, shot: null, collisions: 0, resolved: false,
  };
}

export function targetProgress(play: Play) {
  return (play.elapsed - play.targetStart) / play.travel;
}

export function jumpHeight(play: Play) {
  const progress = (play.elapsed - play.jumpAt) / JUMP_DURATION;
  return progress >= 0 && progress < 1 ? 4 * progress * (1 - progress) * 1.42 : 0;
}

export function stepLane(play: Play, move: "left" | "right") {
  play.destination = Math.max(-1, Math.min(1, play.destination + (move === "left" ? -1 : 1)));
}

export function jump(play: Play) {
  if (play.elapsed - play.jumpAt >= JUMP_DURATION) play.jumpAt = play.elapsed;
}

export function finish(play: Play, outcome: Result["outcome"]): Result {
  play.resolved = true;
  const result = { outcome, question: play.question, hits: play.collisions };
  return outcome === "correct" && play.shot?.golden ? { ...result, golden: true } : result;
}

function moveUntil(play: Play, time: number, moves: ReadonlySet<Move>) {
  const delta = time - play.elapsed;
  play.elapsed = time;
  const distance = play.destination - play.lane;
  play.lane += Math.sign(distance) * Math.min(Math.abs(distance), delta * LANES_PER_SECOND);
  const lift = jumpHeight(play);
  const crouched = moves.has("crouch") && lift < 0.12;
  play.duck = Math.max(0, Math.min(1, play.duck + (crouched ? 1 : -1) * delta * 9));
  return lift;
}

export function advance(play: Play, mode: Mode, delta: number, moves: ReadonlySet<Move>): Result | "collision" | null {
  if (mode === "archery") {
    play.elapsed += delta;
    if (play.shot) {
      if (play.elapsed - play.shot.at >= ARROW_FLIGHT) {
        return finish(play, play.question.correct === play.shot.answer ? "correct" : "wrong");
      }
      return null;
    }
    return play.elapsed >= ARCHERY_LIMIT ? finish(play, "missed") : null;
  }

  // Sample the crossing itself, not the end of a potentially slow frame.
  const arrival = play.targetStart + play.travel;
  const frameEnd = play.elapsed + delta;
  const lift = moveUntil(play, Math.min(frameEnd, arrival), moves);
  if (frameEnd < arrival) return null;

  const target = play.wave[play.nextTarget++];
  const [center, scale] = BANDS[target.height];
  const halfHeight = 0.86 * scale;
  const hit = Math.abs(play.lane - target.lane) < 0.5
    && lift < center + halfHeight && lift + 2.1 - play.duck * 1.09 > center - halfHeight;
  if (target.answer === play.question.correct) return finish(play, hit ? "correct" : "missed");

  // Accelerate within the wave, not during the initial reading window.
  play.targetStart = arrival + TARGET_PAUSE;
  play.travel = Math.max(2.35, play.travel - 0.45);
  moveUntil(play, frameEnd, moves);
  if (!hit) return null;

  play.collisions += 1;
  return "collision";
}
