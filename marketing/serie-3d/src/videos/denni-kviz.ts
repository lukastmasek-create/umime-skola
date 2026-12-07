import type { VideoSpec } from "./types";

// Facts: src/lib/daily-quiz.ts (QUIZ_SIZE 10, TIMED_SECONDS 20, timed x1.5, MAX_STREAK_BONUS 4,
// FLAWLESS_BONUS_POINTS 10 / XP 10, xpFor = 1 + difficulty, difficulty 1-5), src/lib/daily-quiz-board.ts (board per date).
// Questions, names and scores on screen are illustrative.
export const denniKviz: VideoSpec = {
  id: "denni-kviz",
  title: "Denní kvíz",
  beats: [
    { pet: { model: "kote", side: "r", mood: "cheer" }, dur: 3.0, kicker: "Denní kvíz", head: ["Každý den", "*nový* kvíz"], accent: "yellow", kicks: [2.2], scene: { type: "quiz", counter: "Otázka 1 / 10", question: "9 × 6 = ?", answers: ["52", "54", "56"], correct: 1, revealAt: 2.2, points: "Správně!" } },
    { pet: { model: "kote", side: "l", mood: "think" }, dur: 4.8, kicker: "Tvoje pravidla", head: ["Deset otázek,", "*tvoje* téma"], accent: "blue", scene: { type: "rows", rows: [{ label: "Téma", value: "Všechna témata", accent: "blue" }, { label: "Obtížnost", value: "1 až 5", accent: "violet" }, { label: "Otázek", value: "10", accent: "yellow" }], hi: { index: 1, at: 3.0 } } },
    { pet: { model: "kote", side: "r", mood: "cheer" }, dur: 6.6, kicker: "Časový režim", head: ["Stíháš", "*20 sekund?*"], accent: "coral", kicks: [3.6], scene: { type: "quiz", counter: "Otázka 4 / 10", question: "√81 = ?", answers: ["7", "9", "11"], correct: 1, revealAt: 3.6, timer: 20, points: "Body ×1,5" } },
    { pet: { model: "hvezda", side: "l", mood: "idle" }, dur: 5.2, kicker: "Za správnou odpověď", head: ["*Body* i", "*zkušenosti*"], accent: "yellow", scene: { type: "rows", rows: [{ label: "Body", value: "obtížnost + série", accent: "yellow" }, { label: "XP", value: "1 + obtížnost", accent: "blue" }], hi: { index: 0, at: 3.4 } } },
    { pet: { model: "kote", side: "r", mood: "cheer" }, dur: 5.2, kicker: "Správně za sebou", head: ["Série ti přidá", "*bonus*"], accent: "mint", kicks: [2.2], scene: { type: "pips", total: 10, lit: 6, label: "Série", chip: { at: 2.2, text: "bonus až +4 body", accent: "yellow" } } },
    { pet: { model: "trofej", side: "r", mood: "cheer" }, dur: 6.2, kicker: "Bezchybné kolo", head: ["Bez chyby?", "*+10* bodů i XP"], accent: "violet", kicks: [2.75], scene: { type: "pips", total: 10, lit: 10, label: "10 z 10", banner: { at: 2.75, a: "+10 bodů", b: "+10 XP" } } },
    { pet: { model: "kote", side: "l", mood: "cheer" }, dur: 4.6, kicker: "Žebříček dne", head: ["Kolikátý", "*jsi?*"], accent: "blue", kicks: [2.4], scene: { type: "rows", rows: [{ label: "1. Ema", value: "86 b.", accent: "yellow", fill: 0.95 }, { label: "2. Tomáš", value: "79 b.", accent: "blue", fill: 0.85 }, { label: "3. Ty", value: "71 b.", accent: "mint", fill: 0.75 }, { label: "4. Matyáš", value: "64 b.", accent: "violet", fill: 0.66 }], hi: { index: 2, at: 2.4 } } },
    { pet: { model: "kote", side: "r", mood: "idle" }, dur: 5.4, kicker: "Učíme se hrou", head: ["Zítra čeká", "*nový kvíz*"], accent: "yellow", scene: { type: "end", cta: "Zahraj si dnešní kvíz" } },
  ],
};
