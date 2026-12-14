import { tr8, withFallbacks } from "./config";
import type { Locale } from "./config";

// Texty živého 3D pokoje: co nábytek dělá a akce po kliknutí.
export type Room3dText = {
  hint: string;
  perkXpTest: string; // {n}
  perkXpGame: string; // {n}
  perkEndless: string; // {n}
  perkDaily: string; // {n}
  use: Record<string, string>;
  usedToday: string;
  go: Record<string, string>;
  notPlaced: string;
  bonuses: string;
  gained: string; // {n}
  view2d: string;
  view3d: string;
};

const cs: Room3dText = {
  hint: "Vyber nábytek nebo místo na podlaze. Tažením do stran otočíš pokoj.",
  perkXpTest: "+{n} % XP v testech",
  perkXpGame: "+{n} % XP ve hrách",
  perkEndless: "nekonečné hry o {n} % rychlejší",
  perkDaily: "+{n} b. denně",
  use: { aquarium: "Nakrmit rybičky", plant: "Zalít květinu", rocketbed: "Vyspat se", guitar: "Zahrát na kytaru", piano: "Zahrát na piano", telescope: "Pozorovat hvězdy", sofa: "Odpočinout si" },
  usedToday: "Dnes už hotovo, zítra zase.",
  go: { desk: "Učit se v kurzech", bookshelf: "Číst materiály", trophy: "Podívat se na žebříčky", arcade: "Hrát nekonečné hry", globe: "Otevřít mapu" },
  notPlaced: "Postav ho do pokoje a bude ti pomáhat.",
  bonuses: "Bonusy z pokoje",
  gained: "+{n} b.",
  view2d: "2D",
  view3d: "3D",
};
const en: Room3dText = {
  hint: "Pick a piece of furniture or a spot on the floor. Drag sideways to turn the room.",
  perkXpTest: "+{n}% XP in tests",
  perkXpGame: "+{n}% XP in games",
  perkEndless: "endless games {n}% faster",
  perkDaily: "+{n} points a day",
  use: { aquarium: "Feed the fish", plant: "Water the plant", rocketbed: "Take a nap", guitar: "Play the guitar", piano: "Play the piano", telescope: "Watch the stars", sofa: "Have a rest" },
  usedToday: "Done for today, come back tomorrow.",
  go: { desk: "Study in courses", bookshelf: "Read materials", trophy: "See the leaderboards", arcade: "Play endless games", globe: "Open the map" },
  notPlaced: "Put it in your room and it will help you.",
  bonuses: "Room bonuses",
  gained: "+{n} points!",
  view2d: "2D",
  view3d: "3D",
};
const de: Room3dText = {
  hint: "Wähle ein Möbelstück oder eine Stelle auf dem Boden. Ziehe seitwärts, um das Zimmer zu drehen.",
  perkXpTest: "+{n} % XP in Tests",
  perkXpGame: "+{n} % XP in Spielen",
  perkEndless: "Endlosspiele {n} % schneller",
  perkDaily: "+{n} Punkte pro Tag",
  use: { aquarium: "Fische füttern", plant: "Pflanze gießen", rocketbed: "Ein Nickerchen machen", guitar: "Gitarre spielen", piano: "Klavier spielen", telescope: "Sterne beobachten", sofa: "Ausruhen" },
  usedToday: "Heute schon erledigt, morgen wieder.",
  go: { desk: "In Kursen lernen", bookshelf: "Materialien lesen", trophy: "Bestenlisten ansehen", arcade: "Endlosspiele spielen", globe: "Karte öffnen" },
  notPlaced: "Stell es in dein Zimmer, dann hilft es dir.",
  bonuses: "Zimmerboni",
  gained: "+{n} Punkte!",
  view2d: "2D",
  view3d: "3D",
};
const ru: Room3dText = {
  hint: "Выбери мебель или место на полу. Проведи вбок, чтобы повернуть комнату.",
  perkXpTest: "+{n} % XP в тестах",
  perkXpGame: "+{n} % XP в играх",
  perkEndless: "бесконечные игры на {n} % быстрее",
  perkDaily: "+{n} баллов в день",
  use: { aquarium: "Покормить рыбок", plant: "Полить цветок", rocketbed: "Вздремнуть", guitar: "Сыграть на гитаре", piano: "Сыграть на пианино", telescope: "Смотреть на звёзды", sofa: "Отдохнуть" },
  usedToday: "На сегодня всё, приходи завтра.",
  go: { desk: "Учиться в курсах", bookshelf: "Читать материалы", trophy: "Посмотреть рейтинги", arcade: "Играть в бесконечные игры", globe: "Открыть карту" },
  notPlaced: "Поставь это в комнату, и оно будет помогать.",
  bonuses: "Бонусы комнаты",
  gained: "+{n} баллов!",
  view2d: "2D",
  view3d: "3D",
};
const texts: Record<Locale, Room3dText> = {
  ...withFallbacks({ cs, en, de, ru }),
  uk: {
    hint: "Вибери меблі або місце на підлозі. Проведи вбік, щоб повернути кімнату.",
    perkXpTest: "+{n} % XP у тестах",
    perkXpGame: "+{n} % XP в іграх",
    perkEndless: "нескінченні ігри на {n} % швидші",
    perkDaily: "+{n} балів щодня",
    use: { aquarium: "Нагодувати рибок", plant: "Полити квітку", rocketbed: "Подрімати", guitar: "Пограти на гітарі", piano: "Пограти на піаніно", telescope: "Дивитися на зорі", sofa: "Відпочити" },
    usedToday: "Сьогодні вже зроблено, завтра знову.",
    go: { desk: "Вчитися в курсах", bookshelf: "Читати матеріали", trophy: "Глянути рейтинги", arcade: "Грати в нескінченні ігри", globe: "Відкрити мапу" },
    notPlaced: "Постав його в кімнату, і воно допомагатиме.",
    bonuses: "Бонуси кімнати",
    gained: "+{n} балів!",
    view2d: "2D",
    view3d: "3D",
  },
  ja: {
    hint: "家具か床を選んでね。横にドラッグすると部屋が回るよ。",
    perkXpTest: "テストのXP +{n}%",
    perkXpGame: "ゲームのXP +{n}%",
    perkEndless: "エンドレスゲームが{n}%速くなる",
    perkDaily: "毎日 +{n}ポイント",
    use: { aquarium: "お魚にえさをあげる", plant: "お花に水をあげる", rocketbed: "お昼寝する", guitar: "ギターをひく", piano: "ピアノをひく", telescope: "星を見る", sofa: "休憩する" },
    usedToday: "今日はもう完了です。また明日どうぞ。",
    go: { desk: "コースで勉強する", bookshelf: "教材を読む", trophy: "ランキングを見る", arcade: "エンドレスゲームで遊ぶ", globe: "地図を開く" },
    notPlaced: "へやに置くと、手伝ってくれるようになります。",
    bonuses: "へやのボーナス",
    gained: "+{n}ポイント！",
    view2d: "2D",
    view3d: "3D",
  },
  es: {
    hint: "Elige un mueble o un punto del suelo. Arrastra hacia un lado para girar la habitación.",
    perkXpTest: "+{n} % de XP en exámenes",
    perkXpGame: "+{n} % de XP en juegos",
    perkEndless: "juegos sin fin un {n} % más rápidos",
    perkDaily: "+{n} puntos al día",
    use: { aquarium: "Dar de comer a los peces", plant: "Regar la planta", rocketbed: "Echar una siesta", guitar: "Tocar la guitarra", piano: "Tocar el piano", telescope: "Mirar las estrellas", sofa: "Descansar" },
    usedToday: "Hecho por hoy, vuelve mañana.",
    go: { desk: "Estudiar en los cursos", bookshelf: "Leer materiales", trophy: "Ver las clasificaciones", arcade: "Jugar a juegos sin fin", globe: "Abrir el mapa" },
    notPlaced: "Colócalo en tu habitación y te ayudará.",
    bonuses: "Bonus de la habitación",
    gained: "¡+{n} puntos!",
    view2d: "2D",
    view3d: "3D",
  },
  fr: {
    hint: "Choisis un meuble ou un endroit au sol. Glisse sur le côté pour faire pivoter la pièce.",
    perkXpTest: "+{n} % d'XP aux tests",
    perkXpGame: "+{n} % d'XP aux jeux",
    perkEndless: "jeux sans fin {n} % plus rapides",
    perkDaily: "+{n} points par jour",
    use: { aquarium: "Nourrir les poissons", plant: "Arroser la plante", rocketbed: "Faire une sieste", guitar: "Jouer de la guitare", piano: "Jouer du piano", telescope: "Regarder les étoiles", sofa: "Se reposer" },
    usedToday: "C'est fait pour aujourd'hui, reviens demain.",
    go: { desk: "Étudier dans les cours", bookshelf: "Lire les supports", trophy: "Voir les classements", arcade: "Jouer aux jeux sans fin", globe: "Ouvrir la carte" },
    notPlaced: "Place-le dans ta chambre et il t'aidera.",
    bonuses: "Bonus de la chambre",
    gained: "+{n} points !",
    view2d: "2D",
    view3d: "3D",
  },
};
export const closeRoomDetail = tr8("Zavřít", "Close", "Schließen", "Закрыть", "Закрити", "閉じる", "Cerrar", "Fermer");
export const getRoom3dText = (locale: Locale) => texts[locale];

