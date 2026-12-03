import { tr8, type Locale } from "@/i18n/config";

// Texty adventního kalendáře. Šablony používají {d} (číslo okénka) a {n} (počet bodů nebo otevřených okének).
const TEXT = {
  title: tr8("Adventní kalendář", "Advent calendar", "Adventskalender", "Адвент-календарь", "Адвент-календар", "アドベントカレンダー", "Calendario de adviento", "Calendrier de l'Avent"),
  lead: tr8(
    "Každý den nové okénko s dárkem. Zmeškané okénko můžeš otevřít později.",
    "A new door with a gift every day. Missed one? Open it any time.",
    "Jeden Tag, ein neues Türchen mit Geschenk. Verpasst? Du kannst es jederzeit öffnen.",
    "Каждый день — новое окошко с подарком. Пропустил? Открой позже.",
    "Щодня нове віконце з подарунком. Пропустив? Відкрий пізніше.",
    "毎日ひとつ、新しい扉にプレゼント。開けそびれても後から開けられます。",
    "Cada día, una ventana nueva con un regalo. ¿Te perdiste una? Ábrela cuando quieras.",
    "Chaque jour, une nouvelle case avec un cadeau. Raté une case ? Ouvre-la quand tu veux.",
  ),
  progress: tr8("{n} z 24 otevřeno", "{n} of 24 opened", "{n} von 24 geöffnet", "Открыто {n} из 24", "Відкрито {n} з 24", "24 個中 {n} 個を開封", "{n} de 24 abiertas", "{n} cases sur 24 ouvertes"),
  door: tr8("Okénko {d}", "Door {d}", "Türchen {d}", "Окошко {d}", "Віконце {d}", "{d}日目の扉", "Ventana {d}", "Case {d}"),
  locked: tr8(
    "Otevře se {d}. prosince", "Opens on December {d}", "Öffnet sich am {d}. Dezember", "Откроется {d} декабря",
    "Відкриється {d} грудня", "12月{d}日に開きます", "Se abre el {d} de diciembre", "S'ouvre le {d} décembre",
  ),
  ready: tr8("Klepni a otevři", "Tap to open", "Zum Öffnen tippen", "Нажми, чтобы открыть", "Натисни, щоб відкрити", "タップして開ける", "Toca para abrir", "Touche pour ouvrir"),
  opened: tr8("Otevřeno: {n} bodů", "Opened: {n} points", "Geöffnet: {n} Punkte", "Открыто: {n} баллов", "Відкрито: {n} балів", "開封済み：{n}ポイント", "Abierta: {n} puntos", "Ouverte : {n} points"),
  unit: tr8("bodů", "points", "Punkte", "баллов", "балів", "ポイント", "puntos", "points"),
  won: tr8(
    "Dárek z okénka {d}: +{n} bodů!", "Gift from door {d}: +{n} points!", "Geschenk aus Türchen {d}: +{n} Punkte!",
    "Подарок из окошка {d}: +{n} баллов!", "Подарунок із віконця {d}: +{n} балів!", "{d}日目のプレゼント：+{n}ポイント！",
    "Regalo de la ventana {d}: +{n} puntos", "Cadeau de la case {d} : +{n} points !",
  ),
  today: tr8(
    "Dnes na tebe čeká okénko {d}.", "Door {d} is waiting for you today.", "Heute wartet Türchen {d} auf dich.", "Сегодня тебя ждёт окошко {d}.",
    "Сьогодні на тебе чекає віконце {d}.", "今日は{d}日目の扉が待っています。", "Hoy te espera la ventana {d}.", "Aujourd'hui, la case {d} t'attend.",
  ),
  caughtUp: tr8(
    "Dnešní okénko máš otevřené. Další se odemkne zítra.", "Today's door is open. The next one unlocks tomorrow.",
    "Das heutige Türchen ist offen. Morgen folgt das nächste.", "Сегодняшнее окошко открыто. Следующее — завтра.",
    "Сьогоднішнє віконце відкрито. Наступне — завтра.", "今日の扉は開けました。次は明日です。",
    "La ventana de hoy ya está abierta. La siguiente, mañana.", "La case du jour est ouverte. La suivante demain.",
  ),
  merry: tr8(
    "Veselé Vánoce! Všechna okénka jsou otevřená.", "Merry Christmas! Every door is open.", "Frohe Weihnachten! Alle Türchen sind offen.",
    "С Рождеством! Все окошки открыты.", "З Різдвом! Усі віконця відкрито.", "メリークリスマス！すべての扉を開けました。",
    "¡Feliz Navidad! Todas las ventanas están abiertas.", "Joyeux Noël ! Toutes les cases sont ouvertes.",
  ),
  error: tr8(
    "Okénko se nepodařilo otevřít. Zkus to prosím znovu.", "That door would not open. Please try again.", "Das Türchen ging nicht auf. Bitte versuche es noch einmal.",
    "Окошко не открылось. Попробуй ещё раз.", "Віконце не відкрилося. Спробуй ще раз.", "扉を開けられませんでした。もう一度お試しください。",
    "No se pudo abrir la ventana. Inténtalo de nuevo.", "La case ne s'est pas ouverte. Réessaie.",
  ),
};

export type AdventText = { [K in keyof typeof TEXT]: string };

export function getAdventText(locale: Locale): AdventText {
  return Object.fromEntries(Object.entries(TEXT).map(([key, value]) => [key, value[locale]])) as AdventText;
}

export const fillAdvent = (template: string, values: { d?: number; n?: number }) =>
  template.replace("{d}", String(values.d ?? "")).replace("{n}", String(values.n ?? ""));
