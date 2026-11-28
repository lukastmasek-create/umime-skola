// Čeština a cizí jazyky: poslední chybějící kurzy.
// U jazykových kurzů jde o gramatiku (slovíčka si bere generátor z obsahu).
"use strict";
const { compose } = require("./_compose.cjs");
const G = require("./_gen.cjs");

const B = {};

// ======================= ČEŠTINA =======================
B["cjp-autori-a-dila"] = ({ avoid = [] } = {}) => compose([
  ...G.records(
    [
      ["Karel Jaromír Erben", "Kytice"],
      ["Božena Němcová", "Babička"],
      ["Karel Hynek Mácha", "Máj"],
      ["Jan Neruda", "Povídky malostranské"],
      ["Alois Jirásek", "Staré pověsti české"],
      ["Karel Čapek", "R.U.R."],
      ["Jaroslav Hašek", "Osudy dobrého vojáka Švejka"],
      ["Astrid Lindgrenová", "Děti z Bullerbynu"],
      ["Jules Verne", "Cesta kolem světa za 80 dní"],
      ["Mark Twain", "Dobrodružství Toma Sawyera"],
      ["Hans Christian Andersen", "Ošklivé káčátko"],
      ["Antoine de Saint-Exupéry", "Malý princ"],
      ["J. K. Rowlingová", "Harry Potter"],
      ["J. R. R. Tolkien", "Hobit"],
      ["William Shakespeare", "Romeo a Julie"],
    ],
    3
  ),
  ...G.feature(
    [
      ["Kytice", "sbírka balad Karla Jaromíra Erbena"],
      ["Babička", "dílo Boženy Němcové"],
      ["Máj", "báseň Karla Hynka Máchy"],
      ["R.U.R.", "drama Karla Čapka"],
      ["Malý princ", "kniha Antoine de Saint-Exupéryho"],
      ["Harry Potter", "knihy J. K. Rowlingové"],
    ],
    0
  ),
], { avoid, seed: 11001 });

B["cjp-cteni-s-porozumenim"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(
    [
      ["čtení s porozuměním", "dovednost rozumět textu"],
      ["hlavní myšlenka", "ústřední sdělení textu"],
      ["odstavec", "část textu s jednou myšlenkou"],
      ["nadpis", "název textu"],
      ["osnova", "struktura textu"],
      ["vypravěč", "ten, kdo text vypráví"],
      ["postava", "účastník příběhu"],
      ["závěr textu", "poslední část textu"],
      ["klíčová informace", "důležitý údaj v textu"],
      ["vyhledávání", "hledání údajů v textu"],
    ],
    0
  ),
  ...G.records(
    [
      ["hlavní myšlenka", "o čem text je"], ["nadpis", "název textu"],
      ["osnova", "struktura textu"], ["odstavec", "část s jednou myšlenkou"],
    ],
    3
  ),
], { avoid, seed: 11011 });

B["cjp-velka-pismena"] = ({ avoid = [] } = {}) => compose([
  ...G.fillIn(
    [
      ["Napsal jsem dopis do _rahy.", "Prahy", "Názvy měst velkým písmenem."],
      ["Vracíme se z _rna.", "Brna", "Názvy měst velkým písmenem."],
      ["Učíme se o _ltavě.", "Vltavě", "Názvy řek velkým písmenem."],
      ["Jeli jsme na _něžku.", "Sněžku", "Názvy hor velkým písmenem."],
      ["Oslavujeme _ánoce.", "Vánoce", "Názvy svátků velkým písmenem."],
      ["Ve čtvrtek je _tědrý den.", "Štědrý", "Názvy svátků velkým písmenem."],
      ["Mluvíme _esky.", "česky", "Názvy jazyků malým písmenem."],
      ["Bydlím v _esku.", "Česku", "Názvy států velkým písmenem."],
      ["Přišel k nám _etr.", "Petr", "Jména osob velkým písmenem."],
      ["Náš pes se jmenuje _rex.", "Rex", "Jména zvířat velkým písmenem."],
      ["Procházeli jsme se po _alostranském náměstí.", "Malostranském", "Názvy náměstí velkým písmenem."],
      ["Vracíme se z _umavy.", "Šumavy", "Názvy pohoří velkým písmenem."],
      ["Pojedeme do _lzně.", "Plzně", "Názvy měst velkým písmenem."],
      ["Četli jsme o _oravě.", "Moravě", "Názvy řek velkým písmenem."],
      ["Navštívili jsme _rkonoše.", "Krkonoše", "Názvy pohoří velkým písmenem."],
      ["Učitelka _ovaková přišla pozdě.", "Nováková", "Příjmení velkým písmenem."],
      ["Na podzim slavíme _atýna.", "Matýna", "Vlastní jméno velkým písmenem."],
      ["Jedeme do _stravy.", "Ostravy", "Názvy měst velkým písmenem."],
      ["Mluvíme o _ovém roce.", "Novém", "Názvy svátků velkým písmenem."],
      ["Zastavili jsme se v _ardubicích.", "Pardubicích", "Názvy měst velkým písmenem."],
      ["Koupili jsme dárek k _ánocům.", "Vánocům", "Názvy svátků velkým písmenem."],
    ],
    0
  ),
], { avoid, seed: 11021 });

