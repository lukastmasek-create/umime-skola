import { tr8, type Locale } from "@/i18n/config";
import type { ShopItem } from "@/lib/shop";

// Texty adventního kalendáře. Šablony používají {d} (číslo okénka) a {n} (počet bodů nebo otevřených okének).
const TEXT = {
  title: tr8("Adventní kalendář", "Advent calendar", "Adventskalender", "Адвент-календарь", "Адвент-календар", "アドベントカレンダー", "Calendario de adviento", "Calendrier de l'Avent"),
  lead: tr8(
    "Dárek získáš jen v den na okénku, do půlnoci v Praze. Starší výzvy si můžeš do {d}. prosince zopakovat bez odměny.",
    "Collect a gift only on its date, before midnight in Prague. Replay past challenges without rewards through December {d}.",
    "Hol dir dein Geschenk am angegebenen Tag vor Mitternacht in Prag. Ältere Aufgaben kannst du bis zum {d}. Dezember ohne Belohnung wiederholen.",
    "Подарок можно забрать только в указанный день до полуночи по Праге. До {d} декабря прошлые задания доступны без награды.",
    "Подарунок можна отримати лише у вказаний день до півночі за празьким часом. До {d} грудня попередні завдання доступні без винагороди.",
    "プレゼントを受け取れるのは扉の日付の当日、プラハ時間の深夜0時まで。過去の問題は12月{d}日まで報酬なしで復習できます。",
    "Recoge el regalo solo el día indicado, antes de la medianoche en Praga. Repite los retos anteriores sin premio hasta el {d} de diciembre.",
    "Récupère ton cadeau le jour indiqué, avant minuit à Prague. Rejoue les défis passés sans récompense jusqu’au {d} décembre.",
  ),
  progress: tr8("Dárky: {n} z 24", "Gifts: {n} of 24", "Geschenke: {n} von 24", "Подарки: {n} из 24", "Подарунки: {n} з 24", "プレゼント：{n} / 24", "Regalos: {n} de 24", "Cadeaux : {n} sur 24"),
  practice: tr8("Procvičování bez odměny", "Practice without rewards", "Üben ohne Belohnung", "Тренировка без награды", "Вправа без винагороди", "報酬なしの復習", "Práctica sin premio", "Entraînement sans récompense"),
  collected: tr8("Dárek už máš", "Gift collected", "Geschenk abgeholt", "Подарок получен", "Подарунок отримано", "プレゼント受け取り済み", "Regalo recogido", "Cadeau récupéré"),
  fact: tr8("Víš, že…?", "Did you know?", "Schon gewusst?", "Знаешь ли ты?", "Чи знаєш ти?", "知ってた？", "¿Lo sabías?", "Le savais-tu ?"),
  door: tr8("Okénko {d}", "Door {d}", "Türchen {d}", "Окошко {d}", "Віконце {d}", "{d}日目の扉", "Ventana {d}", "Case {d}"),
  locked: tr8(
    "Otevře se {d}. prosince", "Opens on December {d}", "Öffnet sich am {d}. Dezember", "Откроется {d} декабря",
    "Відкриється {d} грудня", "12月{d}日に開きます", "Se abre el {d} de diciembre", "S'ouvre le {d} décembre",
  ),
  ready: tr8("Klepni a otevři", "Tap to open", "Zum Öffnen tippen", "Нажми, чтобы открыть", "Натисни, щоб відкрити", "タップして開ける", "Toca para abrir", "Touche pour ouvrir"),
  opening: tr8(
    "Otevírám okénko {d}…", "Opening door {d}…", "Türchen {d} wird geöffnet…", "Открываем окошко {d}…",
    "Відкриваємо віконце {d}…", "{d}日目の扉を開けています…", "Abriendo la ventana {d}…", "Ouverture de la case {d}…",
  ),
  opened: tr8("Otevřeno: {n} bodů", "Opened: {n} points", "Geöffnet: {n} Punkte", "Открыто: {n} баллов", "Відкрито: {n} балів", "開封済み：{n}ポイント", "Abierta: {n} puntos", "Ouverte : {n} points"),
  unit: tr8("bodů", "points", "Punkte", "баллов", "балів", "ポイント", "puntos", "points"),
  won: tr8(
    "Dárek z okénka {d}: +{n} bodů!", "Gift from door {d}: +{n} points!", "Geschenk aus Türchen {d}: +{n} Punkte!",
    "Подарок из окошка {d}: +{n} баллов!", "Подарунок із віконця {d}: +{n} балів!", "{d}日目のプレゼント：+{n}ポイント！",
    "Regalo de la ventana {d}: +{n} puntos", "Cadeau de la case {d} : +{n} points !",
  ),
  special: tr8(
    "Skrývá speciální dárek", "Hides a special gift", "Birgt ein besonderes Geschenk", "Скрывает особый подарок",
    "Ховає особливий подарунок", "特別なプレゼントが入っています", "Esconde un regalo especial", "Cache un cadeau spécial",
  ),
  wonItems: tr8(
    "Okénko {d}: {i} + {n} bodů!", "Door {d}: {i} + {n} points!", "Türchen {d}: {i} + {n} Punkte!", "Окошко {d}: {i} + {n} баллов!",
    "Віконце {d}: {i} + {n} балів!", "{d}日目：{i} と {n}ポイント！", "Ventana {d}: {i} + {n} puntos", "Case {d} : {i} + {n} points !",
  ),
  recall: tr8(
    "Okénko {d}: {i}", "Door {d}: {i}", "Türchen {d}: {i}", "Окошко {d}: {i}", "Віконце {d}: {i}", "{d}日目：{i}", "Ventana {d}: {i}", "Case {d} : {i}",
  ),
  dupe: tr8(
    "Něco z toho už máš, tak ti připadly body navíc.", "You already had part of it, so you got bonus points instead.",
    "Einen Teil hattest du schon, dafür gibt es Bonuspunkte.", "Часть наград у тебя уже была, поэтому добавили бонусные баллы.",
    "Частина нагород у тебе вже була, тож додано бонусні бали.", "すでに持っていたものは、代わりにボーナスポイントになりました。",
    "Ya tenías parte del premio, así que recibes puntos extra.", "Tu avais déjà une partie du cadeau, alors voici des points bonus.",
  ),
  drag: tr8(
    "Klepni na něj, nebo dvířka přetáhni do strany.", "Tap it, or drag the door aside.", "Tippe darauf oder ziehe das Türchen zur Seite.",
    "Нажми на него или потяни дверцу в сторону.", "Натисни на нього або потягни дверцята вбік.", "タップするか、扉を横へドラッグしてください。",
    "Tócala o arrastra la puerta hacia un lado.", "Touche-la ou fais glisser la porte sur le côté.",
  ),
  lights: tr8("Rozsvítit světýlka", "Light up the lights", "Lichter anschalten", "Зажечь гирлянду", "Засвітити гірлянду", "ライトをつける", "Encender las luces", "Allumer les guirlandes"),
  snow: tr8("Zatřást sněhem", "Shake the snow", "Schnee schütteln", "Встряхнуть снег", "Струсити сніг", "雪をふらせる", "Sacudir la nieve", "Secouer la neige"),
  giftTitle: tr8("Dárek z okénka {d}", "Gift from door {d}", "Geschenk aus Türchen {d}", "Подарок из окошка {d}", "Подарунок із віконця {d}", "{d}日目のプレゼント", "Regalo de la ventana {d}", "Cadeau de la case {d}"),
  wear: tr8("Použít {i}", "Use the {i}", "{i} verwenden", "Применить {i}", "Застосувати {i}", "{i}を使う", "Usar {i}", "Utiliser {i}"),
  wearing: tr8("Nastavuji {i}…", "Applying the {i}…", "{i} wird übernommen…", "Применяем {i}…", "Застосовуємо {i}…", "{i}を設定中…", "Aplicando {i}…", "Activation en cours : {i}…"),
  worn: tr8("Používáš {i}", "Using the {i}", "{i} ist aktiv", "Используешь {i}", "Використовуєш {i}", "{i}を使用中", "Estás usando {i}", "Tu utilises {i}"),
  wearFailed: tr8(
    "Nepodařilo se nastavit {i}. Zkus to znovu.", "Could not apply the {i}. Try again.", "{i} konnte nicht übernommen werden. Versuch es erneut.",
    "Не удалось применить {i}. Попробуй ещё раз.", "Не вдалося застосувати {i}. Спробуй ще раз.", "{i}を設定できませんでした。もう一度試してね。",
    "No se pudo aplicar {i}. Inténtalo de nuevo.", "Impossible d’utiliser {i}. Réessaie.",
  ),
  quizTag: tr8("Vánoční výzva", "Christmas challenge", "Weihnachtsaufgabe", "Рождественское задание", "Різдвяне завдання", "クリスマスチャレンジ", "Reto navideño", "Défi de Noël"),
  quizRight: tr8("Správně!", "Correct!", "Richtig!", "Верно!", "Правильно!", "正解！", "¡Correcto!", "Exact !"),
  quizWrong: tr8("Tentokrát ne.", "Not this time.", "Diesmal nicht.", "В этот раз нет.", "Цього разу ні.", "おしい！", "Esta vez no.", "Pas cette fois."),
  quizAnswerWas: tr8(
    "Správná odpověď: {i}", "Correct answer: {i}", "Richtige Antwort: {i}", "Правильный ответ: {i}",
    "Правильна відповідь: {i}", "正解：{i}", "Respuesta correcta: {i}", "Bonne réponse : {i}",
  ),
  quizCorrectMark: tr8("Správná odpověď", "Correct answer", "Richtige Antwort", "Правильный ответ", "Правильна відповідь", "正解", "Respuesta correcta", "Bonne réponse"),
  quizYourMark: tr8("Tvoje odpověď", "Your answer", "Deine Antwort", "Твой ответ", "Твоя відповідь", "あなたの答え", "Tu respuesta", "Ta réponse"),
  close: tr8("Zavřít", "Close", "Schließen", "Закрыть", "Закрити", "閉じる", "Cerrar", "Fermer"),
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
  finished: tr8(
    "Všechna okénka jsou otevřená. Zkus si výzvy znovu bez odměny. Veselé Vánoce!",
    "All doors are open. Replay the challenges without rewards. Merry Christmas!",
    "Alle Türchen sind offen. Wiederhole die Aufgaben ohne Belohnung. Frohe Weihnachten!",
    "Все окошки открыты. Повтори задания без награды. С Рождеством!",
    "Усі віконця відкриті. Повтори завдання без винагороди. З Різдвом!",
    "すべての扉が開いています。報酬なしで復習できます。メリークリスマス！",
    "Todas las ventanas están abiertas. Repite los retos sin premio. ¡Feliz Navidad!",
    "Toutes les cases sont ouvertes. Rejoue les défis sans récompense. Joyeux Noël !",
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

export const fillAdvent = (template: string, values: { d?: number; n?: number; i?: string }) =>
  template.replace("{d}", String(values.d ?? "")).replace("{n}", String(values.n ?? "")).replace("{i}", values.i ?? "");

const GIFT_NAMES = {
  avatar: tr8("avatar „{i}“", "{i} avatar", "Avatar „{i}“", "аватар «{i}»", "аватар «{i}»", "「{i}」のアバター", "el avatar «{i}»", "l’avatar « {i} »"),
  frame: tr8("rámeček „{i}“", "{i} frame", "Rahmen „{i}“", "рамка «{i}»", "рамка «{i}»", "「{i}」のフレーム", "el marco «{i}»", "le cadre « {i} »"),
  banner: tr8("pozadí „{i}“", "{i} banner", "Banner „{i}“", "баннер «{i}»", "банер «{i}»", "「{i}」のバナー", "el fondo «{i}»", "la bannière « {i} »"),
  title: tr8("titul „{i}“", "{i} title", "Titel „{i}“", "титул «{i}»", "титул «{i}»", "「{i}」の称号", "el título «{i}»", "le titre « {i} »"),
};

// V oznámení je dárek v prvním pádě, po slovese na tlačítku ve čtvrtém.
export function adventGiftName(item: ShopItem, locale: Locale, form: "label" | "action" = "label"): string {
  const { kind, names } = item;
  if (kind === "pet" || kind === "city") return names[locale];
  if (locale === "cs" && item.id === "avatar-winter") return form === "action" ? "zimního avatara" : "zimní avatar";
  if (form === "action" && locale === "cs" && kind === "avatar") return `avatara „${names.cs}“`;
  if (form === "action" && (locale === "ru" || locale === "uk") && kind === "frame") return `рамку «${names[locale]}»`;
  return fillAdvent(GIFT_NAMES[kind][locale], { i: names[locale] });
}
