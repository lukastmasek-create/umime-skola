// Doplňky pro anglictina-doplnky: dorovnání obtížností 1–3 a posledních
// chybějících otázek. Záměrně jiné typy zadání než „Jak se anglicky řekne…“
// v kmenových souborech.
module.exports = { extra: {
  "aj-3-school-subjects": [
    [1, "Který školní předmět se zabývá počítači?", "IT", ["art", "PE", "music"], "IT = informatika."],
    [2, "Který předmět zkoumá živé organizmy?", "biology", ["physics", "chemistry", "geography"], "Biologie."],
    [5, "Co znamená „We have six lessons a day.“?", "Máme šest hodin denně.", ["Máme pět hodin denně.", "Máme šest dní školy.", "Učíme se šest předmětů."], "Lesson = vyučovací hodina."],
  ],

  "aj-4-months": [
    [1, "Které roční období je winter?", "zima", ["léto", "jaro", "podzim"], "Winter = zima."],
    [2, "Kolik dní má leden?", "31", ["30", "28", "29"], "Leden má 31 dní."],
    [3, "Který měsíc následuje po April?", "May", ["June", "March", "July"], "Po dubnu následuje květen."],
  ],

  "aj-4-transport": [
    [1, "Který dopravní prostředek létá?", "plane", ["ship", "train", "tram"], "Plane = letadlo."],
    [2, "Co znamená „by train“?", "vlakem", ["autobusem", "letadlem", "lodí"], "By train = vlakem."],
    [3, "Který dopravní prostředek jezdí pod zemí?", "underground", ["tram", "ship", "plane"], "Underground = metro."],
  ],

  "aj-5-shops": [
    [1, "Kde si koupíš léky?", "v lékárně", ["v pekárně", "v knihkupectví", "v řeznictví"], "Léky prodává lékárna."],
    [2, "Kde si půjčíš knihu?", "v knihovně", ["v knihkupectví", "v bance", "v kině"], "Knihovna knihy půjčuje."],
    [2, "Kde si koupíš maso?", "v řeznictví", ["v pekárně", "v lékárně", "v knihovně"], "Maso = řeznictví."],
    [3, "Co znamená „department store“?", "obchodní dům", ["sklad zboží", "oddělení obchodu", "samoobsluha"], "Department store = obchodní dům."],
    [5, "Co znamená „The shop is closed on Sundays.“?", "Obchod je v neděli zavřený.", ["Obchod je v neděli otevřený.", "Obchod se zavírá v sobotu.", "Obchod je zavřený každý den."], "Closed = zavřeno."],
  ],

  "aj-5-wild-animals": [
    [1, "Které divoké zvíře žije v Africe a má pruhy?", "zebra", ["bear", "wolf", "owl"], "Zebra má pruhy."],
    [2, "Které zvíře je aktivní v noci?", "bat", ["deer", "eagle", "cheetah"], "Netopýr je noční tvor."],
    [3, "Které zvíře je největší suchozemské?", "elephant", ["lion", "bear", "crocodile"], "Slon je největší suchozemský savec."],
    [4, "Který pták je symbolem moudrosti?", "owl", ["eagle", "bat", "fox"], "Sova symbolizuje moudrost."],
  ],

  "aj-6-health": [
    [1, "Ke komu jdeš, když jsi nemocný?", "k lékaři", ["k učiteli", "k prodavači", "k řidiči"], "Nemocného vyšetřuje lékař."],
    [2, "Co znamená „a sore throat“?", "bolest v krku", ["bolest hlavy", "bolest břicha", "bolest zubu"], "Sore throat = bolest v krku."],
    [3, "Co znamená „I feel sick.“?", "Je mi špatně.", ["Jsem unavený.", "Mám hlad.", "Je mi zima."], "Feel sick = je mi špatně."],
  ],

  "aj-6-nature": [
    [1, "Co je „sun“?", "slunce", ["měsíc", "mrak", "hvězda"], "Sun = slunce."],
    [2, "Co znamená „waterfall“?", "vodopád", ["jezero", "potok", "pramen"], "Waterfall = vodopád."],
    [3, "Kde teče řeka?", "v korytě", ["na louce", "v lese", "na hoře"], "Řeka teče v korytě."],
  ],

  "aj-7-feelings": [
    [1, "Jak se cítíš, když se směješ?", "happy", ["sad", "angry", "bored"], "Smích = štěstí."],
    [2, "Co znamená „tired“?", "unavený", ["nadšený", "klidný", "vděčný"], "Tired = unavený."],
    [3, "Co znamená „I am proud of you.“?", "Jsem na tebe pyšný.", ["Jsem na tebe naštvaný.", "Stýská se mi po tobě.", "Bojím se o tebe."], "Proud of = pyšný na."],
  ],

  "aj-7-environment": [
    [1, "Do čeho házíme papír?", "do modrého kontejneru", ["do žlutého kontejneru", "do zeleného kontejneru", "do směsného odpadu"], "Papír = modrý kontejner."],
    [2, "Co znamená „plastic“?", "plast", ["papír", "sklo", "kov"], "Plastic = plast."],
    [3, "Co znamená „Pollution is a big problem.“?", "Znečištění je velký problém.", ["Recyklace je velký problém.", "Počasí je velký problém.", "Odpad je malý problém."], "Pollution = znečištění."],
  ],

  "aj-8-jobs-advanced": [
    [1, "Kdo vaří v restauraci?", "chef", ["driver", "nurse", "teacher"], "Chef = kuchař."],
    [2, "Kdo se stará o nemocné v nemocnici?", "nurse", ["lawyer", "engineer", "pilot"], "Nurse = zdravotní sestra."],
    [3, "Co znamená „He works shifts.“?", "Pracuje na směny.", ["Pracuje z domova.", "Pracuje o víkendech.", "Pracuje na plný úvazek."], "Shifts = směny."],
  ],

  "aj-9-idioms": [
    [1, "Co znamená „It's a piece of cake.“?", "Je to hračka.", ["Je to dort.", "Je to drahé.", "Je to nechutné."], "Snadná věc."],
    [1, "Co znamená „Time flies.“?", "Čas letí.", ["Čas se zastavil.", "Mouchy létají.", "Je pozdě."], "Time flies = čas rychle plyne."],
    [1, "Co znamená „It costs an arm and a leg.“?", "Stojí to majlant.", ["Stojí to pár korun.", "Bolí mě ruka.", "Je to zdarma."], "Velmi drahé."],
    [2, "Co znamená „I'm all ears.“?", "Poslouchám, povídej.", ["Mám velké uši.", "Neslyším.", "Jsem unavený."], "Dávám pozor."],
    [2,"Co znamená „Better late than never.“?","Lepší pozdě než nikdy.",["Raději brzy než pozdě.","Nikdy není pozdě.","Pozdě je špatně."],"Better znamená „lepší“, late „pozdě“ a than never „než nikdy“. Rčení oceňuje, když se něco nakonec podaří."],
  ],

  "aj-9-phrasal-verbs-2": [
    [2, "Co znamená „wake up“?", "probudit se", ["usnout", "vstát", "obléct se"], "Wake up = probudit se."],
    [3, "Co znamená „take off“?", "vzletět (letadlo), sundat", ["přistát", "obléct si", "nastoupit"], "Take off = vzlétnout nebo sundat."],
    [5, "Co znamená „run out of“?", "dojít, spotřebovat", ["utéct z", "vyběhnout ven", "rozběhnout se"], "Run out of = dojít (zásoby)."],
  ],
} };
