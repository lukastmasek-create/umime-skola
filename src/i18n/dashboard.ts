import { withFallbacks } from "./config";
import type { Locale } from "./config";

// Texty osobního přehledu (/prehled). Názvy úkolů, výzev a úspěchů se berou z i18n/daily.ts.
export type DashboardText = {
  title: string;
  description: string;
  navLabel: string;
  menu: string;
  collapseSidebar: string;
  expandSidebar: string;
  nav: {
    overview: string;
    courses: string;
    games: string;
    boards: string;
    pets: string;
    inventory: string;
    achievements: string;
    friends: string;
    shop: string;
  };
  customize: string;
  welcome: string; // {n}
  welcomeGuest: string;
  subtitle: string;
  subtitleGuest: string;
  level: string; // {n}
  points: string; // {n}
  streakChip: string; // {n}
  achievementsChip: string; // {n}
  desc: {
    courses: string;
    games: string;
    boards: string;
    pets: string;
    inventory: string;
    achievements: string;
    friends: string;
    shop: string;
  };
  open: string;
  continueCourses: string;
  playGames: string;
  stat: {
    rank: string; // {n}
    pets: string; // {n}
    noPet: string;
    cards: string; // {a} {b}
    achievements: string; // {a} {b}
    friends: string; // {n}
    noFriends: string;
    points: string; // {n}
  };
  editProfile: string;
  xpOf: string; // {a} {b}
  progress: string;
  progressStats: { level: string; xp: string; streak: string; best: string; achievements: string; rank: string };
  dailyTasks: string;
  weeklyGoals: string;
  allTasks: string;
  claimFailed: string;
  recommended: string;
  rec: {
    review: string; // {n}
    reviewHint: string;
    quiz: string;
    quizHint: string;
    streak: string; // {n}
    streakHint: string;
    pet: string; // {n}
    petHint: string;
    claim: string; // {n}
    claimHint: string;
    explore: string;
    exploreHint: string;
  };
  pet: string;
  petLevel: string; // {n}
  petNone: string;
  petAdopt: string;
  petGrowth: string;
  destinations: string;
  done: string;
  rankValue: string; // {n}
  streakNone: string;
  menuLink: string;
  claimedLive: string; // {n}
  mood: { happy: string; ok: string; sad: string; hungry: string };
  activity: string;
  activityHint: string;
  weekXp: string;
  vsLastWeek: string; // {n}
  noLastWeek: string;
  chartLabel: string; // {a} den {b} XP
  guestTitle: string;
  guestText: string;
  loading: string;
  error: string;
};

const cs: DashboardText = {
  title: "Přehled",
  description: "Tvůj osobní přehled: kurzy, hry, úkoly, mazlíček a odměny na jednom místě.",
  navLabel: "Navigace přehledu",
  menu: "Menu přehledu",
  collapseSidebar: "Sbalit postranní panel",
  expandSidebar: "Rozbalit postranní panel",
  nav: {
    overview: "Přehled",
    courses: "Kurzy",
    games: "Hry",
    boards: "Žebříčky",
    pets: "Mazlíčci",
    inventory: "Inventář",
    achievements: "Úspěchy",
    friends: "Přátelé",
    shop: "Obchod",
  },
  customize: "Přizpůsobit",
  welcome: "Vítej zpět, {n}!",
  welcomeGuest: "Vítej v Učíme se hrou!",
  subtitle: "Pokračuj v učení, plň výzvy a sbírej odměny pro svého hrdinu.",
  subtitleGuest: "Přihlas se a tvoje série, úkoly, mazlíček i odměny se budou ukládat.",
  level: "Úroveň {n}",
  points: "{n} bodů",
  streakChip: "{n}denní série",
  achievementsChip: "{n} úspěchů",
  desc: {
    courses: "Uč se a postupuj po úrovních",
    games: "Uč se hrou: kvízy, únikovky a stálé hry",
    boards: "Soutěž s ostatními",
    pets: "Krm, hraj si a sleduj růst",
    inventory: "Karty, avatary a vzhledy",
    achievements: "Odznaky za tvé výkony",
    friends: "Parta, duely a týmy",
    shop: "Vylepšení, vzhledy a odměny",
  },
  open: "Otevřít",
  continueCourses: "Vybrat kurz",
  playGames: "Hrát",
  stat: {
    rank: "{n}. místo",
    pets: "Mazlíčků: {n}",
    noPet: "Zatím bez mazlíčka",
    cards: "Karty {a} / {b}",
    achievements: "Splněno {a} / {b}",
    friends: "Lidí v partě: {n}",
    noFriends: "Založ partu",
    points: "{n} bodů",
  },
  editProfile: "Upravit profil",
  xpOf: "{a} / {b} XP",
  progress: "Tvůj pokrok",
  progressStats: { level: "úroveň", xp: "XP celkem", streak: "dní v sérii", best: "rekord série", achievements: "úspěchů", rank: "v žebříčku" },
  dailyTasks: "Denní úkoly",
  weeklyGoals: "Týdenní cíle",
  allTasks: "Všechny úkoly",
  claimFailed: "Odměnu se nepodařilo vyzvednout.",
  recommended: "Doporučeno pro tebe",
  rec: {
    review: "Zopakuj {n} otázek",
    reviewHint: "Opakování",
    quiz: "Dnešní kvíz",
    quizHint: "Denní kvíz",
    streak: "Udrž sérii {n} dní",
    streakHint: "Stačí jeden test",
    pet: "{n} na tebe čeká",
    petHint: "Mazlíčci",
    claim: "Odměny k vyzvednutí: {n}",
    claimHint: "Úkoly",
    explore: "Vyber si nový kurz",
    exploreHint: "Kurzy",
  },
  pet: "Tvůj mazlíček",
  petLevel: "Úroveň {n}",
  petNone: "Zatím nemáš mazlíčka. Adoptuj si kamaráda, který roste s tvým učením.",
  petAdopt: "Adoptovat",
  petGrowth: "Růst mazlíčka",
  destinations: "Kam dál",
  done: "splněno",
  rankValue: "{n}.",
  streakNone: "Začni sérii",
  menuLink: "Můj přehled",
  claimedLive: "Vyzvednuto: {n}",
  mood: { happy: "Má radost", ok: "Je v pohodě", sad: "Je smutný", hungry: "Má hlad" },
  activity: "Aktivita",
  activityHint: "Vyber den v grafu a zobraz získané XP.",
  weekXp: "XP za 7 dní",
  vsLastWeek: "{n} % oproti předchozímu týdnu",
  noLastWeek: "Předchozí týden bez aktivity",
  chartLabel: "{a}: {b} XP",
  guestTitle: "Přihlas se",
  guestText: "Po přihlášení tu uvidíš svoje úkoly, pokrok, mazlíčka a aktivitu.",
  loading: "Načítám…",
  error: "Data se nepodařilo načíst.",
};

