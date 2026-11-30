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
    ribbon: "Učení, které je hra.",
    description: "Objevuj, zkoumej, tvoř a uč se zábavně – svým tempem.",
    joinGame: { label: "Připojit se ke hře", sub: "zadej herní PIN" },
    start: { label: "Začít", sub: "nové dobrodružství" },
    chipsLabel: "Rychlé odkazy",
    chips: { courses: "Interaktivní kurzy", games: "Vzdělávací hry", challenges: "Výzvy", community: "Komunita" },
  },
  en: {
    title: TITLE,
    ribbon: "Learning that is a game.",
    description: "Discover, explore, create and learn the fun way – at your own pace.",
    joinGame: { label: "Join a game", sub: "enter the game PIN" },
    start: { label: "Start", sub: "a new adventure" },
    chipsLabel: "Quick links",
    chips: { courses: "Interactive courses", games: "Educational games", challenges: "Challenges", community: "Community" },
  },
  de: {
    title: TITLE,
    ribbon: "Lernen, das ein Spiel ist.",
    description: "Entdecke, erforsche, gestalte und lerne mit Spaß – in deinem Tempo.",
    joinGame: { label: "Spiel beitreten", sub: "Spiel-PIN eingeben" },
    start: { label: "Loslegen", sub: "ein neues Abenteuer" },
    chipsLabel: "Schnellzugriff",
    chips: { courses: "Interaktive Kurse", games: "Lernspiele", challenges: "Herausforderungen", community: "Community" },
  },
  ru: {
    title: TITLE,
    ribbon: "Учёба, которая — игра.",
    description: "Открывай, исследуй, твори и учись с удовольствием — в своём темпе.",
    joinGame: { label: "Присоединиться к игре", sub: "введи PIN игры" },
    start: { label: "Начать", sub: "новое приключение" },
    chipsLabel: "Быстрые ссылки",
    chips: { courses: "Интерактивные курсы", games: "Обучающие игры", challenges: "Испытания", community: "Сообщество" },
  },
});

export function getHomeWorldHeroText(locale: Locale): HomeWorldHeroText {
  return t[locale] ?? t.cs;
}
