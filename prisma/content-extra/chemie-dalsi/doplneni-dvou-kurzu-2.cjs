// Doplňky pro chemie-dalsi.cjs: vodík a voda + kovy a koroze.
module.exports = { extra: {
  "chem-vodik-voda": [
    [1, "Jaké je skupenství vody při 20 °C?", "kapalné", ["pevné", "plynné", "plazma"], "při pokojové teplotě kapalná."],
    [1, "Co je led?", "pevné skupenství vody", ["plynné skupenství vody", "směs vody a soli", "vodní pára"], "led – pevná voda."],
    [1, "Která látka má vzorec H₂O₂?", "peroxid vodíku", ["voda", "ozon", "kyselina chlorovodíková"], "H₂O₂ – peroxid vodíku."],

    [2, "Jak se nazývá přeměna kapalné vody na páru?", "vypařování", ["kondenzace", "tuhnutí", "sublimace"], "vypařování – kapalina → plyn."],
    [2, "Jak se nazývá přechod vodní páry v kapalinu?", "kondenzace", ["vypařování", "tání", "sublimace"], "kondenzace – plyn → kapalina."],
    [2, "Proč led plave na vodě?", "led má menší hustotu než voda", ["led je těžší než voda", "led obsahuje vzduchové bubliny", "led má vyšší teplotu"], "voda má nejvyšší hustotu při 4 °C."],

    [3, "Kolik atomů vodíku obsahuje molekula vody?", "dva", ["jeden", "tři", "čtyři"], "H₂O."],
    [3, "Jaký je přibližný hmotnostní podíl kyslíku ve vodě?", "89 %", ["11 %", "50 %", "75 %"], "16 z 18 ≈ 89 %."],

    [4, "Proč voda rozpouští kuchyňskou sůl?", "polární molekuly vody od sebe oddělují ionty", ["voda je nepolární", "sůl se v vodě taví", "voda sůl chemicky mění na cukr"], "voda – polární rozpouštědlo."],
    [4, "Jaká je hustota vody přibližně v g/cm³?", "1", ["0,5", "2", "10"], "1 g/cm³."],
    [4, "Proč se v zimě sype silnice solí?", "sůl snižuje teplotu tuhnutí vody", ["sůl vodu ohřívá", "sůl vodu barví", "sůl zabraňuje vypařování"], "posypová sůl – nemrzne."],

    [5, "Jak se nazývá rozklad vody elektrickým proudem?", "elektrolýza", ["destilace", "neutralizace", "kondenzace"], "elektrolýza vody → H₂ a O₂."],
    [5, "Kolik molekul vody vznikne spálením dvou molekul vodíku?", "dvě", ["jedna", "čtyři", "osm"], "2 H₂ + O₂ → 2 H₂O."],
    [5, "Proč má voda vysokou tepelnou kapacitu?", "molekuly jsou vázány vodíkovými vazbami", ["voda je nepolární", "voda má malou hmotnost", "voda obsahuje rozpuštěné plyny"], "vodíkové vazby pohlcují teplo."],
    [5, "Co je vodíková vazba?", "přitažlivost mezi vodíkem a elektronegativním atomem", ["chemická vazba mezi dvěma vodíky", "vazba v kovu", "iontová vazba v soli"], "H⋯O, H⋯N."],
  ],

  "chem-kovy-koroze": [
    [1, "Který kov se používá na elektrické vodiče?", "měď", ["hliník", "olovo", "cín"], "měď – výborný vodič."],
    [1, "Co je ocel?", "slitina železa a uhlíku", ["slitina mědi a cínu", "čisté železo", "slitina hliníku a zinku"], "ocel – Fe + C."],
    [1, "Který kov se nanáší na plech při pozinkování?", "zinek", ["měď", "zlato", "hliník"], "pozinkování – zinek."],

    [2, "Který plyn je potřebný ke korozi železa?", "kyslík", ["dusík", "vodík", "helium"], "koroze – kyslík a vlhkost."],
    [2, "Jak se nazývá slitina železa s vyšším obsahem uhlíku?", "litina", ["mosaz", "bronz", "dural"], "litina – více uhlíku než ocel."],

    [3, "Proč se mosaz používá na vodovodní kohoutky?", "je odolná a dobře se obrábí", ["je radioaktivní", "vede teplo hůř než dřevo", "nerozpouští se ve vodě"], "mosaz – Cu + Zn."],
    [3, "Který kov se vyrábí z rudy hematitu?", "železo", ["hliník", "měď", "zinek"], "Fe₂O₃ – hematit."],

    [4, "Který kov chrání ocel i při porušení vrstvy?", "zinek", ["zlato", "měď", "olovo"], "zinek je reaktivnější – obětovaná anoda."],
    [4, "Co je elektrolýza v metalurgii?", "získávání kovů elektrickým proudem", ["tavení kovů v peci", "koroze kovů", "slévání dvou kovů"], "elektrolytické získávání, např. Al."],
    [4, "Proč se hliník používá v letadlech?", "má nízkou hustotu a přitom dobrou pevnost", ["je nejtěžší kov", "nevede teplo", "je magnetický"], "slitiny Al – lehké a pevné."],

    [5, "Co je pasivace kovu?", "vznik ochranné vrstvy oxidu na povrchu", ["rozpouštění kovu v kyselině", "zahřátí kovu na teplotu tání", "pokrytí kovu barvou"], "např. oxid na hliníku."],
    [5, "Proč nerezavějící ocel obsahuje chrom?", "chrom vytváří na povrchu ochrannou vrstvu oxidu", ["chrom ocel zlevňuje", "chrom zvyšuje hustotu", "chrom zabraňuje tání"], "min. 10,5 % Cr."],
    [5, "Jak se nazývá koroze vznikající mezi dvěma různými kovy ve vlhkém prostředí?", "galvanická koroze", ["suchá koroze", "termická koroze", "biokoroze"], "galvanický článek."],
    [5, "Proč se zinek používá jako obětovaná anoda?", "je reaktivnější než železo a koroduje první", ["je dražší než zlato", "nevede elektrický proud", "má vyšší teplotu tání než železo"], "chrání železo na lodích či potrubí."],
  ],
} };
