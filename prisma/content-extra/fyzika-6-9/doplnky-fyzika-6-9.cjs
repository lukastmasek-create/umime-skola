// Další otázky k Fyzice 6.–9. ročník (přidáno k existujícím, úroveň 1–5).
// Načítá se přes prisma/build-courses-sql.cjs (content-extra/<název souboru>/*.cjs).
module.exports = {
  extra: {
    "fyz-sila-pohyb": [
      [1, "Jak se značí rychlost?", "v", ["s", "t", "F"], "Rychlost se značí písmenem v."],
      [2,"Jak se nazývá složka kontaktní síly podložky, která působí kolmo k jejímu povrchu?","normálová síla",["třecí síla","tíhová síla","odstředivá síla"],"Normálová síla míří kolmo ke stykové ploše. Třecí síla naproti tomu působí podél plochy."],
      [3, "Co je dráha tělesa?", "délka trajektorie, po které se těleso pohybuje", ["doba pohybu", "rychlost tělesa", "síla působící na těleso"], "Dráha se udává v metrech."],
      [4,"Na vozík o hmotnosti 5 kg působí výsledná síla 20 N. Jak velké zrychlení vozíku udělí?","4 m/s²",["0,25 m/s²","100 m/s²","15 m/s²"],"Počítáme s výslednou silou: 20 N / 5 kg = 4 m/s². Pokud bychom znali jen tažnou sílu a neznali odporové síly, údaj by nestačil."],
      [5, "Který zákon říká, že síly akce a reakce mají stejnou velikost a opačný směr?", "třetí Newtonův zákon", ["první Newtonův zákon", "druhý Newtonův zákon", "zákon zachování energie"], "Akce a reakce působí na různá tělesa."],
    ],
    "fyz-elektrina": [
      [1, "Jak se značí elektrický náboj?", "Q", ["E", "I", "R"], "Elektrický náboj se značí Q."],
      [2, "V jaké jednotce se měří elektrický výkon?", "watt", ["volt", "ampér", "ohm"], "Výkon se měří ve wattech."],
      [3,"Dvě žárovky jsou paralelně připojené přímo ke svorkám ideálního zdroje. Jaké je napětí na každé z nich?","stejné jako na zdroji",["polovina napětí zdroje","dvojnásobek napětí zdroje","vždy nulové"],"Obě žárovky jsou připojené ke stejné dvojici svorek, takže je na každé plné napětí zdroje."],
      [4,"Při stálém stejnosměrném napětí 9 V prochází rezistorem proud 3 A. Jaký je jeho elektrický příkon?","27 W",["3 W","12 W","0,33 W"],"P = U · I = 9 · 3 = 27 W."],
      [5,"Spotřebič odebere za hodinu elektrickou energii 3,6 MJ. Jaký je jeho průměrný příkon?","1 kW",["10 kW","100 W","3,6 kW"],"Příkon je odebraná energie za jednotku času: 3 600 000 J / 3 600 s = 1 000 W = 1 kW."],
    ],
    "fyz-svetlo-zvuk": [
      [1, "Je obraz v rovinném zrcadle skutečný, nebo zdánlivý?", "zdánlivý", ["skutečný", "převrácený a skutečný", "promítnutý na stínítko"], "Obraz v rovinném zrcadle je zdánlivý (virtuální)."],
      [2,"Která barva viditelného světla má nejkratší vlnovou délku?","fialová",["červená","zelená","žlutá"],"Fialové světlo má ze zde uvedených barev nejkratší vlnovou délku. Červená leží na opačném konci viditelného spektra."],
      [3, "Jaká je přibližně rychlost světla ve vodě?", "225 000 km/s", ["300 000 km/s", "150 000 km/s", "340 km/s"], "Ve vodě je rychlost světla asi 3/4 rychlosti ve vakuu."],
      [4, "Jak dlouho trvá, než se ozvěna od překážky vzdálené 1 km vrátí k pozorovateli? (rychlost zvuku 340 m/s)", "asi 5,9 s", ["asi 2,9 s", "asi 0,3 s", "asi 11,8 s"], "Zvuk urazí 2 km, t = 2000 : 340 ≈ 5,9 s."],
      [5,"Jak vzniká hlavní duha, když Slunce svítí do kapek deště před pozorovatelem, který má Slunce za zády?","lomem, rozkladem a vnitřním odrazem světla v kapkách",["odrazem od mraků","pohlcením světla ve vodě","ohybem světla kolem kapek"],"V kapce se světlo při vstupu láme, uvnitř se odráží a při výstupu se znovu láme. Barvy se lámou různě, takže vidíme barevný oblouk."],
    ],
    "fyz-teplo-skupenstvi": [
      [1,"Kolika stupňům Celsia odpovídá teplota 273,15 K?","0 °C",["100 °C","−273 °C","20 °C"],"Od číselné hodnoty v kelvinech odečteme 273,15. Dostaneme 273,15 − 273,15 = 0, tedy 0 °C."],
      [2,"Co ve fyzice označuje slovo teplo?","energii předanou v důsledku rozdílu teplot",["sílu působící na těleso","tlak plynu","hmotnost tělesa"],"Teplo označuje energii přenesenou v důsledku rozdílu teplot. Není to teplota tělesa ani veškerá jeho vnitřní energie."],
      [3,"Vodní pára vytvoří přímo na velmi chladném povrchu krystalky ledu, aniž vznikne kapalina. O jaký děj jde?","desublimace",["sublimace","kondenzace","tání"],"Při desublimaci vzniká z plynu přímo pevná látka. Kdyby se nejdřív vytvořily kapky vody, šlo by o kondenzaci a následné tuhnutí."],
      [4, "Kolik tepla je potřeba k ohřátí 3 kg vody o 5 °C? (měrná tepelná kapacita vody 4 200 J/(kg·K))", "63 000 J", ["42 000 J", "21 000 J", "126 000 J"], "Q = m · c · Δt = 3 · 4 200 · 5 = 63 000 J."],
      [5, "Který z těchto materiálů nejlépe vede teplo?", "měď", ["dřevo", "polystyren", "vzduch"], "Kovy, například měď, jsou dobré tepelné vodiče."],
    ],
    "fyz-tlak-energie": [
      [1, "Jaká je jednotka síly v soustavě SI?", "newton", ["pascal", "joule", "watt"], "Síla se měří v newtonech."],
      [2,"Jaký je průměrný tlak při působení kolmé síly 100 N na plochu 4 m²?","25 Pa",["400 Pa","0,04 Pa","250 Pa"],"Na každý metr čtvereční připadá v průměru síla 100 N / 4 = 25 N. Odpovídá tomu tlak 25 Pa."],
      [3, "Jak se nazývá přístroj na měření tlaku v uzavřené nádobě nebo potrubí?", "manometr", ["barometr", "teploměr", "hustoměr"], "Manometr měří přetlak plynu nebo kapaliny."],
      [4,"Jakou práci vykonáme proti tíhové síle při zvednutí tělesa o hmotnosti 2 kg o 5 m? Počítej s g = 10 m/s².","100 J",["10 J","50 J","1 000 J"],"Velikost tíhové síly je 2 × 10 = 20 N. Práce proti ní je 20 × 5 = 100 J."],
      [5, "Jaká je kinetická energie tělesa o hmotnosti 2 kg pohybujícího se rychlostí 3 m/s?", "9 J", ["6 J", "3 J", "18 J"], "E_k = ½ · m · v² = ½ · 2 · 9 = 9 J."],
    ],
  },
};
