// Doplňky pro obcanka-6-9: čtyři kurzy, kterým chybělo 5–6 otázek,
// hlavně na obtížnostech 1 a 5 (kmenové soubory měly nejvíc obsahu
// uprostřed a okraje zůstaly nedoplněné).
module.exports = { extra: {
  // ---------------- Člověk ve společnosti ----------------
  "obc-clovek-spolecnost": [
    [1, "Kolik lidí tvoří rodinu nejméně?", "dva (rodič a dítě)", ["jeden", "pět", "deset"], "Rodinu tvoří nejméně dva lidé."],
    [1, "Co je sousedství?", "vztahy lidí, kteří bydlí blízko sebe", ["příbuzenství", "škola", "firma"], "Sousedé, sousedství."],
    [5, "Co je sociální mobilita?", "pohyb člověka mezi společenskými vrstvami", ["stěhování do jiné země", "změna zaměstnání", "stárnutí"], "Mobilita = vzestup či sestup."],
    [5, "Co je skupinová dynamika?", "vztahy a změny uvnitř skupiny lidí", ["velikost skupiny", "počet členů", "místo setkání"], "Dynamika skupiny."],
    [5, "Co je mediální gramotnost?", "schopnost kriticky číst a ověřovat informace z médií", ["rychlost psaní", "znalost reklam", "počet sledujících"], "Mediální gramotnost, kritické myšlení."],
  ],

  // ---------------- Práva, povinnosti a zákony ----------------
  "obc-prava-povinnosti": [
    [1, "Co je právo?", "soubor závazných pravidel chráněných státem", ["názor většiny", "zvyk", "morálka"], "Právo vynucuje stát."],
    [1, "Kdo chrání bezpečnost lidí a majetku?", "policie", ["advokát", "notář", "soud"], "Policie chrání bezpečnost."],
    [2, "Kdo sepisuje smlouvy a ověřuje podpisy?", "notář", ["policie", "soud", "starosta"], "Notář ověřuje právní úkony."],
    [5, "Co je veřejnoprávní smlouva?", "smlouva mezi státem a občanem či firmou", ["smlouva mezi dvěma firmami", "ústní dohoda", "pracovní smlouva"], "Veřejné právo chrání veřejný zájem."],
    [5, "Co je promlčení?", "zánik práva, pokud se neuplatní včas", ["zrušení zákona", "odklad platby", "náhrada škody"], "Promlčecí lhůta."],
  ],

  // ---------------- Stát, demokracie a volby ----------------
  "obc-stat-demokracie": [
    [1, "Co je stát?", "území s obyvateli a vládou", ["město", "kraj", "obec"], "Stát má území, obyvatele a moc."],
    [1, "Kde zasedá Parlament ČR?", "v Praze", ["v Brně", "v Ostravě", "v Plzni"], "Parlament sídlí v Praze."],
    [5, "Co je aktivní volební právo?", "právo volit", ["právo být zvolen", "právo demonstrovat", "právo stávkovat"], "Aktivní = volit, pasivní = být volen."],
    [5, "Co je interpelace?", "dotaz poslance na vládu nebo ministra", ["návrh zákona", "volební lístek", "rozsudek"], "Interpelace, kontrola vlády."],
    [5, "Co je imunita poslance?", "ochrana před stíháním pro hlasování a projevy ve sněmovně", ["osvobození od daní", "doživotní plat", "právo vetovat zákony"], "Poslanecká imunita."],
    [5, "Co je zákonodárná iniciativa vlády?", "právo vlády předložit návrh zákona", ["právo soudit", "právo vetovat ústavu", "právo rozpustit soud"], "Vláda navrhuje zákony."],
  ],

  // ---------------- Evropská unie a svět ----------------
  "obc-eu-svet": [
    [1, "Kde sídlí Evropská komise?", "v Bruselu", ["v Praze", "v Berlíně", "v Římě"], "Brusel, sídlo Komise."],
    [1, "Co je OSN?", "organizace spojených národů", ["vojenská aliance", "evropská unie", "soud"], "OSN, mezinárodní organizace."],
    [1, "Co je NATO?", "vojenská aliance", ["hospodářská unie", "soud", "parlament"], "NATO, obranná aliance."],
    [1, "Co znamená EU?", "Evropská unie", ["Evropský úřad", "Evropa univerzitní", "Evropská ústava"], "EU = Evropská unie."],
    [2, "Kolik hvězd je na vlajce EU?", "dvanáct", ["deset", "patnáct", "dvacet sedm"], "Dvanáct hvězd, symbol jednoty."],
    [5, "Co je Lisabonská smlouva?", "smlouva EU platná od roku 2009", ["smlouva o NATO", "dohoda o euru", "úmluva OSN"], "Lisabonská smlouva, 2009."],
    [5, "Co je Evropský hospodářský prostor?", "prostor EU a několika dalších států pro volný pohyb", ["eurozóna", "NATO", "OSN"], "EHP, Norsko, Island."],
  ],
} };
