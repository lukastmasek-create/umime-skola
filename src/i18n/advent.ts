import { tr8, type Locale } from "@/i18n/config";
import type { ShopItem } from "@/lib/shop";

// Texty adventního kalendáře. Šablony používají {d} (den) a {n} (počet bodů nebo ozdob).
const TEXT = {
  title: tr8("Adventní stromek", "Advent tree", "Adventsbaum", "Адвент-ёлка", "Адвент-ялинка", "アドベントツリー", "Árbol de Adviento", "Sapin de l’Avent"),
  preparing: tr8(
    "Načítám tvoje ozdoby…", "Loading your ornaments…", "Dein Baumschmuck wird geladen…",
    "Загружаем твои украшения…", "Завантажуємо твої прикраси…", "オーナメントを読み込んでいます…",
    "Cargando tus adornos…", "Chargement de tes décorations…",
  ),
  preview: tr8(
    "Takhle může vypadat tvůj stromek. Přihlas se a otevři dárky, které už na tebe čekají.",
    "This could be your tree. Sign in to open the gifts waiting for you.",
    "So kann dein Baum aussehen. Melde dich an und öffne die Geschenke, die schon auf dich warten.",
    "Так может выглядеть твоя ёлка. Войди и открой подарки, которые тебя уже ждут.",
    "Так може виглядати твоя ялинка. Увійди й відкрий подарунки, які вже на тебе чекають.",
    "きみのツリーもこんなふうに飾れるよ。ログインして、届いたプレゼントを開けよう。",
    "Así puede quedar tu árbol. Inicia sesión para abrir los regalos que te esperan.",
    "Ton sapin pourrait ressembler à celui-ci. Connecte-toi pour ouvrir les cadeaux qui t’attendent.",
  ),
  signIn: tr8("Přihlásit se", "Sign in", "Anmelden", "Войти", "Увійти", "ログイン", "Iniciar sesión", "Se connecter"),
  unavailable: tr8(
    "Tvoje ozdoby se nepodařilo načíst. Zatím vidíš ukázku stromku.",
    "Your ornaments could not load. This is a preview of the tree.",
    "Deine Deko konnte nicht geladen werden. Du siehst eine Vorschau.",
    "Не удалось загрузить твои украшения. Сейчас показан пример ёлки.",
    "Не вдалося завантажити твої прикраси. Зараз показано приклад ялинки.",
    "飾りを読み込めませんでした。ツリーの見本を表示しています。",
    "No se pudieron cargar tus adornos. Este árbol es de muestra.",
    "Impossible de charger tes décorations. Voici un aperçu du sapin.",
  ),
  retry: tr8("Načíst znovu", "Reload", "Erneut laden", "Загрузить снова", "Завантажити знову", "再読み込み", "Volver a cargar", "Réessayer"),
  lead: tr8(
    "Nestihl jsi některý den? Dárek si můžeš vyzvednout až do konce {d}. prosince podle pražského času. Každý dostaneš jen jednou.",
    "Missed a day? You can still collect its gift through the end of December {d}, Prague time. Each gift is yours to claim once.",
    "Einen Tag verpasst? Du kannst das Geschenk bis einschließlich {d}. Dezember (Prager Zeit) nachholen. Jedes Geschenk gibt es nur einmal.",
    "Пропустил день? Его подарок можно забрать до конца {d} декабря по пражскому времени. Каждый подарок можно получить один раз.",
    "Пропустив день? Подарунок за нього можна забрати до кінця {d} грудня за празьким часом. Кожен подарунок можна отримати один раз.",
    "受け取り忘れた日があっても大丈夫。プラハ時間の12月{d}日が終わるまで、その日のプレゼントを受け取れるよ。それぞれ1回だけだよ。",
    "¿Te has perdido algún día? Puedes recoger su regalo hasta el final del {d} de diciembre, hora de Praga. Cada regalo se recoge una sola vez.",
    "Tu as raté un jour ? Tu peux récupérer son cadeau jusqu’au {d} décembre inclus, à l’heure de Prague. Chaque cadeau ne se récupère qu’une fois.",
  ),
  progress: tr8("Ozdoby {n} z 24", "Ornaments {n} of 24", "Baumschmuck {n} von 24", "Украшения {n} из 24", "Прикраси {n} з 24", "飾り {n} / 24", "Adornos {n} de 24", "Décorations {n} sur 24"),
  practice: tr8("Procvičování bez odměny", "Practice without rewards", "Üben ohne Belohnung", "Тренировка без награды", "Вправа без винагороди", "報酬なしの復習", "Práctica sin premio", "Entraînement sans récompense"),
  collected: tr8("Dárek už máš", "Gift collected", "Geschenk abgeholt", "Подарок получен", "Подарунок отримано", "プレゼント受け取り済み", "Regalo recogido", "Cadeau récupéré"),
  fact: tr8("Víš, že…?", "Did you know?", "Schon gewusst?", "Знаешь ли ты?", "Чи знаєш ти?", "知ってた？", "¿Lo sabías?", "Le savais-tu ?"),
  door: tr8("Den {d}", "Day {d}", "Tag {d}", "День {d}", "День {d}", "{d}日目", "Día {d}", "Jour {d}"),
  locked: tr8(
    "Otevře se {d}. prosince", "Opens on December {d}", "Öffnet sich am {d}. Dezember", "Откроется {d} декабря",
    "Відкриється {d} грудня", "12月{d}日に開きます", "Se abre el {d} de diciembre", "S'ouvre le {d} décembre",
  ),
  ready: tr8("Klepni a otevři", "Tap to open", "Zum Öffnen tippen", "Нажми, чтобы открыть", "Натисни, щоб відкрити", "タップして開ける", "Toca para abrir", "Touche pour ouvrir"),
  opening: tr8("Zavěšuji ozdobu č. {d}…", "Hanging ornament {d}…", "Schmuckstück {d} wird aufgehängt…", "Вешаем украшение {d}…", "Вішаємо прикрасу {d}…", "{d}日目の飾りをつけています…", "Colgando el adorno {d}…", "Accrochage de la décoration {d}…"),
  opened: tr8("Otevřeno: {n} bodů", "Opened: {n} points", "Geöffnet: {n} Punkte", "Открыто: {n} баллов", "Відкрито: {n} балів", "開封済み：{n}ポイント", "Abierta: {n} puntos", "Ouverte : {n} points"),
  unit: tr8("bodů", "points", "Punkte", "баллов", "балів", "ポイント", "puntos", "points"),
  won: tr8(
    "Ozdoba č. {d} a {n} bodů!",
    "Ornament {d} and {n} points!",
    "Schmuckstück {d} und {n} Punkte!",
    "Украшение {d} и {n} баллов!",
    "Прикраса {d} і {n} балів!",
    "{d}日目の飾りと{n}ポイント！",
    "¡Adorno {d} y {n} puntos!",
    "Décoration {d} et {n} points !",
  ),
  special: tr8(
    "Skrývá speciální dárek", "Hides a special gift", "Birgt ein besonderes Geschenk", "Скрывает особый подарок",
    "Ховає особливий подарунок", "特別なプレゼントが入っています", "Esconde un regalo especial", "Cache un cadeau spécial",
  ),
  wonItems: tr8(
    "Den {d} · {i} + {n} bodů!",
    "Day {d} · {i} + {n} points!",
    "Tag {d} · {i} + {n} Punkte!",
    "День {d} · {i} + {n} баллов!",
    "День {d} · {i} + {n} балів!",
    "{d}日目 · {i} と {n}ポイント！",
    "Día {d} · {i} + {n} puntos",
    "Jour {d} · {i} + {n} points !",
  ),
  dupe: tr8(
    "Něco z toho už máš, tak ti připadly body navíc.", "You already had part of it, so you got bonus points instead.",
    "Einen Teil hattest du schon, dafür gibt es Bonuspunkte.", "Часть наград у тебя уже была, поэтому добавили бонусные баллы.",
    "Частина нагород у тебе вже була, тож додано бонусні бали.", "すでに持っていたものは、代わりにボーナスポイントになりました。",
    "Ya tenías parte del premio, así que recibes puntos extra.", "Tu avais déjà une partie du cadeau, alors voici des points bonus.",
  ),
  lights: tr8("Rozsvítit světýlka", "Light up the lights", "Lichter anschalten", "Зажечь гирлянду", "Засвітити гірлянду", "ライトをつける", "Encender las luces", "Allumer les guirlandes"),
  snow: tr8("Zatřást sněhem", "Shake the snow", "Schnee schütteln", "Встряхнуть снег", "Струсити сніг", "雪をふらせる", "Sacudir la nieve", "Secouer la neige"),
  giftTitle: tr8("Ozdoba na {d}. prosince", "Day {d} ornament", "Baumschmuck für den {d}. Dezember", "Украшение на {d} декабря", "Прикраса на {d} грудня", "{d}日目の飾り", "Adorno del día {d}", "Décoration du jour {d}"),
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
    "Klepni na číslo {d} a ozdob stromek.",
    "Tap {d} to decorate the tree.",
    "Tippe auf die {d}, um den Baum zu schmücken.",
    "Нажми на число {d}, чтобы украсить ёлку.",
    "Натисни на число {d}, щоб прикрасити ялинку.",
    "{d}をタップしてツリーを飾ろう。",
    "Toca el {d} para decorar el árbol.",
    "Touche le {d} pour décorer le sapin.",
  ),
  caughtUp: tr8(
    "Dnešní ozdoba už visí. Další tě čeká zítra.",
    "Today’s ornament is on the tree. Come back tomorrow for the next one.",
    "Der heutige Schmuck hängt am Baum. Morgen gibt es mehr.",
    "Сегодняшнее украшение на ёлке. Следующее появится завтра.",
    "Сьогоднішня прикраса на ялинці. Наступна з’явиться завтра.",
    "今日の飾りをつけました。次はまた明日！",
    "El adorno de hoy ya está en el árbol. Mañana te espera otro.",
    "La décoration du jour est accrochée. À demain pour la prochaine !",
  ),
  finished: tr8(
    "Veselé Vánoce! Všechny výzvy si teď můžeš zopakovat bez odměny.",
    "Merry Christmas! You can replay all challenges without rewards.",
    "Frohe Weihnachten! Du kannst alle Aufgaben ohne Belohnung wiederholen.",
    "С Рождеством! Все задания можно повторить без награды.",
    "З Різдвом! Усі завдання можна повторити без винагороди.",
    "メリークリスマス！すべての問題を報酬なしで復習できます。",
    "¡Feliz Navidad! Puedes repetir todos los retos sin premio.",
    "Joyeux Noël ! Tu peux rejouer tous les défis sans récompense.",
  ),
  error: tr8(
    "Ozdobu se nepodařilo získat. Zkus to znovu.",
    "Could not collect the ornament. Try again.",
    "Das hat nicht geklappt. Versuch es noch einmal.",
    "Не удалось получить украшение. Попробуй ещё раз.",
    "Не вдалося отримати прикрасу. Спробуй ще раз.",
    "飾りを受け取れませんでした。もう一度お試しください。",
    "No se pudo recoger el adorno. Inténtalo de nuevo.",
    "Impossible de récupérer la décoration. Réessaie.",
  ),
};