// ======================= NĚMČINA =======================
// slovíčka si generátor bere z obsahu kurzu; banka dodává gramatiku
B["nj-rodina-a-domov"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(
    [
      ["die Mutter", "matka"],
      ["der Vater", "otec"],
      ["die Schwester", "sestra"],
      ["der Bruder", "bratr"],
      ["die Großmutter", "babička"],
      ["der Großvater", "dědeček"],
      ["das Haus", "dům"],
      ["die Wohnung", "byt"],
      ["das Zimmer", "pokoj"],
      ["die Küche", "kuchyně"],
      ["das Badezimmer", "koupelna"],
      ["der Garten", "zahrada"],
      ["die Familie", "rodina"],
      ["das Kind", "dítě"],
      ["der Sohn", "syn"],
      ["die Tochter", "dcera"],
      ["der Tisch", "stůl"],
      ["der Stuhl", "židle"],
      ["das Bett", "postel"],
      ["das Fenster", "okno"],
      ["die Tür", "dveře"],
    ],
    0
  ),
  ...G.records(
    [
      ["die Mutter", "matka"], ["das Haus", "dům"],
      ["die Küche", "kuchyně"], ["das Fenster", "okno"],
    ],
    3
  ),
], { avoid, seed: 11101 });

B["nj-sein-haben"] = ({ avoid = [] } = {}) => compose([
  ...G.fillIn(
    [
      ["Ich _ Anna.", "bin", "sein: ich bin."],
      ["Du _ mein Freund.", "bist", "sein: du bist."],
      ["Er _ Lehrer.", "ist", "sein: er ist."],
      ["Wir _ zu Hause.", "sind", "sein: wir sind."],
      ["Ihr _ Schüler.", "seid", "sein: ihr seid."],
      ["Sie _ in der Schule.", "sind", "sein: sie sind."],
      ["Ich _ einen Hund.", "habe", "haben: ich habe."],
      ["Du _ ein Buch.", "hast", "haben: du hast."],
      ["Er _ ein Auto.", "hat", "haben: er hat."],
      ["Wir _ Zeit.", "haben", "haben: wir haben."],
      ["Ihr _ Hunger.", "habt", "haben: ihr habt."],
      ["Sie _ ein Haus.", "haben", "haben: sie haben."],
      ["Das _ mein Bruder.", "ist", "sein: das ist."],
      ["Ich _ zwölf Jahre alt.", "bin", "sein: ich bin."],
      ["Wo _ du?", "bist", "sein: wo bist du."],
      ["Wir _ drei Kinder.", "haben", "haben: wir haben."],
      ["_ du Musik?", "Hast", "otázka: hast du."],
      ["_ er dein Bruder?", "Ist", "otázka: ist er."],
      ["Sie _ eine Schwester.", "hat", "haben: sie hat."],
      ["Meine Eltern _ ein Haus.", "haben", "haben: sie haben."],
    ],
    0
  ),
], { avoid, seed: 11111 });

B["nj-koennen-moechten"] = ({ avoid = [] } = {}) => compose([
  ...G.fillIn(
    [
      ["Ich _ gut Deutsch sprechen.", "kann", "können: ich kann."],
      ["Du _ schwimmen.", "kannst", "können: du kannst."],
      ["Er _ Klavier spielen.", "kann", "können: er kann."],
      ["Wir _ gut kochen.", "können", "können: wir können."],
      ["Ihr _ tanzen.", "könnt", "können: ihr könnt."],
      ["Ich _ einen Kaffee.", "möchte", "möchten: ich möchte."],
      ["Du _ ein Eis?", "möchtest", "möchten: du möchtest."],
      ["Er _ nach Hause gehen.", "möchte", "möchten: er möchte."],
      ["Wir _ essen gehen.", "möchten", "möchten: wir möchten."],
      ["_ du mir helfen?", "Kannst", "können: kannst du."],
      ["_ Sie mir helfen?", "Können", "können: formálně."],
      ["Ich _ nicht kommen.", "kann", "können: ich kann nicht."],
      ["Sie _ sehr gut singen.", "kann", "können: sie kann."],
      ["_ ihr das machen?", "Könnt", "können: könnt ihr."],
      ["Ich _ bitte die Speisekarte.", "möchte", "möchten: ich möchte."],
      ["Wir _ nach Berlin fahren.", "möchten", "möchten: wir möchten."],
      ["Er _ nicht schlafen.", "kann", "können: er kann nicht."],
      ["_ ich Ihnen helfen?", "Kann", "können: kann ich."],
      ["Sie _ ein Buch lesen.", "kann", "können: sie kann."],
      ["Das _ ich nicht verstehen.", "kann", "können: ich kann."],
    ],
    0
  ),
], { avoid, seed: 11121 });

B["nj-artikel-nomen"] = ({ avoid = [] } = {}) => compose([
  ...G.fillIn(
    [
      ["_ Mann ist alt.", "Der", "mužský rod – der."],
      ["_ Frau ist Ärztin.", "Die", "ženský rod – die."],
      ["_ Kind spielt im Garten.", "Das", "střední rod – das."],
      ["Ich kaufe _ Hund.", "einen", "4. pád mužský – einen."],
      ["Ich sehe _ Frau.", "eine", "4. pád ženský – eine."],
      ["Ich lese _ Buch.", "ein", "4. pád střední – ein."],
      ["_ Tisch ist groß.", "Der", "mužský rod – der."],
      ["_ Schule ist neu.", "Die", "ženský rod – die."],
      ["_ Haus ist schön.", "Das", "střední rod – das."],
      ["_ Bruder heißt Tom.", "Der", "mužský rod – der."],
      ["_ Schwester ist klein.", "Die", "ženský rod – die."],
      ["_ Fenster ist offen.", "Das", "střední rod – das."],
      ["Ich habe _ Bruder.", "einen", "4. pád mužský – einen."],
      ["Sie hat _ Schwester.", "eine", "4. pád ženský – eine."],
      ["Er hat _ Auto.", "ein", "4. pád střední – ein."],
      ["_ Lehrer kommt.", "Der", "mužský rod – der."],
      ["_ Wohnung ist alt.", "Die", "ženský rod – die."],
      ["_ Zimmer ist leer.", "Das", "střední rod – das."],
      ["Ich trinke _ Kaffee.", "einen", "4. pád mužský – einen."],
      ["Wir haben _ Haus.", "ein", "4. pád střední – ein."],
    ],
    0
  ),
], { avoid, seed: 11131 });

