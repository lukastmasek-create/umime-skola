// Doplňky pro kurz Hlavní města Evropy II: 12 otázek na každou obtížnost.
// Původní kurz má 15 otázek a skoro všechny evropské státy už obsahuje, takže
// nové otázky se ptají opačně, přidávají zbývající evropské státy a doplňují
// sousední země (protože „hlavní města Evropy“ se učí i s okolím).

const EVROPA = [
  "Švýcarsko", "Litva", "Chorvatsko", "Řecko", "Slovensko", "Rakousko", "Nizozemsko",
  "Slovinsko", "Belgie", "Srbsko", "Maďarsko", "Rumunsko", "Bulharsko", "Ukrajina",
  "Albánie", "Bosna a Hercegovina", "Černá Hora", "Severní Makedonie", "Moldavsko",
  "Estonsko", "Lotyšsko", "Bělorusko", "Island", "Irsko", "Finsko", "Norsko", "Dánsko",
  "Švédsko", "Polsko", "Česko", "Portugalsko",
];
const wrong = (correct, pool) => pool.filter((x) => x !== correct).slice(0, 3);
function stat(level, hlavni, statni) {
  return [level, `Hlavním městem kterého státu je ${hlavni}?`, statni, wrong(statni, EVROPA), `${hlavni} je hlavní město ${statni}.`];
}

