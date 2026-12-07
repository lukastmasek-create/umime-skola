import type { VideoSpec } from "./types";

// Facts: src/i18n/ai-space.ts (8 mode names, "Přiložit fotku", "Diktovat", grade picker, disclaimer text).
// The fraction example 2/3 + 3/4 = 17/12 = 1 5/12 is checked by hand. Replies on screen are illustrative.
const GRADES = ["1. třída", "2. třída", "3. třída", "4. třída", "5. třída", "6. třída", "7. třída", "8. třída", "9. třída", "Střední škola"] as const;
const ACC = ["yellow", "coral", "blue", "mint", "violet"] as const;

export const aiProstor: VideoSpec = {
  id: "ai-prostor",
  title: "AI prostor",
  beats: [
    { pet: { model: "voxy", side: "r", mood: "think" }, dur: 2.6, kicker: "AI prostor", head: ["Zasekl ses", "*na úkolu?*"], accent: "violet", scene: { type: "notebook", text: "2/3 + 3/4 = ?" } },
    { pet: { model: "voxy", side: "r", mood: "cheer" }, dur: 2.4, kicker: "Přiložit fotku", head: ["*Vyfoť* ho"], accent: "blue", kicks: [0.5], scene: { type: "chat", mode: "Doučovač", messages: [{ from: "me", kind: "photo", text: "2/3 + 3/4 = ?", at: 0.5 }] } },
    { pet: { model: "voxy", side: "l", mood: "idle" }, dur: 4.2, kicker: "Režim Doučovač", head: ["AI vysvětlí", "*krok po kroku*"], accent: "mint", scene: { type: "chat", mode: "Doučovač", messages: [{ from: "me", kind: "photo", text: "2/3 + 3/4 = ?", at: 0.1 }, { from: "ai", at: 0.8, lines: ["8/12 + 9/12", "= 17/12", "= 1 5/12"] }] } },
    { pet: { model: "voxy", side: "l", mood: "idle" }, dur: 2.6, kicker: "Diktovat", head: ["Nebo to řekni", "*nahlas*"], accent: "coral", scene: { type: "badge", glyph: "mic", title: "Zeptej se hlasem", accent: "coral" } },
    { pet: { model: "voxy", side: "r", mood: "idle" }, dur: 6.0, kicker: "Jeden prostor", head: ["*8 režimů*", "v jednom"], accent: "yellow", scene: { type: "chips", cols: 1, size: 44, chips: [{ label: "Doučovač", accent: "blue" }, { label: "Vysvětli jednoduše", accent: "mint" }, { label: "Zkoušej mě", accent: "yellow" }, { label: "Oprav můj text", accent: "coral" }, { label: "Výpisky", accent: "violet" }, { label: "Plán učení", accent: "blue" }, { label: "Konverzace", accent: "mint" }, { label: "Nápady", accent: "yellow" }] } },
    { pet: { model: "voxy", side: "r", mood: "cheer" }, dur: 3.4, kicker: "Režim Zkoušej mě", head: ["*Zkoušej* mě"], accent: "yellow", kicks: [2.2], scene: { type: "quiz", counter: "Skóre 4 / 5", question: "3² = ?", answers: ["6", "9", "12"], correct: 1, revealAt: 2.2, points: "Skóre 5 / 5" } },
    { pet: { model: "voxy", side: "l", mood: "think" }, dur: 3.8, kicker: "Přizpůsobí se", head: ["Pro tvůj", "*ročník*"], accent: "blue", scene: { type: "chips", title: "Tvůj ročník", cols: 3, size: 40, hi: { index: 5, at: 1.9 }, chips: GRADES.map((g, i) => ({ label: g, accent: ACC[i % ACC.length] })) } },
    { pet: { model: "kniha", side: "r", mood: "idle" }, dur: 4.0, kicker: "Pozor", head: ["*Ověř si to*"], accent: "yellow", scene: { type: "badge", glyph: "!", title: "AI se může splést.", sub: "Důležité věci si ověř v učebnici nebo u učitele.", accent: "yellow" } },
    { pet: { model: "voxy", side: "r", mood: "idle" }, dur: 5.2, kicker: "Učíme se hrou", head: ["AI prostor", "*ti pomůže*"], accent: "violet", scene: { type: "end", cta: "Vyzkoušej AI prostor" } },
  ],
};
