// Doplňky pro zemepis-1-3: řeky a jezera, doprava a práce, naše obec.
// Kurzy obsahují spoustu šablonovitých definic a několik nesmyslných
// formulací („Jak bys popsal rekultivované jezero u Chabařovic?“).
// Doplňuji věcné otázky k českým řekám, dopravě a správě obce.
module.exports = { extra: {
  // ---------------- Řeky a jezera ČR ----------------
  "zem-3-reky-jezera-cr": [
    [1, "Která řeka protéká Prahou?", "Vltava", ["Labe", "Morava", "Odra"], "Vltava je nejdelší česká řeka."],
    [1, "Která řeka protéká Děčínem?", "Labe", ["Vltava", "Ohře", "Morava"], "Labe opouští ČR u Děčína."],
    [2, "Co je soutok?", "místo, kde se stékají dvě řeky", ["pramen", "ústí do moře", "jezero"], "Například Labe a Vltava v Mělníku."],
    [2, "Která řeka protéká Mělníkem?", "Labe (a vlévá se do něj Vltava)", ["Morava", "Ohře", "Odra"], "Soutok Vltavy a Labe."],
    [3, "Která řeka pramení na Šumavě a teče do Vltavy?", "Otava", ["Sázava", "Berounka", "Dyje"], "Otava od soutoku Vydry a Křemelné."],
    [3, "Která řeka protéká Českými Budějovicemi?", "Vltava", ["Labe", "Morava", "Ohře"], "Vltava protéká i Prahou."],
    [4, "Které české řece se říká „zlatá řeka“?", "Vltava", ["Labe", "Morava", "Odra"], "Historická přezdívka."],
    [4, "Která řeka tvoří státní hranici s Německem na severozápadě?", "Labe", ["Vltava", "Ohře", "Morava"], "Od Hřenska."],
    [5, "Do kterého moře teče Odra?", "do Baltského moře", ["do Severního moře", "do Černého moře", "do Středozemního moře"], "Odra ústí u Štětína."],
    [5, "Do kterého moře teče Morava?", "do Černého moře (přes Dunaj)", ["do Baltského moře", "do Severního moře", "do Jaderského moře"], "Morava → Dunaj → Černé moře."],
  ],

  // ---------------- Doprava a práce lidí ----------------
  "zem-3-doprava-prace": [
    [1, "Kdo řídí autobus?", "řidič", ["pilot", "strojvedoucí", "kapitán"], "Autobus vede řidič."],
    [1, "Na co slouží letiště?", "k přistávání a odletu letadel", ["k nakládání lodí", "k opravě aut", "k prodeji jízdenek"], "Letadla startují a přistávají."],
    [1, "Kde se kupují jízdenky na vlak?", "na nádraží nebo v aplikaci", ["v knihovně", "v lékárně", "na poště"], "Jízdenka opravňuje k jízdě."],
    [2, "Co je tramvaj?", "kolejové vozidlo městské dopravy", ["autobus na silnici", "vlak mezi městy", "loď"], "Tramvaje jezdí po kolejích v ulicích."],
    [2, "Co je kyvadlová doprava?", "pravidelné spojení tam a zpět", ["doprava zdarma", "noční doprava", "doprava po vodě"], "Autobus jezdí tam a zpět."],
    [3, "Co dělá celník?", "kontroluje zboží na hranicích", ["řídí vlak", "prodává jízdenky", "opravuje silnice"], "Clo a hraniční kontrola."],
    [3, "Co je nádraží?", "místo, kde zastavují vlaky", ["místo pro letadla", "přístav pro lodě", "zastávka tramvají"], "Vlaky odjíždějí z nádraží."],
    [4, "Co znamená nákladní doprava?", "přeprava zboží", ["přeprava lidí", "přeprava hudebních nástrojů", "přeprava zvířat do zoo"], "Náklad = zboží."],
    [5, "Co je železniční přejezd se závorami?", "místo, kde silnici křižuje trať, chráněné závorami", ["zastávka autobusu", "nádraží", "tunel"], "Závory chrání před vlakem."],
    [5, "Proč je výhodná kombinovaná doprava (kamion + vlak)?", "šetří silnice i emise na dlouhých trasách", ["je vždy nejrychlejší", "je vždy zdarma", "neopotřebovává pneumatiky"], "Zboží jde po železnici."],
  ],

  // ---------------- Naše obec a region ----------------
  "zem-3-nase-obec": [
    [1, "Co je kraj?", "vyšší územní celek složený z okresů", ["nejmenší správní celek", "část obce", "městská čtvrť"], "V ČR je 14 krajů."],
    [1, "Kolik krajů má Česká republika?", "14", ["7", "10", "20"], "Včetně Prahy."],
    [1, "Co je okres?", "správní celek mezi obcí a krajem", ["část obce", "kraj", "stát"], "Okresy mají okresní město."],
    [2, "Co je hejtman?", "vede kraj", ["vede obec", "vede okres", "vede stát"], "Hejtmana volí zastupitelstvo kraje."],
    [2, "Co je krajský úřad?", "úřad, který spravuje kraj", ["úřad obce", "pošta", "soud"], "Sídlí v krajském městě."],
    [3, "Které město je krajským městem Jihočeského kraje?", "České Budějovice", ["Plzeň", "Jihlava", "Brno"], "Jihočeský kraj."],
    [3, "Které město je krajským městem Moravskoslezského kraje?", "Ostrava", ["Opava", "Olomouc", "Zlín"], "Ostrava."],
    [4, "Co je obec s rozšířenou působností?", "obec, která vyřizuje i záležitosti okolních obcí", ["největší obec v kraji", "obec bez úřadu", "část města"], "Pověřený obecní úřad."],
    [4, "Co je matrika na obecním úřadě?", "evidence narození, sňatků a úmrtí", ["seznam obyvatel", "kniha hlasování", "seznam budov"], "Matrika vede záznamy."],
    [5, "Co je územní plán obce?", "dokument, který určuje, kde se smí stavět", ["seznam ulic", "rozpočet obce", "seznam památek"], "Určuje rozvoj obce."],
    [5, "Kdo schvaluje rozpočet kraje?", "zastupitelstvo kraje", ["hejtman sám", "vláda ČR", "občané v referendu"], "Zastupitelé rozhodují."],
  ],
} };
