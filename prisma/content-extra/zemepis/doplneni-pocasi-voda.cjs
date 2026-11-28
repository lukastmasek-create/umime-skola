// Doplňky pro zemepis: počasí a podnebí, voda v krajině.
module.exports = { extra: {
  // ---------------- Počasí, podnebí, roční období ----------------
  "zem-pocasi-podnebi": [
    [1, "Kolik ročních období má mírný pás?", "čtyři", ["dvě", "tři", "šest"], "Jaro, léto, podzim, zima."],
    [1, "Co padá z mraků při bouřce?", "déšť a kroupy", ["písek", "kamení", "listí"], "Bouřka, déšť a kroupy."],
    [1, "Který měsíc začíná zima v Česku?", "prosinec", ["listopad", "leden", "únor"], "Zima začíná 21. prosince."],
    [1, "Co je sníh?", "ledové krystalky padající z mraků", ["voda", "mlha", "rosa"], "Sníh = ledové krystalky."],

    [2, "Jak se nazývá přístroj na měření rychlosti větru?", "anemometr", ["barometr", "srážkoměr", "teploměr"], "Anemometr, rychlost větru."],
    [2, "Co je mráz?", "pokles teploty pod 0 °C", ["teplo nad 30 °C", "silný vítr", "déšť"], "Mráz pod nulou."],
    [2, "Kolik stupňů Celsia je průměrně v létě v Česku?", "kolem 20–25 °C", ["kolem 5 °C", "kolem 35 °C", "kolem 40 °C"], "Letní teploty."],
    [2, "Kdy je v Česku nejkratší den?", "21. prosince", ["21. června", "21. března", "21. září"], "Zimní slunovrat."],
    [2, "Co je mlha?", "oblak u země", ["déšť", "sníh", "vítr"], "Mlha je nízko položený oblak."],

    [3, "Proč je v horách chladněji?", "s výškou klesá teplota", ["je tam blíž slunci", "fouká tam vítr", "je tam méně vzduchu"], "Teplota klesá o 0,6 °C/100 m."],
    [3, "Co je vlhkost vzduchu?", "množství vodní páry ve vzduchu", ["množství kyslíku", "teplota", "tlak"], "Vlhkost vzduchu."],
    [3, "Co je bouřka?", "elektrický výboj v mracích", ["silný vítr", "sníh", "mlha"], "Blesk a hrom."],
    [3, "Které roční období má nejvíce srážek v Česku?", "léto", ["zima", "jaro", "podzim"], "Bouřky v létě."],

    [4, "Co je sucho?", "dlouhé období bez srážek", ["silný déšť", "mráz", "vítr"], "Sucho, nedostatek vody."],
    [4, "Jak se nazývá vítr vanoucí z pevniny na moře?", "pevninský vánek", ["mořský vánek", "föhn", "monzun"], "Vánek v noci z pevniny."],
    [4, "Proč je obloha modrá?", "světlo se v atmosféře rozptyluje", ["odráží se moře", "je to barva vzduchu", "svítí Slunce modře"], "Rozptyl světla."],
    [4, "Který plyn v atmosféře pohlcuje UV záření?", "ozon", ["dusík", "kyslík", "argon"], "Ozonová vrstva."],

    [5, "Co je globální oteplování?", "zvyšování průměrné teploty Země", ["ochlazování planety", "vítr", "déšť"], "Klimatická změna."],
    [5, "Kolik je teplota vzduchu v troposféře ve výšce 10 km?", "asi −50 °C", ["asi +20 °C", "asi 0 °C", "asi −100 °C"], "Vysoké vrstvy jsou chladné."],
    [5, "Co je podnebí oceánské?", "mírné zimy a chladnější léta s deštěm", ["horká suchá léta", "mrazivé zimy", "celoroční déšť"], "Oceánské podnebí, západní Evropa."],
    [5, "Která vrstva atmosféry leží nejvýš?", "exosféra", ["troposféra", "stratosféra", "mezosféra"], "Exosféra, přechod do vesmíru."],
  ],

  // ---------------- Voda v krajině ----------------
  "zem-voda-krajina": [
    [1, "Co je řeka?", "přirozený vodní tok", ["jezero", "rybník", "potok"], "Řeka teče krajinou."],
    [1, "Co je rybník?", "uměle vytvořená vodní plocha", ["řeka", "moře", "potok"], "Rybník, chov ryb."],
    [1, "Co je potok?", "malý vodní tok", ["řeka", "jezero", "přehrada"], "Potok je menší než řeka."],
    [1, "Kde se bere voda v kohoutku?", "z vodáren, z řek a podzemní vody", ["z moře", "z deště", "z ledovců"], "Pitná voda z vodáren."],

    [2, "Co je ústí řeky?", "místo, kde řeka končí v moři, jezeru nebo jiné řece", ["pramen", "soutok", "přehrada"], "Ústí řeky, delta."],
    [2, "Co je soutok?", "místo, kde se setkávají dvě řeky", ["pramen", "ústí", "jez"], "Soutok, soutok Labe a Vltavy."],
    [2, "Co je přehrada?", "hráz zadržující vodu", ["rybník", "jezero", "potok"], "Přehrada, vodní nádrž."],
    [2, "Co je bažina?", "mokřad s podmáčenou půdou", ["poušť", "louka", "les"], "Bažina, mokřad."],

    [3, "Co je podzemní voda?", "voda ve vodonosných vrstvách", ["voda v řekách", "voda v moři", "déšť"], "Podzemní voda, studna."],
    [3, "Co je povodí?", "území, ze kterého voda odtéká do jedné řeky", ["pramen", "jezero", "přehrada"], "Povodí řeky."],
    [3, "Co je mokřad?", "území trvale podmáčené vodou", ["louka", "les", "pole"], "Mokřady zadržují vodu."],
    [3, "Co je vodní elektrárna?", "zařízení vyrábějící elektřinu z vody", ["solární panel", "větrník", "továrna"], "Vodní elektrárna."],

    [4, "Co je koloběh vody?", "výpar, srážky a odtok vody v přírodě", ["příliv a odliv", "mrznutí", "eroze"], "Koloběh vody."],
    [4, "Co je eroze?", "odnos půdy vodou nebo větrem", ["usazování hornin", "mrznutí", "výpar"], "Eroze půdy."],
    [4, "Co je zdroj pitné vody v ČR nejčastěji?", "podzemní voda", ["mořská voda", "ledovce", "dešťová voda"], "Podzemní voda, studny."],
    [4, "Co je úpravna vody?", "zařízení na čištění pitné vody", ["přehrada", "rybník", "čistírna odpadních vod"], "Úpravna vody."],

    [5, "Co je retenční nádrž?", "nádrž zadržující vodu v krajině", ["rybník na chov", "přehrada na elektřinu", "studna"], "Retence = zadržení vody."],
    [5, "Co je meliorace?", "odvodnění nebo zavlažování půdy", ["výsadba lesa", "stavba silnic", "těžba"], "Meliorace, hospodaření s vodou."],
    [5, "Který typ vody je nejvíce zastoupen na Zemi?", "slaná voda", ["sladká voda", "podzemní", "dešťová"], "Slaná voda 97 %."],
    [5, "Co je vodní hospodářství?", "hospodaření s vodou v krajině", ["rybolov", "těžba", "lesnictví"], "Vodní hospodářství."],
  ],
} };