B["nj-verben-praesens"] = ({ avoid = [] } = {}) => compose([
  ...G.fillIn(
    [
      ["Ich _ Deutsch. (lernen)", "lerne", "lernen: ich lerne."],
      ["Du _ gern. (singen)", "singst", "singen: du singst."],
      ["Er _ Fußball. (spielen)", "spielt", "spielen: er spielt."],
      ["Wir _ nach Hause. (gehen)", "gehen", "gehen: wir gehen."],
      ["Ihr _ sehr gut. (kochen)", "kocht", "kochen: ihr kocht."],
      ["Sie _ in Berlin. (wohnen)", "wohnen", "wohnen: sie wohnen."],
      ["Ich _ einen Brief. (schreiben)", "schreibe", "schreiben: ich schreibe."],
      ["Du _ ein Buch. (lesen)", "liest", "lesen: du liest."],
      ["Er _ schnell. (fahren)", "fährt", "fahren: er fährt."],
      ["Wir _ Sport. (treiben)", "treiben", "treiben: wir treiben."],
      ["Ich _ gern Musik. (hören)", "höre", "hören: ich höre."],
      ["Sie _ in der Schule. (arbeiten)", "arbeitet", "je jednoslovný tvar – sie arbeitet."],
      ["Ich _ mein Zimmer. (aufräumen)", "räume auf", "odlučitelná předpona."],
      ["Du _ das Fenster. (aufmachen)", "machst auf", "odlučitelná předpona."],
      ["Er _ um 7 Uhr. (aufstehen)", "steht auf", "odlučitelná předpona."],
      ["Wir _ am Abend fern. (fernsehen)", "sehen fern", "odlučitelná předpona."],
      ["Ich _ gut. (schwimmen)", "schwimme", "schwimmen: ich schwimme."],
      ["Ihr _ nach Prag. (fahren)", "fahrt", "fahren: ihr fahrt."],
      ["Du _ gut. (sprechen)", "sprichst", "sprechen: du sprichst."],
      ["Er _ viel. (essen)", "isst", "essen: er isst."],
    ],
    0
  ),
], { avoid, seed: 11141 });

B["nj-7-perfekt"] = ({ avoid = [] } = {}) => compose([
  ...G.fillIn(
    [
      ["Ich _ einen Film gesehen.", "habe", "perfekt: habe + příčestí."],
      ["Du _ nach Hause gegangen.", "bist", "pohyb: sein → bist."],
      ["Er _ ein Buch gelesen.", "hat", "haben: er hat."],
      ["Wir _ Sport gemacht.", "haben", "haben: wir haben."],
      ["Ihr _ nach Berlin gefahren.", "seid", "pohyb: sein → seid."],
      ["Sie _ Kaffee getrunken.", "haben", "haben: sie haben."],
      ["Ich bin nach Hause _. (gehen)", "gegangen", "gehen → gegangen."],
      ["Er hat ein Buch _. (lesen)", "gelesen", "lesen → gelesen."],
      ["Wir haben Kaffee _. (trinken)", "getrunken", "trinken → getrunken."],
      ["Sie ist in Berlin _. (bleiben)", "geblieben", "bleiben → geblieben."],
      ["Ich habe die Hausaufgabe _. (machen)", "gemacht", "machen → gemacht."],
      ["Er hat Fußball _. (spielen)", "gespielt", "spielen → gespielt."],
      ["Ich bin früh _. (aufstehen)", "aufgestanden", "odlučitelná předpona."],
      ["Sie hat Musik _. (hören)", "gehört", "hören → gehört."],
      ["Wir sind nach Prag _. (fahren)", "gefahren", "fahren → gefahren."],
      ["Ich habe nichts _. (essen)", "gegessen", "essen → gegessen."],
      ["Er hat mir _. (helfen)", "geholfen", "helfen → geholfen."],
      ["Ich habe das _. (verstehen)", "verstanden", "verstehen → verstanden."],
      ["Sie hat mich _. (anrufen)", "angerufen", "anrufen → angerufen."],
      ["Wir haben lange _. (schlafen)", "geschlafen", "schlafen → geschlafen."],
    ],
    0
  ),
], { avoid, seed: 11151 });

