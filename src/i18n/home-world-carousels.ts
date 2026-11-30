// Texty dvou karuselů nové úvodní stránky: předměty („Co si dnes zahrajeme?“) a banner („Objevuj nové světy“).
import { withFallbacks } from "./config";
import type { Locale } from "./config";

export type HomeWorldBannerSlideKey = "worlds" | "escape" | "together";
export type HomeWorldCoreSubjectKey = "math" | "czech" | "english" | "nature" | "history" | "tech";

type CarouselsText = {
  subjects: {
    title: string;
    showAll: string;
    regionLabel: string;
    prev: string;
    next: string;
    page: (n: number) => string;
    // Doplněk pro čtečky, když se zobrazený název liší od skutečného předmětu.
    realSubject: (subject: string) => string;
    names: Record<HomeWorldCoreSubjectKey, string>;
  };
  banner: {
    regionLabel: string;
    prev: string;
    next: string;
    slideOf: (n: number, total: number) => string;
    goTo: (n: number) => string;
    pause: string;
    play: string;
    slides: Record<HomeWorldBannerSlideKey, { title: string; text: string; cta: string }>;
  };
};

const texts = withFallbacks<CarouselsText>({
  cs: {
    subjects: {
      title: "Co si dnes zahrajeme?",
      showAll: "Zobrazit všechny",
      regionLabel: "Předměty",
      prev: "Předchozí",
      next: "Další",
      page: (n) => `Strana ${n}`,
      realSubject: (s) => `kurzy předmětu ${s}`,
      names: { math: "Matematika", czech: "Čeština", english: "Angličtina", nature: "Příroda", history: "Historie", tech: "Technika" },
    },
    banner: {
      regionLabel: "Objevuj nové světy",
      prev: "Předchozí",
      next: "Další",
      slideOf: (n, t) => `${n} z ${t}`,
      goTo: (n) => `Snímek ${n}`,
      pause: "Zastavit přehrávání",
      play: "Spustit přehrávání",
      slides: {
        worlds: { title: "Objevuj nové světy", text: "Příběhy, simulace, výzvy a mnohem víc!", cta: "Prozkoumat" },
        escape: { title: "Únikové hry", text: "Vyřeš hádanky a uteč z místnosti.", cta: "Hrát únikovku" },
        together: { title: "Hraj s kamarády", text: "Připoj se ke hře kódem nebo založ vlastní.", cta: "Hrát spolu" },
      },
    },
  },
  en: {
    subjects: {
      title: "What shall we play today?",
      showAll: "Show all",
      regionLabel: "Subjects",
      prev: "Previous",
      next: "Next",
      page: (n) => `Page ${n}`,
      realSubject: (s) => `${s} courses`,
      names: { math: "Math", czech: "Czech", english: "English", nature: "Nature", history: "History", tech: "Technology" },
    },
    banner: {
      regionLabel: "Discover new worlds",
      prev: "Previous",
      next: "Next",
      slideOf: (n, t) => `${n} of ${t}`,
      goTo: (n) => `Slide ${n}`,
      pause: "Pause autoplay",
      play: "Start autoplay",
      slides: {
        worlds: { title: "Discover new worlds", text: "Stories, simulations, challenges and much more!", cta: "Explore" },
        escape: { title: "Escape rooms", text: "Solve the puzzles and escape the room.", cta: "Play an escape room" },
        together: { title: "Play with friends", text: "Join a game with a code or start your own.", cta: "Play together" },
      },
    },
  },
  de: {
    subjects: {
      title: "Was spielen wir heute?",
      showAll: "Alle anzeigen",
      regionLabel: "Fächer",
      prev: "Zurück",
      next: "Weiter",
      page: (n) => `Seite ${n}`,
      realSubject: (s) => `Kurse im Fach ${s}`,
      names: { math: "Mathe", czech: "Tschechisch", english: "Englisch", nature: "Natur", history: "Geschichte", tech: "Technik" },
    },
    banner: {
      regionLabel: "Entdecke neue Welten",
      prev: "Zurück",
      next: "Weiter",
      slideOf: (n, t) => `${n} von ${t}`,
      goTo: (n) => `Folie ${n}`,
      pause: "Automatische Wiedergabe anhalten",
      play: "Automatische Wiedergabe starten",
      slides: {
        worlds: { title: "Entdecke neue Welten", text: "Geschichten, Simulationen, Herausforderungen und viel mehr!", cta: "Erkunden" },
        escape: { title: "Escape-Spiele", text: "Löse die Rätsel und entkomme aus dem Raum.", cta: "Escape-Spiel starten" },
        together: { title: "Spiel mit Freunden", text: "Tritt mit einem Code bei oder starte dein eigenes Spiel.", cta: "Gemeinsam spielen" },
      },
    },
  },
  ru: {
    subjects: {
      title: "Во что сегодня сыграем?",
      showAll: "Показать все",
      regionLabel: "Предметы",
      prev: "Назад",
      next: "Далее",
      page: (n) => `Страница ${n}`,
      realSubject: (s) => `курсы по предмету «${s}»`,
      names: { math: "Математика", czech: "Чешский", english: "Английский", nature: "Природа", history: "История", tech: "Техника" },
    },
    banner: {
      regionLabel: "Открывай новые миры",
      prev: "Назад",
      next: "Далее",
      slideOf: (n, t) => `${n} из ${t}`,
      goTo: (n) => `Слайд ${n}`,
      pause: "Остановить автопрокрутку",
      play: "Запустить автопрокрутку",
      slides: {
        worlds: { title: "Открывай новые миры", text: "Истории, симуляции, испытания и многое другое!", cta: "Исследовать" },
        escape: { title: "Квесты-побеги", text: "Разгадай загадки и выберись из комнаты.", cta: "Играть в квест" },
        together: { title: "Играй с друзьями", text: "Подключись к игре по коду или создай свою.", cta: "Играть вместе" },
      },
    },
  },
});

export function getHomeWorldCarouselsText(locale: Locale): CarouselsText {
  return texts[locale] ?? texts.cs;
}
