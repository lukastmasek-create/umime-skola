// Doplňující otázky (prisma/build-courses-sql.cjs). Řádek: [obtížnost 1-5, otázka, správná, [3 špatné], vysvětlení]
module.exports = {
  extra: {
    "mat-p-kombinatorika": [
      [      1, "Kolik je 3!?", "6", ["3","9","12"], "3! = 3 · 2 · 1 = 6."],
      [      1, "Kolik je 2!?", "2", ["1","4","6"], "2! = 2 · 1 = 2."],
      [2,"Kolik je 4!?","24",["12","20","36"],"Faktoriál je součin všech přirozených čísel od 1 do 4. Proto 4! = 4 · 3 · 2 · 1 = 24."],
      [2,"Kolik je 5!/3!?","20",["10","30","60"],"Čitatel rozepíšeme jako 5! = 5 · 4 · 3!. Zkrátíme společný činitel 3! ve zlomku, takže vyjde 5 · 4 = 20."],
      [4,"Kolik je 6!?","720",["120","360","1440"],"Faktoriál je součin všech přirozených čísel od 1 do 6. Proto 6! = 6 · 5 · 4 · 3 · 2 · 1 = 720."],
      [4,"Ze skupiny 5 lidí vybíráme tři. Kolik různých trojic lze sestavit, pokud nezáleží na pořadí?","10",["6","15","20"],"Při výběru s pořadím máme 5 · 4 · 3 možností. Každou trojici lze seřadit 3 · 2 · 1 = 6 způsoby. Počet různých trojic je tedy 60 : 6 = 10."],
      [4,"Ze skupiny 6 lidí vybíráme tři. Kolik různých trojic lze sestavit, pokud nezáleží na pořadí?","20",["15","30","40"],"Při výběru s pořadím máme 6 · 5 · 4 možností. Každou trojici lze seřadit 3 · 2 · 1 = 6 způsoby. Počet různých trojic je tedy 120 : 6 = 20."],
      [4,"Kolik je 5!/2!?","60",["30","120","20"],"Čitatel rozepíšeme jako 5! = 5 · 4 · 3 · 2!. Zkrátíme společný činitel 2! ve zlomku, takže vyjde 5 · 4 · 3 = 60."],
      [      4, "Kolik je 4! · 2!?", "48", ["24","36","64"], "24 · 2 = 48."],
      [5,"Kolika způsoby se může sedm různých lidí seřadit za sebou do jedné řady?","5040",["720","4320","5400"],"Na první místo je sedm možností, pak postupně o jednu méně. Pořadí je 7 · 6 · 5 · 4 · 3 · 2 · 1 = 5 040."],
      [5,"Ve skupině je 10 lidí včetně Pavla. Kolik různých dvojic můžeme vybrat, nemá-li v žádné být Pavel? Na pořadí nezáleží.","36",["45","72","9"],"Bez Pavla zbývá 9 lidí. Pro dvojici máme 9 · 8 možností s pořadím. Protože pořadí nerozlišujeme, každá dvojice se započítala dvakrát. Vyjde 9 · 8 : 2 = 36."],
      [5,"Ze skupiny 8 lidí vybíráme tři. Kolik různých trojic lze sestavit, pokud nezáleží na pořadí?","56",["48","64","112"],"Při výběru s pořadím máme 8 · 7 · 6 možností. Každou trojici lze seřadit 3 · 2 · 1 = 6 způsoby. Počet různých trojic je tedy 336 : 6 = 56."],
      [5,"Kolik různých čtveřic lze vybrat z 6 osob?","15",["10","20","24"],"Každé vybrané čtveřici odpovídá dvojice lidí, které jsme vynechali. Dvojic bez pořadí je 6 · 5 : 2 = 15, tedy i čtveřic je 15."],
      [5,"Kolik různých čtveřic lze vybrat z 5 osob?","5",["4","10","20"],"Každá čtveřice je určena tím, který jediný člověk se do ní nedostane. Vynechat můžeme kteréhokoli z pěti lidí, proto existuje pět čtveřic."],
      [5,"Kolik je 10!/8!?","90",["80","100","720"],"Čitatel rozepíšeme jako 10! = 10 · 9 · 8!. Zkrátíme společný činitel 8! ve zlomku, takže vyjde 10 · 9 = 90."],
      [5,"Kolik je 6!/4!?","30",["24","36","120"],"Čitatel rozepíšeme jako 6! = 6 · 5 · 4!. Zkrátíme společný činitel 4! ve zlomku, takže vyjde 6 · 5 = 30."],
      [5,"Kolik je 9!/7!?","72",["63","81","504"],"Čitatel rozepíšeme jako 9! = 9 · 8 · 7!. Zkrátíme společný činitel 7! ve zlomku, takže vyjde 9 · 8 = 72."],
    ],
    "mat-p-kruh-valec": [
      [      2, "Kruh má poloměr 7 cm (π ≈ 3). Jaký je jeho obsah?", "147 cm²", ["140 cm²","150 cm²","128 cm²"], "3 · 7² = 147."],
      [      2, "Kruh má poloměr 8 cm (π ≈ 3). Jaký je jeho obsah?", "192 cm²", ["180 cm²","196 cm²","160 cm²"], "3 · 8² = 192."],
      [      2, "Kruh má poloměr 5 cm (π ≈ 3). Jaký je jeho obsah?", "75 cm²", ["70 cm²","80 cm²","65 cm²"], "3 · 5² = 75."],
      [      2, "Kruh má poloměr 6 cm (π ≈ 3). Jaký je jeho obsah?", "108 cm²", ["100 cm²","118 cm²","96 cm²"], "3 · 6² = 108."],
      [      2, "Kruh má poloměr 10 cm (π ≈ 3). Jaký je jeho obsah?", "300 cm²", ["290 cm²","310 cm²","330 cm²"], "3 · 10² = 300."],
    ],
  },
};
