import type { VideoSpec } from "./types";

// Facts: src/lib/review.ts (Leitner boxes, BOX_INTERVAL_DAYS [1,2,4,8,16], wrong answer = box 0 due tomorrow,
// correct = next box, after the last box the item is dropped), src/app/api/opakovani/route.ts (REVIEW_BATCH 10).
export const opakovani: VideoSpec = {
  id: "opakovani",
  title: "Opakování chyb",
  beats: [
    { pet: { model: "kote", side: "r", mood: "sad" }, dur: 4.0, kicker: "Opakování chyb", head: ["Spletl ses?", "*Super!*"], accent: "coral", kicks: [2.0], scene: { type: "quiz", counter: "Otázka 6 / 10", question: "7 × 8 = ?", answers: ["54", "56", "64"], correct: 1, picked: 2, revealAt: 2.0, verdict: "Špatně" } },
    { pet: { model: "kote", side: "l", mood: "idle" }, dur: 4.6, kicker: "Krabička 1", head: ["Chybu si hra", "*zapamatuje*"], accent: "blue", scene: { type: "steps", phase: "first" } },
    { pet: { model: "kote", side: "r", mood: "cheer" }, dur: 5.0, kicker: "Odpověď sedí", head: ["Správně?", "Jdeš *dál*"], accent: "violet", kicks: [1.5], scene: { type: "steps", phase: "climb" } },
    { pet: { model: "kote", side: "l", mood: "idle" }, dur: 5.0, kicker: "Pauzy se prodlužují", head: ["1 · 2 · 4 · 8 ·", "*16 dní*"], accent: "mint", scene: { type: "steps", phase: "all" } },
    { pet: { model: "kote", side: "r", mood: "cheer" }, dur: 5.2, kicker: "Poslední krabička", head: ["Po poslední", "*zmizí*"], accent: "yellow", kicks: [1.15], scene: { type: "steps", phase: "done" } },
    { pet: { model: "kniha", side: "l", mood: "idle" }, dur: 4.6, kicker: "Dávky", head: ["Po *deseti*", "otázkách"], accent: "blue", kicks: [2.3], scene: { type: "pips", total: 10, lit: 10, label: "Dávka opakování", chip: { at: 2.4, text: "nejvýš 10 otázek", accent: "yellow" } } },
    { pet: { model: "kote", side: "r", mood: "idle" }, dur: 5.6, kicker: "Učíme se hrou", head: ["Chyba není", "*konec*"], accent: "coral", scene: { type: "end", cta: "Otevři Opakování" } },
  ],
};