module.exports = { extra: {
  "zem-p-hlavni-mesta-evropy-2": [
    // ---------- obtížnost 1: zbývající evropské státy ----------
    [1,"Které město je hlavním městem Albánie?","Tirana",["Drač","Skadar","Vlora"],"Hlavním městem Albánie je Tirana."],
    [1,"Jaký název má hlavní město Estonska?","Tallinn",["Tartu","Narva","Pärnu"],"Hlavním městem Estonska je Tallinn."],
    [1,"Které z uvedených měst je hlavním městem Lotyšska?","Riga",["Daugavpils","Liepāja","Jūrmala"],"Hlavním městem Lotyšska je Riga."],
    [1,"Které z uvedených měst je hlavním městem Polska?","Varšava",["Krakov","Gdaňsk","Vratislav"],"Hlavním městem Polska je Varšava."],
    [1,"Které z uvedených měst je hlavním městem Česka?","Praha",["Brno","Ostrava","Plzeň"],"Hlavním městem Česka je Praha."],
    [1,"Jaký název má hlavní město Islandu?","Reykjavík",["Akureyri","Kópavogur","Selfoss"],"Hlavním městem Islandu je Reykjavík."],
    [1,"Jaký název má hlavní město Irska?","Dublin",["Cork","Galway","Limerick"],"Hlavním městem Irska je Dublin."],
    [1,"Jaký název má hlavní město Finska?","Helsinky",["Tampere","Turku","Espoo"],"Hlavním městem Finska jsou Helsinky."],
    [1,"Které z uvedených měst je hlavním městem Norska?","Oslo",["Bergen","Trondheim","Stavanger"],"Hlavním městem Norska je Oslo."],
    [1,"Které z uvedených měst je hlavním městem Dánska?","Kodaň",["Aarhus","Odense","Aalborg"],"Hlavním městem Dánska je Kodaň."],
    [1,"Jaký název má hlavní město Švédska?","Stockholm",["Göteborg","Malmö","Uppsala"],"Hlavním městem Švédska je Stockholm."],
    [1,"Které z uvedených měst je hlavním městem Portugalska?","Lisabon",["Porto","Braga","Coimbra"],"Hlavním městem Portugalska je Lisabon."],

    // ---------- obtížnost 2 ----------
    [2,"Které z uvedených měst je hlavním městem Bosny a Hercegoviny?","Sarajevo",["Banja Luka","Tuzla","Mostar"],"Hlavním městem Bosny a Hercegoviny je Sarajevo."],
    [2,"Které z uvedených měst je hlavním městem Černé Hory?","Podgorica",["Nikšić","Budva","Kotor"],"Hlavním městem Černé Hory je Podgorica."],
    [2,"Které z uvedených měst je hlavním městem Severní Makedonie?","Skopje",["Bitola","Kumanovo","Tetovo"],"Hlavním městem Severní Makedonie je Skopje."],
    [2,"Které město je hlavním městem Moldavska?","Kišiněv",["Tiraspol","Bălți","Cahul"],"Hlavním městem Moldavska je Kišiněv."],
    [2,"Jaký název má hlavní město Běloruska?","Minsk",["Homel","Grodno","Vitebsk"],"Hlavním městem Běloruska je Minsk."],
    stat(2, "Tirana", "Albánie"),
    stat(2, "Riga", "Lotyšsko"),
    stat(2, "Varšava", "Polsko"),
    stat(2, "Praha", "Česko"),
    stat(2, "Podgorica", "Černá Hora"),
    stat(2, "Skopje", "Severní Makedonie"),
    stat(2, "Kišiněv", "Moldavsko"),

    // ---------- obtížnost 3 ----------
    stat(3, "Sarajevo", "Bosna a Hercegovina"),
    stat(3, "Minsk", "Bělorusko"),
    stat(3, "Tallinn", "Estonsko"),
    stat(3, "Reykjavík", "Island"),
    stat(3, "Kodaň", "Dánsko"),
    stat(3, "Oslo", "Norsko"),
    [3,"Ve kterém státě je hlavním městem Vaduz?","Lichtenštejnsko",["Slovinsko","Ukrajina","Kypr"],"Hlavním městem Lichtenštejnska je Vaduz. Hlavním městem Slovinska je Lublaň."],
    [3,"K názvu hlavního města „Lucemburk“ doplň odpovídající stát.","Lucembursko",["Švédsko","Česko","Bulharsko"],"Hlavním městem Lucemburska je Lucemburk. Hlavním městem Švédska je Stockholm."],
    [3,"Jakou zemi hledáš, když její hlavní město nese název Andorra la Vella?","Andorra",["Bosna a Hercegovina","Lucembursko","Island"],"Hlavním městem Andorry je Andorra la Vella. Hlavním městem Bosny a Hercegoviny je Sarajevo."],
    [3,"K názvu hlavního města „Valletta“ doplň odpovídající stát.","Malta",["Irsko","Andorra","Slovinsko"],"Hlavním městem Malty je Valletta. Hlavním městem Irska je Dublin."],
    [3,"Jakou zemi hledáš, když její hlavní město nese název Nikósie?","Kypr",["Finsko","Lichtenštejnsko","Bělorusko"],"Hlavním městem Kypru je Nikósie. Hlavním městem Finska jsou Helsinky."],
    [3,"Ve kterém evropském státě leží stejnojmenné hlavní město a také město Serravalle?","San Marino",["Malta","Andorra","Lichtenštejnsko"],"San Marino je jméno republiky i jejího hlavního města. Dalším sídlem v zemi je Serravalle."],

    // ---------- obtížnost 4 ----------
    [4,"Které město je hlavním městem Slovinska a leží na řece Ljubljanici?","Lublaň",["Maribor","Celje","Kranj"],"Hlavním městem Slovinska je Lublaň. Lublaň leží na Ljubljanici."],
    [4,"Které město je hlavním městem Chorvatska a leží u řeky Sávy?","Záhřeb",["Split","Rijeka","Osijek"],"Hlavním městem Chorvatska je Záhřeb. Záhřeb leží na Sávě."],
    [4,"Které město je hlavním městem Maďarska a leží na Dunaji?","Budapešť",["Debrecín","Segedín","Pécs"],"Hlavním městem Maďarska je Budapešť. Budapešť leží na Dunaji."],
    [4,"Které město je hlavním městem Rakouska a leží na Dunaji?","Vídeň",["Štýrský Hradec","Linec","Salcburk"],"Hlavním městem Rakouska je Vídeň. Vídeň leží na Dunaji."],
    [4,"Které město je hlavním městem Slovenska a leží na Dunaji?","Bratislava",["Košice","Prešov","Nitra"],"Hlavním městem Slovenska je Bratislava. Bratislava leží na Dunaji."],
    [4,"Které město je hlavním městem Srbska a leží na soutoku Sávy a Dunaje?","Bělehrad",["Novi Sad","Niš","Kragujevac"],"Hlavním městem Srbska je Bělehrad. Bělehrad leží na soutoku Sávy a Dunaje."],
    [4,"Která hlavní města patří k těmto státům ve stejném pořadí: Bělorusko → Rumunsko?","Minsk → Bukurešť",["Bukurešť → Minsk","Minsk → Budapešť","Kodaň → Bukurešť"],"Hlavním městem Běloruska je Minsk. Hlavním městem Rumunska je Bukurešť."],
    [4,"Která hlavní města patří k těmto státům ve stejném pořadí: Bulharsko → Chorvatsko?","Sofie → Záhřeb",["Záhřeb → Sofie","Sofie → Tallinn","Lisabon → Záhřeb"],"Hlavním městem Bulharska je Sofie. Hlavním městem Chorvatska je Záhřeb."],
    [4,"Která hlavní města patří k těmto státům ve stejném pořadí: Ukrajina → Malta?","Kyjev → Valletta",["Valletta → Kyjev","Kyjev → Atény","Bělehrad → Valletta"],"Hlavním městem Ukrajiny je Kyjev. Hlavním městem Malty je Valletta."],
    [4,"Která hlavní města patří k těmto státům ve stejném pořadí: Litva → Norsko?","Vilnius → Oslo",["Oslo → Vilnius","Vilnius → Atény","Reykjavík → Oslo"],"Hlavním městem Litvy je Vilnius. Hlavním městem Norska je Oslo."],
    [4,"Která hlavní města patří k těmto státům ve stejném pořadí: Řecko → Irsko?","Atény → Dublin",["Dublin → Atény","Atény → Lucemburk","Andorra la Vella → Dublin"],"Hlavním městem Řecka jsou Atény. Hlavním městem Irska je Dublin."],
    [4,"Amsterdam je nizozemským hlavním městem. Ve kterém jiném městě sídlí vláda Nizozemska?","Haag",["Rotterdam","Utrecht","Eindhoven"],"Hlavním městem Nizozemska je Amsterdam, ale jeho vláda sídlí v Haagu."],

    // ---------- obtížnost 5 ----------
    [5,"Které město ve Švýcarsku má postavení spolkového města, i když je menší než Curych?","Bern",["Basilej","Ženeva","Curych"],"Bern je sídlem švýcarské vlády. Ve Švýcarsku mu úředně říkají spolkové město."],
    [5,"Které belgické město je hlavním městem státu a sídlem Evropské rady?","Brusel",["Antverpy","Gent","Bruggy"],"V Bruselu sídlí Evropská rada i Rada Evropské unie. Další unijní instituce sídlí také v jiných městech."],
    [5,"Které město je hlavním městem Malty a patří na seznam světového dědictví UNESCO?","Valletta",["Sliema","Birkirkara","Mdina"],"UNESCO zapsalo na seznam světového dědictví město Valletta. Mdina je jiné historické město na Maltě."],
    [5,"Která hlavní města patří k těmto státům ve stejném pořadí: Řecko → Chorvatsko?","Atény → Záhřeb",["Záhřeb → Atény","Atény → Sofie","Sarajevo → Záhřeb"],"Hlavním městem Řecka jsou Atény. Hlavním městem Chorvatska je Záhřeb."],
    [5,"Která hlavní města patří k těmto státům ve stejném pořadí: Finsko → Slovinsko?","Helsinky → Lublaň",["Lublaň → Helsinky","Helsinky → Praha","Sarajevo → Lublaň"],"Hlavním městem Finska jsou Helsinky. Hlavním městem Slovinska je Lublaň."],
    [5,"Která hlavní města patří k těmto státům ve stejném pořadí: Bosna a Hercegovina → Rakousko?","Sarajevo → Vídeň",["Vídeň → Sarajevo","Sarajevo → Lublaň","Varšava → Vídeň"],"Hlavním městem Bosny a Hercegoviny je Sarajevo. Hlavním městem Rakouska je Vídeň."],
    [5,"Které město určuje ústava Černé Hory za hlavní město země?","Podgorica",["Cetinje","Budva","Kotor"],"Podgorica je hlavní město Černé Hory, zatímco Cetinje má podle ústavy zvláštní postavení starého královského hlavního města."],
    [5,"Která hlavní města patří k těmto státům ve stejném pořadí: Severní Makedonie → Slovinsko?","Skopje → Lublaň",["Lublaň → Skopje","Skopje → Bělehrad","Vídeň → Lublaň"],"Hlavním městem Severní Makedonie je Skopje. Hlavním městem Slovinska je Lublaň."],
    [5,"Která hlavní města patří k těmto státům ve stejném pořadí: Moldavsko → Lichtenštejnsko?","Kišiněv → Vaduz",["Vaduz → Kišiněv","Kišiněv → Bratislava","Andorra la Vella → Vaduz"],"Hlavním městem Moldavska je Kišiněv. Hlavním městem Lichtenštejnska je Vaduz."],
    [5,"Která hlavní města patří k těmto státům ve stejném pořadí: Chorvatsko → Bělorusko?","Záhřeb → Minsk",["Minsk → Záhřeb","Záhřeb → Atény","Tirana → Minsk"],"Hlavním městem Chorvatska je Záhřeb. Hlavním městem Běloruska je Minsk."],
    [5,"Která hlavní města patří k těmto státům ve stejném pořadí: Island → Estonsko?","Reykjavík → Tallinn",["Tallinn → Reykjavík","Reykjavík → Vídeň","Andorra la Vella → Tallinn"],"Hlavním městem Islandu je Reykjavík. Hlavním městem Estonska je Tallinn."],
    [5,"Která hlavní města patří k těmto státům ve stejném pořadí: Albánie → Lotyšsko?","Tirana → Riga",["Riga → Tirana","Tirana → Oslo","Valletta → Riga"],"Hlavním městem Albánie je Tirana. Hlavním městem Lotyšska je Riga."],
  ],
} };

