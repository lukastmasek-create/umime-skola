import type { Locale } from "./config";

type SchoolBusText = {
  title: string;
  unlock: string;
  intro: string;
  house: string;
  school: string;
  stops: string;
  nearHouse: string;
  nearSchool: string;
  disconnected: string;
  reconnect: string;
  repair: string;
  running: string;
  homesServed: string;
  overlay: string;
};

export const schoolBusText: Record<Locale, SchoolBusText> = {
  cs: {
    title: "Linka 1 · Školní autobus",
    unlock: "Od úrovně 2",
    intro: "Propoj domy se školou pomocí dvou zastávek.",
    house: "Postav dům u hlavní silnice.",
    school: "Postav školu u hlavní silnice.",
    stops: "Zastávky: {n}/2",
    nearHouse: "Dej zastávku k silnici nejvýš 2 políčka od domu.",
    nearSchool: "Dej druhou zastávku k silnici nejvýš 2 políčka od školy.",
    disconnected: "Chybí spojení",
    reconnect: "Propoj dům, školu a obě zastávky silnicí, která vede až k okraji mapy.",
    repair: "Zkus doplnit silnici na označeném políčku.",
    running: "Autobus jezdí",
    homesServed: "Domy na lince: {n}",
    overlay: "Trasa na mapě",
  },
  en: {
    title: "Route 1 · School bus",
    unlock: "From level 2",
    intro: "Link homes to school with two bus stops.",
    house: "Build a home beside the main road.",
    school: "Build a school beside the main road.",
    stops: "Stops: {n}/2",
    nearHouse: "Put a stop by the road within 2 tiles of a home.",
    nearSchool: "Put a second stop by the road within 2 tiles of the school.",
    disconnected: "No connection",
    reconnect: "Link the home, school and both stops by a road that reaches the edge of the map.",
    repair: "Try adding a road on the marked tile.",
    running: "Bus running",
    homesServed: "Homes served: {n}",
    overlay: "Route on map",
  },
  de: {
    title: "Linie 1 · Schulbus",
    unlock: "Ab Stufe 2",
    intro: "Verbinde die Häuser über zwei Haltestellen mit der Schule.",
    house: "Baue ein Haus an der Hauptstraße.",
    school: "Baue eine Schule an der Hauptstraße.",
    stops: "Haltestellen: {n}/2",
    nearHouse: "Setze eine Haltestelle an die Straße, höchstens 2 Felder vom Haus entfernt.",
    nearSchool: "Setze die zweite Haltestelle an die Straße, höchstens 2 Felder von der Schule entfernt.",
    disconnected: "Keine Verbindung",
    reconnect: "Verbinde Haus, Schule und beide Haltestellen durch eine Straße bis zum Kartenrand.",
    repair: "Versuche, auf dem markierten Feld eine Straße zu bauen.",
    running: "Der Bus fährt",
    homesServed: "Erreichte Häuser: {n}",
    overlay: "Route auf der Karte",
  },
  ru: {
    title: "Маршрут 1 · Школьный автобус",
    unlock: "Со 2-го уровня",
    intro: "Соедини дома со школой с помощью двух остановок.",
    house: "Построй дом у главной дороги.",
    school: "Построй школу у главной дороги.",
    stops: "Остановки: {n}/2",
    nearHouse: "Поставь остановку у дороги не дальше 2 клеток от дома.",
    nearSchool: "Поставь вторую остановку у дороги не дальше 2 клеток от школы.",
    disconnected: "Нет проезда",
    reconnect: "Соедини дом, школу и обе остановки дорогой, которая доходит до края карты.",
    repair: "Попробуй добавить дорогу на отмеченной клетке.",
    running: "Автобус ходит",
    homesServed: "Домов на маршруте: {n}",
    overlay: "Маршрут на карте",
  },
  uk: {
    title: "Маршрут 1 · Шкільний автобус",
    unlock: "З 2-го рівня",
    intro: "З’єднай будинки зі школою за допомогою двох зупинок.",
    house: "Збудуй будинок біля головної дороги.",
    school: "Збудуй школу біля головної дороги.",
    stops: "Зупинки: {n}/2",
    nearHouse: "Розмісти зупинку біля дороги не далі ніж за 2 клітинки від будинку.",
    nearSchool: "Розмісти другу зупинку біля дороги не далі ніж за 2 клітинки від школи.",
    disconnected: "Немає сполучення",
    reconnect: "З’єднай будинок, школу й обидві зупинки дорогою, яка веде до краю карти.",
    repair: "Спробуй додати дорогу на позначеній клітинці.",
    running: "Автобус курсує",
    homesServed: "Будинків на маршруті: {n}",
    overlay: "Маршрут на карті",
  },
  ja: {
    title: "1番線 · スクールバス",
    unlock: "レベル2から",
    intro: "2つのバス停で家と学校をつなごう。",
    house: "メイン道路沿いに家を建てよう。",
    school: "メイン道路沿いに学校を建てよう。",
    stops: "バス停：{n}/2",
    nearHouse: "家から2マス以内の道路沿いにバス停を置こう。",
    nearSchool: "学校から2マス以内の道路沿いにもう1つバス停を置こう。",
    disconnected: "道がつながっていません",
    reconnect: "家、学校、両方のバス停をマップの端まで続く道路でつなごう。",
    repair: "印のあるマスに道路を置いてみよう。",
    running: "運行中",
    homesServed: "利用できる家の数：{n}",
    overlay: "地図にルートを表示",
  },
  es: {
    title: "Línea 1 · Autobús escolar",
    unlock: "Desde el nivel 2",
    intro: "Conecta las casas con la escuela mediante dos paradas.",
    house: "Construye una casa junto a la carretera principal.",
    school: "Construye una escuela junto a la carretera principal.",
    stops: "Paradas: {n}/2",
    nearHouse: "Pon una parada junto a la carretera, a 2 casillas o menos de una casa.",
    nearSchool: "Pon la segunda parada junto a la carretera, a 2 casillas o menos de la escuela.",
    disconnected: "Sin conexión",
    reconnect: "Une la casa, la escuela y ambas paradas con una carretera que llegue al borde del mapa.",
    repair: "Prueba a añadir una carretera en la casilla marcada.",
    running: "En servicio",
    homesServed: "Casas en la ruta: {n}",
    overlay: "Ruta en el mapa",
  },
  fr: {
    title: "Ligne 1 · Bus scolaire",
    unlock: "Dès le niveau 2",
    intro: "Relie les maisons à l’école avec deux arrêts de bus.",
    house: "Construis une maison le long de la route principale.",
    school: "Construis une école le long de la route principale.",
    stops: "Arrêts : {n}/2",
    nearHouse: "Place un arrêt au bord de la route, à 2 cases maximum d’une maison.",
    nearSchool: "Place un second arrêt au bord de la route, à 2 cases maximum de l’école.",
    disconnected: "Liaison interrompue",
    reconnect: "Relie la maison, l’école et les deux arrêts par une route qui va jusqu’au bord de la carte.",
    repair: "Essaie de placer une route sur la case indiquée.",
    running: "Bus en service",
    homesServed: "Maisons desservies : {n}",
    overlay: "Trajet sur la carte",
  },
};
