// Doplňky pro zemepis-1-3: řeky a jezera, doprava a práce, naše obec.
// Kurzy obsahují spoustu šablonovitých definic a několik nesmyslných
// formulací („Jak bys popsal rekultivované jezero u Chabařovic?“).
// Doplňuji věcné otázky k českým řekám, dopravě a správě obce.
module.exports = { extra: {
  // ---------------- Řeky a jezera ČR ----------------
  "zem-3-reky-jezera-cr": [
    [1, "Která řeka protéká Prahou?", "Vltava", ["Labe", "Morava", "Odra"], "Vltava je nejdelší česká řeka."],
    [1,"Která z uvedených řek protéká Děčínem?","Labe",["Vltava","Ohře","Morava"],"Labe protéká Děčínem. Z Česka do Německa teče o něco dále u Hřenska."],
    [2, "Co je soutok?", "místo, kde se stékají dvě řeky", ["pramen", "ústí do moře", "jezero"], "Například Labe a Vltava v Mělníku."],
    [2,"Do které řeky se u Mělníka vlévá Vltava?","do Labe",["do Moravy","do Ohře","do Odry"],"U Mělníka se obě řeky spojují. Dále na sever pokračuje tok pod názvem Labe."],
    [3,"Která řeka vzniká na Šumavě soutokem Vydry a Křemelné?","Otava",["Sázava","Berounka","Dyje"],"Otava vzniká u Čeňkovy Pily a pokračuje přes Písek k Vltavě."],
    [3,"Která z těchto řek protéká Českými Budějovicemi i Prahou?","Vltava",["Labe","Morava","Ohře"],"Vltava přitéká od Šumavy do Českých Budějovic, protéká Prahou a u Mělníka ústí do Labe."],
    [4,"Která řeka známá dřívějším rýžováním zlata protéká jihočeským Pískem?","Otava",["Vltava","Labe","Odra"],"Pískem protéká Otava. Ze zlatonosných náplavů této řeky lidé v minulosti získávali zlato."],
    [4,"Která řeka opouští Česko u Hřenska a pokračuje do Německa?","Labe",["Vltava","Ohře","Morava"],"Labe u Hřenska překračuje státní hranici. Dále po proudu na něm leží Drážďany."],
    [5,"Do kterého moře teče Odra?","do Baltského moře",["do Severního moře","do Černého moře","do Středozemního moře"],"Odra teče přes Polsko a odvádí vodu do Baltského moře přes Štětínský záliv."],
    [5,"Do kterého moře se dostane voda z řeky Moravy prostřednictvím Dunaje?","do Černého moře",["do Baltského moře","do Severního moře","do Jaderského moře"],"Morava ústí do Dunaje, ne přímo do moře. Dunaj pokračuje až do Černého moře."],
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
    [1,"Co je v Česku samosprávný kraj?","vyšší územní celek s vlastní samosprávou",["nejmenší správní celek","část obce","městská čtvrť"],"Kraj se stará například o některé silnice a střední školy. V Česku je čtrnáct krajů včetně Prahy."],
    [1,"Kolik krajů má Česká republika?","14",["7","10","20"],"Mezi čtrnáct krajů patří také Praha. Zbylých třináct tvoří vždy více obcí."],
    [1,"Co je v Česku okres?","územní jednotka mezi obcí a krajem",["část obce","kraj","stát"],"Například okres Klatovy zahrnuje více obcí a je součástí Plzeňského kraje."],
    [2,"Jakou roli má hejtman v Česku?","zastupuje kraj navenek",["zastupuje obec","řídí všechny okresy","zastupuje celý stát"],"Hejtman zastupuje kraj navenek a volí ho krajské zastupitelstvo. V Praze plní obdobnou úlohu primátor."],
    [2,"Co patří k úkolům krajského úřadu?","vyřizovat správní záležitosti kraje",["rozhodovat trestní případy","řídit všechny školy v zemi","přijímat zákony pro celé Česko"],"Krajský úřad například plní úkoly, které mu v rámci krajské samosprávy uloží rada kraje."],
    [3,"Které město je krajským městem Jihočeského kraje?","České Budějovice",["Plzeň","Jihlava","Brno"],"Jihočeský kraj má sídlo v Českých Budějovicích. Plzeň, Jihlava a Brno jsou sídly jiných krajů."],
    [3,"Které město je krajským městem Moravskoslezského kraje?","Ostrava",["Opava","Olomouc","Zlín"],"Krajský úřad sídlí v Ostravě. Opava patří do stejného kraje, ale jeho sídlem není."],
    [4,"Co je obec s rozšířenou působností?","obec, jejíž úřad vyřizuje některé věci i pro lidi z okolních obcí",["největší obec v kraji","obec bez úřadu","část města"],"Takový úřad má více úkolů státní správy. Například vyřizuje záležitosti kolem řidičských průkazů."],
    [4,"Co zaznamenává matrika například při významných událostech v rodině?","narození, uzavření manželství a úmrtí",["hodnocení dětí ve škole","ceny domů a bytů","výsledky hlasování v obci"],"Zápis do matriky narození je podkladem pro vydání rodného listu."],
    [5,"K čemu slouží územní plán obce?","určuje možné využití různých ploch v obci",["sestavuje seznam jmen obyvatel","udává roční rozpočet obce","stanovuje ceny zboží v obchodech"],"Ukazuje například plochy pro bydlení a veřejnou zeleň. Není sám o sobě povolením stavby."],
    [5,"Kdo schvaluje rozpočet kraje?","zastupitelstvo kraje",["hejtman sám","vláda ČR","občané v referendu"],"O krajském rozpočtu rozhoduje hlasování krajských zastupitelů, nikoli hejtman sám."],
  ],
} };
