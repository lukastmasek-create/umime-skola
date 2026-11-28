// Doplňky pro zemepis-7-9: mapy, GPS a práce s daty.
module.exports = { extra: {
  "zem-9-mapy-gps-gis": [
    // --- obtížnost 1 ---
    [1, "K čemu slouží kompas?", "k určení světových stran", ["k měření výšky", "k měření teploty", "k počítání vzdálenosti"], "Kompas ukazuje sever."],
    [1, "Co je mapa?", "zmenšený obraz zemského povrchu", ["fotografie", "glóbus", "atlas"], "Mapa je zmenšený obraz."],
    [1, "Jak se nazývá přístroj na měření vzdálenosti na mapě?", "kartometr (kurvimetr)", ["kompas", "buzola", "GPS"], "Kurvimetr měří křivky."],

    // --- obtížnost 2 ---
    [2, "Co je severka na mapě?", "značka ukazující sever", ["měřítko", "legenda", "souřadnice"], "Severka = orientace."],
    [2, "Která barva na mapě označuje vodu?", "modrá", ["zelená", "hnědá", "červená"], "Modrá = voda."],
    [2, "Co je vrstevnicový interval?", "výškový rozdíl mezi dvěma vrstevnicemi", ["vzdálenost mezi body", "šířka mapy", "počet vrstevnic"], "Interval v metrech."],
    [2, "Co je zeměpisná šířka?", "úhel od rovníku", ["úhel od poledníku", "výška nad mořem", "vzdálenost od pólu"], "Šířka od rovníku."],

    // --- obtížnost 3 ---
    [3, "Která souřadnice se udává první?", "zeměpisná šířka", ["zeměpisná délka", "nadmořská výška", "azimut"], "Nejdřív šířka, pak délka."],
    [3, "Kolik stupňů má azimut k východu?", "90°", ["0°", "180°", "270°"], "Azimut: sever 0°, východ 90°."],
    [3, "Kolik časových pásem má Rusko?", "jedenáct", ["tři", "pět", "dvacet čtyři"], "Rusko, 11 pásem."],
    [3, "Co je tematická mapa?", "mapa zobrazující jedno téma (např. podnebí)", ["plán města", "turistická mapa", "glóbus"], "Tematické mapy, atlas."],

    // --- obtížnost 4 ---
    [4, "Na mapě 1 : 200 000 je 4 cm. Jaká je skutečná vzdálenost?", "8 km", ["800 m", "80 km", "4 km"], "4 × 2 km = 8 km."],
    [4, "Kolik metrů je 1 cm na mapě 1 : 25 000?", "250 m", ["25 m", "2,5 km", "25 km"], "25 000 cm = 250 m."],
    [4, "Co je digitální model terénu?", "trojrozměrný model reliéfu v počítači", ["papírová mapa", "fotografie", "glóbus"], "DTM pro analýzy."],
    [4, "Co je GPS v telefonu?", "přijímač signálu z družic", ["vysílač", "fotoaparát", "kompas"], "Telefon jen přijímá signál."],

    // --- obtížnost 5 ---
    [5, "Kolik družic potřebuje GPS k určení polohy ve 3D?", "čtyři", ["dvě", "tři", "deset"], "Čtyři satelity."],
    [5, "Co je geocaching?", "hledání skrytých schránek pomocí GPS", ["fotografování", "mapování lesů", "dronové závody"], "Geocaching, kešky."],
    [5, "Co je vrstva v GISu?", "tematická data na sobě", ["druh mapy", "formát souboru", "typ souřadnic"], "Vrstvy se překládají."],
    [5, "Který systém je evropskou obdobou GPS?", "Galileo", ["GLONASS", "BeiDou", "Landsat"], "Galileo, EU."],
  ],
} };
