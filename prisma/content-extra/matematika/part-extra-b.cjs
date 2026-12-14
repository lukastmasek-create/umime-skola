// Doplňující otázky (prisma/build-courses-sql.cjs). Řádek: [obtížnost 1-5, otázka, správná, [3 špatné], vysvětlení]
module.exports = {
  extra: {
    "mat-cisla-do-10": [
      [2,"Kolik je 9 − 4 + 1?","6",["4","8","7"],"Počítej postupně zleva: 9 − 4 = 5, 5 + 1 = 6."],
    ],
    "mat-scitani-do-20": [
      [1,"Kolik je 19 − 9?","10",["9","11","13"],"Počítej na číselné ose od 19 o 9 míst doleva. Výsledek je 10. Kontrola: 10 + 9 = 19."],
      [1,"Kolik je 6 + 13?","19",["18","20","7"],"Využij desítku. Nejdřív 6 + 4 = 10, pak 10 + 9 = 19."],
      [2,"Kolik je 14 + 3?","17",["16","18","11"],"Začni na 14 a posuň se o 3 místa doprava: 15, 16, 17."],
      [2,"Kolik je 18 − 7?","11",["10","12","9"],"Začni na 18 a posuň se o 7 míst doleva: 17, 16, 15, 14, 13, 12, 11."],
    ],
    "mat-geometrie-tvary": [
      [      1, "Který tvar má tři rohy?", "trojúhelník", ["čtverec","kruh","obdélník"], "Trojúhelník má tři rohy."],
      [      1, "Který tvar je kulatý jako kolo?", "kruh", ["čtverec","trojúhelník","hranol"], "Kruh je kulatý."],
      [3,"Trojboký hranol má nahoře a dole po jednom trojúhelníku. Kolik vrcholů má toto těleso dohromady?","6",["3","5","9"],"Každá ze dvou podstav má 3 vrcholy. Dohromady je to 3 + 3 = 6 vrcholů."],
      [3,"Trojboký hranol má dvě trojúhelníkové podstavy a 3 hrany mezi nimi. Kolik má hran celkem?","9",["6","12","3"],"Na každém trojúhelníku jsou 3 hrany a další 3 vedou mezi nimi: 3 + 3 + 3 = 9."],
    ],
    "mat-nasobilka": [
      [      1, "Kolik je 1 · 9?", "9", ["1","10","0"], "Jedna krát cokoli je to samé."],
      [2,"Kolik je 5 · 8?","40",["35","45","30"],"Nejprve najdi desetinásobek: 10 · 8 = 80. Pětinásobek je polovina, tedy 80 : 2 = 40."],
    ],
    "mat-jednotky": [
      [      1, "Kolik kilogramů má 1 tuna?", "1000", ["100","10","10 000"], "1 t = 1000 kg."],
      [1,"Kolik centimetrů mají tři metry?","300",["30","3","3000"],"Metr má 100 cm a tři metry mají 3 · 100 = 300 cm."],
      [1,"Kolik dní má přestupný rok?","366",["360","364","365"],"V přestupném roce má únor o jeden den víc. K běžným 365 dnům přičteme jeden: 365 + 1 = 366 dní."],
      [1,"Ve třech lahvích je po jednom litru vody. Kolik litrů vody je v nich celkem?","3",["2","4","6"],"Každá ze tří lahví obsahuje jeden litr. Sečti 1 + 1 + 1 = 3 litry."],
      [2,"Kolik sekund mají dvě minuty?","120",["60","20","200"],"Každá minuta má 60 sekund. Ve dvou minutách je 60 + 60 = 120 sekund."],
      [3,"Kolik hodin uplyne za dva dny?","48",["24","12","72"],"Jeden den má 24 hodin, takže za dva dny uplyne 24 + 24 = 48 hodin."],
    ],
    "mat-delitelnost": [
      [1,"Které z čísel 2, 18, 20, 21 je dělitelné číslem 5?","20",["2","18","21"],"Platí 20 : 5 = 4 beze zbytku. Žádné jiné z nabízených čísel není násobkem čísla 5."],
    ],
  },
};
