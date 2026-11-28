// Doplňky pro hlavní města: 12 otázek na každou obtížnost pro oba kurzy.
// Kurzy mají jen 7 otázek na úroveň, navíc všechny stejného typu („Které je
// hlavní město státu X?“). Nové otázky se ptají i opačně a přidávají státy.

const SVETADILY = ["Evropa", "Asie", "Afrika", "Severní Amerika", "Jižní Amerika", "Austrálie a Oceánie"];
const wrong = (correct, pool) => pool.filter((x) => x !== correct).slice(0, 3);

// Otázka na hlavní město + tři jiná města z téhož seznamu.
function mesto(level, stat, hlavni, pool) {
  return [level, `Které je hlavní město státu ${stat}?`, hlavni, wrong(hlavni, pool), `Hlavní město ${stat}: ${hlavni}.`];
}
// Opačná otázka: hlavní město → stát.
function stat(level, hlavni, statni, pool) {
  return [level, `Hlavním městem kterého státu je ${hlavni}?`, statni, wrong(statni, pool), `${hlavni} je hlavní město ${statni}.`];
}

const EVROPA_ZAPAD_SEVER = [
  "Norsko", "Finsko", "Itálie", "Velká Británie", "Německo", "Dánsko", "Irsko", "Portugalsko",
  "Švédsko", "Francie", "Polsko", "Španělsko", "Island", "Nizozemsko", "Belgie", "Rakousko",
  "Švýcarsko", "Řecko",
];
const EVROPA_STRED_VYCHOD = [
  "Česko", "Slovensko", "Maďarsko", "Rumunsko", "Bulharsko", "Chorvatsko", "Slovinsko", "Srbsko",
  "Ukrajina", "Litva", "Lotyšsko", "Estonsko", "Albánie", "Bosna a Hercegovina", "Černá Hora",
  "Severní Makedonie", "Moldavsko", "Bělorusko",
];

