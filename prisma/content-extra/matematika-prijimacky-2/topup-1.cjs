// Doplňující otázky (matematika – přijímačky 2) – aby každý kurz měl dost otázek pro losování ve hrách.
module.exports = {
  extra: {
    "mat-p-zaporna-cisla": [
      [1,"Kolik je −3 + 7?","4",["−4","−10","−3"],"Na ose začni v bodě −3. Posun doprava o 7 vede k výsledku −3 + 7 = 4."],
      [1,"Kolik je −5 − 2?","−7",["7","−3","−5"],"Na ose začni v bodě −5. Posun doleva o 2 vede k výsledku −5 − 2 = −7."],
      [2,"Kolik je (−4) · (−3)?","12",["−12","−7","−1"],"Nejprve bez znamének: 4 · 3 = 12. Čísla mají stejná znaménka, výsledek je proto kladný: 12."],
      [2,"Kolik je 12 : (−4)?","−3",["3","8","16"],"Nejprve bez znamének: 12 : 4 = 3. Čísla mají různá znaménka, výsledek je proto záporný: −3."],
      [3,"Kolik je −2 · 5 + 8?","−2",["18","2","−18"],"−10 + 8 = −2."],
      [3,"Které číslo je největší?","2",["−1","−5","0"],"Záporná čísla −5 a −1 leží vlevo od nuly. Číslo 2 je jediné kladné, a je tedy větší než nula i než obě záporná čísla."]
    ],
    "mat-p-mocniny": [
      [2,"Kolik je 10⁻²?","0,01",["0,1","100","−100"],"10⁻² = 1/100."],
      [3,"Kolik je √(2⁶)?","8",["6","4","12"],"Nejprve urči hodnoty mocnin a odmocnin: 2⁶ = 64. √64 = 8."],
      [3,"Kolik je 5² · 5³?","3 125",["625","125","25"],"Nejprve vypočítej mocniny: 5² = 5 · 5 = 25. 5³ = 5 · 5 · 5 = 125. 25 · 125 = 3 125."]
    ],
    "mat-p-vyrazy": [
      [1,"Zjednoduš: 2x + 3x","5x",["6x","5x²","x"],"Sečteme koeficienty u x: 2 + 3 = 5. Vyjde 5x."],
      [1,"Hodnota výrazu 2x + 1 pro x = 3 je:","7",["6","5","8"],"2·3 + 1 = 7."],
      [2,"Vyjádři (a + b)² bez závorek.","a² + 2ab + b²",["a² + b²","a² − b²","2a + 2b"],"Výraz (a + b)(a + b) dá po roznásobení a² + ab + ab + b², tedy a² + 2ab + b²."],
      [2,"Zjednoduš: 3(x − 2) + 4","3x − 2",["3x + 2","3x + 4","x − 2"],"3x − 6 + 4 = 3x − 2."],
      [3,"Rozlož na součin: x² − 9","(x − 3)(x + 3)",["(x − 9)(x + 1)","(x − 3)²","(x + 3)²"],"Číslo 9 je 3². Rozdíl čtverců x² − 3² tedy rozložíme na (x − 3)(x + 3)."],
      [3,"Řeš rovnici 2x − 5 = 7","x = 6",["x = 1","x = 12","x = −1"],"2x = 12, x = 6."]
    ],
    "mat-p-kombinatorika": [
      [1,"Kolik dvojic různých čísel lze vybrat z čísel 1, 2 a 3, když na pořadí nezáleží?","3",["6","2","9"],"Lze vybrat dvojice (1, 2), (1, 3) a (2, 3). V obráceném pořadí by šlo o tytéž dvojice, takže jsou celkem tři."],
      [1,"Kolik je všech pořadí tří různých předmětů?","6",["3","9","12"],"3! = 6."],
      [2,"Kolik uspořádaných dvojic různých lidí lze sestavit ze čtyř osob?","12",["6","8","16"],"Prvního člověka vyber ze čtyř, druhého ze tří zbývajících. Záleží na pořadí, tedy 4 · 3 = 12 dvojic."],
      [2,"Kolik různých pěticiferných čísel sestavíš z číslic 2, 3, 5, 7 a 9, když každou použiješ právě jednou?","120",["25","5","60"],"Žádná z číslic není nula, na první místo proto můžeš dát kteroukoli z pěti. Celkem je to 5 · 4 · 3 · 2 · 1 = 120 čísel."],
      [3,"Kolika způsoby lze vybrat 2 osoby z 5, pořadí nerozhoduje?","10",["20","5","25"],"Na výběr máme nejprve 5 možností a pak 4. Každá dvojice vznikne ve dvou pořadích. Proto počítáme 5 · 4 : 2 = 10."],
      [3,"Kolik různých trojic lze vybrat ze čtyř osob, nezáleží-li na pořadí?","4",["6","12","24"],"Ze čtyř osob vynecháme jednu. Na výběr máme čtyři možnosti, takže vzniknou čtyři trojice."]
    ],
    "mat-p-desetinna-cisla": [
      [1,"Kolik je 0,5 + 0,25?","0,75",["0,3","0,55","0,8"],"Počítej v setinách. Počet setin v čísle 0,50 je 50, v čísle 0,25 je to 25. Sečti je: 50 + 25 = 75. Po převodu zpět dostaneš 0,75."],
      [1,"Kolik je 2,4 · 10?","24",["240","2,4","23"],"Při násobení číslem 10 posuň desetinnou čárku o jedno místo doprava. Kde chybějí číslice, doplň nuly: 2,4 · 10 = 24."],
      [2,"Kolik je 7,2 : 0,4?","18",["180","1,8","7,6"],"Vynásob obě čísla stejným číslem 10, aby zmizely desetinné čárky. Podíl se tím nezmění: 72 : 4 = 18."],
      [2,"Zaokrouhli 3,46 na desetiny.","3,5",["3,4","3,0","4,0"],"Setiny 6 ≥ 5, takže 3,4|6 → 3,5."],
      [3,"Převeď 3/8 na desetinné číslo.","0,375",["0,38","0,83","3,8"],"3 : 8 = 0,375."],
      [3,"Kolik je 1,2² ?","1,44",["2,4","1,2","0,144"],"1,2 · 1,2 = 1,44."]
    ],
    "mat-p-kruh-valec": [
      [1,"Vzorec pro obvod kruhu je:","o = 2πr",["o = πr²","o = 4r","o = r²"],"Obvod spočítáme jako součin čísla π a průměru d. Protože d = 2r, můžeme psát o = πd = 2πr."],
      [1,"Vzorec pro obsah kruhu je:","S = πr²",["S = 2πr","S = 4r²","S = r²/2"],"Pro obsah násobíme číslem π druhou mocninu poloměru: S = πr². Výraz 2πr určuje obvod, nikoli obsah."],
      [2,"Kruh má poloměr 2 cm. Jaký je jeho obsah při použití π ≈ 3,14?","12,56 cm²",["6,28 cm²","4 cm²","3,14 cm²"],"Poloměr umocníme na druhou a násobíme přibližnou hodnotou π. Vyjde 3,14 · 2² = 12,56 cm²."],
      [2,"Objem válce s r = 1 m a v = 2 m (π ≈ 3,14) je:","6,28 m³",["3,14 m³","12,56 m³","2 m³"],"V = πr²v = 3,14 · 2 = 6,28."],
      [3,"Válec má poloměr podstavy 1 m a výšku 1 m. Jaký je jeho celkový povrch? Použij π ≈ 3,14.","12,56 m²",["6,28 m²","3,14 m²","9,42 m²"],"Dvě podstavy mají dohromady obsah 2π m² a plášť rovněž 2π m². Povrch je 4π m², tedy přibližně 12,56 m²."],
      [3,"Který popis přesně vymezuje kružnici se středem S a kladným poloměrem r?","všechny body roviny ve vzdálenosti r od S",["všechny body roviny ve vzdálenosti nejvýše r od S","všechny body roviny ve vzdálenosti menší než r od S","všechny body roviny ve vzdálenosti větší než r od S"],"Na kružnici leží všechny body roviny ve vzdálenosti přesně r od středu S. Přidáme-li vnitřní body, dostaneme kruh."]
    ]
  }
};
