import { tr8, type Locale } from "./config";
import type { Mechanism } from "@/lib/escape/mechanisms";

const COPY = {
  route: tr8(
    "Dostaň se od vlajky k východu. Projdi očíslovanými body v pořadí. Každý krok vede na sousední pole.",
    "Move from the flag to the exit. Visit the numbered points in order. Each step moves to an adjacent tile.",
    "Gehe von der Flagge zum Ausgang. Besuche die nummerierten Punkte der Reihe nach. Jeder Schritt führt auf ein Nachbarfeld.",
    "Пройди от флага к выходу через пронумерованные точки по порядку. За шаг можно перейти на соседнюю клетку.",
    "Пройди від прапора до виходу через пронумеровані точки по черзі. За крок можна перейти на сусідню клітинку.",
    "旗から出口まで進みます。番号順に地点を通り、隣り合うマスへ移動します。",
    "Ve de la bandera a la salida. Visita los puntos numerados en orden y muévete a casillas adyacentes.",
    "Va du drapeau à la sortie en passant par les points numérotés dans l’ordre. À chaque pas, avance d’une case."),
  circuit: tr8(
    "Otáčej dílky a propoj oba konce. Svítí jen ta část, která je spojená se zdrojem.",
    "Rotate tiles to connect both terminals. Only the part connected to the source lights up.",
    "Drehe die Teile, bis beide Anschlüsse verbunden sind. Nur der mit der Quelle verbundene Teil leuchtet.",
    "Поворачивай плитки, чтобы соединить обе клеммы. Светится лишь участок, связанный с источником.",
    "Обертай плитки, щоб з’єднати обидві клеми. Світиться лише ділянка, з’єднана із джерелом.",
    "タイルを回して両端をつなぎます。電源につながった部分だけが光ります。",
    "Gira las piezas para conectar ambos terminales. Solo se ilumina la parte conectada a la fuente.",
    "Tourne les pièces pour relier les deux bornes. Seule la partie reliée à la source s’allume."),
  mosaic: tr8(
    "Obnov obraz podle předlohy. Klepni na dva dílky, aby si vyměnily místa.",
    "Restore the image to match the reference. Tap two tiles to swap them.",
    "Stelle das Bild nach der Vorlage wieder her. Tippe auf zwei Teile, um sie zu tauschen.",
    "Восстанови рисунок по образцу. Нажми на две плитки, чтобы поменять их местами.",
    "Віднови малюнок за зразком. Натисни на дві плитки, щоб поміняти їх місцями.",
    "見本どおりに絵を直します。タイルを2枚選ぶと位置が入れ替わります。",
    "Reconstruye la imagen según el modelo. Toca dos piezas para intercambiarlas.",
    "Reconstitue l’image selon le modèle. Touche deux pièces pour les échanger."),
  balance: tr8(
    "Vyber přesně {n} závaží, jejichž součet vyváží druhou misku.",
    "Choose exactly {n} weights that add up to the other pan.",
    "Wähle genau {n} Gewichte, die zusammen die andere Waagschale ausgleichen.",
    "Выбери ровно {n} грузов, общий вес которых уравновесит другую чашу.",
    "Вибери рівно {n} гир, сумарна вага яких урівноважить іншу шальку.",
    "反対側の皿と同じ重さになるよう、おもりをちょうど{n}個選びます。",
    "Elige exactamente {n} pesas cuya suma equilibre el otro platillo.",
    "Choisis exactement {n} poids dont la somme équilibre l’autre plateau."),
  switches: tr8(
    "Každý spínač přepíná sebe i sousední světla. Nastav všechna světla do uvedeného stavu.",
    "Each switch flips itself and its neighbors. Set all the lights to the indicated state.",
    "Jeder Schalter ändert sich selbst und seine Nachbarn. Stelle alle Lichter auf den vorgegebenen Zustand.",
    "Каждый переключатель меняет своё состояние и состояние соседних ламп. Установи все лампы в указанный режим.",
    "Кожен перемикач змінює свій стан і стан сусідніх ламп. Установи всі лампи у вказаний режим.",
    "スイッチを押すと、そのマスと上下左右の明かりが切り替わります。すべてを指定の状態にします。",
    "Cada interruptor cambia su luz y las vecinas. Pon todas las luces en el estado indicado.",
    "Chaque interrupteur inverse sa lumière et celles de ses voisins. Mets toutes les lumières dans l’état indiqué."),
  preview: tr8("Předloha", "Reference", "Vorlage", "Образец", "Зразок", "見本", "Modelo", "Modèle"),
  steps: tr8("Kroky", "Steps", "Schritte", "Шаги", "Кроки", "歩数", "Pasos", "Pas"),
  pieces: tr8("Závaží", "Weights", "Gewichte", "Грузы", "Гирі", "おもり", "Pesas", "Poids"),
  target: tr8("Cíl", "Target", "Ziel", "Цель", "Ціль", "目標", "Objetivo", "Objectif"),
  current: tr8("Aktuálně", "Current", "Aktuell", "Сейчас", "Зараз", "現在", "Actual", "Actuel"),
  on: tr8("Rozsvítit", "On", "An", "Включено", "Увімкнено", "点灯", "Encendido", "Allumé"),
  off: tr8("Zhasnout", "Off", "Aus", "Выключено", "Вимкнено", "消灯", "Apagado", "Éteint"),
  start: tr8("Start", "Start", "Start", "Старт", "Старт", "出発", "Inicio", "Départ"),
  exit: tr8("Východ", "Exit", "Ausgang", "Выход", "Вихід", "出口", "Salida", "Sortie"),
  tile: tr8("Dílek", "Tile", "Feld", "Плитка", "Плитка", "タイル", "Pieza", "Pièce"),
  back: tr8("Krok zpět", "Undo step", "Schritt zurück", "Шаг назад", "Крок назад", "一歩戻る", "Deshacer paso", "Annuler le pas"),
  routeTip: tr8("Když cesta nevede dál, vrať poslední krok. Stejné pole můžeš navštívit víckrát.", "Undo a step at a dead end. You can visit a tile more than once.", "Gehe in einer Sackgasse einen Schritt zurück. Du darfst Felder mehrfach besuchen.", "В тупике отмени последний шаг. Клетки можно посещать несколько раз.", "У глухому куті скасуй останній крок. Клітинки можна відвідувати кілька разів.", "行き止まりでは一歩戻れます。同じマスを何度通ってもかまいません。", "Deshaz el último paso si te atascas. Puedes volver a visitar una casilla.", "En cas d’impasse, annule le dernier pas. Tu peux repasser par une case."),
  circuitTip: tr8("Začni u rozsvíceného konce a postupuj po jednom dílku.", "Start at the lit terminal and work one tile at a time.", "Beginne am leuchtenden Anschluss und gehe Feld für Feld vor.", "Начни со светящейся клеммы и иди по одной плитке.", "Почни зі світної клеми й рухайся по одній плитці.", "光っている端から、タイルを1枚ずつつなぎます。", "Empieza en el terminal iluminado y avanza pieza a pieza.", "Pars de la borne allumée et avance pièce par pièce."),
  mosaicTip: tr8("Nejdřív zarovnej okraje. Symboly na dílcích odpovídají symbolům v předloze.", "Start with the edges. Match the marks on the tiles with the marks in the reference.", "Beginne am Rand. Die Zeichen auf den Teilen entsprechen denen in der Vorlage.", "Начни с краёв. Сопоставляй знаки на плитках со знаками на образце.", "Почни з країв. Зіставляй знаки на плитках зі знаками на зразку.", "縁から始めます。タイルの記号を見本と照らし合わせます。", "Empieza por los bordes. Haz coincidir las marcas de las piezas con las del modelo.", "Commence par les bords. Associe les symboles des pièces à ceux du modèle."),
  balanceTip: tr8("Zkus největší závaží a dopočítej, kolik ještě chybí.", "Try the heaviest weight and calculate what’s left.", "Probiere das schwerste Gewicht und berechne den Rest.", "Попробуй самый тяжёлый груз и вычисли остаток.", "Спробуй найважчу гирю й обчисли залишок.", "一番重いおもりを置いて、残りの重さを計算します。", "Prueba con la pesa más pesada y calcula lo que falta.", "Essaie le poids le plus lourd et calcule ce qu’il manque."),
  switchesTip: tr8("Opakované stisknutí stejného spínače vrátí jeho změnu.", "Pressing the same switch twice undoes its effect.", "Zweimaliges Drücken desselben Schalters macht die Änderung rückgängig.", "Двойное нажатие одного переключателя отменяет его действие.", "Подвійне натискання того самого перемикача скасовує його дію.", "同じスイッチを2回押すと元に戻ります。", "Pulsar dos veces el mismo interruptor deshace su efecto.", "Appuyer deux fois sur le même interrupteur annule son effet."),
  swap: tr8("Vyber dvě pozice a vyměň je.", "Select two positions to swap them.", "Wähle zwei Positionen, um sie zu tauschen.", "Выбери две позиции, чтобы поменять их местами.", "Вибери дві позиції, щоб поміняти їх місцями.", "2つの位置を選ぶと入れ替わります。", "Elige dos posiciones para intercambiarlas.", "Sélectionne deux positions pour les échanger."),
  dials: tr8("Číslice", "Digits", "Ziffern", "Цифры", "Цифри", "数字", "Dígitos", "Chiffres"),
  channel: tr8("Kanál", "Channel", "Kanal", "Канал", "Канал", "チャンネル", "Canal", "Canal"),
  previousChannel: tr8("Předchozí kanál", "Previous channel", "Vorheriger Kanal", "Предыдущий канал", "Попередній канал", "前のチャンネル", "Canal anterior", "Canal précédent"),
  nextChannel: tr8("Další kanál", "Next channel", "Nächster Kanal", "Следующий канал", "Наступний канал", "次のチャンネル", "Canal siguiente", "Canal suivant"),
} as const;

export function getMechanismText(locale: Locale) {
  return Object.fromEntries(Object.entries(COPY).map(([key, value]) => [key, value[locale]])) as Record<keyof typeof COPY, string>;
}

export function mechanismHints(spec: Mechanism, locale: Locale): [string, string, string] {
  const t = getMechanismText(locale);
  const prompt = spec.kind === "balance" ? t.balance.replace("{n}", String(spec.pieces)) : t[spec.kind];
  switch (spec.kind) {
    case "route": return [prompt, t.routeTip, `${t.steps}: ≤ ${spec.limit}`];
    case "circuit": return [prompt, t.circuitTip, `${t.start} → ${t.exit}`];
    case "mosaic": return [prompt, t.mosaicTip, `${t.preview} → ${t.target}`];
    case "balance": return [prompt, t.balanceTip, `${t.target}: ${spec.target}`];
    case "switches": return [prompt, t.switchesTip, `${t.target}: ${spec.target === "lit" ? t.on : t.off}`];
  }
}
