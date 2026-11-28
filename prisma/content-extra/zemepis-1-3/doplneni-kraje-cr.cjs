// Doplňky pro zemepis-1-3: kraje ČR. Kmenový kurz i dosavadní doplňky
// zkoušejí hlavně „krajské město → kraj“, tady přidávám zeměpis krajů
// (poloha, sousedé, rozloha, řeky), aby se otázky neopakovaly.
module.exports = { extra: {
  "zem-3-kraje-cr": [
    [1, "Který kraj je rozlohou největší?", "Středočeský kraj", ["Jihočeský kraj", "Plzeňský kraj", "Moravskoslezský kraj"], "Středočeský kraj má největší rozlohu."],
    [1, "Které město je největší na Moravě?", "Brno", ["Olomouc", "Ostrava", "Zlín"], "Brno je největší moravské město."],
    [1, "Který kraj na jihu ČR je známý rybníky?", "Jihočeský kraj", ["Ústecký kraj", "Zlínský kraj", "Liberecký kraj"], "Jihočeské rybníky, Rožmberk."],
    [1, "Který kraj leží na severozápadě Čech u hranic s Německem a těží hnědé uhlí?", "Ústecký kraj", ["Pardubický kraj", "Olomoucký kraj", "Karlovarský kraj"], "Ústecký kraj, hnědé uhlí."],

    [2, "Které město leží na soutoku Labe a Vltavy?", "Mělník", ["Litoměřice", "Roudnice nad Labem", "Kralupy nad Vltavou"], "Mělník leží na soutoku."],
    [2, "Který kraj je po Praze rozlohou nejmenší?", "Liberecký kraj", ["Karlovarský kraj", "Zlínský kraj", "Královéhradecký kraj"], "Liberecký kraj je malý."],
    [2, "Které krajské město leží nejvýše položené?", "Jihlava", ["Liberec", "Plzeň", "Pardubice"], "Jihlava leží v 525 m."],

    [3, "Který kraj sousedí s nejvíce jinými kraji?", "Středočeský kraj", ["Plzeňský kraj", "Jihočeský kraj", "Ústecký kraj"], "Středočeský sousedí se sedmi kraji."],
    [3, "Od kterého roku platí dnešní rozdělení ČR na 14 krajů?", "od roku 2000", ["od roku 1993", "od roku 1960", "od roku 2010"], "Kraje vznikly v roce 2000."],
    [3, "Který kraj leží na severu Moravy a ve Slezsku?", "Moravskoslezský kraj", ["Zlínský kraj", "Olomoucký kraj", "Jihomoravský kraj"], "Ostrava, Opava, Karviná."],

    [4, "Který kraj má nejméně obyvatel?", "Karlovarský kraj", ["Liberecký kraj", "Zlínský kraj", "Jihočeský kraj"], "Karlovarský kraj, asi 280 tisíc."],
    [4, "Ve kterém kraji leží město Kutná Hora?", "ve Středočeském kraji", ["ve Vysočině", "v Pardubickém kraji", "v Královéhradeckém kraji"], "Kutná Hora je ve Středočeském kraji."],
    [4, "Které dva kraje leží u hranice se Slovenskem?", "Zlínský a Moravskoslezský", ["Jihomoravský a Vysočina", "Olomoucký a Pardubický", "Jihočeský a Plzeňský"], "Hranici se Slovenskem má Zlínský a Moravskoslezský kraj."],

    [5, "Který kraj leží na soutoku Moravy a Dyje?", "Jihomoravský kraj", ["Olomoucký kraj", "Zlínský kraj", "Moravskoslezský kraj"], "Soutok u Lanžhota."],
    [5, "Které krajské město leží na řece Ostravici?", "Ostrava", ["Opava", "Havířov", "Karviná"], "Ostravice protéká Ostravou."],
    [5, "Který kraj je známý těžbou kaolinu a výrobou porcelánu?", "Karlovarský kraj", ["Středočeský kraj", "Vysočina", "Pardubický kraj"], "Karlovarský porcelán."],
  ],
} };
