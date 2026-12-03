// Motivy animovaných světů předmětů (kurz, výběr obtížnosti a výběr her).
// Barvy, vzory a tvary jsou ve subject-world.css podle data-world; tady jsou jen znaky,
// které se vznášejí v pozadí, a styl jejich pohybu.
export type WorldFx = "rise" | "fall" | "drift" | "twinkle";

export type SubjectWorldSpec = { fx: WorldFx; glyphs: string[] };

export const SUBJECT_WORLDS: Record<string, SubjectWorldSpec> = {
  cestina: { fx: "fall", glyphs: ["A", "á", "Č", "ř", "Ž", "y", "ý", "ě", "?", "!"] },
  literatura: { fx: "fall", glyphs: ["❝", "❞", "¶", "§", "✎", "❦", "❝", "¶", "✎", "❞"] },
  anglictina: { fx: "drift", glyphs: ["Hi", "Yes", "the", "of", "ing", "?", "th", "OK", "Hey", "go"] },
  nemcina: { fx: "drift", glyphs: ["ß", "ä", "ö", "ü", "Der", "Die", "Das", "ge", "ein", "ich"] },
  rustina: { fx: "fall", glyphs: ["Я", "Ж", "Щ", "Ш", "Д", "Б", "ы", "Ф", "Э", "Ю"] },
  matematika: { fx: "rise", glyphs: ["+", "−", "×", "÷", "π", "∑", "√", "=", "%", "∞"] },
  dejepis: { fx: "rise", glyphs: ["I", "V", "X", "L", "C", "D", "M", "✦", "†", "X"] },
  zemepis: { fx: "twinkle", glyphs: ["N", "S", "E", "W", "◎", "✦", "⌖", "°", "◎", "✦"] },
  prirodopis: { fx: "fall", glyphs: ["✿", "❀", "❦", "✾", "❧", "✿", "❀", "❦", "✾", "❧"] },
  fyzika: { fx: "twinkle", glyphs: ["e⁻", "λ", "Ω", "Δ", "v", "F", "~", "ħ", "c", "∿"] },
  chemie: { fx: "rise", glyphs: ["○", "◦", "H₂O", "CO₂", "O₂", "●", "Na", "○", "◦", "pH"] },
  obcanka: { fx: "twinkle", glyphs: ["★", "§", "✦", "☆", "⚖", "★", "§", "✦", "☆", "⚖"] },
  hudebka: { fx: "rise", glyphs: ["♪", "♫", "♩", "♬", "♭", "♯", "♪", "♫", "♩", "♬"] },
  francouzstina: { fx: "drift", glyphs: ["é", "è", "ç", "à", "œ", "Oui", "Bon", "❝", "ê", "ù"] },
  spanelstina: { fx: "drift", glyphs: ["¿", "¡", "ñ", "Hola", "á", "í", "♥", "✦", "ó", "ú"] },
};

const FALLBACK: SubjectWorldSpec = { fx: "twinkle", glyphs: ["✦", "★", "✧", "✦", "★", "✧", "✦", "★"] };

export function subjectWorld(slug: string | undefined): SubjectWorldSpec {
  return (slug && SUBJECT_WORLDS[slug]) || FALLBACK;
}

// Rozmístění znaků je dané indexem (žádná náhoda), takže server a klient vykreslí totéž.
export function glyphStyle(index: number): { x: number; t: number; d: number; s: number; y: number } {
  const t = 15 + ((index * 7) % 13);
  return {
    x: 4 + ((index * 37 + 11) % 90),
    y: 6 + ((index * 53 + 17) % 84),
    t,
    d: -((index * 5) % t),
    s: 1.15 + ((index * 3) % 5) * 0.4,
  };
}