const en: DashboardText = {
  title: "Dashboard",
  description: "Your personal dashboard: courses, games, tasks, pet and rewards in one place.",
  navLabel: "Dashboard navigation",
  menu: "Dashboard menu",
  collapseSidebar: "Collapse sidebar",
  expandSidebar: "Expand sidebar",
  nav: {
    overview: "Overview",
    courses: "Courses",
    games: "Games",
    boards: "Leaderboards",
    pets: "Pets",
    inventory: "Inventory",
    achievements: "Achievements",
    friends: "Friends",
    shop: "Shop",
  },
  customize: "Customise",
  welcome: "Welcome back, {n}!",
  welcomeGuest: "Welcome to Učíme se hrou!",
  subtitle: "Keep learning, complete challenges and collect rewards for your hero.",
  subtitleGuest: "Sign in to save your streak, tasks, pet and rewards.",
  level: "Level {n}",
  points: "{n} points",
  streakChip: "{n}-day streak",
  achievementsChip: "{n} achievements",
  desc: {
    courses: "Learn and level up",
    games: "Learn by playing: quizzes, escape rooms, idle games",
    boards: "Compete with others",
    pets: "Feed, play and watch them grow",
    inventory: "Cards, avatars and looks",
    achievements: "Badges for your progress",
    friends: "Squad, duels and teams",
    shop: "Upgrades, looks and rewards",
  },
  open: "Open",
  continueCourses: "Pick a course",
  playGames: "Play",
  stat: {
    rank: "#{n}",
    pets: "Pets: {n}",
    noPet: "No pet yet",
    cards: "Cards {a} / {b}",
    achievements: "Done {a} / {b}",
    friends: "In your squad: {n}",
    noFriends: "Start a squad",
    points: "{n} points",
  },
  editProfile: "Edit profile",
  xpOf: "{a} / {b} XP",
  progress: "Your progress",
  progressStats: { level: "level", xp: "total XP", streak: "day streak", best: "best streak", achievements: "achievements", rank: "rank" },
  dailyTasks: "Daily tasks",
  weeklyGoals: "Weekly goals",
  allTasks: "All tasks",
  claimFailed: "Couldn't claim the reward.",
  recommended: "Recommended for you",
  rec: {
    review: "Review {n} questions",
    reviewHint: "Review",
    quiz: "Today's quiz",
    quizHint: "Daily quiz",
    streak: "Keep your {n}-day streak",
    streakHint: "One test is enough",
    pet: "{n} is waiting for you",
    petHint: "Pets",
    claim: "Rewards to claim: {n}",
    claimHint: "Tasks",
    explore: "Try a new course",
    exploreHint: "Courses",
  },
  pet: "Your pet",
  petLevel: "Level {n}",
  petNone: "No pet yet. Adopt a buddy that grows as you learn.",
  petAdopt: "Adopt",
  petGrowth: "Pet growth",
  destinations: "Where to go",
  done: "done",
  rankValue: "#{n}",
  streakNone: "Start a streak",
  menuLink: "My dashboard",
  claimedLive: "Claimed: {n}",
  mood: { happy: "Happy", ok: "Doing fine", sad: "Feeling sad", hungry: "Hungry" },
  activity: "Activity",
  activityHint: "Select a day in the chart to see earned XP.",
  weekXp: "XP in 7 days",
  vsLastWeek: "{n} % vs previous week",
  noLastWeek: "No activity the week before",
  chartLabel: "{a}: {b} XP",
  guestTitle: "Sign in",
  guestText: "Sign in to see your tasks, progress, pet and activity here.",
  loading: "Loading…",
  error: "Couldn't load your data.",
};