B["nj-7-akkusativ-dativ"] = ({ avoid = [] } = {}) => compose([
  ...G.fillIn(
    [
      ["Ich kaufe _ Hund. (der)", "einen", "4. pád mužský – einen."],
      ["Ich kaufe _ Katze. (die)", "eine", "4. pád ženský – eine."],
      ["Ich kaufe _ Auto. (das)", "ein", "4. pád střední – ein."],
      ["Das ist _ Buch. (das, 4. pád)", "ein", "4. pád střední – ein."],
      ["Ich sehe _ Mann. (der)", "einen", "4. pád mužský – einen."],
      ["Ich helfe _ Bruder. (der, 3. pád)", "dem", "3. pád mužský – dem."],
      ["Ich helfe _ Frau. (die, 3. pád)", "der", "3. pád ženský – der."],
      ["Ich helfe _ Kind. (das, 3. pád)", "dem", "3. pád střední – dem."],
      ["Ich danke _ Lehrerin. (die, 3. pád)", "der", "3. pád ženský – der."],
      ["Ich gebe _ Kind ein Buch. (das, 3. pád)", "dem", "3. pád střední – dem."],
      ["Wir spielen mit _ Kindern. (die, 3. pád)", "den", "3. pád množné číslo – den."],
      ["Ich fahre zu _ Schule. (die, 3. pád)", "der", "3. pád ženský – der."],
      ["Ich gehe durch _ Park. (der, 4. pád)", "den", "4. pád mužský – den."],
      ["Ich wohne in _ Haus. (das, 3. pád)", "dem", "3. pád střední – dem."],
      ["Das Geschenk ist für _ Mutter. (die, 4. pád)", "die", "4. pád ženský – die."],
      ["Ich sehe _ Kinder. (die, 4. pád)", "die", "4. pád množné číslo – die."],
      ["Ich antworte _ Lehrer. (der, 3. pád)", "dem", "3. pád mužský – dem."],
      ["Wir spielen ohne _ Ball. (der, 4. pád)", "den", "4. pád mužský – den."],
      ["Ich gehe zu _ Arzt. (der, 3. pád)", "dem", "3. pád mužský – dem."],
      ["Sie wartet auf _ Bus. (der, 4. pád)", "den", "4. pád mužský – den."],
      ["Ich frage _ Lehrer. (der, 4. pád)", "den", "4. pád mužský – den."],
      ["Ich kaufe _ Mutter Blumen. (die, 3. pád)", "der", "3. pád ženský – der."],
      ["Wir danken _ Eltern. (die, 3. pád)", "den", "3. pád množné číslo – den."],
      ["Ich sehe _ Haus. (das, 4. pád)", "das", "4. pád střední – das."],
      ["Ich gehe zu _ Bahnhof. (der, 3. pád)", "dem", "3. pád mužský – dem."],
      ["Sie kommt aus _ Schweiz. (die, 3. pád)", "der", "3. pád ženský – der."],
      ["Ich gehe mit _ Freund. (der, 3. pád)", "dem", "3. pád mužský – dem."],
      ["Wir wohnen bei _ Großmutter. (die, 3. pád)", "der", "3. pád ženský – der."],
      ["Ich lese _ Zeitung. (die, 4. pád)", "die", "4. pád ženský – die."],
      ["Ohne _ Wasser geht es nicht. (das, 4. pád)", "das", "4. pád střední – das."],
    ],
    0
  ),
], { avoid, seed: 11161 });

B["nj-7-trennbare-verben"] = ({ avoid = [] } = {}) => compose([
  ...G.fillIn(
    [
      ["Ich stehe um sieben Uhr _.", "auf", "aufstehen – předpona na konci."],
      ["Er steht um sechs Uhr _.", "auf", "aufstehen – předpona na konci."],
      ["Ich mache das Fenster _.", "auf", "aufmachen – předpona na konci."],
      ["Sie macht die Tür _.", "zu", "zumachen – předpona na konci."],
      ["Wir sehen am Abend _.", "fern", "fernsehen – předpona na konci."],
      ["Ich rufe dich später _.", "an", "anrufen – předpona na konci."],
      ["Er kommt um acht Uhr _.", "an", "ankommen – předpona na konci."],
      ["Ich räume mein Zimmer _.", "auf", "aufräumen – předpona na konci."],
      ["Wir gehen am Abend _.", "aus", "ausgehen – předpona na konci."],
      ["Sie kauft im Supermarkt _.", "ein", "einkaufen – předpona na konci."],
      ["Ich fange um neun Uhr _.", "an", "anfangen – předpona na konci."],
      ["Der Zug fährt um 8 _.", "ab", "abfahren – předpona na konci."],
      ["Ich lade dich _.", "ein", "einladen – předpona na konci."],
      ["Er macht das Licht _.", "an", "anmachen – předpona na konci."],
      ["Sie macht das Licht _.", "aus", "ausmachen – předpona na konci."],
      ["Ich nehme das Buch mit _.", "mit", "mitnehmen – předpona na konci."],
      ["Er gibt die Arbeit _.", "ab", "abgeben – předpona na konci."],
      ["Wir bleiben zu Hause _.", "zurück", "zurückbleiben – předpona na konci."],
      ["Ich höre dem Lehrer _.", "zu", "zuhören – předpona na konci."],
      ["Sie kommt zu spät _.", "an", "ankommen – předpona na konci."],
    ],
    0
  ),
], { avoid, seed: 11171 });

B["nj-8-praeteritum"] = ({ avoid = [] } = {}) => compose([
  ...G.fillIn(
    [
      ["Ich _ nach Hause. (gehen)", "ging", "gehen → ging."],
      ["Du _ einen Brief. (schreiben)", "schriebst", "schreiben → schriebst."],
      ["Er _ ein Buch. (lesen)", "las", "lesen → las."],
      ["Wir _ in Berlin. (sein)", "waren", "sein → waren."],
      ["Ihr _ viel. (trinken)", "trankt", "trinken → trankt."],
      ["Sie _ Fußball. (spielen)", "spielten", "pravidelné: spielten."],
      ["Ich _ einen Hund. (haben)", "hatte", "haben → hatte."],
      ["Du _ in der Schule. (sein)", "warst", "sein → warst."],
      ["Er _ nach Prag. (fahren)", "fuhr", "fahren → fuhr."],
      ["Wir _ Kaffee. (trinken)", "tranken", "trinken → tranken."],
      ["Ich _ das. (verstehen)", "verstand", "verstehen → verstand."],
      ["Sie _ sehr gut. (singen)", "sangen", "singen → sangen."],
      ["Ich _ früh _. (aufstehen)", "stand auf", "präteritum odlučitelné předpony."],
      ["Er _ mich _. (anrufen)", "rief an", "präteritum odlučitelné předpony."],
      ["Wir _ das Licht _. (anmachen)", "machten an", "pravidelné + předpona."],
      ["Ich _ nichts. (essen)", "aß", "essen → aß."],
      ["Du _ nach Hause. (gehen)", "gingst", "gehen → gingst."],
      ["Sie _ müde. (sein)", "war", "sein → war."],
      ["Ihr _ Zeit. (haben)", "hattet", "haben → hattet."],
      ["Ich _ die Hausaufgabe. (machen)", "machte", "pravidelné: machte."],
    ],
    0
  ),
], { avoid, seed: 11181 });

