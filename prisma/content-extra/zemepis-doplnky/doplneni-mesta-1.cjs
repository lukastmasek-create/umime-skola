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
    [1,"Které z uvedených měst je hlavním městem Nizozemska?","Amsterdam",["Rotterdam","Haag","Utrecht"],"Hlavním městem Nizozemska je Amsterdam, ale jeho vláda sídlí v Haagu."],
    mesto(1, "Belgie", "Brusel", ["Antverpy", "Gent", "Bruggy"]),
    mesto(1, "Rakousko", "Vídeň", ["Štýrský Hradec", "Linec", "Salcburk"]),
    mesto(1, "Švýcarsko", "Bern", ["Curych", "Ženeva", "Basilej"]),
    [1,"Co nejpřesněji znamená označení hlavní město státu?","město určené za politické centrum státu zákonem nebo tradicí",["vždy největší město podle počtu obyvatel","vždy nejstarší město v zemi","vždy největší přístav"],"Hlavní město nemusí být největším městem ani sídlem vlády. V Nizozemsku je hlavním městem Amsterdam, ale vláda sídlí v Haagu."],
    [1,"Která hlavní města patří k těmto státům ve stejném pořadí: Andorra → Dánsko?","Andorra la Vella → Kodaň",["Kodaň → Andorra la Vella","Andorra la Vella → Podgorica","Bělehrad → Kodaň"],"Hlavním městem Andorry je Andorra la Vella. Hlavním městem Dánska je Kodaň."],
    [1,"Která hlavní města patří k těmto státům ve stejném pořadí: Dánsko → Švédsko?","Kodaň → Stockholm",["Stockholm → Kodaň","Kodaň → Berlín","Tallinn → Stockholm"],"Hlavním městem Dánska je Kodaň. Hlavním městem Švédska je Stockholm."],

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
    [2,"Jakou zemi hledáš, když její hlavní město nese název Vídeň?","Rakousko",["Kosovo","Finsko","Francie"],"Hlavním městem Rakouska je Vídeň. Hlavním městem Kosova je Priština."],
    [2,"Který stát označuje Bern za své spolkové město?","Švýcarsko",["Rakousko","Belgie","Německo"],"Bern je sídlem švýcarské vlády. Ve Švýcarsku mu úředně říkají spolkové město."],

    // ---------- obtížnost 3 ----------
    stat(3, "Lublaň", "Slovinsko", EVROPA_STRED_VYCHOD),
    stat(3, "Stockholm", "Švédsko", EVROPA_ZAPAD_SEVER),
    stat(3, "Bělehrad", "Srbsko", EVROPA_STRED_VYCHOD),
    stat(3, "Brusel", "Belgie", EVROPA_ZAPAD_SEVER),
    mesto(3, "Nizozemsko", "Amsterdam", ["Rotterdam", "Haag", "Utrecht"]),
    mesto(3, "Lotyšsko", "Riga", ["Daugavpils", "Liepāja", "Jūrmala"]),
    mesto(3, "Černá Hora", "Podgorica", ["Nikšić", "Budva", "Kotor"]),
    mesto(3, "Litva", "Vilnius", ["Kaunas", "Klaipėda", "Šiauliai"]),
    [3,"K názvu hlavního města „Lisabon“ doplň odpovídající stát.","Portugalsko",["Norsko","Spojené království","Polsko"],"Hlavním městem Portugalska je Lisabon. Hlavním městem Norska je Oslo."],
    [3,"K názvu hlavního města „Madrid“ doplň odpovídající stát.","Španělsko",["Lichtenštejnsko","Norsko","Kypr"],"Hlavním městem Španělska je Madrid. Hlavním městem Lichtenštejnska je Vaduz."],
    [3,"Které z uvedených měst je hlavním městem Islandu?","Reykjavík",["Akureyri","Kópavogur","Hafnarfjörður"],"Hlavním městem Islandu je Reykjavík."],
    [3,"K názvu hlavního města „Paříž“ doplň odpovídající stát.","Francie",["Slovensko","Turecko","Bulharsko"],"Hlavním městem Francie je Paříž. Hlavním městem Slovenska je Bratislava."],

    // ---------- obtížnost 4 ----------
    stat(4, "Reykjavík", "Island", EVROPA_ZAPAD_SEVER),
    stat(4, "Amsterdam", "Nizozemsko", EVROPA_ZAPAD_SEVER),
    stat(4, "Vídeň", "Rakousko", EVROPA_ZAPAD_SEVER),
    stat(4, "Kyjev", "Ukrajina", EVROPA_STRED_VYCHOD),
    [4,"Jaký název má hlavní město Řecka?","Atény",["Soluň","Patras","Heraklion"],"Hlavním městem Řecka jsou Atény."],
    [4,"Které město je hlavním městem Lucemburska?","Lucemburk",["Esch-sur-Alzette","Differdange","Dudelange"],"Hlavním městem Lucemburska je Lucemburk."],
    [4,"Jakou zemi hledáš, když její hlavní město nese název Londýn?","Spojené království",["Irsko","Francie","Kosovo"],"Hlavním městem Spojeného království je Londýn. Hlavním městem Irska je Dublin."],
    [4,"Jakou zemi hledáš, když její hlavní město nese název Atény?","Řecko",["Lucembursko","Island","Litva"],"Hlavním městem Řecka jsou Atény. Hlavním městem Lucemburska je Lucemburk."],
    [4,"Jaký název má hlavní město Malty?","Valletta",["Sliema","Birkirkara","Mdina"],"Hlavním městem Malty je Valletta."],
    [4,"Které z uvedených měst je hlavním městem Kypru?","Nikósie",["Limassol","Larnaka","Pafos"],"Hlavním městem Kypru je Nikósie."],
    [4,"Který městský stát na pobřeží Středozemního moře se skládá ze čtvrtí, jako je Monte Carlo?","Monako",["Malta","San Marino","Andorra"],"Monte Carlo není samostatné hlavní město. Je to část městského státu Monako."],
    [4,"Ve kterém státě je hlavním městem Bratislava?","Slovensko",["Dánsko","Slovinsko","Portugalsko"],"Hlavním městem Slovenska je Bratislava. Hlavním městem Dánska je Kodaň."],

    // ---------- obtížnost 5 ----------
    [5,"Které město je hlavním městem Andorry?","Andorra la Vella",["Escaldes-Engordany","Encamp","La Massana"],"Hlavním městem Andorry je Andorra la Vella."],
    [5,"Které město je hlavním městem malé republiky na hoře Monte Titano obklopené Itálií?","San Marino",["Serravalle","Borgo Maggiore","Domagnano"],"Republika San Marino má stejnojmenné hlavní město. Serravalle je jiné sídlo na jejím území."],
    [5,"Které z uvedených měst je hlavním městem Lichtenštejnska?","Vaduz",["Schaan","Triesen","Balzers"],"Hlavním městem Lichtenštejnska je Vaduz."],
    [5,"Které město je nejseverněji položeným hlavním městem samostatného evropského státu?","Reykjavík",["Oslo","Helsinky","Nuuk"],"Islandský Reykjavík leží severněji než Oslo a Helsinky. Nuuk je správním střediskem autonomního Grónska."],
    [5,"Jakou zemi hledáš, když její hlavní město nese název Valletta?","Malta",["Belgie","Portugalsko","Bulharsko"],"Hlavním městem Malty je Valletta. Hlavním městem Belgie je Brusel."],
    [5,"Jakou zemi hledáš, když její hlavní město nese název Nikósie?","Kypr",["Rumunsko","Nizozemsko","Dánsko"],"Hlavním městem Kypru je Nikósie. Hlavním městem Rumunska je Bukurešť."],
    [5,"Ve kterém státě je hlavním městem Vaduz?","Lichtenštejnsko",["Finsko","Polsko","Bosna a Hercegovina"],"Hlavním městem Lichtenštejnska je Vaduz. Hlavním městem Finska jsou Helsinky."],
    [5,"Proč nestačí při určování hlavního města vybrat město s nejvíce obyvateli?","o postavení hlavního města nerozhoduje jen velikost města",["hlavním městem musí být nejstarší město","hlavní město musí ležet na pobřeží","hlavní město musí mít největší letiště"],"Například hlavním městem Austrálie je Canberra, přestože Sydney má více obyvatel."],
    [5,"Turecko zasahuje do Evropy i Asie. Které město v jeho asijské části je hlavním městem celého státu?","Ankara",["Istanbul","Izmir","Bursa"],"Ankara leží v Anatolii v asijské části Turecka. Istanbul sice zasahuje na oba kontinenty, ale není hlavním městem."],
    [5,"Jaký název má hlavní město Kosova?","Priština",["Prizren","Peć","Mitrovica"],"Hlavním městem Kosova je Priština."],
    stat(5, "Andorra la Vella", "Andorra", ["San Marino", "Monako", "Lichtenštejnsko"]),
    stat(5, "Valletta", "Malta", ["Kypr", "Andorra", "San Marino"]),
  ],
} };
