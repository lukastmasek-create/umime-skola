// Doplňky pro zemepis: orientace a mapa, ČR příroda a kraje.
module.exports = { extra: {
  // ---------------- Orientace a mapa ----------------
  "zem-orientace-mapa": [
    [1, "Která světová strana je opačná k východu?", "západ", ["sever", "jih", "severozápad"], "Opačná k východu je západ."],
    [1, "Kolik máme vedlejších světových stran?", "čtyři", ["dvě", "osm", "šest"], "SV, JV, JZ, SZ."],
    [1, "Co je azimut 0°?", "sever", ["jih", "východ", "západ"], "Azimut 0° = sever."],
    [1, "Který přístroj ukazuje sever pomocí magnetické střelky?", "kompas", ["teploměr", "barometr", "krokoměr"], "Kompas, střelka."],

    [2, "Co je mapa velkého měřítka?", "podrobná mapa malého území", ["přehledná mapa světa", "glóbus", "plán města"], "Velké měřítko = detail."],
    [2, "Čím se liší plán od mapy?", "plán je podrobnější a zobrazuje menší území", ["plán je barevný", "mapa je vždy 3D", "plán nemá měřítko"], "Plán = velké měřítko."],
    [2, "K čemu slouží souřadnicová síť na mapě?", "k určení polohy místa", ["k měření teploty", "k určení stáří mapy", "k měření výšky"], "Síť rovnoběžek a poledníků."],
    [2, "Co znamená 1 cm na mapě v měřítku 1 : 50 000?", "500 m", ["50 m", "5 km", "50 km"], "50 000 cm = 500 m."],

    [3, "Která světová strana leží proti směru hodinových ručiček od severu?", "západ", ["východ", "jih", "jihovýchod"], "Sever → západ → jih → východ."],
    [3, "Co je vrstevnicový plán?", "mapa reliéfu pomocí vrstevnic", ["plán města", "mapa vodstva", "silniční mapa"], "Vrstevnice ukazují výšku."],
    [3, "Na kterou světovou stranu ukazuje stín v poledne v ČR?", "na sever", ["na jih", "na východ", "na západ"], "Slunce je na jihu, stín na sever."],
    [3, "Co je turistická mapa?", "mapa s trasami a vrstevnicemi", ["mapa světa", "katastrální mapa", "glóbus"], "Turistická mapa, značky."],

    [4, "Jak se nazývá přístroj na měření vzdálenosti krokem?", "krokoměr", ["kompas", "buzola", "kurvimetr"], "Krokoměr počítá kroky."],
    [4, "Co je magnetická deklinace?", "odchylka magnetického a skutečného severu", ["sklon mapy", "výška hory", "poledník"], "Deklinace, odchylka směru."],
    [4, "Která barva na mapě označuje nadmořskou výšku nad 1000 m?", "tmavě hnědá", ["zelená", "modrá", "bílá"], "Čím výš, tím tmavší hnědá."],
    [4, "Co je plán města?", "podrobný nákres města, ulic a budov", ["mapa státu", "atlas", "glóbus"], "Plán města."],

    [5, "Která zeměpisná délka odpovídá poledníku procházejícímu Greenwichí?", "0°", ["90° v. d.", "180°", "23,5°"], "Nultý poledník 0°."],
    [5, "Jak se nazývá mapa, která zobrazuje pouze výškopis?", "hypsometrická mapa", ["tematická mapa", "plán", "ortofotomapa"], "Hypsometrie = výšky."],
    [5, "Co znamená interpolace u vrstevnic?", "odhad výšky mezi dvěma vrstevnicemi", ["přesné měření", "barvení mapy", "odečet azimutu"], "Interpolace = odhad."],
    [5, "Který globus zobrazuje Zemi bez zkreslení?", "glóbus", ["mapa světa", "atlas", "plán"], "Na glóbu nejsou zkreslení."],
  ],

  // ---------------- ČR: příroda a kraje ----------------
  "zem-cr-priroda": [
    [1, "Které pohoří leží na severu Čech a je nejvyšší?", "Krkonoše", ["Šumava", "Jeseníky", "Beskydy"], "Krkonoše, Sněžka 1603 m."],
    [1, "Která řeka protéká Prahou?", "Vltava", ["Labe", "Morava", "Ohře"], "Vltava, Praha."],
    [1, "Který kraj leží kolem Prahy?", "Středočeský kraj", ["Ústecký kraj", "Vysočina", "Plzeňský kraj"], "Středočeský kraj Prahu obklopuje."],
    [1, "Do kterého moře teče voda z Moravy?", "do Černého moře", ["do Baltského moře", "do Severního moře", "do Středozemního moře"], "Morava → Dunaj → Černé moře."],

    [2, "Která řeka protéká Plzní a vlévá se do Berounky?", "Mže", ["Ohře", "Úhlava", "Radbuza"], "Mže s Radbuzou tvoří Berounku."],
    [2, "Které pohoří leží mezi Čechami a Moravou?", "Českomoravská vrchovina", ["Šumava", "Jeseníky", "Krkonoše"], "Vysočina, vrchovina."],
    [2, "Který kraj je nejsevernější v ČR?", "Liberecký kraj", ["Ústecký kraj", "Královéhradecký kraj", "Moravskoslezský kraj"], "Liberecký kraj, nejsevernější."],
    [2, "Která řeka pramení v Oderských vrších a teče do Baltského moře?", "Odra", ["Morava", "Labe", "Vltava"], "Odra do Baltu."],

    [3, "Který kraj neleží u státní hranice?", "Středočeský kraj", ["Jihočeský kraj", "Plzeňský kraj", "Vysočina"], "Středočeský kraj obklopuje Prahu a hranici nemá."],
    [3, "Které pohoří leží na jižní hranici ČR s Rakouskem?", "Šumava", ["Krušné hory", "Beskydy", "Krkonoše"], "Šumava, hranice s Rakouskem."],
    [3, "Která řeka protéká Českým Těšínem a tvoří hranici s Polskem?", "Olše", ["Odra", "Ostravice", "Bečva"], "Olše, hranice s Polskem."],
    [3, "Který kraj leží na severu Moravy a těží se tam uhlí?", "Moravskoslezský kraj", ["Olomoucký kraj", "Zlínský kraj", "Pardubický kraj"], "Moravskoslezský kraj."],

    [4, "Která hora je nejvyšší v Šumavě?", "Plechý", ["Sněžka", "Praděd", "Lysá hora"], "Plechý 1378 m na hranici s Rakouskem."],
    [4, "Která řeka protéká Táborem a vlévá se do Vltavy?", "Lužnice", ["Nežárka", "Otava", "Sázava"], "Lužnice, Tábor."],
    [4, "Které pohoří leží na východě ČR u hranic se Slovenskem?", "Bílé Karpaty", ["Jeseníky", "Beskydy", "Orlické hory"], "Bílé Karpaty, UNESCO."],
    [4, "Který kraj leží na jihu Čech a jeho sídlem jsou České Budějovice?", "Jihočeský kraj", ["Plzeňský kraj", "Vysočina", "Jihomoravský kraj"], "Jihočeský kraj."],

    [5, "Která přehrada leží na horním toku Vltavy na Šumavě?", "Lipno", ["Orlík", "Slapy", "Vranov"], "Lipno, největší nádrž."],
    [5, "Který vrch je nejvyšší v Českém středohoří?", "Milešovka", ["Klínovec", "Praděd", "Smrk"], "Milešovka 837 m."],
    [5, "Který kraj má nejvíce obyvatel po Praze?", "Středočeský kraj", ["Moravskoslezský kraj", "Jihomoravský kraj", "Ústecký kraj"], "Středočeský kraj."],
    [5, "Která nádrž leží na Dyji u Znojma?", "Vranov", ["Lipno", "Orlík", "Slapy"], "Vranovská přehrada."],
  ],
} };
