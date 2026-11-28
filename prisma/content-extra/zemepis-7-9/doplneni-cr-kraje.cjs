// Doplňky pro zemepis-7-9: Česko – kraje a jejich centra.
// Kmenový kurz i dosavadní doplňky zkoušejí jen dvojici kraj ↔ sídlo,
// tady přidávám polohu, sousedy, přírodu a hospodářství krajů.
module.exports = { extra: {
  "zem-8-cr-kraje": [
    // --- obtížnost 1 ---
    [1, "Který kraj leží na východě Česka a jeho sídlem je Zlín?", "Zlínský kraj", ["Olomoucký kraj", "Moravskoslezský kraj", "Jihomoravský kraj"], "Zlínský kraj."],
    [1, "Který kraj je známý hnědým uhlím a povrchovými doly?", "Ústecký kraj", ["Jihočeský kraj", "Vysočina", "Zlínský kraj"], "Mostecko, hnědé uhlí."],
    [1, "Který kraj je nejmenší a tvoří ho jen hlavní město?", "Hlavní město Praha", ["Středočeský kraj", "Karlovarský kraj", "Liberecký kraj"], "Praha je kraj i město."],

    // --- obtížnost 2 ---
    [2, "Který kraj je známý rybníky a leží na jihu Čech?", "Jihočeský kraj", ["Plzeňský kraj", "Vysočina", "Jihomoravský kraj"], "Třeboňsko, Rožmberk."],
    [2, "Který kraj leží na západě Čech a jeho metropolí je Plzeň?", "Plzeňský kraj", ["Karlovarský kraj", "Ústecký kraj", "Jihočeský kraj"], "Plzeňský kraj, pivo."],
    [2, "Který kraj tvoří převážně Českomoravská vrchovina?", "Vysočina", ["Jihočeský kraj", "Pardubický kraj", "Jihomoravský kraj"], "Vysočina, vrchoviny."],
    [2, "Který kraj leží na severu Čech u hranic s Německem a Polskem?", "Liberecký kraj", ["Ústecký kraj", "Královéhradecký kraj", "Karlovarský kraj"], "Liberec, tři hranice."],

    // --- obtížnost 3 ---
    [3, "Který kraj leží na severu Moravy a těží se tam černé uhlí?", "Moravskoslezský kraj", ["Zlínský kraj", "Olomoucký kraj", "Jihomoravský kraj"], "Ostrava a Karviná."],
    [3, "Který kraj leží ve středu Moravy a jeho sídlem je Olomouc?", "Olomoucký kraj", ["Zlínský kraj", "Moravskoslezský kraj", "Pardubický kraj"], "Olomoucký kraj, Haná."],
    [3, "Který kraj leží na východě Čech a protéká jím Labe?", "Pardubický kraj", ["Královéhradecký kraj", "Vysočina", "Olomoucký kraj"], "Pardubice, Labe."],
    [3, "Který kraj leží na severovýchodě Čech u hranic s Polskem a jeho sídlem je Hradec Králové?", "Královéhradecký kraj", ["Pardubický kraj", "Liberecký kraj", "Olomoucký kraj"], "Královéhradecký kraj, Orlické hory."],

    // --- obtížnost 4 ---
    [4, "Který kraj se rozkládá na jihu Moravy a je největším vinařským krajem?", "Jihomoravský kraj", ["Zlínský kraj", "Olomoucký kraj", "Vysočina"], "Jihomoravský kraj, víno."],
    [4, "Který kraj leží na západě Čech a je nejmenší podle počtu obyvatel?", "Karlovarský kraj", ["Ústecký kraj", "Plzeňský kraj", "Liberecký kraj"], "Karlovarský kraj, lázně."],
    [4, "Který kraj obklopuje hlavní město a je největší rozlohou?", "Středočeský kraj", ["Jihočeský kraj", "Plzeňský kraj", "Ústecký kraj"], "Středočeský kraj, 11 tis. km²."],
    [4, "Který kraj leží na jihu Čech u hranic s Rakouskem a Německem?", "Jihočeský kraj", ["Plzeňský kraj", "Vysočina", "Jihomoravský kraj"], "Jihočeský kraj, Šumava."],

    // --- obtížnost 5 ---
    [5, "Který kraj sousedí s Polskem i Slovenskem?", "Moravskoslezský kraj", ["Zlínský kraj", "Olomoucký kraj", "Pardubický kraj"], "Moravskoslezský kraj, dvě hranice."],
    [5, "Ve kterém kraji leží město Cheb?", "v Karlovarském kraji", ["v Ústeckém kraji", "v Plzeňském kraji", "v Libereckém kraji"], "Cheb, Karlovarský kraj."],
    [5, "Ve kterém kraji leží město Tábor?", "v Jihočeském kraji", ["ve Středočeském kraji", "ve Vysočině", "v Plzeňském kraji"], "Tábor, Jihočeský kraj."],
    [5, "Který kraj leží na pomezí Čech a Moravy a jeho sídlem je Jihlava?", "Vysočina", ["Jihočeský kraj", "Pardubický kraj", "Jihomoravský kraj"], "Vysočina, Jihlava."],
    [5, "Který kraj je jediný, který sousedí s Prahou ze všech stran?", "Středočeský kraj", ["Ústecký kraj", "Plzeňský kraj", "Liberecký kraj"], "Středočeský kraj Prahu obkružuje."],
  ],
} };
