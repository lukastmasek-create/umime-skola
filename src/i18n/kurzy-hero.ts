import { withFallbacks, type Locale } from "./config";

// Doplňkové texty hlavičky stránky Kurzy (název a podtitulek zůstávají ve slovníku kurzyPage).
export type KurzyHeroText = {
  eyebrow: string;
  target: string;
};

const t = withFallbacks<KurzyHeroText>({
  cs: { eyebrow: "Tvoje cesta školou", target: "Mířím na:" },
  en: { eyebrow: "Your path through school", target: "Heading to:" },
  de: { eyebrow: "Dein Weg durch die Schule", target: "Mein Ziel:" },
  ru: { eyebrow: "Твой путь по школе", target: "Моя цель:" },
});

export function getKurzyHeroText(locale: Locale): KurzyHeroText {
  return t[locale] ?? t.cs;
}
