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
    [1, "Které je hlavní město státu Albánie?", "Tirana", ["Drač", "Skadar", "Vlora"], "Tirana je hlavní město Albánie."],
    [1, "Které je hlavní město státu Estonsko?", "Tallinn", ["Tartu", "Narva", "Pärnu"], "Tallinn je hlavní město Estonska."],
    [1, "Které je hlavní město státu Lotyšsko?", "Riga", ["Daugavpils", "Liepāja", "Jūrmala"], "Riga je hlavní město Lotyšska."],
    [1, "Které je hlavní město státu Polsko?", "Varšava", ["Krakov", "Gdaňsk", "Vratislav"], "Varšava je hlavní město Polska."],
    [1, "Které je hlavní město státu Česko?", "Praha", ["Brno", "Ostrava", "Plzeň"], "Praha je hlavní město Česka."],
    [1, "Které je hlavní město státu Island?", "Reykjavík", ["Akureyri", "Kópavogur", "Selfoss"], "Reykjavík je hlavní město Islandu."],
    [1, "Které je hlavní město státu Irsko?", "Dublin", ["Cork", "Galway", "Limerick"], "Dublin je hlavní město Irska."],
    [1, "Které je hlavní město státu Finsko?", "Helsinky", ["Tampere", "Turku", "Espoo"], "Helsinky jsou hlavní město Finska."],
    [1, "Které je hlavní město státu Norsko?", "Oslo", ["Bergen", "Trondheim", "Stavanger"], "Oslo je hlavní město Norska."],
    [1, "Které je hlavní město státu Dánsko?", "Kodaň", ["Aarhus", "Odense", "Aalborg"], "Kodaň je hlavní město Dánska."],
    [1, "Které je hlavní město státu Švédsko?", "Stockholm", ["Göteborg", "Malmö", "Uppsala"], "Stockholm je hlavní město Švédska."],
    [1, "Které je hlavní město státu Portugalsko?", "Lisabon", ["Porto", "Braga", "Coimbra"], "Lisabon je hlavní město Portugalska."],

    // ---------- obtížnost 2 ----------
    [2, "Které je hlavní město státu Bosna a Hercegovina?", "Sarajevo", ["Banja Luka", "Tuzla", "Mostar"], "Sarajevo je hlavní město Bosny a Hercegoviny."],
    [2, "Které je hlavní město státu Černá Hora?", "Podgorica", ["Nikšić", "Budva", "Kotor"], "Podgorica je hlavní město Černé Hory."],
    [2, "Které je hlavní město státu Severní Makedonie?", "Skopje", ["Bitola", "Kumanovo", "Tetovo"], "Skopje je hlavní město Severní Makedonie."],
    [2, "Které je hlavní město státu Moldavsko?", "Kišiněv", ["Tiraspol", "Bălți", "Cahul"], "Kišiněv je hlavní město Moldavska."],
    [2, "Které je hlavní město státu Bělorusko?", "Minsk", ["Homel", "Grodno", "Vitebsk"], "Minsk je hlavní město Běloruska."],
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
    [3, "Který stát má hlavní město Vaduz?", "Lichtenštejnsko", ["Švýcarsko", "Rakousko", "Lucembursko"], "Lichtenštejnsko leží mezi Švýcarskem a Rakouskem."],
    [3, "Který stát má hlavní město Lucemburk?", "Lucembursko", ["Belgie", "Nizozemsko", "Německo"], "Lucemburk je hlavní město Lucemburska."],
    [3, "Který stát má hlavní město Andorra la Vella?", "Andorra", ["Španělsko", "Francie", "San Marino"], "Andorra leží v Pyrenejích."],
    [3, "Který stát má hlavní město Valletta?", "Malta", ["Kypr", "Itálie", "Řecko"], "Malta je ostrovní stát ve Středomoří."],
    [3, "Který stát má hlavní město Nikosie?", "Kypr", ["Malta", "Řecko", "Turecko"], "Kypr je ostrov ve východním Středomoří."],
    [3, "Který stát má hlavní město San Marino?", "San Marino", ["Andorra", "Monako", "Lichtenštejnsko"], "San Marino je nejstarší republika světa."],

    // ---------- obtížnost 4 ----------
    [4, "Které město je hlavní město Slovinska a leží na řece Ljubljanici?", "Lublaň", ["Maribor", "Celje", "Kranj"], "Lublaň leží na Ljubljanici."],
    [4, "Které město je hlavní město Chorvatska a leží u řeky Sávy?", "Záhřeb", ["Split", "Rijeka", "Osijek"], "Záhřeb leží na Sávě."],
    [4, "Které město je hlavní město Maďarska a leží na Dunaji?", "Budapešť", ["Debrecín", "Segedín", "Pécs"], "Budapešť leží na Dunaji."],
    [4, "Které město je hlavní město Rakouska a leží na Dunaji?", "Vídeň", ["Štýrský Hradec", "Linec", "Salcburk"], "Vídeň leží na Dunaji."],
    [4, "Které město je hlavní město Slovenska a leží na Dunaji?", "Bratislava", ["Košice", "Prešov", "Nitra"], "Bratislava leží na Dunaji."],
    [4, "Které město je hlavní město Srbska a leží na soutoku Sávy a Dunaje?", "Bělehrad", ["Novi Sad", "Niš", "Kragujevac"], "Bělehrad leží na soutoku Sávy a Dunaje."],
    [4, "Které město je hlavní město Rumunska?", "Bukurešť", ["Kluž", "Temešvár", "Jasy"], "Bukurešť je hlavní město Rumunska."],
    [4, "Které město je hlavní město Bulharska?", "Sofie", ["Plovdiv", "Varna", "Burgas"], "Sofie je hlavní město Bulharska."],
    [4, "Které město je hlavní město Ukrajiny?", "Kyjev", ["Charkov", "Oděsa", "Lvov"], "Kyjev je hlavní město Ukrajiny."],
    [4, "Které město je hlavní město Litvy?", "Vilnius", ["Kaunas", "Klaipėda", "Šiauliai"], "Vilnius je hlavní město Litvy."],
    [4, "Které město je hlavní město Řecka?", "Athény", ["Soluň", "Patras", "Heraklion"], "Athény jsou hlavní město Řecka."],
    [4, "Které město je hlavní město Nizozemska?", "Amsterdam", ["Rotterdam", "Haag", "Utrecht"], "Amsterdam je hlavní město Nizozemska."],

    // ---------- obtížnost 5 ----------
    [5, "Které město je hlavní město Švýcarska (a není to největší město země)?", "Bern", ["Curych", "Ženeva", "Basilej"], "Bern je hlavní město, Curych je největší."],
    [5, "Které město je hlavní město Belgie a sídlo EU?", "Brusel", ["Antverpy", "Gent", "Bruggy"], "V Bruselu sídlí hlavní instituce EU."],
    [5, "Které město je hlavní město Malty a je zapsané v UNESCO?", "Valletta", ["Sliema", "Birkirkara", "Mdina"], "Valletta je nejmenší hlavní město EU."],
    [5, "Které město je hlavní město Chorvatska (ne Split ani Dubrovník)?", "Záhřeb", ["Split", "Dubrovník", "Rijeka"], "Záhřeb je hlavní město Chorvatska."],
    [5, "Které město je hlavní město Slovinska (ne Maribor)?", "Lublaň", ["Maribor", "Celje", "Kranj"], "Lublaň je hlavní město Slovinska."],
    [5, "Které město je hlavní město Bosny a Hercegoviny?", "Sarajevo", ["Banja Luka", "Tuzla", "Mostar"], "Sarajevo je hlavní město Bosny a Hercegoviny."],
    [5, "Které město je hlavní město Černé Hory (ne Budva)?", "Podgorica", ["Nikšić", "Budva", "Kotor"], "Podgorica je hlavní město Černé Hory; královské Cetinje je jen historické."],
    [5, "Které město je hlavní město Severní Makedonie (ne Bitola)?", "Skopje", ["Bitola", "Kumanovo", "Tetovo"], "Skopje je hlavní město Severní Makedonie."],
    [5, "Které město je hlavní město Moldavska?", "Kišiněv", ["Tiraspol", "Bălți", "Cahul"], "Kišiněv je hlavní město Moldavska."],
    [5, "Které město je hlavní město Běloruska?", "Minsk", ["Homel", "Grodno", "Vitebsk"], "Minsk je hlavní město Běloruska."],
    [5, "Které město je hlavní město Estonska (ne Tartu)?", "Tallinn", ["Tartu", "Narva", "Pärnu"], "Tallinn je hlavní město Estonska."],
    [5, "Které město je hlavní město Lotyšska (ne Daugavpils)?", "Riga", ["Daugavpils", "Liepāja", "Jūrmala"], "Riga je hlavní město Lotyšska."],
  ],
} };
