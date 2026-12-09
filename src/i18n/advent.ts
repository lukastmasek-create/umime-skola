import { tr8, type Locale } from "@/i18n/config";

// Texty adventního kalendáře. Šablony používají {d} (číslo okénka) a {n} (počet bodů nebo otevřených okének).
const TEXT = {
  title: tr8("Adventní kalendář", "Advent calendar", "Adventskalender", "Адвент-календарь", "Адвент-календар", "アドベントカレンダー", "Calendario de adviento", "Calendrier de l'Avent"),
  lead: tr8(
    "Každý den nové okénko: body, avatary, rámečky, tituly i pozadí profilu. Každé okénko otevřeš jen v jeho den.",
    "A new door every day: points, avatars, frames, titles and profile backgrounds. Each door can only be opened on its day.",
    "Jeden Tag ein neues Türchen: Punkte, Avatare, Rahmen, Titel und Profilhintergründe. Jedes Türchen lässt sich nur an seinem Tag öffnen.",
    "Каждый день новое окошко: баллы, аватары, рамки, титулы и фоны профиля. Каждое окошко можно открыть только в свой день.",
    "Щодня нове віконце: бали, аватари, рамки, титули та фони профілю. Кожне віконце можна відкрити лише у відповідний день.",
    "毎日あたらしい扉：ポイント、アバター、フレーム、称号、プロフィール背景。それぞれの扉は当日だけ開けられます。",
    "Cada día, una ventana nueva: puntos, avatares, marcos, títulos y fondos de perfil. Cada ventana solo se puede abrir en su día.",
    "Chaque jour, une nouvelle case : points, avatars, cadres, titres et fonds de profil. Chaque case s’ouvre uniquement le jour prévu.",
  ),
  progress: tr8("{n} z 24 otevřeno", "{n} of 24 opened", "{n} von 24 geöffnet", "Открыто {n} из 24", "Відкрито {n} з 24", "24 個中 {n} 個を開封", "{n} de 24 abiertas", "{n} cases sur 24 ouvertes"),
  door: tr8("Okénko {d}", "Door {d}", "Türchen {d}", "Окошко {d}", "Віконце {d}", "{d}日目の扉", "Ventana {d}", "Case {d}"),
  locked: tr8(
    "Otevře se {d}. prosince", "Opens on December {d}", "Öffnet sich am {d}. Dezember", "Откроется {d} декабря",
    "Відкриється {d} грудня", "12月{d}日に開きます", "Se abre el {d} de diciembre", "S'ouvre le {d} décembre",
  ),
  missed: tr8(
    "Zmeškané okénko", "Missed door", "Verpasstes Türchen", "Пропущенное окошко",
    "Пропущене віконце", "開けそびれた扉", "Ventana perdida", "Case manquée",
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
  wear: tr8("Nasadit: {i}", "Wear: {i}", "Tragen: {i}", "Надеть: {i}", "Одягнути: {i}", "つける：{i}", "Usar: {i}", "Porter : {i}"),
  worn: tr8("Nasazeno: {i}", "Worn: {i}", "Getragen: {i}", "Надето: {i}", "Одягнено: {i}", "つけました：{i}", "Puesto: {i}", "Porté : {i}"),
  wearFailed: tr8("Nasazení se nepovedlo.", "Could not wear it.", "Das Anlegen hat nicht geklappt.", "Не удалось надеть.", "Не вдалося одягнути.", "つけられませんでした。", "No se pudo usar.", "Impossible de le porter."),
  quizTag: tr8(
    "Vánoční kvíz: české tradice", "Czech Christmas quiz", "Quiz zu tschechischen Weihnachten", "Викторина: чешское Рождество",
    "Вікторина: чеське Різдво", "チェコのクリスマス・クイズ", "Quiz de la Navidad checa", "Quiz de Noël tchèque",
  ),
  quizRight: tr8("Správně!", "Correct!", "Richtig!", "Верно!", "Правильно!", "正解！", "¡Correcto!", "Exact !"),
  quizWrong: tr8("Tentokrát ne.", "Not this time.", "Diesmal nicht.", "В этот раз нет.", "Цього разу ні.", "おしい！", "Esta vez no.", "Pas cette fois."),
  quizAnswerWas: tr8(
    "Správná odpověď: {i}.", "Correct answer: {i}.", "Richtige Antwort: {i}.", "Правильный ответ: {i}.",
    "Правильна відповідь: {i}.", "正解：{i}", "Respuesta correcta: {i}.", "Bonne réponse : {i}.",
  ),
  quizCorrectMark: tr8("správná odpověď", "correct answer", "richtige Antwort", "правильный ответ", "правильна відповідь", "正解", "respuesta correcta", "bonne réponse"),
  quizYourMark: tr8("tvoje odpověď", "your answer", "deine Antwort", "твой ответ", "твоя відповідь", "あなたの答え", "tu respuesta", "ta réponse"),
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
    "Veselé Vánoce! Adventní kalendář je u konce.", "Merry Christmas! The Advent calendar has ended.", "Frohe Weihnachten! Der Adventskalender ist zu Ende.",
    "С Рождеством! Адвент-календарь завершён.", "З Різдвом! Адвент-календар завершився.", "メリークリスマス！アドベントカレンダーは終了しました。",
    "¡Feliz Navidad! El calendario de adviento ha terminado.", "Joyeux Noël ! Le calendrier de l’Avent est terminé.",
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
