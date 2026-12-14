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
    [1,"K čemu slouží dráha na letišti?","ke vzletům a přistáním letadel",["k nakládání lodí","k opravě aut","k prodeji jízdenek"],"Na dráze letadlo při startu nabere rychlost a po dosednutí na ní zpomalí."],
    [1,"Kde si cestující může běžně koupit jízdenku na vlak ještě před cestou?","u pokladny na nádraží nebo v aplikaci dopravce",["v knihovním katalogu","v jídelním lístku","v telefonním seznamu"],"Například v aplikaci Můj vlak zvolíš spoj a jízdenka se dá po zakoupení zobrazit v telefonu."],
    [2, "Co je tramvaj?", "kolejové vozidlo městské dopravy", ["autobus na silnici", "vlak mezi městy", "loď"], "Tramvaje jezdí po kolejích v ulicích."],
    [2,"Jak funguje kyvadlová doprava mezi nádražím a výstavištěm?","pravidelné spojení tam a zpět",["doprava zdarma","noční doprava","doprava po vodě"],"Autobus se opakovaně vrací mezi dvěma místy. Název neříká, kolik stojí jízdenka."],
    [3,"Kterou činnost může vykonávat celník například na mezinárodním letišti?","kontrolovat dovážené zboží",["řídit elektrický vlak","prodávat jízdenky na tramvaj","opravovat vozovku"],"Celník kontroluje, zda přepravované zboží splňuje celní pravidla. Není potřeba, aby pracoval přímo na hranici."],
    [3,"Co je železniční nádraží?","místo s kolejemi a nástupišti pro příjezd a odjezd vlaků",["místo pro letadla","přístav pro lodě","zastávka tramvají"],"Na železničním nádraží cestující vyhledají svůj vlak a příslušné nástupiště."],
    [4,"Která situace je příkladem nákladní dopravy?","vlak převáží dřevo na pilu",["autobus veze žáky do školy","tramvaj veze lidi do práce","metro veze diváky na zápas"],"Nákladní doprava přepravuje věci nebo materiál. Ve třech dalších situacích je účelem přeprava lidí."],
    [5, "Co je železniční přejezd se závorami?", "místo, kde silnici křižuje trať, chráněné závorami", ["zastávka autobusu", "nádraží", "tunel"], "Závory chrání před vlakem."],
    [5,"Jakou výhodu může mít přeprava kontejneru vlakem na dlouhém úseku a autem jen na začátku a konci cesty?","méně kilometrů ujetých kamiony po silnicích",["zaručené doručení do hodiny","přeprava vždy zdarma","úplné odstranění všech nákladů"],"Když se většina trasy uskuteční po kolejích, nákladní auta mohou obsloužit jen kratší cestu k nádraží a od něj."],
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
