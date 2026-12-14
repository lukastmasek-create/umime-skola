// Doplňky pro nemcina: osm kurzů, které měly na některé obtížnosti
// jen 9–11 otázek. Kmenové soubory jsou plné překladových šablon
// („Který výraz odpovídá českému …“), nové otázky jsou proto hlavně
// gramatika a použití v kontextu.
module.exports = { extra: {
  // ---------------- Čísla a barvy ----------------
  "nj-zahlen-farben": [
    [1,"Které číslo označuje německé slovo „sechzehn“?","16",["1","2","3"],"Číslo 16 se německy čte „sechzehn“."],
    [1,"Kterým německým slovem označíš obvyklý výsledek smíchání modré a žluté vodové barvy?","grün",["rot","braun","grau"],"Při malování z modré (blau) a žluté (gelb) obvykle vznikne zelená (grün). O míchání barevných světel tu nejde."],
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
    [1,"Jaký určitý člen má „Lampe“ v prvním pádě jednotného čísla?","die",["der","das","den"],"V prvním pádě jednotného čísla má Lampe člen die: die Lampe. Je to podstatné jméno ženského rodu."],
    [5,"Jak se tvoří množné číslo od das Auto?","die Autos",["die Auten","die Autoe","die Auto"],"Podstatné jméno das Auto tvoří množné číslo přidáním -s: die Autos. Samotné závěrečné -o není takovým pravidlem pro všechna slova."],
    [5, "Jak zní určitý člen ženského rodu ve 3. pádě (Dativ)?", "der", ["die", "den", "dem"], "Dativ ženy: der Frau."],
  ],

  // ---------------- Slovesa v přítomném čase ----------------
  "nj-verben-praesens": [
    [1,"Doplň sloveso „kommen“ v přítomném čase oznamovacího způsobu: „Er … aus Prag.“","kommt",["komme","kommen","kommst"],"Ke kmeni „komm-“ přidáme po „er“ koncovku „-t“: „Er kommt aus Prag.“"],
    [5,"Doplň sloveso „schreiben“ v přítomném čase oznamovacího způsobu: „Sie (ona) … einen Brief.“","schreibt",["schreibe","schreibst","schreiben"],"Pro „sie“ ve významu „ona“ přidáme ke kmeni „schreib-“ koncovku „-t“: „sie schreibt“."],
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
    [5,"Která věta výslovně znamená „Kniha stojí v regálu“?","Das Buch steht im Regal.",["Das Buch liegt im Regal.","Das Buch steht auf das Regal.","Das Buch ist in der Regal."],"Steht označuje svislou polohu. Také věta Das Buch liegt im Regal je správná, ale říká, že kniha v regálu leží."],
  ],

  // ---------------- Zvířata ----------------
  "nj-tiere": [
    [1, "Jak se německy řekne slepice?", "das Huhn", ["der Hahn", "die Ente", "der Vogel"], "Das Huhn = slepice."],
    [1,"Jaký určitý člen má „Kuh“ v prvním pádě jednotného čísla?","die",["der","das","den"],"V prvním pádě jednotného čísla má Kuh člen die: die Kuh. Je to podstatné jméno ženského rodu."],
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
    [5,"Jak německy řekneš, že právě jdeš dovnitř do školy? Použij předložku in.","Ich gehe in die Schule.",["Ich gehe in der Schule.","Ich gehe zu die Schule.","Ich gehe auf die Schule."],"Na otázku wohin? odpovíme in die Schule s akuzativem. Spojení in der Schule naopak určuje místo."],
    [5, "Která věta správně znamená „Mám dobrou známku.“?", "Ich habe eine gute Note.", ["Ich habe ein gutes Note.", "Ich habe eine guter Note.", "Ich habe gute Note."], "Die Note → eine gute Note."],
  ],
} };
