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

    [3,"Doplň tvar slovesa „dürfen“ v přítomném čase oznamovacího způsobu: „… ich hier rauchen?“","Darf",["Dürfe","Darfst","Dürfen"],"V 1. osobě jednotného čísla má „dürfen“ tvar „darf“. V této otázce je před zájmenem „ich“."],
    [3, "Jaký tvar má möchten pro du?", "möchtest", ["möchtet", "möchten", "möchte"], "du möchtest."],

    [4, "Jak se v němčině vyjádří „nemuset“?", "nicht müssen", ["nicht dürfen", "nicht können", "nicht wollen"], "nicht müssen = nemuset."],
    [4, "Doplň: Kinder ... nicht allein über die Straße gehen. (dürfen)", "dürfen", ["darf", "dürft", "darfst"], "Kinder – množné číslo."],
    [4,"Kam v jednoduché hlavní větě „Paul kann sehr gut …“ doplníš sloveso schwimmen a v jakém tvaru?","na konci věty v infinitivu",["hned za modálním slovesem","na začátku věty","za podmětem v préteritu"],"Modální sloveso je časované. Plnovýznamové sloveso schwimmen stojí v této větě v infinitivu na konci."],

    [5,"Přelož „Umíš dobře německy?“ jako běžnou zjišťovací otázku začínající slovesem.","Kannst du gut Deutsch?",["Könnt ihr gut Deutsch?","Du kannst gut Deutsch?","Kann du gut Deutsch?"],"V běžné zjišťovací otázce stojí určité sloveso na začátku. Pro „du“ má „können“ tvar „kannst“."],
    [5, "Co znamená Ich kann nicht mehr?", "Už nemůžu.", ["Ještě můžu.", "Nesmím.", "Nechci."], "nicht mehr – už ne."],
    [5,"Jak řekneš „Nechci jít domů“ s infinitivem na konci hlavní věty?","Ich will nicht nach Hause gehen.",["Ich will nicht nach Hause gehe.","Ich will nicht gehen nach Hause.","Ich nicht will nach Hause gehen."],"Po „ich“ patří časované „will“. Infinitiv „gehen“ v požadovaném slovosledu uzavírá větu: „Ich will nicht nach Hause gehen.“"],
  ],

  "nj-7-akkusativ-dativ": [
    [1, "Jaký tvar má zájmeno „ich“ ve 4. pádě?", "mich", ["mir", "mein", "ich"], "ich → mich."],
    [1, "Jaký tvar má zájmeno „du“ ve 3. pádě?", "dir", ["dich", "dein", "du"], "du → dir."],

    [2, "Jaký tvar má zájmeno „er“ ve 4. pádě?", "ihn", ["ihm", "sein", "er"], "er → ihn."],

    [3, "Doplň: Ich danke ... Lehrer. (der Lehrer)", "dem", ["den", "der", "des"], "danken + dativ."],
    [3, "Doplň: Er kommt ohne ... Freund. (sein Freund)", "seinen", ["seinem", "seines", "sein"], "ohne + akuzativ."],

    [4, "Doplň: Wir wohnen bei ... Großmutter. (die Großmutter)", "der", ["den", "die", "dem"], "bei + dativ, ženský rod → der."],
    [4, "Které sloveso vyžaduje 4. pád?", "sehen", ["helfen", "danken", "gefallen"], "sehen + akuzativ."],

    [5,"Pomáhá jednomu sousedovi. Doplň člen: „Sie hilft … Nachbarn.“","dem",["den","der","des"],"Helfen se pojí s dativem. S jedním sousedem jde o dem Nachbarn. Den Nachbarn by označovalo víc sousedů."],
    [5, "Doplň: Er antwortet ... Lehrerin. (die Lehrerin)", "der", ["die", "den", "dem"], "antworten + dativ."],
    [5, "Jak se řekne „Kupuji dárek pro matku“?", "Ich kaufe ein Geschenk für meine Mutter.", ["Ich kaufe ein Geschenk für meiner Mutter.", "Ich kaufe ein Geschenk meiner Mutter für.", "Ich kaufe ein Geschenk für meine Mutter zu."], "für + akuzativ."],
  ],

  "nj-7-trennbare-verben": [
    [1, "Co znamená einschlafen?", "usnout", ["probudit se", "vstát", "spát"], "ein- + schlafen."],
    [1,"Kamarád se chystá do kina a ptá se tě: „Willst du mitkommen?“ Co tím myslí?","Chceš jít se mnou?",["Chceš už odejít?","Půjdeš tam místo mě?","Počkáš na mě doma?"],"„Mitkommen“ znamená jít s někým. „Willst du mitkommen?“ je pozvání, aby ses přidal."],
    [1, "Co znamená aufmachen?", "otevřít", ["zavřít", "uklidit", "zamknout"], "auf- + machen."],

    [2, "Co znamená zumachen?", "zavřít", ["otevřít", "zamknout", "rozbít"], "zu- + machen."],
    [2,"Jak vyjádříš „Přijdu v osm hodin“ pomocí ankommen s oddělenou předponou na konci věty?","Ich komme um 8 Uhr an.",["Ich ankomme um 8 Uhr.","Ich komme an um 8 Uhr.","Ich komme um 8 Uhr ankommen."],"V hlavní větě se ankommen rozdělí na komme a an. Časový údaj um 8 Uhr zde patří před an."],
    [2, "Co znamená anfangen?", "začít", ["skončit", "pokračovat", "odložit"], "an- + fangen."],

    [3, "Co znamená aufhören?", "přestat", ["začít", "poslouchat", "vyskočit"], "auf- + hören."],
    [3, "Která předpona NENÍ odlučitelná?", "be-", ["auf-", "an-", "mit-"], "be-, ver-, er- se neodlučují."],

    [4,"Jaké je Partizip II slovesa aufmachen?","aufgemacht",["geaufmacht","aufgemachen","gemachtauf"],"U odlučitelného slovesa aufmachen vložíme ge- za předponu auf- a ke kmeni mach- přidáme -t: aufgemacht."],
    [4, "Jaké je Partizip II slovesa anrufen?", "angerufen", ["geanruft", "angeruft", "gerufen an"], "an- + ge- + rufen."],
    [4,"Přelož „Zavíráme obchod v šest“ se slovesem zumachen. Odlučitelnou předponu umísti na konec věty.","Wir machen den Laden um sechs zu.",["Wir zumachen den Laden um sechs.","Wir machen zu den Laden um sechs.","Wir machen den Laden um sechs zumachen."],"V této hlavní větě v přítomném čase oddělíme předponu slovesa zumachen: „wir machen … zu“."],

    [5, "Jak se řekne „Musím dnes brzy vstávat“?", "Ich muss heute früh aufstehen.", ["Ich muss heute früh aufstehen gehen.", "Ich aufstehen muss heute früh.", "Ich muss heute früh stehen auf."], "po modálním slovesu infinitiv celý."],
    [5,"Kterým běžným slovosledem s odlučitelnou předponou na konci vyjádříš „Začínám v osm“?","Ich fange um acht an.",["Ich anfange um acht.","Ich fangen um acht an.","Ich fange um acht anfangen."],"Anfangen se rozdělí na fange a předponu an: Ich fange um acht an."],
    [5, "Jaké je Partizip II slovesa einschlafen?", "eingeschlafen", ["geeingeschlafen", "eingeschlaft", "geschlafen ein"], "ein- + ge- + schlafen."],
  ],
} };
