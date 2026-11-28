// Doplňky pro fyzika-dalsi.cjs: Hustota látek + Magnetismus.
module.exports = { extra: {
  "fyz-hustota-latek": [
    [1, "Co znamená hustota 2 g/cm³?", "1 cm³ látky váží 2 g", ["1 g látky má objem 2 cm³", "látka váží 2 kg", "1 cm³ látky váží 0,5 g"], "hustota – hmotnost jednotky objemu."],
    [1, "Která kapalina má větší hustotu: voda, nebo olej?", "voda", ["olej", "obě stejnou", "nelze určit"], "olej plave na vodě."],
    [1, "Jaká je základní jednotka hmotnosti?", "kilogram", ["metr", "newton", "litr"], "hmotnost – kg."],
    [1, "Jaká je základní jednotka objemu v SI?", "metr krychlový", ["litr", "centimetr", "kilogram"], "objem – m³."],

    [2, "Jaká je hustota hliníku přibližně?", "2 700 kg/m³", ["7 800 kg/m³", "1 000 kg/m³", "13 600 kg/m³"], "hliník – 2,7 g/cm³."],
    [2, "Která látka má hustotu přibližně 1 000 kg/m³?", "voda", ["železo", "vzduch", "rtuť"], "voda – 1 000 kg/m³."],
    [2, "Jaký objem má 1 kg vody při hustotě 1 000 kg/m³?", "1 dm³", ["1 m³", "10 dm³", "100 cm³"], "1 kg vody = 1 litr."],

    [3, "Jakou hmotnost má 5 dm³ železa (ρ = 7,8 kg/dm³)?", "39 kg", ["7,8 kg", "1,56 kg", "3,9 kg"], "m = ρ · V = 39 kg."],

    [4, "Těleso o hmotnosti 600 g má objem 200 cm³. Jaká je jeho hustota?", "3 g/cm³", ["0,33 g/cm³", "1,2 g/cm³", "300 g/cm³"], "600 : 200 = 3."],
    [4, "Jaký objem má 810 g hliníku (ρ = 2,7 g/cm³)?", "300 cm³", ["2 187 cm³", "810 cm³", "30 cm³"], "V = m : ρ = 300 cm³."],
    [4, "Proč se hustota plynu mění s tlakem?", "plyn je stlačitelný", ["plyn je nestlačitelný", "plyn má vždy stejnou hmotnost", "plyn nemá objem"], "stlačením roste hustota."],

    [5, "Jakou hmotnost má 0,5 m³ vody?", "500 kg", ["50 kg", "5 000 kg", "0,5 kg"], "0,5 · 1 000 = 500 kg."],
    [5, "Co platí o hustotě tělesa, které plave ve vodě?", "je menší než 1 000 kg/m³", ["je větší než 1 000 kg/m³", "je přesně 1 000 kg/m³", "nezáleží na hustotě"], "plave – menší hustota."],
    [5, "Jaká je hustota rtuti přibližně?", "13 600 kg/m³", ["1 000 kg/m³", "7 800 kg/m³", "2 700 kg/m³"], "rtuť – 13,6 g/cm³."],
    [5, "Proč kovová loď plave, i když je železo hustší než voda?", "průměrná hustota trupu je menší než hustota vody", ["železo ve vodě řídne", "voda loď nadnáší jen silou motoru", "lodě jsou z plastu"], "tvar trupu vytlačí hodně vody."],
    [5, "Jaký objem má 2 kg oleje o hustotě 900 kg/m³?", "přibližně 2,2 dm³", ["přibližně 1,8 dm³", "přesně 2 dm³", "přibližně 22 dm³"], "V = 2 : 900 m³ ≈ 2,22 dm³."],
  ],

  "fyz-magnetismus": [
    [1, "Který kov magnet nepřitahuje?", "hliník", ["železo", "nikl", "kobalt"], "hliník není feromagnetický."],
    [1, "Co se stane s kancelářskou sponkou v blízkosti magnetu?", "přitáhne se", ["odpudí se", "zůstane v klidu", "roztaví se"], "železná sponka – přitažení."],
    [1, "Který pól magnetu se označuje písmenem S?", "jižní", ["severní", "střední", "spodní"], "S = Süd – jih."],
    [1, "Kde se v domácnosti setkáš s magnetem?", "v reproduktoru a na dvířkách lednice", ["v žárovce", "v zrcadle", "ve sklenici"], "magnety v běžných věcech."],

    [2, "Co se stane, když magnet rozpůlíme?", "vzniknou dva magnety, každý se dvěma póly", ["vznikne magnet jen s jedním pólem", "magnetismus zmizí", "póly se obrátí"], "monopol neexistuje."],
    [2, "Proč působí magnet i přes list papíru?", "magnetické pole prochází i nemagnetickým materiálem", ["papír zesiluje magnetismus", "papír je feromagnetický", "magnet papír přitahuje"], "pole působí skrz."],
    [2, "Která látka je feromagnetická?", "kobalt", ["měď", "hliník", "zlato"], "Fe, Ni, Co."],

    [3, "Které zařízení vyrábí elektřinu pomocí magnetismu?", "generátor", ["rezistor", "pojistka", "žárovka"], "elektromagnetická indukce."],
    [3, "Proč střelka kompasu neukazuje přesně k zeměpisnému severu?", "magnetický pól Země není totožný se zeměpisným", ["kompas je vždy rozbitý", "Země nemá magnetické pole", "střelka je ze železa"], "magnetická deklinace."],

    [4, "Na čem závisí magnetické pole cívky?", "na velikosti proudu a počtu závitů", ["na barvě drátu", "na délce přívodu", "na tloušťce izolace"], "více závitů a proudu = silnější pole."],
    [4, "Co je jádro elektromagnetu v jeřábu?", "železné jádro, které zesiluje pole cívky", ["plastová trubka", "skleněná tyč", "měděný plech"], "jádro zesiluje magnetismus."],
    [4, "Proč elektromagnet po přerušení proudu přestane držet břemeno?", "magnetické pole zanikne", ["jádro se roztaví", "cívka se odmagnetuje teplem", "proud teče dál"], "bez proudu není pole."],

    [5, "Proč magnetosféra Země chrání život?", "odklání sluneční vítr a nabité částice", ["zahřívá atmosféru", "vyrábí kyslík", "přitahuje vodu"], "magnetické pole – štít."],
    [5, "Co je Curieova teplota?", "teplota, nad níž látka ztratí magnetické vlastnosti", ["teplota tání železa", "teplota varu vody", "teplota, při níž magnet vzniká"], "nad Curieovou teplotou mizí feromagnetismus."],
    [5, "Proč je nutné kalibrovat kompas v letadle?", "ovlivňují ho kovové části a elektrické přístroje", ["v letadle nefunguje magnetismus", "kompas zamrzá", "Země se v letu otáčí"], "rušivá pole v trupu."],
    [5, "Co je diamagnetická látka?", "látka, kterou magnet slabě odpuzuje", ["látka, kterou magnet silně přitahuje", "látka, která magnetismus vytváří", "látka bez elektronů"], "např. měď, voda."],
    [5, "Proč se magnety skladují s přiloženým párem pólů (např. v páru)?", "aby neztratily magnetismus", ["aby se zvětšily", "aby se nezahřály", "aby nevodily proud"], "uzavřený magnetický obvod."],
  ],
} };