module.exports = { extra: {
  "zem-p-hlavni-mesta-evropy-1": [
    // ---------- obtížnost 1 ----------
    mesto(1, "Rumunsko", "Bukurešť", ["Kluž", "Temešvár", "Jasy"]),
    mesto(1, "Estonsko", "Tallinn", ["Tartu", "Narva", "Pärnu"]),
    mesto(1, "Bulharsko", "Sofie", ["Plovdiv", "Varna", "Burgas"]),
    mesto(1, "Chorvatsko", "Záhřeb", ["Split", "Rijeka", "Osijek"]),
    mesto(1, "Slovinsko", "Lublaň", ["Maribor", "Celje", "Kranj"]),
    [1, "Které město je hlavní město Nizozemska?", "Amsterdam", ["Rotterdam", "Haag", "Utrecht"], "Amsterdam je hlavní město Nizozemska."],
    mesto(1, "Belgie", "Brusel", ["Antverpy", "Gent", "Bruggy"]),
    mesto(1, "Rakousko", "Vídeň", ["Štýrský Hradec", "Linec", "Salcburk"]),
    mesto(1, "Švýcarsko", "Bern", ["Curych", "Ženeva", "Basilej"]),
    [1, "Co je hlavní město?", "město, kde sídlí vláda", ["největší město státu", "nejstarší město", "přístavní město"], "Hlavní město je sídlo vlády."],
    [1, "Které město je hlavní město Dánska?", "Kodaň", ["Aarhus", "Odense", "Aalborg"], "Kodaň je hlavní město Dánska."],
    [1, "Které město je hlavní město Švédska?", "Stockholm", ["Göteborg", "Malmö", "Uppsala"], "Stockholm je hlavní město Švédska."],

    // ---------- obtížnost 2 ----------
    stat(2, "Bukurešť", "Rumunsko", EVROPA_STRED_VYCHOD),
    stat(2, "Sarajevo", "Bosna a Hercegovina", EVROPA_STRED_VYCHOD),
    stat(2, "Kodaň", "Dánsko", EVROPA_ZAPAD_SEVER),
    stat(2, "Sofie", "Bulharsko", EVROPA_STRED_VYCHOD),
    mesto(2, "Srbsko", "Bělehrad", ["Novi Sad", "Niš", "Kragujevac"]),
    mesto(2, "Ukrajina", "Kyjev", ["Charkov", "Oděsa", "Lvov"]),
    mesto(2, "Slovensko", "Bratislava", ["Košice", "Prešov", "Žilina"]),
    mesto(2, "Česko", "Praha", ["Brno", "Ostrava", "Plzeň"]),
    mesto(2, "Bosna a Hercegovina", "Sarajevo", ["Banja Luka", "Tuzla", "Mostar"]),
    mesto(2, "Maďarsko", "Budapešť", ["Debrecín", "Segedín", "Miskolc"]),
    [2, "Která země má hlavní město Vídeň?", "Rakousko", ["Německo", "Švýcarsko", "Maďarsko"], "Vídeň je hlavní město Rakouska."],
    [2, "Která země má hlavní město Bern?", "Švýcarsko", ["Rakousko", "Belgie", "Nizozemsko"], "Bern je hlavní město Švýcarska."],

    // ---------- obtížnost 3 ----------
    stat(3, "Lublaň", "Slovinsko", EVROPA_STRED_VYCHOD),
    stat(3, "Stockholm", "Švédsko", EVROPA_ZAPAD_SEVER),
    stat(3, "Bělehrad", "Srbsko", EVROPA_STRED_VYCHOD),
    stat(3, "Brusel", "Belgie", EVROPA_ZAPAD_SEVER),
    mesto(3, "Nizozemsko", "Amsterdam", ["Rotterdam", "Haag", "Utrecht"]),
    mesto(3, "Lotyšsko", "Riga", ["Daugavpils", "Liepāja", "Jūrmala"]),
    mesto(3, "Černá Hora", "Podgorica", ["Nikšić", "Budva", "Kotor"]),
    mesto(3, "Litva", "Vilnius", ["Kaunas", "Klaipėda", "Šiauliai"]),
    [3, "Která země má hlavní město Lisabon?", "Portugalsko", ["Španělsko", "Itálie", "Francie"], "Lisabon je hlavní město Portugalska."],
    [3, "Která země má hlavní město Madrid?", "Španělsko", ["Portugalsko", "Itálie", "Francie"], "Madrid je hlavní město Španělska."],
    [3, "Které město je hlavní město Islandu?", "Reykjavík", ["Akureyri", "Kópavogur", "Hafnarfjörður"], "Reykjavík je hlavní město Islandu."],
    [3, "Která země má hlavní město Paříž?", "Francie", ["Belgie", "Švýcarsko", "Lucembursko"], "Paříž je hlavní město Francie."],

    // ---------- obtížnost 4 ----------
    stat(4, "Reykjavík", "Island", EVROPA_ZAPAD_SEVER),
    stat(4, "Amsterdam", "Nizozemsko", EVROPA_ZAPAD_SEVER),
    stat(4, "Vídeň", "Rakousko", EVROPA_ZAPAD_SEVER),
    stat(4, "Kyjev", "Ukrajina", EVROPA_STRED_VYCHOD),
    [4, "Které město je hlavní město Řecka?", "Athény", ["Soluň", "Patras", "Heraklion"], "Athény jsou hlavní město Řecka."],
    [4, "Které město je hlavní město Lucemburska?", "Lucemburk", ["Esch-sur-Alzette", "Differdange", "Dudelange"], "Lucemburk je hlavní i největší město země."],
    [4, "Která země má hlavní město Londýn?", "Velká Británie", ["Irsko", "Francie", "Nizozemsko"], "Londýn je hlavní město Velké Británie."],
    [4, "Která země má hlavní město Athény?", "Řecko", ["Itálie", "Turecko", "Bulharsko"], "Athény jsou hlavní město Řecka."],
    [4, "Které město je hlavní město Malty?", "Valletta", ["Sliema", "Birkirkara", "Mdina"], "Valletta je hlavní město Malty."],
    [4, "Které město je hlavní město Kypru?", "Nikosie", ["Limassol", "Larnaka", "Pafos"], "Nikosie je hlavní město Kypru."],
    [4, "Které město je hlavní město Monaka?", "Monako", ["Monte Carlo", "La Condamine", "Fontvieille"], "Monako je městský stát; hlavní město se jmenuje stejně."],
    [4, "Která země má hlavní město Bratislava?", "Slovensko", ["Česko", "Maďarsko", "Rakousko"], "Bratislava je hlavní město Slovenska."],

    // ---------- obtížnost 5 ----------
    [5, "Které město je hlavní město Andorry?", "Andorra la Vella", ["Escaldes-Engordany", "Encamp", "La Massana"], "Andorra la Vella je nejvýše položené hlavní město Evropy."],
    [5, "Které město je hlavní město San Marina?", "San Marino", ["Serravalle", "Borgo Maggiore", "Domagnano"], "San Marino je městský stát."],
    [5, "Které město je hlavní město Lichtenštejnska?", "Vaduz", ["Schaan", "Triesen", "Balzers"], "Vaduz je hlavní město Lichtenštejnska."],
    [5, "Které město je hlavní město Islandu a zároveň nejsevernější hlavní město světa?", "Reykjavík", ["Oslo", "Helsinky", "Nuuk"], "Reykjavík je nejsevernější hlavní město světa."],
    [5, "Která země má hlavní město Valletta?", "Malta", ["Kypr", "Itálie", "Řecko"], "Valletta je hlavní město Malty."],
    [5, "Která země má hlavní město Nikosie?", "Kypr", ["Malta", "Řecko", "Turecko"], "Nikosie je hlavní město Kypru."],
    [5, "Která země má hlavní město Vaduz?", "Lichtenštejnsko", ["Švýcarsko", "Rakousko", "Monako"], "Vaduz je hlavní město Lichtenštejnska."],
    [5, "Proč není největší město vždy hlavním městem?", "hlavní město je dáno ústavou nebo tradicí", ["největší město musí být hlavní", "hlavní město určuje OSN", "rozhoduje počet turistů"], "Např. Švýcarsko má Bern, ale největší je Curych."],
    [5, "Které město je hlavní město Turecka (evropská část země)?", "Ankara", ["Istanbul", "Izmir", "Bursa"], "Hlavním městem Turecka je Ankara, ne Istanbul."],
    [5, "Které město je hlavní město Kosova?", "Priština", ["Prizren", "Peć", "Mitrovica"], "Priština je hlavní město Kosova."],
    stat(5, "Andorra la Vella", "Andorra", ["San Marino", "Monako", "Lichtenštejnsko"]),
    stat(5, "Valletta", "Malta", ["Kypr", "Andorra", "San Marino"]),
  ],
} };
