// Doplňky pro nemcina-7-9.cjs – 7. třída: perfekt, modální slovesa,
// akuzativ/dativ a odlučitelná slovesa.
module.exports = { extra: {
  "nj-7-perfekt": [
    [1, "Jaké je Partizip II slovesa spielen?", "gespielt", ["gespilen", "gespieltet", "spielte"], "spielen – gespielt."],
    [1, "Jaké je Partizip II slovesa trinken?", "getrunken", ["getrinkt", "trunk", "getrunkt"], "trinken – getrunken."],
    [1, "Jaké je Partizip II slovesa lernen?", "gelernt", ["gelernen", "lernte", "gelern"], "lernen – gelernt."],

    [2, "Které pomocné sloveso má v perfektu sloveso bleiben?", "sein", ["haben", "werden", "tun"], "bleiben – ist geblieben."],

    [3, "Jaké je Partizip II slovesa schreiben?", "geschrieben", ["geschreibt", "schrieb", "geschreib"], "schreiben – geschrieben."],
    [3, "Jak se řekne „Včera jsem šel do školy“?", "Gestern bin ich in die Schule gegangen.", ["Gestern habe ich in die Schule gegangen.", "Gestern bin ich in die Schule gegeht.", "Gestern ich bin in die Schule gegangen."], "gehen tvoří perfekt se sein."],

    [4, "Jaké je Partizip II slovesa verstehen?", "verstanden", ["geverstanden", "verstand", "verstehte"], "neodlučitelná předpona → bez ge-."],
    [4, "Doplň: Wir ... das Museum besucht.", "haben", ["sind", "hat", "seid"], "besuchen – haben + besucht."],

    [5, "Jaké je Partizip II slovesa anrufen?", "angerufen", ["angeruft", "gerufen an", "geanruft"], "odlučitelná předpona jde před ge-."],
    [5, "Jak se řekne „Vzbudil jsem se v šest hodin“?", "Ich bin um sechs Uhr aufgewacht.", ["Ich habe um sechs Uhr aufgewacht.", "Ich bin um sechs Uhr aufgeweckt.", "Ich war um sechs Uhr aufwachen."], "aufwachen – sein + aufgewacht."],
    [5, "Jak vypadá perfekt u sloves s neodlučitelnou předponou?", "bez předpony ge- (např. verstanden)", ["s ge- na začátku (např. geverstanden)", "s ge- uprostřed (např. verge-standen)", "bez příčestí, jen infinitiv"], "be-, ver-, er- → bez ge-."],
    [5, "Jaké je Partizip II slovesa helfen?", "geholfen", ["gehilft", "half", "geholft"], "helfen – geholfen."],
  ],

  "nj-7-modalverben": [
    [1, "Co znamená können?", "umět, moci", ["muset", "smět", "chtít"], "können – umět/moci."],

    [2, "Doplň: Wir ... heute früh aufstehen. (müssen)", "müssen", ["müsst", "muss", "musst"], "wir müssen."],
    [2, "Doplň: Sie ... nach Hause gehen. (wollen – ona)", "will", ["wollen", "willst", "wollt"], "sie (ona) will."],

    [3, "Doplň: ... ich hier rauchen? (dürfen)", "Darf", ["Dürfe", "Darfst", "Dürfen"], "ich darf."],
    [3, "Jaký tvar má möchten pro du?", "möchtest", ["möchtet", "möchten", "möchte"], "du möchtest."],

    [4, "Jak se v němčině vyjádří „nemuset“?", "nicht müssen", ["nicht dürfen", "nicht können", "nicht wollen"], "nicht müssen = nemuset."],
    [4, "Doplň: Kinder ... nicht allein über die Straße gehen. (dürfen)", "dürfen", ["darf", "dürft", "darfst"], "Kinder – množné číslo."],
    [4, "Na jakém místě stojí plnovýznamové sloveso po modálním?", "na konci věty v infinitivu", ["hned za modálním slovesem", "na začátku věty", "za podmětem v préteritu"], "Ich muss heute arbeiten."],

    [5, "Jak se řekne „Umíš dobře německy?“", "Kannst du gut Deutsch?", ["Kannst du gut Deutsch sprechen können?", "Du kannst gut Deutsch?", "Kann du gut Deutsch?"], "können na 2. místě."],
    [5, "Co znamená Ich kann nicht mehr?", "Už nemůžu.", ["Ještě můžu.", "Nesmím.", "Nechci."], "nicht mehr – už ne."],
    [5, "Která věta je správně? („Nechci jít domů“)", "Ich will nicht nach Hause gehen.", ["Ich will nicht nach Hause gehe.", "Ich will nicht gehen nach Hause.", "Ich nicht will nach Hause gehen."], "infinitiv na konci."],
  ],

  "nj-7-akkusativ-dativ": [
    [1, "Jaký tvar má zájmeno „ich“ ve 4. pádě?", "mich", ["mir", "mein", "ich"], "ich → mich."],
    [1, "Jaký tvar má zájmeno „du“ ve 3. pádě?", "dir", ["dich", "dein", "du"], "du → dir."],

    [2, "Jaký tvar má zájmeno „er“ ve 4. pádě?", "ihn", ["ihm", "sein", "er"], "er → ihn."],

    [3, "Doplň: Ich danke ... Lehrer. (der Lehrer)", "dem", ["den", "der", "des"], "danken + dativ."],
    [3, "Doplň: Er kommt ohne ... Freund. (sein Freund)", "seinen", ["seinem", "seines", "sein"], "ohne + akuzativ."],

    [4, "Doplň: Wir wohnen bei ... Großmutter. (die Großmutter)", "der", ["den", "die", "dem"], "bei + dativ, ženský rod → der."],
    [4, "Které sloveso vyžaduje 4. pád?", "sehen", ["helfen", "danken", "gefallen"], "sehen + akuzativ."],

    [5, "Doplň: Sie hilft ... Nachbarn. (der Nachbar)", "dem", ["den", "der", "des"], "helfen + dativ."],
    [5, "Doplň: Er antwortet ... Lehrerin. (die Lehrerin)", "der", ["die", "den", "dem"], "antworten + dativ."],
    [5, "Jak se řekne „Kupuji dárek pro matku“?", "Ich kaufe ein Geschenk für meine Mutter.", ["Ich kaufe ein Geschenk für meiner Mutter.", "Ich kaufe ein Geschenk meiner Mutter für.", "Ich kaufe ein Geschenk für meine Mutter zu."], "für + akuzativ."],
  ],

  "nj-7-trennbare-verben": [
    [1, "Co znamená einschlafen?", "usnout", ["probudit se", "vstát", "spát"], "ein- + schlafen."],
    [1,"Kamarád se chystá do kina a ptá se tě: „Willst du mitkommen?“ Co tím myslí?","Chceš jít se mnou?",["Chceš už odejít?","Půjdeš tam místo mě?","Počkáš na mě doma?"],"„Mitkommen“ znamená jít s někým. „Willst du mitkommen?“ je pozvání, aby ses přidal."],
    [1, "Co znamená aufmachen?", "otevřít", ["zavřít", "uklidit", "zamknout"], "auf- + machen."],

    [2, "Co znamená zumachen?", "zavřít", ["otevřít", "zamknout", "rozbít"], "zu- + machen."],
    [2, "Jak se řekne „Přijdu v osm hodin“?", "Ich komme um 8 Uhr an.", ["Ich ankomme um 8 Uhr.", "Ich komme an um 8 Uhr.", "Ich komme um 8 Uhr ankommen."], "ankommen – předpona na konci."],
    [2, "Co znamená anfangen?", "začít", ["skončit", "pokračovat", "odložit"], "an- + fangen."],

    [3, "Co znamená aufhören?", "přestat", ["začít", "poslouchat", "vyskočit"], "auf- + hören."],
    [3, "Která předpona NENÍ odlučitelná?", "be-", ["auf-", "an-", "mit-"], "be-, ver-, er- se neodlučují."],

    [4, "Jaké je Partizip II slovesa aufmachen?", "aufgemacht", ["geaufmacht", "aufgemachen", "gemachtauf"], "předpona + ge- + kmen."],
    [4, "Jaké je Partizip II slovesa anrufen?", "angerufen", ["geanruft", "angeruft", "gerufen an"], "an- + ge- + rufen."],
    [4, "Jak se řekne „Zavíráme obchod v šest“?", "Wir machen den Laden um sechs zu.", ["Wir zumachen den Laden um sechs.", "Wir machen zu den Laden um sechs.", "Wir machen den Laden um sechs zumachen."], "zumachen – zu na konci."],

    [5, "Jak se řekne „Musím dnes brzy vstávat“?", "Ich muss heute früh aufstehen.", ["Ich muss heute früh aufstehen gehen.", "Ich aufstehen muss heute früh.", "Ich muss heute früh stehen auf."], "po modálním slovesu infinitiv celý."],
    [5, "Která věta je správně? („Začínám v osm“)", "Ich fange um acht an.", ["Ich anfange um acht.", "Ich fange an um acht.", "Ich fange um acht anfangen."], "an na konci."],
    [5, "Jaké je Partizip II slovesa einschlafen?", "eingeschlafen", ["geeingeschlafen", "eingeschlaft", "geschlafen ein"], "ein- + ge- + schlafen."],
  ],
} };
