import type { Locale } from "./config";

// Texty HUD karet Svatyně profilu (Procvičuj, Postup, Denní úkoly, Nedávné, Oblíbené) a holografické galerie.
// Ostatní jazyky zatím berou angličtinu; odměny v galerii mají vlastní překlady v ProfileShowcase.
export type HudText = {
  practiceTitle: string;
  practice: string;
  practiceHint: string;
  review: string;
  reviewHint: string;
  reviewDue: string; // {n}
  progressTitle: string;
  level: string;
  xp: string;
  xpInLevel: string; // {a} {b}
  xpToNext: string; // {n}
  rank: string; // {n} {m}
  rankShort: string; // {n}
  rankLabel: string;
  points: string;
  upcoming: string;
  upcomingAt: string; // {name} {n}
  unavailable: string;
  loading: string;
  gain: string; // {n}
  gainAnnounce: string; // {n}
  progressLabel: string;
  dailyTitle: string;
  streakDays: string; // {n}
  streakDone: string;
  streakRisk: string;
  streakNone: string;
  todayXp: string; // {n}
  ready: string; // {n}
  nothingReady: string;
  expand: string;
  collapse: string;
  retry: string;
  error: string;
  guest: string;
  recentTitle: string;
  recentHint: string;
  noRecent: string;
  favTitle: string;
  favHint: string;
  noFavorites: string;
  galleryTitle: string;
  galleryHint: string;
  prev: string;
  next: string;
  pause: string;
  play: string;
  motion: string;
  locked: string;
  unlocked: string;
  open: string;
  value: string;
  details: string;
  rewardsList: string;
  noPreview: string;
};

const cs: HudText = {
  practiceTitle: "Procvičuj a opakuj",
  practice: "Procvičovat",
  practiceHint: "Kurzy a cvičení",
  review: "Opakování",
  reviewHint: "Co si máš připomenout",
  reviewDue: "{n} k opakování",
  progressTitle: "Postup",
  level: "Úroveň",
  xp: "XP",
  xpInLevel: "{a} / {b} XP v úrovni",
  xpToNext: "{n} XP do dalšího levelu",
  rank: "#{n} z {m} hráčů",
  rankShort: "#{n}",
  rankLabel: "Pořadí",
  points: "Body",
  upcoming: "Další odměna",
  upcomingAt: "{name} · úroveň {n}",
  unavailable: "Data postupu teď nejsou dostupná.",
  loading: "Načítám postup",
  gain: "+{n} XP",
  gainAnnounce: "Získáno {n} XP",
  progressLabel: "Postup v úrovni",
  dailyTitle: "Denní úkoly",
  streakDays: "{n} dní v řadě",
  streakDone: "Dnes splněno",
  streakRisk: "Série dnes končí",
  streakNone: "Začni novou sérii",
  todayXp: "Dnes {n} XP",
  ready: "{n} k vyzvednutí",
  nothingReady: "Nic k vyzvednutí",
  expand: "Zobrazit všechny úkoly",
  collapse: "Sbalit úkoly",
  retry: "Zkusit znovu",
  error: "Denní úkoly se nepodařilo načíst.",
  guest: "Přihlas se a uvidíš své denní úkoly.",
  recentTitle: "Nejnovější odemčky",
  recentHint: "Co jsi naposledy odemkl.",
  noRecent: "Zatím nic nového. Odemkneš věci v obchodě nebo v craftování.",
  favTitle: "Oblíbené",
  favHint: "Věci, které sis připnul hvězdičkou.",
  noFavorites: "Zatím nic připnutého. Hvězdičkou ve sbírce přidáš položku sem.",
  galleryTitle: "Galerie odměn",
  galleryHint: "Vyber odměnu šipkami nebo klepnutím.",
  prev: "Předchozí odměna",
  next: "Další odměna",
  pause: "Zastavit otáčení",
  play: "Spustit otáčení",
  motion: "Otáčení galerie",
  locked: "Zamčeno",
  unlocked: "Odemčeno",
  open: "Otevřít",
  value: "Hodnota",
  details: "Detail odměny",
  rewardsList: "Odměny",
  noPreview: "Náhled není k dispozici",
};

const en: HudText = {
  practiceTitle: "Practise and review",
  practice: "Practise",
  practiceHint: "Courses and exercises",
  review: "Review",
  reviewHint: "What to refresh",
  reviewDue: "{n} due",
  progressTitle: "Progress",
  level: "Level",
  xp: "XP",
  xpInLevel: "{a} / {b} XP this level",
  xpToNext: "{n} XP to next level",
  rank: "#{n} of {m} players",
  rankShort: "#{n}",
  rankLabel: "Rank",
  points: "Points",
  upcoming: "Next reward",
  upcomingAt: "{name} · level {n}",
  unavailable: "Progress data is unavailable right now.",
  loading: "Loading progress",
  gain: "+{n} XP",
  gainAnnounce: "Earned {n} XP",
  progressLabel: "Level progress",
  dailyTitle: "Daily tasks",
  streakDays: "{n}-day streak",
  streakDone: "Done today",
  streakRisk: "Streak ends today",
  streakNone: "Start a new streak",
  todayXp: "{n} XP today",
  ready: "{n} ready to claim",
  nothingReady: "Nothing to claim",
  expand: "Show all tasks",
  collapse: "Collapse tasks",
  retry: "Try again",
  error: "Daily tasks could not be loaded.",
  guest: "Log in to see your daily tasks.",
  recentTitle: "Latest unlocks",
  recentHint: "What you unlocked most recently.",
  noRecent: "Nothing new yet. Unlock things in the shop or by crafting.",
  favTitle: "Favourites",
  favHint: "Things you pinned with a star.",
  noFavorites: "Nothing pinned yet. Star an item in your collection to add it here.",
  galleryTitle: "Reward gallery",
  galleryHint: "Pick a reward with the arrow keys or by tapping.",
  prev: "Previous reward",
  next: "Next reward",
  pause: "Pause rotation",
  play: "Resume rotation",
  motion: "Gallery rotation",
  locked: "Locked",
  unlocked: "Unlocked",
  open: "Open",
  value: "Value",
  details: "Reward details",
  rewardsList: "Rewards",
  noPreview: "Preview unavailable",
};

const T: Record<Locale, HudText> = { cs, en, de: en, ru: en, uk: en, ja: en, es: en, fr: en };

export function getHudText(locale: Locale): HudText {
  return T[locale];
}

export function fillHud(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, k: string) => (k in vars ? String(vars[k]) : `{${k}}`));
}
