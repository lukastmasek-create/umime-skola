import { withFallbacks } from "./config";
import type { Locale } from "./config";

// Texty panelu „Váš dashboard“ a pruhu statistik na nové úvodní stránce.
// Počitatelné popisky mají tvary podle Intl.PluralRules (one/few/many/other).
export type PluralForms = Partial<Record<Intl.LDMLPluralRule, string>> & { other: string };

export type HomeWorldPanelsText = {
  dashboard: {
    title: string;
    text: string;
    cta: string;
    level: string;
    xp: string;
    levelLabel: string;
    guestText: string;
    login: string;
    register: string;
    loading: string;
    unavailable: string;
    streak: PluralForms;
    courses: PluralForms;
    badges: PluralForms;
    avatarGuest: string;
  };
  stats: {
    label: string;
    users: PluralForms;
    courses: PluralForms;
    questions: PluralForms;
    worlds: PluralForms;
    worldsHint: string;
    unavailable: string;
    loading: string;
  };
};

const cs: HomeWorldPanelsText = {
  dashboard: {
    title: "Váš dashboard",
    text: "Sleduj svůj pokrok, odměny a pokračuj tam, kde jsi skončil.",
    cta: "Přejít na dashboard",
    level: "Úroveň {n}",
    xp: "{a} / {b} XP",
    levelLabel: "Postup na další úroveň",
    guestText: "Přihlas se a uvidíš svou úroveň, sérii a odznaky.",
    login: "Přihlásit se",
    register: "Vytvořit účet",
    loading: "Načítám přehled…",
    unavailable: "nedostupné",
    streak: { one: "denní série", few: "denní série", many: "denní série", other: "denní série" },
    courses: { one: "dokončený kurz", few: "dokončené kurzy", many: "dokončených kurzů", other: "dokončených kurzů" },
    badges: { one: "odznak", few: "odznaky", many: "odznaků", other: "odznaků" },
    avatarGuest: "Host",
  },
  stats: {
    label: "Statistiky webu",
    users: { one: "uživatel", few: "uživatelé", many: "uživatelů", other: "uživatelů" },
    courses: { one: "kurz", few: "kurzy", many: "kurzů", other: "kurzů" },
    questions: { one: "otázka", few: "otázky", many: "otázek", other: "otázek" },
    worlds: { one: "interaktivní svět", few: "interaktivní světy", many: "interaktivních světů", other: "interaktivních světů" },
    worldsHint: "únikovky a stálé hry",
    unavailable: "nedostupné",
    loading: "Načítám statistiky…",
  },
};

const en: HomeWorldPanelsText = {
  dashboard: {
    title: "Your dashboard",
    text: "Track your progress and rewards, and pick up where you left off.",
    cta: "Go to dashboard",
    level: "Level {n}",
    xp: "{a} / {b} XP",
    levelLabel: "Progress to the next level",
    guestText: "Sign in to see your level, streak and badges.",
    login: "Sign in",
    register: "Create account",
    loading: "Loading overview…",
    unavailable: "unavailable",
    streak: { one: "day streak", other: "day streak" },
    courses: { one: "course completed", other: "courses completed" },
    badges: { one: "badge", other: "badges" },
    avatarGuest: "Guest",
  },
  stats: {
    label: "Site statistics",
    users: { one: "user", other: "users" },
    courses: { one: "course", other: "courses" },
    questions: { one: "question", other: "questions" },
    worlds: { one: "interactive world", other: "interactive worlds" },
    worldsHint: "escape rooms and permanent games",
    unavailable: "unavailable",
    loading: "Loading statistics…",
  },
};

const de: HomeWorldPanelsText = {
  dashboard: {
    title: "Dein Dashboard",
    text: "Verfolge deinen Fortschritt und deine Belohnungen und mach dort weiter, wo du aufgehört hast.",
    cta: "Zum Dashboard",
    level: "Stufe {n}",
    xp: "{a} / {b} XP",
    levelLabel: "Fortschritt zur nächsten Stufe",
    guestText: "Melde dich an, um deine Stufe, Serie und Abzeichen zu sehen.",
    login: "Anmelden",
    register: "Konto erstellen",
    loading: "Übersicht wird geladen…",
    unavailable: "nicht verfügbar",
    streak: { one: "Tag in Folge", other: "Tage in Folge" },
    courses: { one: "Kurs abgeschlossen", other: "Kurse abgeschlossen" },
    badges: { one: "Abzeichen", other: "Abzeichen" },
    avatarGuest: "Gast",
  },
  stats: {
    label: "Statistiken der Website",
    users: { one: "Nutzer", other: "Nutzer" },
    courses: { one: "Kurs", other: "Kurse" },
    questions: { one: "Frage", other: "Fragen" },
    worlds: { one: "interaktive Welt", other: "interaktive Welten" },
    worldsHint: "Escape-Räume und dauerhafte Spiele",
    unavailable: "nicht verfügbar",
    loading: "Statistiken werden geladen…",
  },
};

const ru: HomeWorldPanelsText = {
  dashboard: {
    title: "Твой дашборд",
    text: "Следи за прогрессом и наградами и продолжай с того места, где остановился.",
    cta: "Открыть дашборд",
    level: "Уровень {n}",
    xp: "{a} / {b} XP",
    levelLabel: "Прогресс до следующего уровня",
    guestText: "Войди, чтобы увидеть свой уровень, серию и значки.",
    login: "Войти",
    register: "Создать аккаунт",
    loading: "Загружаю обзор…",
    unavailable: "недоступно",
    streak: { one: "день подряд", few: "дня подряд", many: "дней подряд", other: "дня подряд" },
    courses: { one: "курс пройден", few: "курса пройдено", many: "курсов пройдено", other: "курса пройдено" },
    badges: { one: "значок", few: "значка", many: "значков", other: "значка" },
    avatarGuest: "Гость",
  },
  stats: {
    label: "Статистика сайта",
    users: { one: "пользователь", few: "пользователя", many: "пользователей", other: "пользователя" },
    courses: { one: "курс", few: "курса", many: "курсов", other: "курса" },
    questions: { one: "вопрос", few: "вопроса", many: "вопросов", other: "вопроса" },
    worlds: { one: "интерактивный мир", few: "интерактивных мира", many: "интерактивных миров", other: "интерактивного мира" },
    worldsHint: "квесты-побеги и постоянные игры",
    unavailable: "недоступно",
    loading: "Загружаю статистику…",
  },
};

const TEXT = withFallbacks({ cs, en, de, ru });

export function getHomeWorldPanelsText(locale: Locale): HomeWorldPanelsText {
  return TEXT[locale] ?? TEXT.en;
}

// Vybere tvar popisku podle čísla; neznámé číslo (null) bere „many“/„other“ jako obecný tvar.
export function pluralLabel(locale: Locale, forms: PluralForms, n: number | null): string {
  if (n === null) return forms.many ?? forms.other;
  const rule = new Intl.PluralRules(locale).select(n);
  return forms[rule] ?? forms.other;
}

export function fillText(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (m, k: string) => (k in values ? String(values[k]) : m));
}