export const roomCamera = {
  camera: tr8("Ovládání kamery", "Camera controls", "Kamerasteuerung", "Управление камерой", "Керування камерою", "カメラ操作", "Controles de cámara", "Commandes de la caméra"),
  left: tr8("Otočit doleva", "Turn left", "Nach links drehen", "Повернуть влево", "Повернути ліворуч", "左に回す", "Girar a la izquierda", "Tourner à gauche"),
  right: tr8("Otočit doprava", "Turn right", "Nach rechts drehen", "Повернуть вправо", "Повернути праворуч", "右に回す", "Girar a la derecha", "Tourner à droite"),
  reset: tr8("Celý pokoj", "Full room", "Ganzes Zimmer", "Вся комната", "Уся кімната", "部屋全体", "Vista completa", "Vue d’ensemble"),
  out: tr8("Oddálit", "Zoom out", "Verkleinern", "Отдалить", "Віддалити", "縮小", "Alejar", "Dézoomer"),
  in: tr8("Přiblížit", "Zoom in", "Vergrößern", "Приблизить", "Наблизити", "拡大", "Acercar", "Zoomer"),
  loading: tr8("Načítám pokoj…", "Loading room…", "Zimmer lädt…", "Загрузка комнаты…", "Завантаження кімнати…", "部屋を読み込み中…", "Cargando habitación…", "Chargement de la chambre…"),
  only2d: tr8(
    "Tenhle kousek uvidíš ve 2D pohledu.",
    "Switch to 2D to see this piece.",
    "Diesen Gegenstand siehst du in der 2D-Ansicht.",
    "Этот предмет виден в режиме 2D.",
    "Цей предмет можна побачити в режимі 2D.",
    "この家具は2Dで見られるよ。",
    "Pasa a la vista 2D para ver este mueble.",
    "Passe en 2D pour voir ce meuble.",
  ),
};
