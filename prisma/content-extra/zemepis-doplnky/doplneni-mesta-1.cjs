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

// Reviewed question tuples by exact exported course and position.
module.exports.extra["zem-p-hlavni-mesta-evropy-1"][0] = [1,"Které město je hlavním městem Rumunska?","Bukurešť",["Kluž","Temešvár","Jasy"],"Hlavním městem Rumunska je Bukurešť."];
module.exports.extra["zem-p-hlavni-mesta-evropy-1"][1] = [1,"Jaký název má hlavní město Estonska?","Tallinn",["Tartu","Narva","Pärnu"],"Hlavním městem Estonska je Tallinn."];
module.exports.extra["zem-p-hlavni-mesta-evropy-1"][2] = [1,"Jaký název má hlavní město Bulharska?","Sofie",["Plovdiv","Varna","Burgas"],"Hlavním městem Bulharska je Sofie."];
module.exports.extra["zem-p-hlavni-mesta-evropy-1"][3] = [1,"Jaký název má hlavní město Chorvatska?","Záhřeb",["Split","Rijeka","Osijek"],"Hlavním městem Chorvatska je Záhřeb."];
module.exports.extra["zem-p-hlavni-mesta-evropy-1"][4] = [1,"Které z uvedených měst je hlavním městem Slovinska?","Lublaň",["Maribor","Celje","Kranj"],"Hlavním městem Slovinska je Lublaň."];
module.exports.extra["zem-p-hlavni-mesta-evropy-1"][6] = [1,"Které město je hlavním městem Belgie?","Brusel",["Antverpy","Gent","Bruggy"],"Hlavním městem Belgie je Brusel."];
module.exports.extra["zem-p-hlavni-mesta-evropy-1"][7] = [1,"Jaký název má hlavní město Rakouska?","Vídeň",["Štýrský Hradec","Linec","Salcburk"],"Hlavním městem Rakouska je Vídeň."];
module.exports.extra["zem-p-hlavni-mesta-evropy-1"][8] = [1,"Kde sídlí švýcarská vláda, tedy Spolková rada?","Bern",["Basilej","Ženeva","Curych"],"Bern je sídlem švýcarské vlády. Ve Švýcarsku mu úředně říkají spolkové město."];
module.exports.extra["zem-p-hlavni-mesta-evropy-1"][12] = [2,"Ve kterém státě je hlavním městem Bukurešť?","Rumunsko",["Francie","Belgie","Malta"],"Hlavním městem Rumunska je Bukurešť. Hlavním městem Francie je Paříž."];
module.exports.extra["zem-p-hlavni-mesta-evropy-1"][13] = [2,"Jakou zemi hledáš, když její hlavní město nese název Sarajevo?","Bosna a Hercegovina",["Malta","Andorra","Itálie"],"Hlavním městem Bosny a Hercegoviny je Sarajevo. Hlavním městem Malty je Valletta."];
module.exports.extra["zem-p-hlavni-mesta-evropy-1"][14] = [2,"Ve kterém státě je hlavním městem Kodaň?","Dánsko",["Norsko","Finsko","Itálie"],"Hlavním městem Dánska je Kodaň. Hlavním městem Norska je Oslo."];
module.exports.extra["zem-p-hlavni-mesta-evropy-1"][15] = [2,"Jakou zemi hledáš, když její hlavní město nese název Sofie?","Bulharsko",["Island","Rumunsko","Estonsko"],"Hlavním městem Bulharska je Sofie. Hlavním městem Islandu je Reykjavík."];
module.exports.extra["zem-p-hlavni-mesta-evropy-1"][16] = [2,"Jaký název má hlavní město Srbska?","Bělehrad",["Novi Sad","Niš","Kragujevac"],"Hlavním městem Srbska je Bělehrad."];
module.exports.extra["zem-p-hlavni-mesta-evropy-1"][17] = [2,"Jaký název má hlavní město Ukrajiny?","Kyjev",["Charkov","Oděsa","Lvov"],"Hlavním městem Ukrajiny je Kyjev."];
module.exports.extra["zem-p-hlavni-mesta-evropy-1"][18] = [2,"Které z uvedených měst je hlavním městem Slovenska?","Bratislava",["Košice","Prešov","Žilina"],"Hlavním městem Slovenska je Bratislava."];
module.exports.extra["zem-p-hlavni-mesta-evropy-1"][19] = [2,"Které z uvedených měst je hlavním městem Česka?","Praha",["Brno","Ostrava","Plzeň"],"Hlavním městem Česka je Praha."];
module.exports.extra["zem-p-hlavni-mesta-evropy-1"][20] = [2,"Které z uvedených měst je hlavním městem Bosny a Hercegoviny?","Sarajevo",["Banja Luka","Tuzla","Mostar"],"Hlavním městem Bosny a Hercegoviny je Sarajevo."];
module.exports.extra["zem-p-hlavni-mesta-evropy-1"][21] = [2,"Které město je hlavním městem Maďarska?","Budapešť",["Debrecín","Segedín","Miskolc"],"Hlavním městem Maďarska je Budapešť."];
module.exports.extra["zem-p-hlavni-mesta-evropy-1"][24] = [3,"K názvu hlavního města „Lublaň“ doplň odpovídající stát.","Slovinsko",["Bulharsko","Lotyšsko","Rumunsko"],"Hlavním městem Slovinska je Lublaň. Hlavním městem Bulharska je Sofie."];
module.exports.extra["zem-p-hlavni-mesta-evropy-1"][25] = [3,"Jakou zemi hledáš, když její hlavní město nese název Stockholm?","Švédsko",["Bosna a Hercegovina","Litva","Malta"],"Hlavním městem Švédska je Stockholm. Hlavním městem Bosny a Hercegoviny je Sarajevo."];
module.exports.extra["zem-p-hlavni-mesta-evropy-1"][26] = [3,"K názvu hlavního města „Bělehrad“ doplň odpovídající stát.","Srbsko",["Irsko","Kypr","Chorvatsko"],"Hlavním městem Srbska je Bělehrad. Hlavním městem Irska je Dublin."];
module.exports.extra["zem-p-hlavni-mesta-evropy-1"][27] = [3,"Ve kterém státě je hlavním městem Brusel?","Belgie",["Polsko","Kypr","Lotyšsko"],"Hlavním městem Belgie je Brusel. Hlavním městem Polska je Varšava."];
module.exports.extra["zem-p-hlavni-mesta-evropy-1"][28] = [3,"Amsterdam je nizozemským hlavním městem. Ve kterém jiném městě sídlí vláda Nizozemska?","Haag",["Rotterdam","Utrecht","Eindhoven"],"Hlavním městem Nizozemska je Amsterdam, ale jeho vláda sídlí v Haagu."];
module.exports.extra["zem-p-hlavni-mesta-evropy-1"][29] = [3,"Které z uvedených měst je hlavním městem Lotyšska?","Riga",["Daugavpils","Liepāja","Jūrmala"],"Hlavním městem Lotyšska je Riga."];
module.exports.extra["zem-p-hlavni-mesta-evropy-1"][30] = [3,"Jaký název má hlavní město Černé Hory?","Podgorica",["Nikšić","Budva","Kotor"],"Hlavním městem Černé Hory je Podgorica."];
module.exports.extra["zem-p-hlavni-mesta-evropy-1"][31] = [3,"Které město je hlavním městem Litvy?","Vilnius",["Kaunas","Klaipėda","Šiauliai"],"Hlavním městem Litvy je Vilnius."];
module.exports.extra["zem-p-hlavni-mesta-evropy-1"][36] = [4,"Ve kterém státě je hlavním městem Reykjavík?","Island",["Slovinsko","Estonsko","Švédsko"],"Hlavním městem Islandu je Reykjavík. Hlavním městem Slovinska je Lublaň."];
module.exports.extra["zem-p-hlavni-mesta-evropy-1"][37] = [4,"Ve kterém státě je hlavním městem Amsterdam?","Nizozemsko",["Litva","Lucembursko","Belgie"],"Hlavním městem Nizozemska je Amsterdam, ale jeho vláda sídlí v Haagu. Hlavním městem Litvy je Vilnius."];
module.exports.extra["zem-p-hlavni-mesta-evropy-1"][38] = [4,"Které státy patří k těmto hlavním městům ve stejném pořadí: Vídeň → Tallinn?","Rakousko → Estonsko",["Estonsko → Rakousko","Rakousko → Belgie","Andorra → Estonsko"],"Hlavním městem Rakouska je Vídeň. Hlavním městem Estonska je Tallinn."];
module.exports.extra["zem-p-hlavni-mesta-evropy-1"][39] = [4,"Ve kterém státě je hlavním městem Kyjev?","Ukrajina",["Nizozemsko","Andorra","Lotyšsko"],"Hlavním městem Ukrajiny je Kyjev. Hlavním městem Nizozemska je Amsterdam, ale jeho vláda sídlí v Haagu."];
module.exports.extra["zem-p-hlavni-mesta-evropy-1"][58] = [5,"Ve kterém státě je hlavním městem Andorra la Vella?","Andorra",["Malta","Lotyšsko","Bosna a Hercegovina"],"Hlavním městem Andorry je Andorra la Vella. Hlavním městem Malty je Valletta."];
module.exports.extra["zem-p-hlavni-mesta-evropy-1"][59] = [5,"Které státy patří k těmto hlavním městům ve stejném pořadí: Valletta → Dublin?","Malta → Irsko",["Irsko → Malta","Malta → Černá Hora","Island → Irsko"],"Hlavním městem Malty je Valletta. Hlavním městem Irska je Dublin."];
