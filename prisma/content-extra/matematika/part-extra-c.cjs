// Doplňující otázky (prisma/build-courses-sql.cjs). Řádek: [obtížnost 1-5, otázka, správná, [3 špatné], vysvětlení]
module.exports = {
  extra: {
    "mat-scitani-do-20": [
      [2,"Kolik je 15 − 8 + 4?","11",["3","19","7"],"Počítej postupně zleva: 15 − 8 = 7, 7 + 4 = 11."],
    ],
    "mat-geometrie-tvary": [
      [      2, "Kolik rohů má šestiúhelník?", "6", ["5","8","12"], "Šestiúhelník má šest rohů."],
    ],
    "mat-nasobilka": [
      [3,"Které číslo patří do okénka? 4 · □ = 32","8",["4","9","7"],"Hledej násobek čísla 4 rovný 32. Platí 4 · 8 = 32, doplň tedy 8."],
    ],
    "mat-delitelnost": [
      [1,"Které z čísel 7, 11, 13, 14 je dělitelné číslem 2?","14",["11","13","7"],"Platí 14 : 2 = 7 beze zbytku. Žádné jiné z nabízených čísel není násobkem čísla 2."],
    ],
  },
};
