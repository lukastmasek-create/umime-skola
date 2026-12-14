// Doplňky pro nemcina: osm kurzů, které měly na některé obtížnosti
// jen 9–11 otázek. Kmenové soubory jsou plné překladových šablon
// („Který výraz odpovídá českému …“), nové otázky jsou proto hlavně
// gramatika a použití v kontextu.
module.exports = { extra: {
  // ---------------- Čísla a barvy ----------------
  "nj-zahlen-farben": [
    [1,"Které číslo označuje německé slovo „sechzehn“?","16",["1","2","3"],"Číslo 16 se německy čte „sechzehn“."],
    [1, "Jaká barva vznikne smícháním modré a žluté?", "grün", ["rot", "braun", "grau"], "Blau + gelb = grün."],
    [5,"Přečti německy čísla ve stejném pořadí: 1, 3.","eins → drei",["drei → eins","eins → fünf","fünf → drei"],"Číslo 1 se německy čte „eins“. Číslo 3 se německy čte „drei“."],
  ],

  // ---------------- Rodina ----------------
  "nj-familie": [
    [1, "Jak se německy řekne dítě?", "das Kind", ["der Junge", "das Baby", "der Enkel"], "Das Kind = dítě."],
    [5, "Doplň: Das sind ... Eltern. (moji rodiče)", "meine", ["mein", "meinen", "meiner"], "Množné číslo → meine."],
    [5, "Jak se německy řekne „Mám dvě sestry.“?", "Ich habe zwei Schwestern.", ["Ich habe zwei Schwester.", "Ich habe zwei Schwesters.", "Ich bin zwei Schwestern."], "Množné číslo Schwestern."],
  ],

  // ---------------- Členy a rody ----------------
  "nj-artikel-nomen": [
    [1, "Který člen má slovo Lampe?", "die", ["der", "das", "den"], "Die Lampe, ženský rod."],
    [5, "Jak se tvoří množné číslo od das Auto?", "die Autos", ["die Auten", "die Autoe", "die Auto"], "Ve slovech na -o je plurál -s."],
    [5, "Jak zní určitý člen ženského rodu ve 3. pádě (Dativ)?", "der", ["die", "den", "dem"], "Dativ ženy: der Frau."],
  ],

  // ---------------- Slovesa v přítomném čase ----------------
  "nj-verben-praesens": [
    [1, "Doplň: Er ... aus Prag. (kommen)", "kommt", ["komme", "kommen", "kommst"], "Er kommt, koncovka -t."],
    [5, "Doplň: Sie (ona) ... einen Brief. (schreiben)", "schreibt", ["schreibe", "schreibst", "schreiben"], "Sie schreibt, koncovka -t."],
    [5, "Doplň: Es ... heute kalt. (sein)", "ist", ["bist", "sind", "seid"], "Es ist kalt."],
  ],

  // ---------------- Dny, měsíce, hodiny ----------------
  "nj-zeit-tage": [
    [1, "Jak se německy řekne ráno?", "der Morgen", ["der Abend", "die Nacht", "der Mittag"], "Der Morgen = ráno."],
    [1, "Jak se německy řekne noc?", "die Nacht", ["der Tag", "der Morgen", "der Abend"], "Die Nacht = noc."],
    [5, "Jak se řekne 7:45 (tři čtvrtě na osm)?", "Es ist Viertel vor acht.", ["Es ist Viertel nach acht.", "Es ist halb acht.", "Es ist Viertel vor sieben."], "Čtvrt hodiny před osmou."],
  ],

  // ---------------- Bydlení ----------------
  "nj-wohnen-haus": [
    [1, "Jak se německy řekne křeslo?", "der Sessel", ["der Stuhl", "das Sofa", "der Tisch"], "Der Sessel = křeslo."],
    [5, "Co znamená předložka neben?", "vedle", ["nad", "pod", "mezi"], "Neben = vedle."],
    [5, "Která věta správně vyjadřuje „Kniha je v regálu.“?", "Das Buch steht im Regal.", ["Das Buch liegt im Regal.", "Das Buch steht auf das Regal.", "Das Buch ist in der Regal."], "Im Regal, 3. pád."],
  ],

  // ---------------- Zvířata ----------------
  "nj-tiere": [
    [1, "Jak se německy řekne slepice?", "das Huhn", ["der Hahn", "die Ente", "der Vogel"], "Das Huhn = slepice."],
    [1, "Jaký člen má slovo Kuh?", "die", ["der", "das", "den"], "Die Kuh, ženský rod."],
    [5, "Jak se německy řekne ovce?", "das Schaf", ["die Ziege", "die Kuh", "das Pferd"], "Das Schaf = ovce."],
    [5, "Jak se německy řekne motýl?", "der Schmetterling", ["die Biene", "die Fliege", "der Käfer"], "Der Schmetterling = motýl."],
  ],

  // ---------------- Jídlo a pití ----------------
  "nj-essen-trinken": [
    [1, "Jak se německy řekne cukr?", "der Zucker", ["das Salz", "der Honig", "die Butter"], "Der Zucker = cukr."],
    [5, "Jak se německy řekne snídaně?", "das Frühstück", ["das Mittagessen", "das Abendessen", "der Snack"], "Das Frühstück = snídaně."],
    [5, "Jak se německy řekne oběd?", "das Mittagessen", ["das Frühstück", "das Abendessen", "die Suppe"], "Das Mittagessen = oběd."],
    [5, "Jak se německy řekne večeře?", "das Abendessen", ["das Mittagessen", "das Frühstück", "der Nachtisch"], "Das Abendessen = večeře."],
  ],

  // ---------------- Škola ----------------
  "nj-schule": [
    [1, "Jak se německy řekne pero (propisovací)?", "der Kugelschreiber", ["der Bleistift", "der Radiergummi", "das Lineal"], "Der Kugelschreiber = propiska."],
    [1, "Jak se německy řekne zeměpis?", "Erdkunde", ["Geschichte", "Mathematik", "Biologie"], "Erdkunde = zeměpis."],
    [3, "Jak se německy řekne fyzika?", "Physik", ["Chemie", "Biologie", "Mathematik"], "Physik = fyzika."],
    [3, "Jak se německy řekne hudební výchova?", "Musik", ["Kunst", "Sport", "Werken"], "Musik = hudebka."],
    [5, "Která věta správně znamená „Jdu do školy.“?", "Ich gehe in die Schule.", ["Ich gehe in der Schule.", "Ich gehe zu die Schule.", "Ich gehe auf die Schule."], "Směr → in die Schule."],
    [5, "Která věta správně znamená „Mám dobrou známku.“?", "Ich habe eine gute Note.", ["Ich habe ein gutes Note.", "Ich habe eine guter Note.", "Ich habe gute Note."], "Die Note → eine gute Note."],
  ],
} };
