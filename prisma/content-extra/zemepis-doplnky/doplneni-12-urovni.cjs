// Doplňky pro zemepis-doplnky: 12 otázek na každou obtížnost pro dva kurzy.
// Původní kurzy mají jen 7 otázek na úroveň a všechny stejného typu, takže
// hra se po pár kolech opakovala. Nové otázky se ptají i opačně a přidávají
// státy, které v kurzu dosud nebyly.

const SVETADILY = ["Evropa", "Asie", "Afrika", "Severní Amerika", "Jižní Amerika", "Austrálie a Oceánie"];

// Pomocník: otázka na světadíl + tři špatné z ostatních světadílů.
function svetadil(level, stat, spravny) {
  const wrong = SVETADILY.filter((s) => s !== spravny).slice(0, 3);
  return [level, `Na kterém světadílu leží stát ${stat}?`, spravny, wrong, `${stat} leží na světadílu ${spravny}.`];
}

module.exports = { extra: {
  "zem-p-vlajky-a-statni-symboly": [
    // ---------- obtížnost 1 ----------
    svetadil(1, "Německo", "Evropa"),
    svetadil(1, "Francie", "Evropa"),
    svetadil(1, "Rusko", "Evropa"),
    [1,"Do které oblasti světa patří Česko?","do Evropy",["do Asie","do Afriky","do Jižní Ameriky"],"Česko je vnitrozemská země ve střední Evropě mezi Německem, Polskem, Slovenskem a Rakouskem."],
    [1,"Který z uvedených světadílů zabírá největší plochu souše?","Asie",["Evropa","Afrika","Austrálie a Oceánie"],"Asie zabírá větší plochu souše než kterýkoli jiný světadíl, dokonce i než Afrika."],
    [1,"Která z uvedených oblastí má nejmenší celkovou rozlohu souše?","Austrálie a Oceánie",["Evropa","Afrika","Jižní Amerika"],"Při společném zařazení Austrálie a ostrovů Oceánie je jejich celková plocha souše menší než rozloha Evropy."],
    [1,"Ve které oblasti světa leží souvislá část USA mezi Kanadou a Mexikem?","v Severní Americe",["v Jižní Americe","v Evropě","v Asii"],"Souvislá část USA mezi Kanadou a Mexikem leží v Severní Americe. Nezahrnuje například Havajské ostrovy."],
    [1,"Která z nabízených oblastí světa zahrnuje stát Slovensko?","Evropa",["Asie","Afrika","Severní Amerika"],"Slovensko sousedí s Českem na východě a patří spolu s ním do střední Evropy."],
    [1,"Která oblast světa zahrnuje stát Rakousko?","Evropa",["Asie","Afrika","Jižní Amerika"],"Rakousko leží ve střední Evropě jižně od Česka. Velkou část jeho povrchu tvoří Alpy."],
    [1,"Do které oblasti světa patří Itálie?","do Evropy",["do Afriky","do Asie","do Severní Ameriky"],"Itálie zasahuje z Alp na Apeninský poloostrov v jižní Evropě."],
    [1,"Ve které oblasti světa leží většina území Španělska?","v Evropě",["v Africe","v Asii","v Jižní Americe"],"Většina území Španělska je v jihozápadní Evropě na Pyrenejském poloostrově. V severní Africe má i města Ceuta a Melilla."],
    [1,"Která oblast světa zahrnuje stát Chorvatsko?","Evropa",["Asie","Afrika","Austrálie a Oceánie"],"Chorvatsko najdeš v Evropě na východním pobřeží Jaderského moře."],

    // ---------- obtížnost 2 ----------
    svetadil(2, "Belgie", "Evropa"),
    svetadil(2, "Řecko", "Evropa"),
    [2,"Která oblast světa zahrnuje stát Nigérie?","Afrika",["Asie","Evropa","Jižní Amerika"],"Nigérie leží v západní Africe u Guinejského zálivu."],
    [2,"Do které oblasti světa patří Peru?","do Jižní Ameriky",["do Severní Ameriky","do Afriky","do Asie"],"Peru leží na západě Jižní Ameriky mezi Tichým oceánem a oblastí Amazonie."],
    [2,"Která z nabízených oblastí světa zahrnuje stát Vietnam?","Asie",["Afrika","Evropa","Austrálie a Oceánie"],"Vietnam najdeš v jihovýchodní Asii východně od Laosu a Kambodže."],
    [2,"Která oblast světa zahrnuje stát Mali?","Afrika",["Asie","Evropa","Severní Amerika"],"Mali je vnitrozemský stát v západní Africe. Na severu zasahuje do Sahary."],
    [2,"Ve které oblasti světa leží pevninská část Chile?","v Jižní Americe",["v Severní Americe","v Asii","v Africe"],"Pevninská část Chile tvoří dlouhý pás mezi Andami a Tichým oceánem na západě Jižní Ameriky."],
    [2,"Která z nabízených oblastí světa zahrnuje stát Finsko?","Evropa",["Asie","Afrika","Severní Amerika"],"Finsko leží v severní Evropě mezi Švédskem a Ruskem."],
    [2,"Která oblast světa zahrnuje stát Írán?","Asie",["Afrika","Evropa","Austrálie a Oceánie"],"Írán leží v jihozápadní Asii mezi Kaspickým mořem a Perským zálivem."],
    [2,"Do které oblasti světa patří Mongolsko?","do Asie",["do Evropy","do Afriky","do Severní Ameriky"],"Mongolsko ve vnitrozemí Asie sousedí jen s Ruskem a Čínou."],
    [2,"Která z nabízených oblastí světa zahrnuje stát Tunisko?","Afrika",["Evropa","Asie","Jižní Amerika"],"Tunisko leží v severní Africe u Středozemního moře, mezi Alžírskem a Libyí."],

    [2,"Která oblast světa zahrnuje stát Irsko?","Evropa",["Asie","Afrika","Severní Amerika"],"Stát Irsko zabírá většinu stejnojmenného ostrova v západní Evropě. Severní Irsko patří ke Spojenému království."],
    // ---------- obtížnost 3 ----------
    svetadil(3, "Kolumbie", "Jižní Amerika"),
    svetadil(3, "Indonésie", "Asie"),
    [3,"Která oblast světa zahrnuje stát Pákistán?","Asie",["Afrika","Evropa","Jižní Amerika"],"Pákistán se nachází v jižní Asii západně od Indie a má pobřeží u Arabského moře."],
    [3,"Do které oblasti světa patří Etiopie?","do Afriky",["do Asie","do Evropy","do Austrálie a Oceánie"],"Etiopie leží na východě Afriky. Přes sousední Džibutsko se dostaneš k moři."],
    [3,"Která z nabízených oblastí světa zahrnuje stát Bolívie?","Jižní Amerika",["Severní Amerika","Afrika","Asie"],"Bolívie ve vnitrozemí Jižní Ameriky sousedí například s Peru a Brazílií."],
    [3,"Která oblast světa zahrnuje stát Lotyšsko?","Evropa",["Severní Amerika","Asie","Afrika"],"Lotyšsko je jedním z pobaltských států na evropském pobřeží Baltského moře."],
    [3,"Do které oblasti světa patří Thajsko?","do Asie",["do Afriky","do Evropy","do Austrálie a Oceánie"],"Thajsko se nachází v jihovýchodní Asii mezi Myanmarem, Laosem, Kambodžou a Malajsií."],
    [3,"Která z nabízených oblastí světa zahrnuje stát Ghana?","Afrika",["Asie","Evropa","Jižní Amerika"],"Ghana leží u Guinejského zálivu na pobřeží západní Afriky."],
    [3,"Která oblast světa zahrnuje stát Uruguay?","Jižní Amerika",["Severní Amerika","Afrika","Asie"],"Uruguay se v jihovýchodní části Jižní Ameriky nachází mezi Brazílií a Argentinou."],
    [3,"Ve které oblasti světa leží pevninská část Norska?","v Evropě",["v Asii","v Africe","v Severní Americe"],"Pevninská část Norska leží v severní Evropě na západě Skandinávského poloostrova."],
    [3,"Která z nabízených oblastí světa zahrnuje stát Filipíny?","Asie",["Afrika","Evropa","Austrálie a Oceánie"],"Filipíny tvoří ostrovy jihovýchodní Asie v západní části Tichého oceánu."],

    [3,"Která oblast světa zahrnuje stát Zambie?","Afrika",["Asie","Evropa","Jižní Amerika"],"Zambie je vnitrozemský stát v Africe. Se Zimbabwe ji zčásti odděluje řeka Zambezi."],
    // ---------- obtížnost 4 ----------
    svetadil(4, "Guatemala", "Severní Amerika"),
    svetadil(4, "Kazachstán", "Asie"),
    [4,"Která oblast světa zahrnuje stát Senegal?","Afrika",["Asie","Evropa","Jižní Amerika"],"Senegal leží v západní Africe a na západě ho omývá Atlantský oceán."],
    [4,"Do které oblasti světa patří Ekvádor?","do Jižní Ameriky",["do Severní Ameriky","do Afriky","do Asie"],"Ekvádorem prochází rovník. Jeho pevninská část leží na západě Jižní Ameriky u Tichého oceánu."],
    [4,"Která z nabízených oblastí světa zahrnuje stát Bangladéš?","Asie",["Afrika","Evropa","Austrálie a Oceánie"],"Bangladéš leží v jižní Asii při Bengálském zálivu mezi Indií a Myanmarem."],
    [4,"Která oblast světa zahrnuje oba státy: Chorvatsko a Řecko?","Evropa",["Asie","Afrika","Severní Amerika"],"Chorvatsko i Řecko mají pobřeží v evropské části Středomoří."],
    [4,"Která oblast světa zahrnuje oba státy: Keňa a Tanzanie?","Afrika",["Asie","Evropa","Jižní Amerika"],"Keňa i Tanzanie leží ve východní Africe a mají pobřeží u Indického oceánu."],
    [4,"Která oblast světa zahrnuje oba státy: Nový Zéland a Papua-Nová Guinea?","Austrálie a Oceánie",["Asie","Afrika","Jižní Amerika"],"Nový Zéland i Papua-Nová Guinea jsou ostrovní státy Oceánie."],
    [4,"Kam zařadíme Panamu při dělení Ameriky na Severní a Jižní podle státní hranice Panamy s Kolumbií?","do Severní Ameriky",["do Jižní Ameriky","do Afriky","do Asie"],"Panama leží ve Střední Americe. Při dělení Ameriky na dvě části ji řadíme do Severní Ameriky."],
    [4,"Do které oblasti světa patří Bělorusko?","do Evropy",["do Asie","do Afriky","do Severní Ameriky"],"Bělorusko je vnitrozemská země ve východní Evropě mezi Polskem a Ruskem."],
    [4,"Která z nabízených oblastí světa zahrnuje stát Myanmar?","Asie",["Afrika","Evropa","Austrálie a Oceánie"],"Myanmar neboli Barma leží v jihovýchodní Asii mezi Indií, Čínou a Thajskem."],

    [4,"Která oblast světa zahrnuje oba státy: Kanada a Mexiko?","Severní Amerika",["Jižní Amerika","Afrika","Asie"],"Kanada i Mexiko jsou v Severní Americe. Mezi nimi se rozkládá souvislá část USA."],
    // ---------- obtížnost 5 ----------
    svetadil(5, "Surinam", "Jižní Amerika"),
    svetadil(5, "Ázerbájdžán", "Asie"),
    [5,"Která oblast světa zahrnuje stát Zimbabwe?","Afrika",["Asie","Evropa","Jižní Amerika"],"Zimbabwe je vnitrozemský africký stát severně od Jihoafrické republiky."],
    [5,"Do které oblasti světa patří Paraguay?","do Jižní Ameriky",["do Severní Ameriky","do Afriky","do Asie"],"Paraguay ve vnitrozemí Jižní Ameriky sousedí s Bolívií, Brazílií a Argentinou."],
    [5,"Která z nabízených oblastí světa zahrnuje stát Laos?","Asie",["Afrika","Evropa","Austrálie a Oceánie"],"Laos leží v jihovýchodní Asii mezi Thajskem a Vietnamem a nemá přístup k moři."],
    [5,"Která oblast světa zahrnuje oba státy: Albánie a Severní Makedonie?","Evropa",["Asie","Afrika","Severní Amerika"],"Albánie i Severní Makedonie leží na Balkánském poloostrově v jihovýchodní Evropě."],
    [5,"Která oblast světa zahrnuje oba státy: Mali a Niger?","Afrika",["Asie","Evropa","Jižní Amerika"],"Mali a Niger sousedí v západní Africe. Do obou zemí zasahuje Sahara."],
    [5,"Do které oblasti světa zařazuje statistické členění OSN stát Východní Timor?","do Asie",["do Afriky","do Evropy","do Austrálie a Oceánie"],"Východní Timor je ostrovní stát v jihovýchodní Asii, jak ho řadí také členění OSN."],
    [5,"Ve které oblasti světa leží Kostarika, jestliže Ameriku dělíme na Severní a Jižní?","v Severní Americe",["v Jižní Americe","v Africe","v Asii"],"Kostarika patří do Střední Ameriky. Ta se v členění na Severní a Jižní Ameriku řadí do Severní Ameriky."],
    [5,"Do které oblasti světa patří Moldavsko?","do Evropy",["do Asie","do Afriky","do Severní Ameriky"],"Moldavsko leží ve východní Evropě mezi Rumunskem a Ukrajinou."],
    [5,"Která z nabízených oblastí světa zahrnuje stát Kambodža?","Asie",["Afrika","Evropa","Austrálie a Oceánie"],"Kambodža leží v jihovýchodní Asii a sousedí mimo jiné s Thajskem a Vietnamem."],
    [5,"Která oblast světa zahrnuje stát Papua-Nová Guinea?","Austrálie a Oceánie",["Asie","Afrika","Jižní Amerika"],"Papua-Nová Guinea zabírá východní část ostrova Nová Guinea a další ostrovy v Oceánii."],
  ],
} };