// Reviewed question tuples by exact exported course and position.
module.exports.extra["zem-p-hlavni-mesta-evropy-2"][17] = [2,"Jakou zemi hledáš, když její hlavní město nese název Tirana?","Albánie",["Lichtenštejnsko","Chorvatsko","Norsko"],"Hlavním městem Albánie je Tirana. Hlavním městem Lichtenštejnska je Vaduz."];
module.exports.extra["zem-p-hlavni-mesta-evropy-2"][18] = [2,"Jakou zemi hledáš, když její hlavní město nese název Riga?","Lotyšsko",["Lucembursko","Řecko","Bosna a Hercegovina"],"Hlavním městem Lotyšska je Riga. Hlavním městem Lucemburska je Lucemburk."];
module.exports.extra["zem-p-hlavni-mesta-evropy-2"][19] = [2,"Ve kterém státě je hlavním městem Varšava?","Polsko",["Finsko","Albánie","Černá Hora"],"Hlavním městem Polska je Varšava. Hlavním městem Finska jsou Helsinky."];
module.exports.extra["zem-p-hlavni-mesta-evropy-2"][20] = [2,"K názvu hlavního města „Praha“ doplň odpovídající stát.","Česko",["Malta","Řecko","Andorra"],"Hlavním městem Česka je Praha. Hlavním městem Malty je Valletta."];
module.exports.extra["zem-p-hlavni-mesta-evropy-2"][21] = [2,"Ve kterém státě je hlavním městem Podgorica?","Černá Hora",["Slovensko","Lucembursko","Irsko"],"Hlavním městem Černé Hory je Podgorica. Hlavním městem Slovenska je Bratislava."];
module.exports.extra["zem-p-hlavni-mesta-evropy-2"][22] = [2,"Jakou zemi hledáš, když její hlavní město nese název Skopje?","Severní Makedonie",["Lichtenštejnsko","Litva","Norsko"],"Hlavním městem Severní Makedonie je Skopje. Hlavním městem Lichtenštejnska je Vaduz."];
module.exports.extra["zem-p-hlavni-mesta-evropy-2"][23] = [2,"Jakou zemi hledáš, když její hlavní město nese název Kišiněv?","Moldavsko",["Lotyšsko","Rumunsko","Litva"],"Hlavním městem Moldavska je Kišiněv. Hlavním městem Lotyšska je Riga."];
module.exports.extra["zem-p-hlavni-mesta-evropy-2"][24] = [3,"Jakou zemi hledáš, když její hlavní město nese název Sarajevo?","Bosna a Hercegovina",["Kypr","Slovensko","Lotyšsko"],"Hlavním městem Bosny a Hercegoviny je Sarajevo. Hlavním městem Kypru je Nikósie."];
module.exports.extra["zem-p-hlavni-mesta-evropy-2"][25] = [3,"Jakou zemi hledáš, když její hlavní město nese název Minsk?","Bělorusko",["Irsko","Portugalsko","Norsko"],"Hlavním městem Běloruska je Minsk. Hlavním městem Irska je Dublin."];
module.exports.extra["zem-p-hlavni-mesta-evropy-2"][26] = [3,"Ve kterém státě je hlavním městem Tallinn?","Estonsko",["Bělorusko","Irsko","Nizozemsko"],"Hlavním městem Estonska je Tallinn. Hlavním městem Běloruska je Minsk."];
module.exports.extra["zem-p-hlavni-mesta-evropy-2"][27] = [3,"Ve kterém státě je hlavním městem Reykjavík?","Island",["Rakousko","Kypr","Řecko"],"Hlavním městem Islandu je Reykjavík. Hlavním městem Rakouska je Vídeň."];
module.exports.extra["zem-p-hlavni-mesta-evropy-2"][28] = [3,"Ve kterém státě je hlavním městem Kodaň?","Dánsko",["Island","Malta","Řecko"],"Hlavním městem Dánska je Kodaň. Hlavním městem Islandu je Reykjavík."];
module.exports.extra["zem-p-hlavni-mesta-evropy-2"][29] = [3,"K názvu hlavního města „Oslo“ doplň odpovídající stát.","Norsko",["Litva","Rakousko","Estonsko"],"Hlavním městem Norska je Oslo. Hlavním městem Litvy je Vilnius."];
