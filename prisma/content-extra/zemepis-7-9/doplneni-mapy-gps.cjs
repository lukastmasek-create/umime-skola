// Doplňky pro zemepis-7-9: mapy, GPS a práce s daty.
module.exports = { extra: {
  "zem-9-mapy-gps-gis": [
    // --- obtížnost 1 ---
    [1,"K čemu slouží kompas?","k určení světových stran",["k měření výšky","k měření teploty","k počítání vzdálenosti"],"Magnetická střelka se orientuje podle magnetického pole Země. Její severní konec ukazuje k magnetickému severu, nikoli vždy přesně k zeměpisnému."],
    [1,"Který popis nejlépe vystihuje zeměpisnou mapu?","zmenšené a zjednodušené zobrazení povrchu Země nebo jeho části v rovině",["fotografie","glóbus","atlas"],"Na rozdíl od glóbu zobrazuje mapa území v rovině. Používá zvolené měřítko a značky."],
    [1,"Jak se nazývá přístroj s kolečkem, kterým na papírové mapě změříš délku klikaté trasy?","kurvimetr",["kompas","buzola","GPS"],"Kolečko kurvimetru vedeš podél zakreslené trasy. Přístroj změří délku i tam, kde nestačí přímé pravítko."],

    // --- obtížnost 2 ---
    [2,"Co je severka na mapě?","značka ukazující sever",["měřítko","legenda","souřadnice"],"Severka je obvykle šipka ukazující, kde na mapě hledat sever. Ostatní směry pak určíš podle ní."],
    [2,"Jaká barva obvykle znázorňuje řeky a jezera na běžné školní mapě?","modrá",["zelená","hnědá","červená"],"Vodní toky i plochy bývají modré. U jiné mapy vždy rozhoduje její legenda."],
    [2,"Co znamená základní vrstevnicový interval?","výškový rozdíl mezi sousedními základními vrstevnicemi",["vzdálenost mezi body","šířka mapy","počet vrstevnic"],"Jsou-li dvě sousední základní vrstevnice ve výškách 420 a 430 m, interval je 10 m bez ohledu na jejich vzdálenost na papíře."],
    [2,"Co je zeměpisná šířka?","úhel od rovníku",["úhel od poledníku","výška nad mořem","vzdálenost od pólu"],"Zeměpisná šířka je úhlová souřadnice měřená od rovníku k severnímu nebo jižnímu pólu, nejvýše do 90°."],

    // --- obtížnost 3 ---
    [3,"Která souřadnice je v zápisu 50° s. š., 14° v. d. uvedena první?","zeměpisná šířka",["zeměpisná délka","nadmořská výška","azimut"],"Zkratka s. š. znamená severní šířku. V některých datových formátech se používá opačné pořadí, proto sleduj popis."],
    [3, "Kolik stupňů má azimut k východu?", "90°", ["0°", "180°", "270°"], "Azimut: sever 0°, východ 90°."],
    [3,"Rusko používá všechny hodinové posuny od UTC+2 do UTC+12 včetně. Kolik je to různých časových pásem?","jedenáct",["deset","dvanáct","čtrnáct"],"Mezi posuny +2 a +12 je deset hodinových kroků. Počítáme ale oba konce, proto 12 − 2 + 1 = 11 pásem."],
    [3,"Který popis vystihuje pojem tematická mapa?","mapa zaměřená na vybrané téma, například na podnebí",["seznam zeměpisných názvů","vysvětlení značek v legendě","soubor všech rovnoběžek a poledníků"],"Na tematické mapě je zdůrazněn vybraný jev, třeba množství srážek. Podkladové údaje pomáhají určit jeho polohu."],

    // --- obtížnost 4 ---
    [4,"Na mapě v měřítku 1 : 200 000 jsou dvě místa od sebe 4 cm. Jaká je jejich vzdálenost ve skutečnosti?","8 km",["800 m","80 km","4 km"],"Každý centimetr zde odpovídá 200 000 cm neboli 2 km. Proto 4 × 2 km = 8 km."],
    [4, "Kolik metrů je 1 cm na mapě 1 : 25 000?", "250 m", ["25 m", "2,5 km", "25 km"], "25 000 cm = 250 m."],
    [4,"Co je digitální model terénu?","trojrozměrný model reliéfu v počítači",["papírová mapa","fotografie","glóbus"],"Digitální model terénu zachycuje výšky povrchu bez budov a vegetace. Lze z něj určit například sklon svahu."],
    [4,"Co v telefonu zachycuje signály navigačních družic GPS?","přijímač signálu z družic",["vysílač","fotoaparát","kompas"],"Signály vysílají družice, přijímač z nich odvodí polohu. Pro samotný příjem GPS telefon družicím nic neposílá."],

    // --- obtížnost 5 ---
    [5,"Kolik družic musí běžný přijímač GPS sledovat nejméně, má-li bez další pomoci určit tři souřadnice i chybu vlastních hodin?","čtyři",["dvě","tři","deset"],"Jsou tu čtyři neznámé: tři souřadnice a odchylka hodin. K výpočtu jsou za vhodného rozmístění třeba signály aspoň čtyř družic."],
    [5,"Co je geocaching?","hledání skrytých schránek pomocí GPS",["fotografování","mapování lesů","dronové závody"],"Hráči při geocachingu podle souřadnic hledají ukryté schránky zvané kešky. K navigaci mohou využít třeba telefon."],
    [5,"Co je jedna mapová vrstva v GIS?","soubor prostorových dat zobrazovaný společně, například síť silnic",["druh mapy","formát souboru","typ souřadnic"],"Vrstva soustřeďuje určitý druh údajů. Překrytím vrstev silnic a řek lze například zkoumat místa, kde se kříží."],
    [5,"Který systém je evropskou obdobou GPS?","Galileo",["GLONASS","BeiDou","Landsat"],"Galileo je evropský družicový navigační systém. GPS je systém Spojených států."],
  ],
} };
