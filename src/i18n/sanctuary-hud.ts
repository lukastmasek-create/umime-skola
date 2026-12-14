import type { Locale } from "./config";

// Texty HUD karet Svatyně profilu (Procvičuj, Postup, Denní úkoly, Nedávné, Oblíbené) a holografické galerie.
// Karty mají překlady v osmi jazycích, texty galerie mimo češtinu zůstávají v angličtině.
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
  openShop: string;
  openCollection: string;
  moreFavorites: string;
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
  xpToNext: "{n} XP do další úrovně",
  rank: "#{n} z {m} hráčů",
  rankShort: "#{n}",
  rankLabel: "Pořadí",
  points: "Body",
  upcoming: "Další odměna",
  upcomingAt: "{name} · úroveň {n}",
  unavailable: "Data postupu teď nejsou dostupná.",
  loading: "Načítám",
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
  recentTitle: "Nově odemčené",
  recentHint: "Co jsi naposledy odemkl.",
  noRecent: "Zatím nic nového. Odemkneš věci v obchodě nebo v craftování.",
  favTitle: "Oblíbené",
  favHint: "Věci, které sis připnul hvězdičkou.",
  noFavorites: "Zatím nic připnutého. Hvězdičkou ve sbírce přidáš položku sem.",
  openShop: "Otevřít obchod",
  openCollection: "Otevřít sbírku",
  moreFavorites: "Další oblíbené ({n})",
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
  loading: "Loading",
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
  openShop: "Open shop",
  openCollection: "Open collection",
  moreFavorites: "More favourites ({n})",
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

