// Doplňující otázky (matematika – přijímačky 2) – cíl: 30 otázek na kurz.
module.exports = {
  extra: {
    "mat-p-zaporna-cisla": [
      [1,"Kolik je 5 − 8?","−3",["3","13","5"],"Na ose začni v bodě 5. Posun doleva o 8 vede k výsledku 5 − 8 = −3."],
      [1,"Kolik je −6 + 2?","−4",["4","−8","8"],"Začni na číselné ose u −6. Přičti 2, tedy udělej dva kroky doprava: −6 → −5 → −4."],
      [2,"Kolik je (−2) · 7?","−14",["14","5","−9"],"Nejprve bez znamének: 2 · 7 = 14. Čísla mají různá znaménka, výsledek je proto záporný: −14."],
      [2,"Kolik je −20 : 4?","−5",["5","−16","16"],"Nejdřív počítej bez znamének: 20 : 4 = 5. Záporné číslo dělíš kladným, podíl je tedy záporný: −5."],
      [3,"Kolik je |−9|?","9",["−9","0","−1"],"Absolutní hodnota je vzdálenost od nuly na číselné ose. Číslo −9 leží devět jednotek od nuly, proto |−9| = 9."],
      [3,"Které porovnání čísel −7 a −3 je správně?","−7 < −3",["−7 > −3","−7 = −3","Čísla nelze porovnat."],"Číslo −7 leží na číselné ose o čtyři jednotky vlevo od −3. Proto −7 < −3."],
      [4,"Kolik je −3 · (−4) · (−1)?","−12",["12","−7","7"],"Nejprve −3 · (−4) = 12. Násobíme ještě jedním záporným číslem: 12 · (−1) = −12."],
      [4,"Kolik je −15 + 9 − 4?","−10",["10","−20","−8"],"−15 + 9 = −6, −6 − 4 = −10."],
      [5,"Kolik je (−1)⁵?","−1",["1","5","−5"],"Lichá mocnina záporného čísla je záporná."]
    ],
    "mat-p-mocniny": [
      [1,"Kolik je 4²?","16",["8","6","12"],"4·4 = 16."],
      [3,"Kolik je 5⁰?","1",["0","5","nelze určit"],"Každé nenulové číslo na nultou je 1."],
      [3,"Kolik je 3⁻¹?","1/3",["3","−3","−1/3"],"3⁻¹ = 1/3."],
      [4,"Kolik je √(0,25)?","0,5",["0,05","0,25","2,5"],"0,5² = 0,25."],
      [4,"Kolik je 2³ · 2²?","32",["16","8","64"],"Nejprve vypočítej mocniny: 2³ = 2 · 2 · 2 = 8. 2² = 2 · 2 = 4. 8 · 4 = 32."],
      [5,"Kolik je (2²)³?","64",["32","8","16"],"Začni uvnitř závorek: 2² = 2 · 2 = 4. 4³ = 4 · 4 · 4 = 64."],
      [5,"Kolik je ∛27?","3",["9","27","2"],"3³ = 27."]
    ],
    "mat-p-vyrazy": [
      [1,"Zjednoduš: 4a − a","3a",["5a","4","3"],"4a − a = 3a."],
      [1,"Hodnota výrazu 3x − 2 pro x = 4 je:","10",["14","12","8"],"3·4 − 2 = 10."],
      [2,"Zjednoduš: 2(x + 3) − x","x + 6",["x + 3","3x + 6","2x + 3"],"2x + 6 − x = x + 6."],
      [2,"Roznásob: (a + 2)(a − 2)","a² − 4",["a² + 4","a² − 2","a² + 2a − 4"],"Po roznásobení se členy 2a a −2a zruší. Zůstane a² − 2² = a² − 4."],
      [3,"Řeš: 3x + 4 = 19","x = 5",["x = 6","x = 7","x = 4"],"3x = 15, x = 5."],
      [3,"Vyřeš rovnici x/2 = 7.","x = 14",["x = 3,5","x = 9","x = 5"],"Vynásob obě strany dvěma: x = 2 · 7 = 14. Kontrola: 14 : 2 = 7."],
      [4,"Zjednoduš: (x + 1)² − x²","2x + 1",["2x² + 1","x + 1","1"],"Rozvineme čtverec dvojčlenu: x² + 2x + 1 − x². Oba členy s x² se odečtou, takže zbude 2x + 1."],
      [4,"Rozlož: x² + 5x","x(x + 5)",["x(x − 5)","(x + 5)²","x² (5 + x)"],"Oba členy obsahují x: x · x + x · 5 = x(x + 5)."],
      [5,"Rozlož: x² − 4x + 4","(x − 2)²",["(x + 2)²","(x − 4)²","(x − 2)(x + 2)"],"Prostřední člen je −2 · 2 · x a číslo 4 je 2². Jde tedy o druhou mocninu (x − 2)²."]
    ],
    "mat-p-kombinatorika": [
      [1,"Kolika způsoby lze vedle sebe na polici seřadit čtyři různé knihy?","24",["4","12","16"],"Na první místo máš čtyři knihy, dál vždy o jednu méně. Počet pořadí je 4 · 3 · 2 · 1 = 24."],
      [1,"Skupina má šest členů. Kolika způsoby z nich lze vybrat jednoho zástupce?","6",["1","12","36"],"Za zástupce můžeš vybrat kteréhokoli ze šesti členů. Každý člen představuje právě jednu možnost, celkem jich tedy je šest."],
      [2,"Ve skupině jsou čtyři osoby. Kolika způsoby vybereme dva zástupce se stejnou úlohou, když nezáleží na pořadí?","6",["8","12","4"],"Na výběr máme nejprve 4 možností a pak 3. Každá dvojice vznikne ve dvou pořadích. Proto počítáme 4 · 3 : 2 = 6."],
      [2,"Kolik různých dvojciferných čísel lze sestavit z číslic 1, 2, 3 bez opakování?","6",["9","3","12"],"3·2 = 6."],
      [3,"Kolik různých trojic lze vytvořit z 5 osob (pořadí nerozhoduje)?","10",["15","20","60"],"Ke každé trojici patří právě dva nevybraní lidé. Takových dvojic je 5 · 4 : 2 = 10, protože pořadí uvnitř dvojice nerozhoduje."],
      [3,"Kolika různými způsoby lze seřadit 3 různé barvy do jedné řady?","6",["2","9","18"],"Po obsazení každého místa je na výběr vždy o jednu možnost méně. Počty možností vynásobíme: 3 · 2 · 1 = 6."],
      [4,"Značka má nejprve dvě různá písmena a pak dvě různé číslice. Vybíráš z písmen A, B, C, D a z číslic 1, 2, 3, 4. Kolik různých značek vytvoříš?","144",["192","256","36"],"Pro písmena je 4 · 3 = 12 pořadí. Pro číslice také 4 · 3 = 12. Každé pořadí písmen lze spojit s každým pořadím číslic: 12 · 12 = 144."],
      [5,"Kolik různých dvoupísmenných řetězců sestavíš z písmen A a B, když každé použiješ právě jednou?","2",["1","4","3"],"Existují jen dvě pořadí: AB a BA."]
    ],
    "mat-p-desetinna-cisla": [
      [1,"Kolik je 1,5 + 2,3?","3,8",["3,5","4,8","2,8"],"Sečti celé části 1 + 2 = 3 a desetiny 5 + 3 = 8. Dohromady jsou to tři celé a osm desetin, tedy 3,8."],
      [1,"Kolik je 5,0 − 1,2?","3,8",["4,2","3,2","3,9"],"Od pěti celých odečti nejdřív jednu celou a potom dvě desetiny: 5,0 − 1 = 4,0 a 4,0 − 0,2 = 3,8."],
      [2,"Kolik je 0,3 · 4?","1,2",["1,4","0,12","12"],"Čtyřikrát tři desetiny je dvanáct desetin. Deset desetin tvoří jeden celek, zbývají dvě desetiny: 1,2."],
      [2,"Kolik je 6 : 0,5?","12",["3","1,2","30"],"V každé celé jednotce jsou dvě poloviny. V šesti celcích je tedy 6 · 2 = 12 polovin."],
      [3,"Zaokrouhli 7,849 na desetiny.","7,8",["7,9","8,0","7,85"],"V čísle 7,849 je na místě desetin osmička a na místě setin čtyřka. Čtyřka je menší než 5, proto ponecháme osm desetin a dostaneme 7,8. Nezaokrouhlujeme nejprve na setiny."],
      [3,"Převeď 0,75 na zlomek.","3/4",["7/5","75/10","3/5"],"Číslo 0,75 představuje 75 setin, tedy 75/100. Vyděl čitatele i jmenovatele číslem 25 a dostaneš 3/4."],
      [4,"Kolik je 2,5 · 0,4?","1",["0,1","10","0,01"],"Vynásob 25 · 4 = 100. V obou činitelích je dohromady dvojice desetinných míst, proto 100 vyděl stem: 1,00 = 1."],
      [4,"Kolik je 0,2 : 0,04?","5",["0,5","50","0,05"],"Vynásob obě čísla stem. Podíl se nezmění a můžeš dělit celá čísla: 0,2 : 0,04 = 20 : 4 = 5."],
      [5,"Kolik je 1,3 · 1,3?","1,69",["1,6","2,6","1,33"],"Nejdřív spočítej 13 · 13 = 169. Každý činitel měl jedno desetinné místo, proto v součinu odděl dvě místa zprava: 1,69."]
    ],
    "mat-p-kruh-valec": [
      [1,"Kterou vzdáleností je určen poloměr kružnice?","od středu k libovolnému bodu kružnice",["mezi protilehlými konci průměru","mezi libovolnými dvěma body kružnice","od středu k sobě samému"],"Každý bod na kružnici je od jejího středu stejně daleko. Tato vzdálenost je poloměr. Průměr je dvakrát tak dlouhý."],
      [1,"Jaká je délka průměru kružnice vzhledem k poloměru této kružnice?","dvojnásobek poloměru",["jeden poloměr","polovina poloměru","čtyřnásobek poloměru"],"Střed rozděluje průměr na dva úseky délky r. Dohromady tedy měří r + r = 2r."],
      [2,"Obvod kruhu s poloměrem 3 cm (π ≈ 3,14) je:","18,84 cm",["9,42 cm","28,26 cm","3,14 cm"],"Použijeme o = 2πr. Při poloměru 3 cm vychází obvod přibližně 2 · 3,14 · 3 = 18,84 cm."],
      [2,"Obsah kruhu s průměrem 10 cm (π ≈ 3,14) je:","78,5 cm²",["31,4 cm²","157 cm²","314 cm²"],"Údaj 10 cm je průměr, tedy poloměr měří 5 cm. Obsah vyjde přibližně 3,14 · 5² = 78,5 cm²."],
      [3,"Objem válce s r = 2 cm a v = 5 cm (π ≈ 3,14) je:","62,8 cm³",["31,4 cm³","125,6 cm³","10 cm³"],"Objem válce je součin obsahu podstavy a výšky. Po dosazení dostaneme přibližně 3,14 · 2² · 5 = 62,8 cm³."],
      [3,"Poloměr podstavy válce je 1 m a jeho výška 3 m. Jaký je obsah jeho pláště? Počítej s π ≈ 3,14.","18,84 m²",["9,42 m²","6,28 m²","3,14 m²"],"Rozvinutý plášť tvoří obdélník. Jeho délka je 2πr a šířka odpovídá výšce válce. Vyjde přibližně 2 · 3,14 · 1 · 3 = 18,84 m²."],
      [4,"Co je tětiva kružnice?","úsečka spojující dva body kružnice",["přímka procházející středem","tečna","oblouk"],"Tětiva je úsečka s oběma krajními body na kružnici. Na rozdíl od oblouku je přímá. Prochází-li středem, jde o průměr."],
      [4,"Která přímka je tečnou dané kružnice?","přímka s právě jedním společným bodem s kružnicí",["přímka procházející středem","přímka se dvěma společnými body s kružnicí","přímka bez společného bodu s kružnicí"],"Tečna se kružnice dotýká v jediném bodě. Přímka se dvěma průsečíky je sečna."],
      [5,"Válec má poloměr podstavy 1 cm. Jeho plášť má stejný obsah jako obě podstavy dohromady. Jaký je celkový povrch válce? Použij π ≈ 3,14.","12,56 cm²",["6,28 cm²","3,14 cm²","9,42 cm²"],"Obě podstavy mají obsah 2π · 1² cm² = 2π cm². Plášť má stejný obsah, takže povrch válce je 4π cm², přibližně 12,56 cm²."]
    ]
  }
};
