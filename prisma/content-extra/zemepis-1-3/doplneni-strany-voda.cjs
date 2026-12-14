// Doplňky pro zemepis-1-3: světové strany a voda v krajině.
// Oba kurzy mají hodně šablonovitých definic, ale málo úloh, kde se
// orientace nebo hydrologie skutečně používají.
module.exports = { extra: {
  // ---------------- Světové strany ----------------
  "zem-2-svetove-strany": [
    [1,"Která světová strana bývá na běžné školní mapě nahoře?","sever",["jih","východ","západ"],"Běžné školní mapy bývají natočené severem nahoru. Na jiné mapě se řiď šipkou severu."],
    [1,"Která světová strana je vpravo na plánu se severem nahoře?","východ",["západ","sever","jih"],"Od severu se otočíš o čtvrt otáčky doprava a díváš se na východ."],
    [1,"Která světová strana je vlevo na mapě se severem nahoře?","západ",["východ","sever","jih"],"Východ je na takové mapě vpravo. Protilehlý západ proto najdeš vlevo."],
    [2,"Jak se nazývá přístroj se střelkou a stupnicí, na které můžeme určit úhel směru cesty vůči severu?","buzola",["hodinky","teploměr","mapa"],"Podle stupnice buzoly zjistíš, o kolik stupňů se směr liší od severu."],
    [2,"Na mapě je sever u horního okraje. Který směr je u dolního?","jih",["sever","východ","západ"],"Proti severu leží jih, takže je na opačném okraji mapy."],
    [3,"Kolik stupňů má úplný kruh světových stran?","360",["180","90","270"],"Celý kruh má čtyři čtvrtiny po 90°. Dohromady je to 360°."],
    [4,"Která světová strana leží mezi západem a jihem?","jihozápad",["severozápad","jihovýchod","severovýchod"],"Název jihozápad vznikl spojením názvů jih a západ."],
    [4,"Která světová strana leží mezi severem a západem?","severozápad",["severovýchod","jihozápad","jihovýchod"],"Když jdeš přesně mezi severem a západem, míříš na severozápad."],
    [5,"Která hvězda na noční obloze v Česku pomáhá najít sever?","Polárka",["Vega","Sirius","Slunce"],"Polárce říkáme také Severka. Nachází se téměř nad severním bodem obzoru."],
    [5,"Proč se podle Polárky v Česku dobře hledá sever?","je blízko severního pólu oblohy",["je nejjasnější hvězda","je nejbližší hvězda","obíhá Zemi"],"Polárka je blízko severního nebeského pólu, takže se její poloha během noci mění jen málo."],
    [5,"Co znamená česká zkratka JV na mapě?","jihovýchod",["jihozápad","severovýchod","severozápad"],"Písmeno J znamená jih, V znamená východ. Společně označují směr mezi nimi."],
    [5,"Co v českém značení na mapě znamená SV?","severovýchod",["severozápad","jihovýchod","jihozápad"],"Písmeno S znamená sever a V východ. Jde o směr uprostřed mezi nimi."],
  ],

  // ---------------- Voda v krajině ----------------
  "zem-2-voda-v-krajine": [
    [1, "Co je rybník?", "umělá vodní nádrž na chov ryb", ["přirozené jezero", "řeka", "moře"], "Rybníky se zakládaly uměle."],
    [1,"Kde v běžné české krajině najdeme sladkou povrchovou vodu?","v řekách a rybnících",["v mořích a oceánech","na vrcholu suché duny","v pytli soli"],"Řeky a rybníky u nás obvykle obsahují sladkou vodu. Ne všechna jezera na světě jsou sladká."],
    [2,"K čemu slouží vodní nádrž?","k zadržování vody",["k měření teploty","k převádění aut přes řeku","k měření směru větru"],"Nádrž uchovává vodu v krajině. Příkladem je rybník nebo přehradní nádrž."],
    [2,"Co je hráz?","stavba, která zadržuje vodu nebo jí brání v rozlití",["cesta","most","břeh"],"Hráz u rybníka zadržuje vodu. Hráz podél řeky může chránit okolí při povodni."],
    [3,"Která z uvedených řek protéká Brnem?","Svratka",["Vltava","Labe","Morava"],"Brnem protékají Svratka a Svitava. Z nabídnutých jmen je mezi nimi jen Svratka."],
    [3, "Která česká řeka teče do Dunaje?", "Morava", ["Vltava", "Labe", "Ohře"], "Morava ústí do Dunaje."],
    [4,"Co je povodí?","území, ze kterého voda odtéká do jedné řeky",["místo, kde řeka pramení","hráz","soutok"],"Voda z jednoho povodí se sbíhá k témuž toku. Třeba Vltava a její přítoky patří do povodí Labe."],
    [4,"K čemu lidé tradičně zakládali rybníky třeba na Třeboňsku?","kvůli chovu ryb a zadržování vody",["kvůli plavbě lodí","kvůli výrobě elektřiny","kvůli těžbě uhlí"],"Hráz rybníka udrží v krajině vodu, v níž se dají chovat ryby, třeba kapři."],
    [5,"Který z uvedených rybníků je v Česku nejrozlehlejší?","Rožmberk",["Svět","Bezdrev","Nesyt"],"Rybník Rožmberk leží u Třeboně na řece Lužnici. Vodní plochou předčí ostatní uvedené rybníky."],
    [5,"Co je vodní elektrárna?","zařízení, které využívá proudící vodu k výrobě elektřiny",["zařízení na chov ryb","čistírna vody","přehrada bez turbín"],"Proud vody roztočí turbínu. Ta pohání zařízení, které vyrábí elektřinu."],
    [5,"Které tři důležité úkoly mohou plnit různé přehradní nádrže?","zásobovat vodou, umožňovat výrobu elektřiny a zmírnit povodně",["zásobovat vodou, zastavit veškerý déšť a umožnit koupání","zajistit rybolov, přivést do řek mořskou vodu a zmírnit povodně","umožnit koupání, vyrábět elektřinu a zabránit všem povodním"],"Nádrže se stavějí k různým účelům. Některé uchovávají vodu pro vodárny, jiné slouží i k výrobě elektřiny nebo ochraně před povodněmi."],
    [5,"Která z těchto řek odnáší při odtoku z Česka v průměru nejvíce vody za sekundu?","Labe",["Vltava","Morava","Odra"],"Labe už u hranic s Německem nese i vodu z Vltavy a Ohře. Délka řeky a množství protékající vody jsou různé údaje."],
  ],
} };
