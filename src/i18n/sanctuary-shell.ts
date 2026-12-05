import type { Locale } from "./config";

// Texty obalu Svatyně: přepínač částí, menu profilu, úprava rozložení karet, kvalita. cs a en jsou ručně,
// ostatní jazyky zatím berou angličtinu (viz docs/SANCTUARY.md, omezení).
export type ShellText = {
  sections: { overview: string; collection: string; craft: string; tasks: string; rewards: string; social: string };
  sectionsLabel: string;
  leaderboard: string;
  teams: string;
  shop: string;
  loadingProfile: string;
  loadFailed: string;
  retry: string;
  degraded: string;
  menu: string;
  editLook: string;
  editProfile: string;
  customizeLayout: string;
  doneLayout: string;
  resetLayout: string;
  hiddenCards: string;
  restoreCard: string;
  noHiddenCards: string;
  allHidden: string;
  cardNames: { practice: string; progress: string; daily: string; recent: string; favorites: string };
  moveUp: string;
  moveDown: string;
  hideCard: string;
  dragCard: string;
  layoutSaveFailed: string;
  quality: string;
  qualityLevels: { low: string; medium: string; high: string };
  overviewTitle: string;
  statPoints: string;
  statRank: string;
  statPlayers: string;
  statPets: string;
  statCity: string;
  unavailable: string;
  signInHint: string;
  levelWord: string;
  stageLabel: string;
  saveFailed: string;
};

const cs: ShellText = {
  sections: { overview: "Přehled", collection: "Sbírka", craft: "Craftování", tasks: "Úkoly", rewards: "Odměny", social: "Přátelé" },
  sectionsLabel: "Části profilu",
  leaderboard: "Žebříček",
  teams: "Týmy",
  shop: "Obchod",
  loadingProfile: "Načítám tvou svatyni…",
  loadFailed: "Profil se nepodařilo načíst. Zkus to prosím znovu.",
  retry: "Zkusit znovu",
  degraded: "Data profilu jsou chvíli nedostupná, ukazuji jen základ.",
  menu: "Menu profilu",
  editLook: "Upravit vzhled",
  editProfile: "Upravit profil a nastavení",
  customizeLayout: "Upravit rozložení karet",
  doneLayout: "Hotovo",
  resetLayout: "Obnovit výchozí rozložení",
  hiddenCards: "Skryté karty",
  restoreCard: "Zobrazit",
  noHiddenCards: "Žádná karta není skrytá.",
  allHidden: "Všechny karty jsou skryté, vidíš jen scénu. Karty vrátíš v menu profilu.",
  cardNames: { practice: "Procvičuj a opakuj", progress: "Úroveň a postup", daily: "Denní úkoly a série", recent: "Nejnovější odemčky", favorites: "Oblíbené" },
  moveUp: "Posunout dřív",
  moveDown: "Posunout později",
  hideCard: "Skrýt kartu",
  dragCard: "Přetáhnout kartu",
  layoutSaveFailed: "Rozložení se nepodařilo uložit, platí jen na tomto zařízení do obnovení stránky.",
  quality: "Kvalita vykreslování",
  qualityLevels: { low: "Nízká", medium: "Střední", high: "Vysoká" },
  overviewTitle: "Tvoje cesta",
  statPoints: "Body",
  statRank: "Pozice v žebříčku",
  statPlayers: "Hráčů celkem",
  statPets: "Mazlíčci",
  statCity: "Městečko",
  unavailable: "nedostupné",
  signInHint: "Přihlas se a otevři svou svatyni.",
  levelWord: "Úroveň",
  stageLabel: "Scéna s tvou postavou",
  saveFailed: "Vzhled se nepodařilo uložit. Zkus to znovu, nebo změny zahoď.",
};

const en: ShellText = {
  sections: { overview: "Overview", collection: "Collection", craft: "Crafting", tasks: "Tasks", rewards: "Rewards", social: "Friends" },
  sectionsLabel: "Profile sections",
  leaderboard: "Leaderboard",
  teams: "Teams",
  shop: "Shop",
  loadingProfile: "Loading your sanctuary…",
  loadFailed: "The profile could not be loaded. Please try again.",
  retry: "Try again",
  degraded: "Profile data is briefly unavailable, showing the basics only.",
  menu: "Profile menu",
  editLook: "Edit look",
  editProfile: "Edit profile and settings",
  customizeLayout: "Edit card layout",
  doneLayout: "Done",
  resetLayout: "Restore default layout",
  hiddenCards: "Hidden cards",
  restoreCard: "Show",
  noHiddenCards: "No card is hidden.",
  allHidden: "All cards are hidden, only the stage is shown. Bring them back from the profile menu.",
  cardNames: { practice: "Practice and review", progress: "Level and progress", daily: "Daily tasks and streak", recent: "Latest unlocks", favorites: "Favorites" },
  moveUp: "Move earlier",
  moveDown: "Move later",
  hideCard: "Hide card",
  dragCard: "Drag card",
  layoutSaveFailed: "The layout could not be saved, it only applies on this device until you reload.",
  quality: "Rendering quality",
  qualityLevels: { low: "Low", medium: "Medium", high: "High" },
  overviewTitle: "Your journey",
  statPoints: "Points",
  statRank: "Leaderboard rank",
  statPlayers: "Players in total",
  statPets: "Pets",
  statCity: "Town",
  unavailable: "unavailable",
  signInHint: "Sign in to enter your sanctuary.",
  levelWord: "Level",
  stageLabel: "Stage with your character",
  saveFailed: "The look could not be saved. Try again or discard the changes.",
};

const T: Record<Locale, ShellText> = { cs, en, de: en, ru: en, uk: en, ja: en, es: en, fr: en };
export const getShellText = (locale: Locale): ShellText => T[locale];
