import { withFallbacks, type Locale } from "./config";

// Texty úvodního ilustrovaného hrdiny nové úvodní stránky. Název „Učíme se hrou“ zůstává ve všech jazycích.
export type HomeWorldHeroText = {
  title: string;
  ribbon: string;
  description: string;
  joinGame: { label: string; sub: string };
  start: { label: string; sub: string };
  chipsLabel: string;
  chips: { courses: string; games: string; challenges: string; community: string };
};

const TITLE = "Učíme se hrou";

const t = withFallbacks<HomeWorldHeroText>({
  cs: {
    title: TITLE,
    ribbon: "Procvičuj učivo hrou.",
    description: "Vyber si téma, vyzkoušej kvíz nebo se připoj ke společné hře.",
    joinGame: { label: "Připojit se ke hře", sub: "zadej herní PIN" },
    start: { label: "Začít", sub: "nové dobrodružství" },
    chipsLabel: "Rychlé odkazy",
    chips: { courses: "Interaktivní kurzy", games: "Vzdělávací hry", challenges: "Výzvy", community: "Komunita" },
  },
  en: {
    title: TITLE,
    ribbon: "Turn practice into play.",
    description: "Choose a topic, try a quiz, or join a game with others.",
    joinGame: { label: "Join a game", sub: "enter the game PIN" },
    start: { label: "Start", sub: "a new adventure" },
    chipsLabel: "Quick links",
    chips: { courses: "Interactive courses", games: "Educational games", challenges: "Challenges", community: "Community" },
  },
  de: {
    title: TITLE,
    ribbon: "Spielend Wissen festigen.",
    description: "Wähle ein Thema, probiere ein Quiz aus oder spiele gemeinsam mit anderen.",
    joinGame: { label: "Spiel beitreten", sub: "Spiel-PIN eingeben" },
    start: { label: "Loslegen", sub: "ein neues Abenteuer" },
    chipsLabel: "Schnellzugriff",
    chips: { courses: "Interaktive Kurse", games: "Lernspiele", challenges: "Herausforderungen", community: "Community" },
  },
  ru: {
    title: TITLE,
    ribbon: "Закрепляй знания в игре.",
    description: "Выбери тему, пройди викторину или присоединись к совместной игре.",
    joinGame: { label: "Присоединиться к игре", sub: "введи PIN игры" },
    start: { label: "Начать", sub: "новое приключение" },
    chipsLabel: "Быстрые ссылки",
    chips: { courses: "Интерактивные курсы", games: "Обучающие игры", challenges: "Испытания", community: "Сообщество" },
  },
});

export function getHomeWorldHeroText(locale: Locale): HomeWorldHeroText {
  return t[locale] ?? t.cs;
}