B["nj-9-konjunktiv-ii"] = ({ avoid = [] } = {}) => compose([
  ...G.fillIn(
    [
      ["Wenn ich Zeit _, würde ich kommen. (haben)", "hätte", "konjunktiv II: hätte."],
      ["Wenn ich reich _, würde ich reisen. (sein)", "wäre", "konjunktiv II: wäre."],
      ["Ich _ gern ein Eis. (essen)", "würde", "würde + infinitiv."],
      ["_ du mir helfen?", "Würdest", "würde → würdest."],
      ["Wenn ich du _, würde ich gehen. (sein)", "wäre", "konjunktiv II: wäre."],
      ["Ich _ gern mehr Zeit. (haben)", "hätte", "konjunktiv II: hätte."],
      ["Er _ das machen können.", "hätte", "hätte + infinitiv."],
      ["Wir _ gern nach Italien fahren.", "würden", "würde → würden."],
      ["Wenn ich könnte, _ ich kommen.", "würde", "würde + kommen."],
      ["Du _ besser lernen sollen.", "solltest", "sollen → solltest."],
      ["Ich _ gern einen Kaffee.", "möchte", "möchten (konjunktiv II)."],
      ["Wenn wir mehr Geld _, würden wir fliegen. (haben)", "hätten", "haben → hätten."],
      ["Sie _ gern Lehrerin.", "wäre", "sein → wäre."],
      ["Es _ schön, wenn du kommst. (sein)", "wäre", "sein → wäre."],
      ["Ich _ das nicht machen.", "würde", "würde + infinitiv."],
      ["_ ihr uns helfen?", "Würdet", "würde → würdet."],
      ["Wenn er Zeit _, käme er. (haben)", "hätte", "haben → hätte."],
      ["Wir _ gern ins Kino gehen.", "würden", "würde → würden."],
      ["Ich _ gern fliegen können.", "würde", "würde + können."],
      ["Du _ mehr schlafen.", "solltest", "sollen → solltest."],
      ["Ich _ gern reich. (sein)", "wäre", "sein → wäre."],
      ["Wenn ich du _, würde ich das nicht machen. (sein)", "wäre", "sein → wäre."],
    ],
    0
  ),
], { avoid, seed: 11191 });

B["nj-9-passiv"] = ({ avoid = [] } = {}) => compose([
  ...G.fillIn(
    [
      ["Das Haus wird _. (bauen)", "gebaut", "passiv: werden + příčestí."],
      ["Das Buch wird _. (lesen)", "gelesen", "lesen → gelesen."],
      ["Die Aufgabe wird _. (machen)", "gemacht", "machen → gemacht."],
      ["Das Auto wird _. (reparieren)", "repariert", "reparieren → repariert."],
      ["Die Blumen werden _. (gießen)", "gegossen", "gießen → gegossen."],
      ["Das Fenster wird _. (öffnen)", "geöffnet", "öffnen → geöffnet."],
      ["Der Kuchen wird _. (backen)", "gebacken", "backen → gebacken."],
      ["Die Zeitung wird _. (lesen)", "gelesen", "lesen → gelesen."],
      ["Das Zimmer wird _. (putzen)", "geputzt", "putzen → geputzt."],
      ["Die Briefe werden _. (schreiben)", "geschrieben", "schreiben → geschrieben."],
      ["Das Bier wird kalt _. (trinken)", "getrunken", "trinken → getrunken."],
      ["Die Hausaufgabe wird _. (machen)", "gemacht", "machen → gemacht."],
      ["Das Bild wird _. (malen)", "gemalt", "malen → gemalt."],
      ["Der Brief wird _. (schreiben)", "geschrieben", "schreiben → geschrieben."],
      ["Das Geschirr wird _. (spülen)", "gespült", "spülen → gespült."],
      ["Die Kinder werden _. (abholen)", "abgeholt", "abholen → abgeholt."],
      ["Das Essen wird _. (kochen)", "gekocht", "kochen → gekocht."],
      ["Die Tür wird _. (schließen)", "geschlossen", "schließen → geschlossen."],
      ["Das Lied wird _. (singen)", "gesungen", "singen → gesungen."],
      ["Die Fahrräder werden _. (reparieren)", "repariert", "reparieren → repariert."],
    ],
    0
  ),
], { avoid, seed: 11201 });