const de: DashboardText = {
  ...en,
  title: "Übersicht",
  description: "Deine persönliche Übersicht: Kurse, Spiele, Aufgaben, Haustier und Belohnungen an einem Ort.",
  navLabel: "Navigation der Übersicht",
  menu: "Menü der Übersicht",
  collapseSidebar: "Seitenleiste einklappen",
  expandSidebar: "Seitenleiste ausklappen",
  nav: {
    overview: "Übersicht",
    courses: "Kurse",
    games: "Spiele",
    boards: "Bestenlisten",
    pets: "Haustiere",
    inventory: "Inventar",
    achievements: "Erfolge",
    friends: "Freunde",
    shop: "Shop",
  },
  customize: "Anpassen",
  welcome: "Willkommen zurück, {n}!",
  welcomeGuest: "Willkommen bei Učíme se hrou!",
  subtitle: "Lerne weiter, meistere Herausforderungen und sammle Belohnungen für deinen Helden.",
  subtitleGuest: "Melde dich an, damit Serie, Aufgaben, Haustier und Belohnungen gespeichert werden.",
  level: "Stufe {n}",
  points: "{n} Punkte",
  streakChip: "{n}-Tage-Serie",
  achievementsChip: "{n} Erfolge",
  desc: {
    courses: "Lerne und steige auf",
    games: "Spielend lernen: Quiz, Escape-Rooms, Aufbauspiele",
    boards: "Miss dich mit anderen",
    pets: "Füttern, spielen, wachsen sehen",
    inventory: "Karten, Avatare und Looks",
    achievements: "Abzeichen für deine Leistungen",
    friends: "Clique, Duelle und Teams",
    shop: "Upgrades, Looks und Belohnungen",
  },
  open: "Öffnen",
  continueCourses: "Kurs wählen",
  playGames: "Spielen",
  stat: {
    rank: "Platz {n}",
    pets: "Haustiere: {n}",
    noPet: "Noch kein Haustier",
    cards: "Karten {a} / {b}",
    achievements: "Erledigt {a} / {b}",
    friends: "In deiner Clique: {n}",
    noFriends: "Clique gründen",
    points: "{n} Punkte",
  },
  editProfile: "Profil bearbeiten",
  progress: "Dein Fortschritt",
  progressStats: { level: "Stufe", xp: "XP gesamt", streak: "Tage Serie", best: "Rekord", achievements: "Erfolge", rank: "Platz" },
  dailyTasks: "Tagesaufgaben",
  weeklyGoals: "Wochenziele",
  allTasks: "Alle Aufgaben",
  claimFailed: "Belohnung konnte nicht abgeholt werden.",
  recommended: "Empfohlen für dich",
  rec: {
    review: "Wiederhole {n} Fragen",
    reviewHint: "Wiederholen",
    quiz: "Heutiges Quiz",
    quizHint: "Tages-Quiz",
    streak: "Halte deine {n}-Tage-Serie",
    streakHint: "Ein Test reicht",
    pet: "{n} wartet auf dich",
    petHint: "Haustiere",
    claim: "Belohnungen abholen: {n}",
    claimHint: "Aufgaben",
    explore: "Probier einen neuen Kurs",
    exploreHint: "Kurse",
  },
  pet: "Dein Haustier",
  petLevel: "Stufe {n}",
  petNone: "Noch kein Haustier. Adoptiere einen Freund, der mit deinem Lernen wächst.",
  petAdopt: "Adoptieren",
  petGrowth: "Wachstum",
  destinations: "Wohin als Nächstes",
  done: "erledigt",
  rankValue: "{n}.",
  streakNone: "Starte eine Serie",
  menuLink: "Meine Übersicht",
  claimedLive: "Abgeholt: {n}",
  mood: { happy: "Fröhlich", ok: "Zufrieden", sad: "Traurig", hungry: "Hungrig" },
  activity: "Aktivität",
  activityHint: "Wähle einen Tag im Diagramm, um die verdienten XP zu sehen.",
  weekXp: "XP in 7 Tagen",
  vsLastWeek: "{n} % ggü. Vorwoche",
  noLastWeek: "Vorwoche ohne Aktivität",
  guestTitle: "Anmelden",
  guestText: "Melde dich an, um hier Aufgaben, Fortschritt, Haustier und Aktivität zu sehen.",
  loading: "Lädt…",
  error: "Daten konnten nicht geladen werden.",
};