// Reviewed question tuples by exact exported course and position.
module.exports.extra["zem-p-vlajky-a-statni-symboly"][0] = [1,"Do které oblasti světa patří Německo?","do Evropy",["do Asie","do Afriky","do Severní Ameriky"],"Německo leží ve střední Evropě a sousedí i s Českem."];
module.exports.extra["zem-p-vlajky-a-statni-symboly"][1] = [1,"Ve které oblasti světa leží Paříž, hlavní město Francie?","v Evropě",["v Asii","v Africe","v Severní Americe"],"Paříž je v evropské části Francie. Francouzská zámořská území leží i jinde ve světě."];
module.exports.extra["zem-p-vlajky-a-statni-symboly"][2] = [1,"Ve které oblasti světa leží Moskva, hlavní město Ruska?","v Evropě",["v Asii","v Africe","v Severní Americe"],"Moskva je v evropské části Ruska, západně od Uralu. Velká část státu leží také v Asii."];
module.exports.extra["zem-p-vlajky-a-statni-symboly"][12] = [2,"Do které oblasti světa patří Belgie?","do Evropy",["do Asie","do Afriky","do Severní Ameriky"],"Belgie leží v západní Evropě mezi Francií a Nizozemskem u Severního moře."];
module.exports.extra["zem-p-vlajky-a-statni-symboly"][13] = [2,"Ve které oblasti světa leží pevninská část Řecka?","v Evropě",["v Asii","v Africe","v Severní Americe"],"Pevninská část Řecka leží v jihovýchodní Evropě na jihu Balkánského poloostrova."];
module.exports.extra["zem-p-vlajky-a-statni-symboly"][24] = [3,"Do které oblasti světa patří Kolumbie?","do Jižní Ameriky",["do Evropy","do Asie","do Afriky"],"Kolumbie leží na severozápadě Jižní Ameriky u hranice s Panamou."];
module.exports.extra["zem-p-vlajky-a-statni-symboly"][25] = [3,"Ve které oblasti světa leží indonéské ostrovy Jáva a Sumatra?","v Asii",["v Evropě","v Africe","v Severní Americe"],"Jáva a Sumatra leží v jihovýchodní Asii. Indonésii přiřazuje do této oblasti i statistické členění OSN."];
module.exports.extra["zem-p-vlajky-a-statni-symboly"][36] = [4,"Ve které části světa leží Guatemala, jestliže Ameriku dělíme na Severní a Jižní?","v Severní Americe",["v Evropě","v Asii","v Africe"],"Guatemala leží ve Střední Americe, která je při dělení Ameriky na dvě části součástí Severní Ameriky."];
module.exports.extra["zem-p-vlajky-a-statni-symboly"][37] = [4,"Ve které oblasti světa leží větší část území Kazachstánu?","v Asii",["v Evropě","v Africe","v Severní Americe"],"Větší část Kazachstánu leží v Asii. Při vedení hranice po řece Uralu je menší část i v Evropě."];
module.exports.extra["zem-p-vlajky-a-statni-symboly"][48] = [5,"Do které oblasti světa patří Surinam?","do Jižní Ameriky",["do Evropy","do Asie","do Afriky"],"Surinam leží při severním pobřeží Jižní Ameriky mezi Guyanou a Francouzskou Guyanou."];
module.exports.extra["zem-p-vlajky-a-statni-symboly"][49] = [5,"Do které oblasti světa řadí Ázerbájdžán statistické členění OSN?","do Asie",["do Evropy","do Afriky","do Severní Ameriky"],"V členění OSN patří Ázerbájdžán do západní Asie. Hranice mezi Evropou a Asií se na Kavkaze vymezuje různě."];