const T: Record<Locale, HudText> = {
  cs,
  en,
  de: {
    ...en,
    practiceTitle: "Üben und wiederholen",
    practice: "Üben",
    practiceHint: "Kurse und Übungen",
    review: "Wiederholen",
    reviewHint: "Deine bisherigen Fehler",
    reviewDue: "Zum Wiederholen: {n}",
    progressTitle: "Fortschritt",
    level: "Stufe",
    xpInLevel: "{a} / {b} XP in dieser Stufe",
    xpToNext: "Noch {n} XP bis zur nächsten Stufe",
    rank: "#{n} von {m}",
    rankShort: "#{n}",
    rankLabel: "Platz",
    points: "Punkte",
    unavailable: "Der Fortschritt ist gerade nicht verfügbar.",
    loading: "Laden",
    gainAnnounce: "{n} XP erhalten",
    dailyTitle: "Tagesaufgaben",
    streakDays: "Serie: {n} Tage",
    streakNone: "Starte eine Serie",
    todayXp: "Heute: {n} XP",
    ready: "Abholbereit: {n}",
    nothingReady: "Noch nichts zum Abholen",
    expand: "Alle Aufgaben anzeigen",
    collapse: "Aufgaben einklappen",
    retry: "Erneut versuchen",
    error: "Tagesaufgaben konnten nicht geladen werden.",
    guest: "Melde dich für die Tagesaufgaben an.",
    recentTitle: "Neu freigeschaltet",
    noRecent: "Noch nichts Neues. Im Shop oder beim Basteln findest du neue Dinge.",
    favTitle: "Favoriten",
    noFavorites: "Markiere in der Sammlung etwas mit einem Stern. Dann erscheint es hier.",
    openShop: "Zum Shop",
    openCollection: "Zur Sammlung",
    moreFavorites: "Weitere Favoriten ({n})",
  },
  ru: {
    ...en,
    practiceTitle: "Практика и повторение",
    practice: "Тренироваться",
    practiceHint: "Курсы и упражнения",
    review: "Повторить",
    reviewHint: "Работа над ошибками",
    reviewDue: "К повторению: {n}",
    progressTitle: "Прогресс",
    level: "Уровень",
    xpInLevel: "{a} / {b} XP на уровне",
    xpToNext: "До нового уровня: {n} XP",
    rank: "№ {n} из {m}",
    rankShort: "№ {n}",
    rankLabel: "Место",
    points: "Баллы",
    unavailable: "Данные о прогрессе сейчас недоступны.",
    loading: "Загрузка",
    gainAnnounce: "Получено {n} XP",
    dailyTitle: "Задания дня",
    streakDays: "Дней подряд: {n}",
    streakNone: "Начни новую серию",
    todayXp: "Сегодня: {n} XP",
    ready: "Можно забрать: {n}",
    nothingReady: "Пока нет наград",
    expand: "Все задания",
    collapse: "Свернуть задания",
    retry: "Попробовать снова",
    error: "Не удалось загрузить задания.",
    guest: "Войди, чтобы увидеть задания дня.",
    recentTitle: "Недавно открыто",
    noRecent: "Пока ничего нового. Загляни в магазин или создай предмет.",
    favTitle: "Избранное",
    noFavorites: "Отметь предмет звёздочкой в коллекции, и он появится здесь.",
    openShop: "Открыть магазин",
    openCollection: "Открыть коллекцию",
    moreFavorites: "Ещё в избранном ({n})",
  },
  uk: {
    ...en,
    practiceTitle: "Практика й повторення",
    practice: "Тренуватися",
    practiceHint: "Курси та вправи",
    review: "Повторити",
    reviewHint: "Робота над помилками",
    reviewDue: "До повторення: {n}",
    progressTitle: "Прогрес",
    level: "Рівень",
    xpInLevel: "{a} / {b} XP на рівні",
    xpToNext: "До нового рівня: {n} XP",
    rank: "№ {n} з {m}",
    rankShort: "№ {n}",
    rankLabel: "Місце",
    points: "Бали",
    unavailable: "Дані про прогрес зараз недоступні.",
    loading: "Завантаження",
    gainAnnounce: "Отримано {n} XP",
    dailyTitle: "Щоденні завдання",
    streakDays: "Днів поспіль: {n}",
    streakNone: "Розпочни нову серію",
    todayXp: "Сьогодні: {n} XP",
    ready: "Можна забрати: {n}",
    nothingReady: "Поки немає нагород",
    expand: "Усі завдання",
    collapse: "Згорнути завдання",
    retry: "Спробувати ще раз",
    error: "Не вдалося завантажити завдання.",
    guest: "Увійди, щоб побачити завдання дня.",
    recentTitle: "Нещодавно відкрито",
    noRecent: "Поки нічого нового. Зазирни в магазин або створи предмет.",
    favTitle: "Улюблене",
    noFavorites: "Познач предмет зірочкою в колекції, і він з’явиться тут.",
    openShop: "Відкрити магазин",
    openCollection: "Відкрити колекцію",
    moreFavorites: "Інші улюблені ({n})",
  },
  ja: {
    ...en,
    practiceTitle: "練習と復習",
    practice: "練習する",
    practiceHint: "コースと練習問題",
    review: "復習する",
    reviewHint: "間違えた問題に挑戦",
    reviewDue: "復習：{n}問",
    progressTitle: "進み具合",
    level: "レベル",
    xpInLevel: "このレベル：{a} / {b} XP",
    xpToNext: "次のレベルまであと{n} XP",
    rank: "{m}人中{n}位",
    rankShort: "{n}位",
    rankLabel: "順位",
    points: "ポイント",
    unavailable: "進み具合を表示できません。",
    loading: "読み込み中",
    gainAnnounce: "{n} XP獲得",
    dailyTitle: "デイリー課題",
    streakDays: "{n}日連続",
    streakNone: "今日から始めよう",
    todayXp: "今日：{n} XP",
    ready: "受け取れる報酬：{n}",
    nothingReady: "受け取れる報酬はありません",
    expand: "課題をすべて表示",
    collapse: "課題を閉じる",
    retry: "再試行",
    error: "課題を読み込めませんでした。",
    guest: "ログインすると課題が表示されます。",
    recentTitle: "最近の獲得アイテム",
    noRecent: "新しいアイテムはまだありません。ショップやクラフトで手に入れよう。",
    favTitle: "お気に入り",
    noFavorites: "コレクションで星を付けると、ここに表示されます。",
    openShop: "ショップへ",
    openCollection: "コレクションへ",
    moreFavorites: "ほかのお気に入り（{n}）",
  },
  es: {
    ...en,
    practiceTitle: "Práctica y repaso",
    practice: "Practicar",
    practiceHint: "Cursos y ejercicios",
    review: "Repasar",
    reviewHint: "Vuelve a tus errores",
    reviewDue: "Por repasar: {n}",
    progressTitle: "Progreso",
    level: "Nivel",
    xpInLevel: "{a} / {b} XP en el nivel",
    xpToNext: "Faltan {n} XP para subir de nivel",
    rank: "#{n} de {m}",
    rankShort: "#{n}",
    rankLabel: "Puesto",
    points: "Puntos",
    unavailable: "No se puede consultar el progreso.",
    loading: "Cargando",
    gainAnnounce: "Has ganado {n} XP",
    dailyTitle: "Tareas diarias",
    streakDays: "Racha: {n} días",
    streakNone: "Empieza una racha",
    todayXp: "Hoy: {n} XP",
    ready: "Por recoger: {n}",
    nothingReady: "No hay premios pendientes",
    expand: "Ver todas las tareas",
    collapse: "Ocultar tareas",
    retry: "Reintentar",
    error: "No se pudieron cargar las tareas.",
    guest: "Inicia sesión para ver tus tareas.",
    recentTitle: "Recién desbloqueado",
    noRecent: "Aún no hay novedades. Consigue objetos en la tienda o créalos.",
    favTitle: "Favoritos",
    noFavorites: "Marca un objeto con una estrella en tu colección para verlo aquí.",
    openShop: "Abrir la tienda",
    openCollection: "Abrir la colección",
    moreFavorites: "Más favoritos ({n})",
  },
  fr: {
    ...en,
    practiceTitle: "Pratique et révision",
    practice: "S’entraîner",
    practiceHint: "Cours et exercices",
    review: "Réviser",
    reviewHint: "Revois tes erreurs",
    reviewDue: "À revoir : {n}",
    progressTitle: "Progression",
    level: "Niveau",
    xpInLevel: "{a} / {b} XP dans ce niveau",
    xpToNext: "Encore {n} XP avant le niveau suivant",
    rank: "Nº {n} sur {m}",
    rankShort: "Nº {n}",
    rankLabel: "Rang",
    points: "Points",
    unavailable: "La progression est indisponible.",
    loading: "Chargement",
    gainAnnounce: "Tu as gagné {n} XP",
    dailyTitle: "Missions du jour",
    streakDays: "Série : {n} jours",
    streakNone: "Commence une série",
    todayXp: "Aujourd’hui : {n} XP",
    ready: "À récupérer : {n}",
    nothingReady: "Aucune récompense à récupérer",
    expand: "Afficher toutes les missions",
    collapse: "Masquer les missions",
    retry: "Réessayer",
    error: "Impossible de charger les missions.",
    guest: "Connecte-toi pour voir tes missions.",
    recentTitle: "Nouveautés débloquées",
    noRecent: "Rien de nouveau. Visite la boutique ou fabrique un objet.",
    favTitle: "Favoris",
    noFavorites: "Ajoute une étoile à un objet de ta collection pour le voir ici.",
    openShop: "Ouvrir la boutique",
    openCollection: "Ouvrir la collection",
    moreFavorites: "Autres favoris ({n})",
  },
};

export function getHudText(locale: Locale): HudText {
  return T[locale];
}

export function fillHud(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, k: string) => (k in vars ? String(vars[k]) : `{${k}}`));
}
