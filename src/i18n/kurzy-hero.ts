import type { Locale } from "./config";

// Doplňkové texty hlavičky stránky Kurzy (název a podtitulek zůstávají ve slovníku kurzyPage).
export type KurzyHeroText = {
  eyebrow: string;
  target: string;
};

const t: Record<Locale, KurzyHeroText> = {
  cs: { eyebrow: "Tvoje cesta školou", target: "Mířím na:" },
  en: { eyebrow: "Your path through school", target: "Heading to:" },
  de: { eyebrow: "Dein Weg durch die Schule", target: "Mein Ziel:" },
  ru: { eyebrow: "Твой путь по школе", target: "Моя цель:" },
  uk: { eyebrow: "Твій шлях у школі", target: "Моя мета:" },
  ja: { eyebrow: "きみの学びの道", target: "めざすのは：" },
  es: { eyebrow: "Tu recorrido escolar", target: "Mi meta:" },
  fr: { eyebrow: "Ton parcours scolaire", target: "Mon objectif :" },
};

export function getKurzyHeroText(locale: Locale): KurzyHeroText {
  return t[locale] ?? t.cs;
}