B["nj-9-relativsaetze"] = ({ avoid = [] } = {}) => compose([
  ...G.fillIn(
    [
      ["Der Mann, _ dort steht, ist mein Vater.", "der", "mužský rod 4. pád? – podmět → der."],
      ["Die Frau, _ ich sehe, ist meine Tante.", "die", "ženský rod – die."],
      ["Das Kind, _ dort spielt, ist mein Bruder.", "das", "střední rod – das."],
      ["Der Hund, _ ich habe, ist alt.", "den", "mužský rod 4. pád – den."],
      ["Die Blume, _ dort wächst, ist schön.", "die", "ženský rod – die."],
      ["Das Buch, _ ich lese, ist gut.", "das", "střední rod 4. pád – das."],
      ["Die Kinder, _ hier sind, sind laut.", "die", "množné číslo – die."],
      ["Der Lehrer, _ ich frage, ist nett.", "den", "mužský rod 4. pád – den."],
      ["Die Frau, _ mir hilft, ist Ärztin.", "die", "ženský rod 3. pád – die."],
      ["Der Mann, _ ich helfe, ist alt.", "dem", "mužský rod 3. pád – dem."],
      ["Das Haus, _ ich wohne, ist neu.", "in dem", "místo: in dem."],
      ["Die Stadt, _ ich lebe, ist groß.", "in der", "místo: in der."],
      ["Der Film, _ wir sehen, ist lang.", "den", "4. pád mužský – den."],
      ["Die Suppe, _ ich esse, ist heiß.", "die", "4. pád ženský – die."],
      ["Das Auto, _ ich kaufe, ist rot.", "das", "4. pád střední – das."],
      ["Die Leute, _ ich kenne, sind nett.", "die", "množné číslo – die."],
      ["Der Zug, _ ich nehme, ist schnell.", "den", "4. pád mužský – den."],
      ["Die Frage, _ du stellst, ist gut.", "die", "4. pád ženský – die."],
      ["Das Zimmer, _ ich schlafe, ist klein.", "in dem", "místo: in dem."],
      ["Der Freund, _ ich vertraue, ist ehrlich.", "dem", "3. pád mužský – dem."],
    ],
    0
  ),
], { avoid, seed: 11211 });

// ======================= RUŠTINA =======================
B["rj-azbuka"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(
    [
      ["азбука", "ruská abeceda"],
      ["33", "počet písmen azbuky"],
      ["А", "písmeno čtené jako a"],
      ["Б", "písmeno čtené jako b"],
      ["В", "písmeno čtené jako v"],
      ["Г", "písmeno čtené jako g"],
      ["Д", "písmeno čtené jako d"],
      ["Ж", "písmeno čtené jako ž"],
      ["З", "písmeno čtené jako z"],
      ["И", "písmeno čtené jako i"],
      ["Й", "písmeno čtené jako j"],
      ["Л", "písmeno čtené jako l"],
      ["П", "písmeno čtené jako p"],
      ["Р", "písmeno čtené jako r"],
      ["С", "písmeno čtené jako s"],
      ["Ф", "písmeno čtené jako f"],
      ["Ц", "písmeno čtené jako c"],
      ["Ч", "písmeno čtené jako č"],
      ["Ш", "písmeno čtené jako š"],
      ["Я", "písmeno čtené jako ja"],
    ],
    0
  ),
  ...G.records(
    [
      ["33", "počet písmen azbuky"], ["А", "písmeno a"],
      ["Р", "písmeno r"], ["Я", "písmeno ja"],
    ],
    3
  ),
], { avoid, seed: 11221 });

B["rj-glagoly-nastoyashchee"] = ({ avoid = [] } = {}) => compose([
  ...G.fillIn(
    [
      ["Я _ по-русски. (говорить)", "говорю", "говорить: я говорю."],
      ["Ты _ дома. (быть)", "есть", "быть: ты есть."],
      ["Он _ в Москве. (жить)", "живёт", "жить: он живёт."],
      ["Мы _ книгу. (читать)", "читаем", "читать: мы читаем."],
      ["Вы _ по-чешски. (говорить)", "говорите", "говорить: вы говорите."],
      ["Они _ в школе. (учиться)", "учатся", "учиться: они учатся."],
      ["Я _ чай. (пить)", "пью", "пить: я пью."],
      ["Ты _ суп. (есть)", "ешь", "есть: ты ешь."],
      ["Он _ музыку. (слушать)", "слушает", "слушать: он слушает."],
      ["Мы _ фильм. (смотреть)", "смотрим", "смотреть: мы смотрим."],
      ["Я _ в школу. (идти)", "иду", "идти: я иду."],
      ["Она _ дома. (быть)", "есть", "быть: она есть."],
      ["Вы _ по-английски? (говорить)", "говорите", "говорить: вы говорите."],
      ["Они _ песню. (петь)", "поют", "петь: они поют."],
      ["Я _ письмо. (писать)", "пишу", "писать: я пишу."],
      ["Ты _ в Москве. (жить)", "живёшь", "жить: ты живёшь."],
      ["Мы _ чай. (пить)", "пьём", "пить: мы пьём."],
      ["Он _ газету. (читать)", "читает", "читать: он читает."],
      ["Я _ дома. (быть)", "есть", "быть: я есть."],
      ["Они _ по-русски. (говорить)", "говорят", "говорить: они говорят."],
    ],
    0
  ),
], { avoid, seed: 11231 });