const ru: DashboardText = {
  ...en,
  title: "Обзор",
  description: "Твой личный обзор: курсы, игры, задания, питомец и награды в одном месте.",
  navLabel: "Навигация обзора",
  menu: "Меню обзора",
  collapseSidebar: "Свернуть боковую панель",
  expandSidebar: "Развернуть боковую панель",
  nav: {
    overview: "Обзор",
    courses: "Курсы",
    games: "Игры",
    boards: "Рейтинги",
    pets: "Питомцы",
    inventory: "Инвентарь",
    achievements: "Достижения",
    friends: "Друзья",
    shop: "Магазин",
  },
  customize: "Настроить",
  welcome: "С возвращением, {n}!",
  welcomeGuest: "Добро пожаловать в Učíme se hrou!",
  subtitle: "Продолжай учиться, выполняй задания и собирай награды для своего героя.",
  subtitleGuest: "Войди, чтобы сохранять серию, задания, питомца и награды.",
  level: "Уровень {n}",
  points: "{n} баллов",
  streakChip: "Серия {n} дн.",
  achievementsChip: "Достижений: {n}",
  desc: {
    courses: "Учись и повышай уровень",
    games: "Учись играя: квизы, квесты, idle-игры",
    boards: "Соревнуйся с другими",
    pets: "Корми, играй и расти",
    inventory: "Карточки, аватары и образы",
    achievements: "Значки за успехи",
    friends: "Компания, дуэли и команды",
    shop: "Улучшения, образы и награды",
  },
  open: "Открыть",
  continueCourses: "Выбрать курс",
  playGames: "Играть",
  stat: {
    rank: "{n}-е место",
    pets: "Питомцев: {n}",
    noPet: "Пока без питомца",
    cards: "Карточки {a} / {b}",
    achievements: "Выполнено {a} / {b}",
    friends: "В компании: {n}",
    noFriends: "Создай компанию",
    points: "{n} баллов",
  },
  editProfile: "Изменить профиль",
  progress: "Твой прогресс",
  progressStats: { level: "уровень", xp: "всего XP", streak: "дней серии", best: "рекорд", achievements: "достижений", rank: "место" },
  dailyTasks: "Задания дня",
  weeklyGoals: "Цели недели",
  allTasks: "Все задания",
  claimFailed: "Не удалось получить награду.",
  recommended: "Рекомендуем",
  rec: {
    review: "Повтори {n} вопросов",
    reviewHint: "Повторение",
    quiz: "Квиз дня",
    quizHint: "Ежедневный квиз",
    streak: "Сохрани серию {n} дн.",
    streakHint: "Хватит одного теста",
    pet: "{n} ждёт тебя",
    petHint: "Питомцы",
    claim: "Награды к получению: {n}",
    claimHint: "Задания",
    explore: "Попробуй новый курс",
    exploreHint: "Курсы",
  },
  pet: "Твой питомец",
  petLevel: "Уровень {n}",
  petNone: "Пока нет питомца. Заведи друга, который растёт вместе с твоей учёбой.",
  petAdopt: "Завести",
  petGrowth: "Рост питомца",
  destinations: "Куда дальше",
  done: "выполнено",
  rankValue: "{n}",
  streakNone: "Начни серию",
  menuLink: "Мой обзор",
  claimedLive: "Получено: {n}",
  mood: { happy: "Радуется", ok: "Всё хорошо", sad: "Грустит", hungry: "Голоден" },
  activity: "Активность",
  activityHint: "Выбери день на графике, чтобы увидеть полученные XP.",
  weekXp: "XP за 7 дней",
  vsLastWeek: "{n} % к прошлой неделе",
  noLastWeek: "На прошлой неделе без активности",
  guestTitle: "Войти",
  guestText: "Войди, чтобы видеть здесь задания, прогресс, питомца и активность.",
  loading: "Загрузка…",
  error: "Не удалось загрузить данные.",
};

const texts = withFallbacks({ cs, en, de, ru });

export function getDashboardText(locale: Locale): DashboardText {
  return texts[locale];
}

export function fillAB(template: string, a: number | string, b: number | string): string {
  return template.replace("{a}", String(a)).replace("{b}", String(b));
}