export type AdventText = { [K in keyof typeof TEXT]: string };

export function getAdventText(locale: Locale): AdventText {
  return Object.fromEntries(Object.entries(TEXT).map(([key, value]) => [key, value[locale]])) as AdventText;
}

export const fillAdvent = (template: string, values: { d?: number; n?: number; i?: string }) =>
  template.replace("{d}", String(values.d ?? "")).replace("{n}", String(values.n ?? "")).replace("{i}", values.i ?? "");

// Pořadí odpovídá dnům i obrázkům v ornaments.webp.
const ORNAMENT_NAMES = [
  tr8("Červená baňka", "Red bauble", "Rote Kugel", "Красный шар", "Червона кулька", "赤いボール", "Bola roja", "Boule rouge"),
  tr8("Vlněná rukavice", "Woolly mitten", "Wollfäustling", "Варежка", "Рукавичка", "毛糸のミトン", "Manopla de lana", "Moufle en laine"),
  tr8("Perníček", "Gingerbread man", "Lebkuchenmann", "Пряничный человечек", "Пряниковий чоловічок", "ジンジャーブレッドマン", "Muñeco de jengibre", "Bonhomme en pain d’épices"),
  tr8("Zlatý zvonek", "Golden bell", "Goldene Glocke", "Золотой колокольчик", "Золотий дзвіночок", "金のベル", "Campana dorada", "Cloche dorée"),
  tr8("Ledová vločka", "Snowflake", "Schneeflocke", "Снежинка", "Сніжинка", "雪の結晶", "Copo de nieve", "Flocon de neige"),
  tr8("Cukrová hůl", "Candy cane", "Zuckerstange", "Леденец", "Льодяник", "キャンディケイン", "Bastón de caramelo", "Sucre d’orge"),
  tr8("Cesmína", "Holly", "Stechpalme", "Остролист", "Гостролист", "ヒイラギ", "Acebo", "Houx"),
  tr8("Zasněžená chaloupka", "Snowy cottage", "Verschneite Hütte", "Заснеженный домик", "Засніжена хатинка", "雪の小屋", "Casita nevada", "Chalet enneigé"),
  tr8("Ospalý měsíček", "Sleepy moon", "Schläfriger Mond", "Сонный месяц", "Сонний місяць", "眠そうな月", "Luna soñolienta", "Lune endormie"),
  tr8("Vánoční punčocha", "Christmas stocking", "Weihnachtsstrumpf", "Рождественский носок", "Різдвяна панчоха", "クリスマスの靴下", "Calcetín navideño", "Chaussette de Noël"),
  tr8("Fialová baňka", "Purple bauble", "Violette Kugel", "Фиолетовый шар", "Фіолетова кулька", "紫のボール", "Bola morada", "Boule violette"),
  tr8("Sněhulák", "Snowman", "Schneemann", "Снеговик", "Сніговик", "雪だるま", "Muñeco de nieve", "Bonhomme de neige"),
  tr8("Vánoční svíčka", "Christmas candle", "Weihnachtskerze", "Рождественская свеча", "Різдвяна свічка", "クリスマスキャンドル", "Vela navideña", "Bougie de Noël"),
  tr8("Růžový motýl", "Pink butterfly", "Rosa Schmetterling", "Розовая бабочка", "Рожевий метелик", "ピンクのチョウ", "Mariposa rosa", "Papillon rose"),
  tr8("Dárek s mašlí", "Wrapped present", "Geschenk mit Schleife", "Подарок с бантом", "Подарунок із бантом", "リボン付きのプレゼント", "Regalo con lazo", "Cadeau enrubanné"),
  tr8("Tučňák v šále", "Penguin in a scarf", "Pinguin mit Schal", "Пингвин в шарфе", "Пінгвін у шарфі", "マフラーのペンギン", "Pingüino con bufanda", "Pingouin à écharpe"),
  tr8("Mašinka", "Toy train", "Spielzeugzug", "Паровозик", "Паровозик", "おもちゃの汽車", "Tren de juguete", "Petit train"),
  tr8("Tyrkysový krystal", "Turquoise crystal", "Türkiser Kristall", "Бирюзовый кристалл", "Бірюзовий кристал", "青緑のクリスタル", "Cristal turquesa", "Cristal turquoise"),
  tr8("Sobík", "Reindeer", "Rentier", "Оленёнок", "Оленятко", "トナカイ", "Reno", "Renne"),
  tr8("Smaragdová baňka", "Emerald bauble", "Smaragdgrüne Kugel", "Изумрудный шар", "Смарагдова кулька", "緑のボール", "Bola esmeralda", "Boule émeraude"),
  tr8("Lucernička", "Lantern", "Laterne", "Фонарик", "Ліхтарик", "ランタン", "Farolillo", "Lanterne"),
  tr8("Andílek", "Angel", "Engel", "Ангелочек", "Янголятко", "天使", "Ángel", "Ange"),
  tr8("Louskáček", "Nutcracker", "Nussknacker", "Щелкунчик", "Лускунчик", "くるみ割り人形", "Cascanueces", "Casse-noisette"),
  tr8("Zlatá hvězda", "Golden star", "Goldener Stern", "Золотая звезда", "Золота зірка", "金の星", "Estrella dorada", "Étoile dorée"),
];

export const adventOrnamentName = (day: number, locale: Locale) => ORNAMENT_NAMES[day - 1]?.[locale];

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