B["rj-7-proshedshee"] = ({ avoid = [] } = {}) => compose([
  ...G.fillIn(
    [
      ["Я _ книгу. (читать)", "читал", "minulý čas: mužský rod."],
      ["Я _ книгу. (читать – žena)", "читала", "minulý čas: ženský rod."],
      ["Ты _ в Москве. (жить – muž)", "жил", "minulý čas: mužský rod."],
      ["Ты _ в Москве. (жить – žena)", "жила", "minulý čas: ženský rod."],
      ["Он _ письмо. (писать)", "писал", "minulý čas: mužský rod."],
      ["Она _ письмо. (писать)", "писала", "minulý čas: ženský rod."],
      ["Мы _ фильм. (смотреть)", "смотрели", "množné číslo: -ли."],
      ["Вы _ чай. (пить)", "пили", "množné číslo: -ли."],
      ["Они _ дома. (быть)", "были", "množné číslo: -ли."],
      ["Я _ в школе. (быть – muž)", "был", "minulý čas: mužský rod."],
      ["Я _ в школе. (быть – žena)", "была", "minulý čas: ženský rod."],
      ["Он _ домой. (идти)", "шёл", "идти → шёл."],
      ["Она _ домой. (идти)", "шла", "идти → шла."],
      ["Они _ домой. (идти)", "шли", "идти → шли."],
      ["Мы _ по-русски. (говорить)", "говорили", "množné číslo: -ли."],
      ["Я _ суп. (есть – muž)", "ел", "есть → ел."],
      ["Она _ суп. (есть)", "ела", "есть → ела."],
      ["Он _ музыку. (слушать)", "слушал", "minulý čas: mužský rod."],
      ["Они _ в Москве. (жить)", "жили", "množné číslo: -ли."],
      ["Вы _ книгу. (читать)", "читали", "množné číslo: -ли."],
    ],
    0
  ),
], { avoid, seed: 11241 });

B["rj-7-budushchee"] = ({ avoid = [] } = {}) => compose([
  ...G.fillIn(
    [
      ["Я _ книгу. (читать – budoucnost)", "буду читать", "budoucí čas: буду + infinitiv."],
      ["Ты _ в Москве. (жить)", "будешь жить", "буду + infinitiv."],
      ["Он _ письмо. (писать)", "будет писать", "bude + infinitiv."],
      ["Мы _ фильм. (смотреть)", "будем смотреть", "budeme + infinitiv."],
      ["Вы _ чай. (пить)", "будете пить", "budete + infinitiv."],
      ["Они _ дома. (быть)", "будут", "byť: будут."],
      ["Я _ дома. (быть)", "буду", "byť: буду."],
      ["Ты _ дома. (быть)", "будешь", "byť: будешь."],
      ["Он _ дома. (быть)", "будет", "byť: будет."],
      ["Мы _ дома. (быть)", "будем", "byť: будем."],
      ["Вы _ дома. (быть)", "будете", "byť: будете."],
      ["Я _ по-русски. (говорить)", "буду говорить", "budu + infinitiv."],
      ["Она _ музыку. (слушать)", "будет слушать", "bude + infinitiv."],
      ["Мы _ в школу. (идти)", "будем идти", "budeme + infinitiv."],
      ["Они _ письмо. (писать)", "будут писать", "budou + infinitiv."],
      ["Я _ чай. (пить)", "буду пить", "budu + infinitiv."],
      ["Ты _ фильм. (смотреть)", "будешь смотреть", "budeš + infinitiv."],
      ["Он _ суп. (есть)", "будет есть", "bude + infinitiv."],
      ["Мы _ дома. (быть)", "будем", "byť: будем."],
      ["Они _ по-русски. (говорить)", "будут говорить", "budou + infinitiv."],
      ["Она _ письмо. (писать)", "будет писать", "bude + infinitiv."],
      ["Вы _ книгу. (читать)", "будете читать", "budete + infinitiv."],
    ],
    0
  ),
], { avoid, seed: 11251 });

B["rj-7-padezhi-uvod"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(
    [
      ["именительный падеж", "1. pád – kdo, co"],
      ["родительный падеж", "2. pád – koho, čeho"],
      ["дательный падеж", "3. pád – komu, čemu"],
      ["винительный падеж", "4. pád – koho, co"],
      ["творительный падеж", "7. pád – kým, čím"],
      ["предложный падеж", "6. pád – o kom, o čem"],
      ["шесть падежей", "počet pádů v ruštině"],
      ["кто?", "otázka 1. pádu u osoby"],
      ["что?", "otázka 1. pádu u věci"],
      ["кому?", "otázka 3. pádu"],
    ],
    0
  ),
  ...G.records(
    [
      ["именительный", "1. pád"], ["родительный", "2. pád"],
      ["дательный", "3. pád"], ["винительный", "4. pád"],
      ["творительный", "7. pád"], ["предложный", "6. pád"],
    ],
    3
  ),
], { avoid, seed: 11261 });

B["rj-8-padezhi-sushchestvitelnyh"] = ({ avoid = [] } = {}) => compose([
  ...G.fillIn(
    [
      ["Я читаю _. (книга – 4. pád)", "книгу", "4. pád: книга → книгу."],
      ["Я вижу _. (стол – 4. pád)", "стол", "4. pád neživotný = 1. pád."],
      ["Нет _. (книга – 2. pád)", "книги", "2. pád: книга → книги."],
      ["Нет _. (стол – 2. pád)", "стола", "2. pád: стол → стола."],
      ["Я даю книгу _. (брат – 3. pád)", "брату", "3. pád: брат → брату."],
      ["Я даю книгу _. (сестра – 3. pád)", "сестре", "3. pád: сестра → сестре."],
      ["Я говорю с _. (брат – 7. pád)", "братом", "7. pád: брат → братом."],
      ["Я говорю о _. (Москва – 6. pád)", "Москве", "6. pád: Москва → Москве."],
      ["Я живу в _. (Москва – 6. pád)", "Москве", "6. pád: Москва → Москве."],
      ["Я иду в _. (школа – 4. pád)", "школу", "4. pád: школа → школу."],
      ["Я был в _. (школа – 6. pád)", "школе", "6. pád: школа → школе."],
      ["Нет _. (окно – 2. pád)", "окна", "2. pád: окно → окна."],
      ["Я вижу _. (окно – 4. pád)", "окно", "4. pád střední = 1. pád."],
      ["Я помогаю _. (мама – 3. pád)", "маме", "3. pád: мама → маме."],
      ["Я горжусь _. (отец – 7. pád)", "отцом", "7. pád: отец → отцом."],
      ["Я думаю о _. (дом – 6. pád)", "доме", "6. pád: дом → доме."],
      ["Я купил _. (хлеб – 4. pád)", "хлеб", "4. pád neživotný = 1. pád."],
      ["Нет _. (хлеб – 2. pád)", "хлеба", "2. pád: хлеб → хлеба."],
      ["Я пишу _. (друг – 3. pád)", "другу", "3. pád: друг → другу."],
      ["Я с _. (друг – 7. pád)", "другом", "7. pád: друг → другом."],
      ["Я вижу _. (сестра – 4. pád)", "сестру", "4. pád: сестра → сестру."],
      ["Я говорю о _. (книга – 6. pád)", "книге", "6. pád: книга → книге."],
    ],
    0
  ),
], { avoid, seed: 11271 });

