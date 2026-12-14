// Doplňky pro fyzika-dalsi.cjs: Práce a výkon + Jednotky a měření.
module.exports = {
  "extra": {
    "fyz-prace-vykon": [
      [1,"V kterém případě síla ruky na tašku určitě nekoná mechanickou práci?","když ruka drží tašku v klidu",["když ji ruka zvedá z podlahy","když ji táhne ve směru posunutí","když ji ruka tlačí ve směru pohybu"],"Pokud taška zůstává na místě, neposouvá se ani působiště síly. Práce této síly na tašce je nulová."],
      [1,"Kdy vykoná stálá síla práci právě 1 J?","při působení 1 N na dráze 1 m ve směru pohybu",["při působení 1 N na dráze 1 m kolmo k pohybu","při působení 1 N bez posunutí","při působení 1 N na dráze 2 m ve směru pohybu"],"Ve směru pohybu je práce součinem síly a dráhy: 1 N × 1 m = 1 J."],
      [1,"Ve které z těchto jednotek se na vyúčtování běžně uvádí spotřebovaná elektrická energie?","v kilowatthodinách",["v newtonech","v joulech za sekundu","ve voltech"],"Kilowatthodina je jednotka energie. Joule za sekundu je watt, tedy jednotka výkonu."],
      [1,"Na kterých dvou veličinách závisí práce stálé síly působící ve směru přímočarého pohybu?","na velikosti síly a na dráze",["jen na době pohybu","jen na hmotnosti tělesa","na teplotě a barvě tělesa"],"Je-li síla rovnoběžná s posunutím a působí v jeho směru, násobíme její velikost uraženou dráhou."],
      [2,"Jakou práci vykoná stálá síla 20 N, když těleso posune o 4 m ve svém směru?","80 J",["5 J","24 J","0,2 J"],"Síla působí ve směru posunutí, takže práce je 20 N × 4 m = 80 J."],
      [2,"Jaký je průměrný výkon stroje, který za 3 s vykoná práci 600 J?","200 W",["1 800 W","3 W","600 W"],"Průměrný výkon vyjde 600 J / 3 s = 200 W. Čas už je uveden v sekundách."],
      [2,"Žárovka spotřebuje 6 J elektrické energie za 2 s. Jaký je její průměrný elektrický příkon?","3 W",["12 W","0,33 W","6 W"],"Podíl spotřebované energie a doby je příkon: 6 J / 2 s = 3 W. Užitečný světelný výkon by byl jiná veličina."],
      [4,"Jeřáb zvedne náklad o hmotnosti 100 kg o 5 m. Jakou práci tím vykoná proti tíhové síle při g = 10 m/s²?","5 000 J",["500 J","50 J","500 000 J"],"Tíhová síla má velikost 100 × 10 = 1 000 N. Práce proti ní je 1 000 × 5 = 5 000 J."],
      [4,"Stroj o příkonu 500 W má užitečný výkon 400 W. Jaká je jeho účinnost v procentech?","80 %",["20 %","125 %","90 %"],"Účinnost je poměr výkonu k příkonu: 400 / 500 = 0,8. Po převodu na procenta dostaneme 80 %."],
      [4,"Kolik elektrické energie spotřebuje přístroj se stálým příkonem 2 kW za 3 h nepřetržitého provozu?","6 kWh",["5 kWh","0,7 kWh","60 kWh"],"Spotřebovaná energie je 2 kW × 3 h = 6 kWh. Při výpočtu v kilowatthodinách čas nepřevádíme na sekundy."],
      [4,"Dvě dřevěné plochy o sebe třeme a jejich teplota stoupá. Která energie se tím hlavně zvyšuje?","vnitřní energie dřeva",["tíhová polohová energie dřeva","jaderná energie dřeva","energie elektrického pole"],"Při tření se mechanická energie mění zejména na vnitřní energii. Ohřáté dřevo může následně předávat teplo okolí."],
      [5,"Jaký je průměrný užitečný výkon při zvednutí břemene o hmotnosti 50 kg o 2 m za 2 s? Počítej pouze práci proti tíhové síle při g = 10 m/s².","500 W",["250 W","1 000 W","100 W"],"Užitečná práce je 50 × 10 × 2 = 1 000 J. Tuto práci vykonáme za 2 s, takže průměrný výkon je 500 W."],
      [5,"Přístroj má stálý příkon 1 kW a běží 5 h. Kolik stojí pouze spotřebovaná energie při ceně 6 Kč za 1 kWh?","30 Kč",["11 Kč","5 Kč","60 Kč"],"Přístroj spotřebuje 1 × 5 = 5 kWh. Při ceně 6 Kč za kilowatthodinu zaplatíme za tuto energii 30 Kč."],
      [5,"Jakou práci odvede motor při stálém užitečném výkonu 2 kW za 10 s?","20 000 J",["200 J","2 000 J","20 J"],"Převedeme 2 kW na 2 000 W a násobíme dobou: 2 000 × 10 = 20 000 J."],
      [5,"Jaká je účinnost motoru s příkonem 4 kW a užitečným výkonem 3 kW?","75 %",["133 %","70 %","85 %"],"Jednotky výkonu jsou stejné, proto stačí vypočítat poměr 3 / 4 = 0,75. V procentech je to 75 %."],
      [5,"Kolik elektřiny spotřebuje topení se stálým příkonem 1,5 kW za 4 hodiny nepřetržitého provozu?","6 kWh",["4,5 kWh","1,5 kWh","60 kWh"],"Spotřebu v kilowatthodinách získáme jako součin příkonu v kilowattech a času v hodinách: 1,5 × 4 = 6 kWh."]
    ],
    "fyz-jednotky-mereni": [
      [1,"Která jednotka objemu v SI se získá vynásobením metru metrem a ještě jednou metrem?","metr krychlový",["litr","centilitr","hektolitr"],"Objem je odvozená veličina. Součinem tří délek v metrech dostaneme metr krychlový se značkou m³."],
      [
        1,
        "Kolik metrů je 1 kilometr?",
        "1 000 m",
        [
          "100 m",
          "10 m",
          "10 000 m"
        ],
        "kilo = 1 000."
      ],
      [1,"Jaká je značka jednotky sekunda?","s",["sec","sk","S"],"Sekunda má značku s. V soustavě SI záleží na velikosti písmen, takže velké S není značka sekundy."],
      [
        2,
        "Kolik minut má 1 hodina?",
        "60",
        [
          "100",
          "24",
          "30"
        ],
        "1 h = 60 min."
      ],
      [
        2,
        "Kolik decimetrů je 1 metr?",
        "10",
        [
          "100",
          "1 000",
          "5"
        ],
        "1 m = 10 dm."
      ],
      [2,"Kolik miligramů je 1 gram?","1 000",["100","10","1 000 000"],"Jeden miligram je jedna tisícina gramu. Do jednoho gramu se proto vejde 1 000 miligramů."],
      [
        3,
        "Kolik centimetrů čtverečních je 1 decimetr čtvereční?",
        "100",
        [
          "10",
          "1 000",
          "1"
        ],
        "10 cm · 10 cm = 100 cm²."
      ],
      [
        3,
        "Kolik sekund je 5 minut?",
        "300 s",
        [
          "50 s",
          "500 s",
          "3 000 s"
        ],
        "5 · 60 = 300."
      ],
      [
        4,
        "Převeď 1,5 km na metry.",
        "1 500 m",
        [
          "150 m",
          "15 000 m",
          "1,5 m"
        ],
        "1,5 · 1 000 = 1 500."
      ],
      [4,"Kolik je 250 g v kilogramech?","0,25 kg",["2,5 kg","25 kg","0,025 kg"],"Jeden kilogram má 1 000 gramů. Hodnotu v gramech dělíme tisícem: 250 / 1 000 = 0,25 kg."],
      [4,"Kolika decimetrům krychlovým odpovídá objem 2 litrů?","2 dm³",["0,2 dm³","20 dm³","200 dm³"],"Jeden litr je přesně jeden decimetr krychlový. Dva litry tedy odpovídají 2 dm³."],
      [5,"Kolik m³ je 500 litrů?","0,5 m³",["5 m³","50 m³","0,05 m³"],"Litr je tisícina metru krychlového. Vydělíme tedy 500 číslem 1 000 a dostaneme 0,5 m³."],
      [5,"Kolik nanometrů je 1 metr?","1 000 000 000",["1 000","1 000 000","100 000"],"Předpona nano označuje jednu miliardtinu. Jeden metr se tedy skládá z jedné miliardy nanometrů."],
      [5,"Kolik sekund má časový úsek dlouhý přesně 24 hodin?","86 400 s",["3 600 s","24 000 s","8 640 s"],"Hodina má 60 × 60 = 3 600 sekund. Za 24 hodin tedy uplyne 24 × 3 600 = 86 400 sekund."],
      [5,"Jaký násobek jednotky označuje v SI předpona mega se značkou M?","milionnásobek",["tisícinásobek","miliardnásobek","stonásobek"],"Předpona mega znamená 10⁶, tedy milion. Například 1 MW = 1 000 000 W."],
      [5,"Kolik gramů je 2,5 kg?","2 500 g",["250 g","25 000 g","25 g"],"Jeden kilogram má 1 000 gramů. Při převodu 2,5 kilogramu vynásobíme hodnotu tisícem a vyjde 2 500 g."]
    ]
  }
};
