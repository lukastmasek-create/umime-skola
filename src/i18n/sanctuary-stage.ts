import type { Locale } from "./config";

// Texty scény postavy ve Svatyni profilu (CharacterStage). Ostatní jazyky zatím používají angličtinu.
export type StageText = {
  stageLabel: string;
  toolbarLabel: string;
  zoomIn: string;
  zoomOut: string;
  rotateLeft: string;
  rotateRight: string;
  resetView: string;
  hint: string;
  loading: string;
  backdropLabel: string;
  floatingClose: string;
  floatingBack: string;
  floatingLabel: string;
};

const cs: StageText = {
  stageLabel: "Scéna postavy",
  toolbarLabel: "Ovládání pohledu na postavu",
  zoomIn: "Přiblížit",
  zoomOut: "Oddálit",
  rotateLeft: "Otočit doleva",
  rotateRight: "Otočit doprava",
  resetView: "Obnovit pohled",
  hint: "Tažením postavu otočíš, kolečkem nebo štípnutím přiblížíš.",
  loading: "Načítám scénu postavy",
  backdropLabel: "Zarámované pozadí postavy",
  floatingClose: "Skrýt malý náhled postavy",
  floatingBack: "Zpět na scénu postavy",
  floatingLabel: "Malý náhled postavy",
};

const en: StageText = {
  stageLabel: "Character stage",
  toolbarLabel: "Character view controls",
  zoomIn: "Zoom in",
  zoomOut: "Zoom out",
  rotateLeft: "Rotate left",
  rotateRight: "Rotate right",
  resetView: "Reset view",
  hint: "Drag to turn the character, use the wheel or pinch to zoom.",
  loading: "Loading the character stage",
  backdropLabel: "Framed character backdrop",
  floatingClose: "Hide the small character preview",
  floatingBack: "Back to the character stage",
  floatingLabel: "Small character preview",
};

const T: Record<Locale, StageText> = { cs, en, de: en, ru: en, uk: en, ja: en, es: en, fr: en };

export function getStageText(locale: Locale): StageText {
  return T[locale];
}