B["rj-8-prilagatelnye"] = ({ avoid = [] } = {}) => compose([
  ...G.fillIn(
    [
      ["_ дом. (новый)", "новый", "mužský rod: новый."],
      ["_ книга. (новый)", "новая", "ženský rod: новая."],
      ["_ окно. (новый)", "новое", "střední rod: новое."],
      ["_ дома. (новый)", "новые", "množné číslo: новые."],
      ["Я вижу _ книгу. (новый – 4. pád)", "новую", "4. pád ženský: новую."],
      ["Я вижу _ дом. (новый – 4. pád)", "новый", "4. pád mužský neživotný = 1. pád."],
      ["_ человек. (хороший)", "хороший", "mužský rod: хороший."],
      ["_ погода. (хороший)", "хорошая", "ženský rod: хорошая."],
      ["_ утро. (хороший)", "хорошее", "střední rod: хорошее."],
      ["_ люди. (хороший)", "хорошие", "množné číslo: хорошие."],
      ["_ день. (большой)", "большой", "mužský rod: большой."],
      ["_ страна. (большой)", "большая", "ženský rod: большая."],
      ["_ море. (большой)", "большое", "střední rod: большое."],
      ["_ города. (большой)", "большие", "množné číslo: большие."],
      ["_ друг. (старый)", "старый", "mužský rod: старый."],
      ["_ школа. (старый)", "старая", "ženský rod: старая."],
      ["_ здание. (старый)", "старое", "střední rod: старое."],
      ["_ книги. (старый)", "старые", "množné číslo: старые."],
      ["_ фильм. (интересный)", "интересный", "mužský rod: интересный."],
      ["_ история. (интересный)", "интересная", "ženský rod: интересная."],
    ],
    0
  ),
], { avoid, seed: 11281 });

B["rj-8-vid-glagola"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(
    [
      ["делать", "nedokonavé sloveso"],
      ["сделать", "dokonavé sloveso"],
      ["читать", "nedokonavé sloveso"],
      ["прочитать", "dokonavé sloveso"],
      ["писать", "nedokonavé sloveso"],
      ["написать", "dokonavé sloveso"],
      ["говорить", "nedokonavé sloveso"],
      ["сказать", "dokonavé sloveso"],
      ["смотреть", "nedokonavé sloveso"],
      ["посмотреть", "dokonavé sloveso"],
      ["доконavý vid", "děj s výsledkem"],
      ["nedokonavý vid", "děj bez výsledku"],
    ],
    0
  ),
  ...G.records(
    [
      ["делать", "nedokonavé"], ["сделать", "dokonavé"],
      ["читать", "nedokonavé"], ["прочитать", "dokonavé"],
      ["писать", "nedokonavé"], ["написать", "dokonavé"],
    ],
    3
  ),
], { avoid, seed: 11291 });

B["rj-9-russkaya-literatura"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(
    [
      ["Александр Пушкин", "ruský básník, autor Evžena Oněgina"],
      ["Евгений Онегин", "veršovaný román Puškina"],
      ["Лев Толстой", "autor Vojny a míru"],
      ["Война и мир", "román Tolstého"],
      ["Анна Каренина", "román Tolstého"],
      ["Фёдор Достоевский", "autor Zločinu a trestu"],
      ["Преступление и наказание", "román Dostojevského"],
      ["Антон Чехов", "ruský dramatik a povídkář"],
      ["Николай Гоголь", "autor Revizora"],
      ["Михаил Булгаков", "autor Mistra a Markétky"],
    ],
    0
  ),
  ...G.records(
    [
      ["Пушкин", "autor Evžena Oněgina"], ["Толстой", "autor Vojny a míru"],
      ["Достоевский", "autor Zločinu a trestu"], ["Чехов", "ruský dramatik"],
    ],
    3
  ),
], { avoid, seed: 11301 });

B["rj-9-stranovedenie"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(
    [
      ["Москва", "hlavní město Ruska"],
      ["Санкт-Петербург", "druhé největší ruské město"],
      ["Красная площадь", "hlavní moskevské náměstí"],
      ["Кремль", "moskevská pevnost"],
      ["Волга", "nejdelší ruská řeka"],
      ["Байкал", "nejhlubší jezero světa"],
      ["Урал", "pohoří mezi Evropou a Asií"],
      ["Сибирь", "rozsáhlé území na východě Ruska"],
      ["Метро", "moskevské podzemní dráhy"],
      ["Эрмитаж", "petrohradské muzeum"],
    ],
    0
  ),
  ...G.records(
    [
      ["Москва", "hlavní město Ruska"], ["Байкал", "nejhlubší jezero světa"],
      ["Волга", "nejdelší ruská řeka"], ["Эрмитаж", "petrohradské muzeum"],
    ],
    3
  ),
], { avoid, seed: 11311 });

module.exports = B;
