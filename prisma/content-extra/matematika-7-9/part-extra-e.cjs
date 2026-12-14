// Doplňující otázky (prisma/build-courses-sql.cjs). Řádek: [obtížnost 1-5, otázka, správná, [3 špatné], vysvětlení]
module.exports = {
  extra: {
    "mat-9-podobnost-goniometrie": [
      [      1, "Kolik je sin 90° − cos 0°?", "0", ["1","2","−1"], "1 − 1 = 0."],
    ],
    "mat-9-teleso-jehlan-kuzel-koule": [
      [2,"O kolik stěn má trojboký hranol více než trojboký jehlan, počítáme-li i podstavy?","1",["2","3","4"],"Hranol má dvě podstavy a tři boční stěny, tedy pět stěn. Jehlan má jednu podstavu a tři boční stěny, tedy čtyři. Rozdíl je jedna stěna."],
    ],
    "mat-9-financni-matematika": [
      [      2, "Kolik Kč je 5 % z 600 Kč?", "30 Kč", ["3 Kč","300 Kč","60 Kč"], "600 · 0,05 = 30."],
      [3,"Zboží původně stálo 480 Kč. Sleva činí 25 %. Kolik zaplatíš po slevě?","360 Kč",["120 Kč","455 Kč","240 Kč"],"Čtvrtina původní ceny je 480 : 4 = 120 Kč. Po slevě zaplatíš 480 − 120 = 360 Kč."],
      [4,"Vklad 8 000 Kč se úročí 2,5 % ročně. Úroky se na konci roku připíší k vkladu a dále úročí. Daň a poplatky nepočítej. Kolik bude na účtu po 2 letech?","8 405 Kč",["8 400 Kč","8 200 Kč","8 205 Kč"],"Za každý rok násobíš dosavadní zůstatek číslem 1,025. Po prvním roce: 8 000 · 1,025 = 8 200 Kč. Po druhém roce: 8 200 · 1,025 = 8 405 Kč."],
      [5,"Půjčku 100 000 Kč s jednoduchým úročením splatíš najednou po dvou letech. Sazba je 6 % ročně. Poplatky nepočítej. Kolik korun zaplatíš jen na úrocích?","12 000 Kč",["6 000 Kč","120 000 Kč","24 000 Kč"],"Za každý rok se úrok počítá z původní částky: 100 000 · 0,06 = 6 000 Kč. Za dva roky je to 2 · 6 000 = 12 000 Kč."],
    ],
    "mat-9-slovni-ulohy": [
      [      2, "Sešit stojí 35 Kč, pero 12 Kč. Kolik stojí 3 sešity a 2 pera?", "129 Kč", ["82 Kč","47 Kč","105 Kč"], "3 · 35 + 2 · 12 = 105 + 24 = 129."],
      [      3, "Ve třídě je 24 žáků, 3/8 jich hraje fotbal. Kolik jich hraje?", "9", ["8","12","3"], "24 : 8 · 3 = 9."],
      [4,"Auto ujelo 180 km za 2 hodiny a hned poté dalších 120 km za 1,5 hodiny. Jaká byla průměrná rychlost celé cesty? Zaokrouhli na desetiny km/h.","85,7 km/h",["80 km/h","60 km/h","90 km/h"],"Celková vzdálenost je 180 + 120 = 300 km, čas činí 2 + 1,5 = 3,5 h. Průměrná rychlost tedy činí 300 : 3,5 ≈ 85,7 km/h."],
      [5,"Dva pracovníci udělají práci za 6 dní, první sám za 10 dní. Kolik dní by práci dělal druhý sám?","15 dní",["12 dní","20 dní","16 dní"],"Za den zvládnou oba dohromady 1/6 práce, první sám 1/10 práce. Druhý zvládne 1/6 − 1/10 = 5/30 − 3/30 = 1/15 práce denně. Sám ji dokončí za 15 dní."],
      [5,"Směs váží 500 g a obsahuje 40 % ovocné složky. Přidáme 300 g směsi s podílem ovoce 20 %. Kolik gramů ovoce obsahuje výsledná směs?","260 g",["200 g","240 g","320 g"],"První část obsahuje 500 · 0,4 = 200 g ovoce, druhá 300 · 0,2 = 60 g. Celkem jde o 200 + 60 = 260 g."],
    ],
  },
};
