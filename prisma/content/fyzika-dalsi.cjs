// Fyzika pro 6.–9. třídu, další kurzy (doplnění na 10). Řádek otázky: [obtížnost 1-5, otázka, správná, [3 špatné], vysvětlení]
module.exports = {
  subject: "FYZIKA",
  courses: [
    {
      slug: "fyz-hustota-latek",
      title: "Hustota látek",
      desc: "Co je hustota, jak se počítá a proč některé látky plují.",
      section: "Látky a jejich vlastnosti",
      grade: 6,
      qs: [
        [1,"Co udává hustota látky?","Hmotnost na jednotku objemu",["Objem na jednotku hmotnosti","Teplotu látky","Tlak v látce"],"Hustota ρ = m / V."],
        [1,"Jaká je jednotka hustoty v soustavě SI?","kg/m³",["m/s","N","J"],"Kilogram na metr krychlový je odvozená jednotka SI. Dostaneme ji vydělením hmotnosti v kilogramech objemem v metrech krychlových."],
        [2,"Jaký je vzorec pro hustotu?","ρ = m / V",["ρ = m · V","ρ = V / m","ρ = m + V"],"Hustota se získá dělením hmotnosti objemem."],
        [2,"Jaká je přibližná hustota čisté kapalné vody při pokojové teplotě a normálním tlaku?","1 000 kg/m³",["100 kg/m³","10 kg/m³","10 000 kg/m³"],"Při pokojové teplotě počítáme přibližně s 1 g/cm³, tedy 1 000 kg/m³. Skutečná hodnota se mírně mění s teplotou."],
        [2,"Proč může suché dřevěné poleno plavat na hladině vody s částí nad hladinou? Zanedbej povrchové napětí.","Má menší průměrnou hustotu než voda",["Je lehčí než vzduch","Má větší hustotu než voda","Je tvrdší"],"Při menší průměrné hustotě stačí k vyrovnání tíhové síly ponořit jen část polena. Některé druhy dřeva jsou hustší a mohou klesnout ke dnu."],
        [3,"Jakou hmotnost má voda o objemu 2 m³, jestliže počítáme s hustotou 1 000 kg/m³?","2000 kg",["200 kg","20 kg","2 kg"],"Hmotnost je součinem hustoty a objemu: 1 000 kg/m³ × 2 m³ = 2 000 kg."],
        [3,"Který z uvedených materiálů má při porovnání stejně velkých plných vzorků největší hustotu?","Železo",["Dřevo","Led","Hliník"],"Hustota železa je přibližně 7 800 kg/m³, hustota hliníku kolem 2 700 kg/m³. Stejný objem ledu i dřeva má ještě menší hmotnost."],
        [3,"Proč led plove na vodě?","Je méně hustý než kapalná voda",["Je těžší","Je tepelně izolovaný","Má menší objem"],"Led má hustotu přibližně 0,92 g/cm³."],
        [3,"Jaký objem má krychle o hraně 2 cm?","8 cm³",["4 cm³","6 cm³","2 cm³"],"Objem krychle je třetí mocnina délky hrany. Vypočítáme 2 cm × 2 cm × 2 cm = 8 cm³."],
        [4,"Těleso o hmotnosti 50 g má objem 20 cm³. Jaká je jeho průměrná hustota?","2,5 g/cm³",["0,4 g/cm³","1000 g/cm³","50 g/cm³"],"Hmotnost vydělíme objemem: 50 g / 20 cm³ = 2,5 g/cm³."],
        [4,"Jaký je objem tělesa o hmotnosti 270 g z hliníku (ρ = 2,7 g/cm³)?","100 cm³",["10 cm³","270 cm³","2,7 cm³"],"V = m / ρ = 270 / 2,7 = 100."],
        [4,"Jak se mění hustota stejného množství suchého vzduchu při ohřívání za stálého tlaku?","Klesá",["Roste","Nemění se","Roste jen v zimě"],"Při stálém tlaku se vzduch při ohřívání rozpíná. Stejná hmotnost zabírá větší objem, takže hustota klesá."],
        [5,"Kolik gramů má 1 litr vody, počítáme-li s hustotou 1 g/cm³?","1000 g",["100 g","10 g","1 g"],"Jeden litr je 1 000 cm³. Každý centimetr krychlový má při zadané hustotě hmotnost 1 g, dohromady tedy 1 000 g."],
        [5,"Co se stane s volně puštěným, plně ponořeným tělesem v klidné kapalině, když je jeho průměrná hustota větší než hustota kapaliny?","Klesne ke dnu",["Vyplave","Zůstane ve vzduchu","Odpaří se"],"Těleso má větší hmotnost než stejný objem kapaliny. Tíhová síla převýší vztlakovou, a těleso klesá."]
      ]
    },
    {
      slug: "fyz-magnetismus",
      title: "Magnety a magnetické pole",
      desc: "Póly magnetu, magnetické pole a Země jako magnet.",
      section: "Magnetismus",
      grade: 9,
      qs: [
        [1,"Který z následujících materiálů běžný magnet za pokojové teploty výrazně přitahuje?","Železo",["Dřevo","Plast","Sklo"],"Železo je feromagnetické. Jeho přitažení k běžnému magnetu je v porovnání s ostatními uvedenými materiály výrazné."],
        [1,"Kolik magnetických pólů má jednoduchý tyčový magnet?","Dva (severní a jižní)",["Jeden","Tři","Čtyři"],"Na jednom konci tyčového magnetu je severní pól a na druhém jižní."],
        [2,"Co se stane, když přiblížíme dva severní póly k sobě?","Odpudí se",["Přitáhnou se","Nic se nestane","Zničí se"],"Stejné póly se odpuzují."],
        [2,"Co se stane, když přiblížíme severní a jižní pól?","Přitáhnou se",["Odpudí se","Nic se nestane","Vzniknou dva severní póly"],"Různé póly se přitahují."],
        [2,"Jak se nazývá oblast kolem magnetu, kde působí magnetická síla?","Magnetické pole",["Elektrické pole","Gravitační pole","Tepelné pole"],"Magnetické pole je prostor působení magnetu."],
        [3,"Jak se nazývají čáry, které znázorňují magnetické pole?","Indukční čáry (siločáry)",["Vodorovné čáry","Izotermy","Rychlostní čáry"],"Siločáry ukazují směr pole."],
        [3,"Kam v Česku přibližně směřuje severní konec vodorovné střelky kompasu daleko od rušivých vlivů?","k magnetickému severu",["vždy přesně k zeměpisnému jihu","k východu","k západu"],"Střelka se orientuje podle místního magnetického pole Země. Od zeměpisného severu se může o malý úhel lišit."],
        [3,"Proč se volná střelka kompasu v Česku mimo rušivé vlivy natočí přibližně severojižně?","působí na ni magnetické pole Země",["polohu střelky určuje převládající směr větru","střelka směřuje vždy ke Slunci","střelka se natáčí za nejbližším zdrojem tepla"],"Střelka je malý magnet. Natáčí se podle vodorovné složky magnetického pole Země."],
        [3,"Jak se nazývá magnet, který si ponechá magnetismus i po odstranění vnějšího pole?","Trvalý magnet",["Dočasný magnet","Elektromagnet","Neutron"],"Trvalé magnety se nazývají permanentní."],
        [4,"Jak se v ideálním modelu změní velikost pole uvnitř dlouhé cívky bez jádra, když při stejném proudu a délce cívky zdvojnásobíme počet závitů?","zdvojnásobí se",["klesne na polovinu","nezmění se","vzroste na čtyřnásobek"],"V dlouhé cívce je při stejném proudu pole úměrné počtu závitů na jednotku délky. Ten se zdvojnásobí."],
        [4,"Které tvrzení o elektromagnetu tvořeném cívkou je správné?","pole vzniká proudem v cívce i bez železného jádra",["pole se objeví jedině s železným jádrem","cívka musí být z trvalého magnetu","magnetické pole vytváří výhradně izolace drátu"],"Proud v cívce vytváří magnetické pole. Jádro z měkkého železa ho může zesílit, ale není nezbytné."],
        [4,"Kam směřují siločáry uvnitř tyčového magnetu?","Od jižního k severnímu pólu",["Od severního k jižnímu","Nikam","Kolmo k magnetu"],"Uvnitř magnetu jdou siločáry od S k N."],
        [5,"Na vodorovnou střelku kompasu začne kromě zemského pole působit vodorovné pole vodiče stejně silné jako vodorovná složka zemského pole a kolmé k původnímu směru střelky. Jak se po ustálení natočí?","o 45° ze svého původního směru",["o 90° ze svého původního směru","o 180° ze svého původního směru","zůstane v původním směru"],"Dvě stejně velká navzájem kolmá vodorovná pole mají výsledný směr uprostřed mezi oběma směry. Střelka se natočí podle výsledného pole."],
        [5,"Magnetický tok závity cívky se mění, ale obvod není uzavřený. Který projev elektromagnetické indukce lze očekávat?","vznikne napětí, rozpojeným obvodem ale trvalý proud neteče",["bez uzavřeného obvodu nemůže vzniknout napětí","vznikne proud bez napětí a bez vodivé cesty","vznikne trvalý stejnosměrný proud nezávislý na změně toku"],"Změna magnetického toku vyvolá indukované napětí. Bez uzavřené vodivé cesty nebude obvodem trvale protékat proud."]
      ]
    },
    {
      slug: "fyz-prace-vykon",
      title: "Práce a výkon",
      desc: "Mechanická práce, výkon a jednotky energie.",
      section: "Energie",
      grade: 9,
      qs: [
        [1,"Co pomocí mechanické práce popisujeme?","přenos energie působením síly při přemístění tělesa",["Rychlost tělesa","Hmotnost tělesa","Čas, který uplyne"],"Při přemístění záleží na složce síly ve směru pohybu. Samotná síla není prací a práci měříme v joulech."],
        [1,"Jaká je jednotka práce?","Joule (J)",["Newton (N)","Watt (W)","Pascal (Pa)"],"Práce se udává v joulech."],
        [2,"Jak vypočteme práci stálé síly F působící ve směru přímočarého pohybu na dráze s?","W = F · s",["W = F / s","W = m · v","W = F · t"],"Ve směru pohybu je práce rovna součinu síly a dráhy. Působí-li síla kolmo na pohyb, práci nekoná."],
        [2,"Jaká je jednotka výkonu?","Watt (W)",["Joule (J)","Newton (N)","Pascal (Pa)"],"Výkon se udává ve wattech."],
        [2,"Jak ze známé práce W vykonané za dobu t vypočteme průměrný výkon P?","P = W / t",["P = W · t","P = F · t","P = m / t"],"Průměrný výkon udává práci připadající na jednotku času. Podíl jednoho joulu a jedné sekundy je jeden watt."],
        [3,"Jakou práci vykoná stálá síla 10 N při posunutí bedny o 5 m ve směru této síly?","50 J",["2 J","15 J","500 J"],"Síla a posunutí mají stejný směr. Práce je 10 N × 5 m = 50 J."],
        [3,"Jaký je průměrný výkon stroje, který vykoná práci 100 J za 2 s?","50 W",["200 W","0,02 W","102 W"],"Práci dělíme dobou: 100 J / 2 s = 50 W. Za sekundu tedy stroj vykoná v průměru 50 J práce."],
        [3,"Co je to 1 kilowatthodina (kWh) v jednotkách energie?","3,6 MJ",["1 kJ","1 MJ","36 kJ"],"1 kWh = 1000 W · 3600 s = 3,6 MJ."],
        [3,"Těleso se přímočaře posune o 2 m. Ve kterém z uvedených směrů vykoná stálá nenulová síla nulovou práci?","kolmo ke směru posunutí",["ve směru posunutí","přímo proti směru posunutí","pod úhlem 45° ke směru posunutí"],"Při kolmém působení je složka síly podél posunutí nulová. Síla proti směru posunutí naopak koná zápornou práci."],
        [4,"Jakou práci vykonáme proti tíhové síle při zvednutí tělesa o hmotnosti 2 kg o 3 m? Počítej s g = 10 m/s².","60 J",["6 J","20 J","600 J"],"Práce proti tíhové síle je součinem mgh, tedy 2 × 10 × 3 = 60 J."],
        [4,"Těleso o hmotnosti 1 kg je 10 m nad podlahou, kde volíme nulovou polohovou energii. Jakou má tíhovou polohovou energii při g = 10 m/s²?","100 J",["10 J","1 J","1000 J"],"Počítáme vzhledem k podlaze: mgh = 1 × 10 × 10 = 100 J. Výška musí být vztažena ke zvolené nulové hladině."],
        [4,"Jak je definována účinnost stroje?","poměr užitečné energie k energii dodané stroji",["Rychlost stroje","Hmotnost stroje","Počet kol stroje"],"Skutečné stroje přemění část dodané energie na neužitečné formy. Při idealizaci bez ztrát je mezní účinnost 100 %."],
        [5,"Motor vykoná práci 3 600 J za jednu hodinu. Jaký má průměrný výkon?","1 W",["3 600 W","60 W","1 kW"],"Jedna hodina má 3 600 sekund. Podíl 3 600 J / 3 600 s je 1 W."],
        [5,"Elektrický vařič má příkon 1,2 kW a žárovka 60 W. Kolikrát větší je příkon vařiče?","20krát",["2krát","5krát","60krát"],"Vařič má příkon 1 200 W. Poměr příkonů je 1 200 / 60 = 20. Porovnáváme příkony, nikoli užitečný výkon."]
      ]
    },
    {
      slug: "fyz-jednotky-mereni",
      title: "Jednotky a měření",
      desc: "Soustava SI, délka, hmotnost, čas a převody jednotek.",
      section: "Měření",
      grade: 6,
      qs: [
        [1,"Jaká je základní jednotka délky v SI?","metr (m)",["centimetr (cm)","kilometr (km)","palec"],"Základní jednotka délky je metr."],
        [1,"Jaká je základní jednotka hmotnosti v SI?","kilogram (kg)",["gram (g)","tuna (t)","libra"],"Základní jednotka hmotnosti je kilogram."],
        [1,"Jaká je základní jednotka času v SI?","sekunda (s)",["minuta (min)","hodina (h)","den"],"Sekunda je základní jednotka času."],
        [2,"Kolik centimetrů je 1 metr?","100 cm",["10 cm","1000 cm","1 cm"],"1 m = 100 cm."],
        [2,"Kolik gramů je 1 kilogram?","1000 g",["100 g","10 g","10000 g"],"1 kg = 1000 g."],
        [2,"Kolik sekund má 1 minuta?","60 s",["100 s","30 s","1000 s"],"1 min = 60 s."],
        [3,"Kolik metrů je 2,5 km?","2500 m",["250 m","25 m","25000 m"],"Kilometr je 1 000 metrů. Proto 2,5 km = 2,5 × 1 000 m = 2 500 m."],
        [3,"Kolik litrů je 1 m³?","1000 l",["100 l","10 l","1 l"],"1 m³ = 1000 dm³ = 1000 l."],
        [3,"Na kterém z uvedených přístrojů zjistíš hmotnost jablka v gramech?","na kuchyňských vahách",["na teploměru","na tlakoměru","na pravítku"],"Na vahách zjišťujeme hmotnost, například v gramech. Teploměr ukazuje teplotu a pravítko slouží k měření délky."],
        [3,"Který přístroj měří teplotu?","Teploměr",["Váha","Dynamometr","Stopky"],"Teplotu měříme teploměrem."],
        [4,"Kolik milimetrů je 3 cm?","30 mm",["3 mm","300 mm","0,3 mm"],"Centimetr obsahuje 10 milimetrů, takže 3 cm jsou 3 × 10 = 30 mm."],
        [4,"Převeď 2 hodiny na sekundy.","7200 s",["120 s","3600 s","720 s"],"2 · 60 · 60 = 7200."],
        [4,"Jaká je jednotka síly v SI?","newton (N)",["joule (J)","watt (W)","pascal (Pa)"],"Síla se udává v newtonech."],
        [5,"Kolik gramů je 0,5 kg?","500 g",["50 g","5 g","5000 g"],"0,5 · 1000 = 500."],
        [5,"Který samostatný údaj v tabulce uvádí délku 25 cm v metrech za použití desetinné čárky a správně napsané značky jednotky?","0,25 m",["0,25m","0,25 M","0,25 m."],"Délka 25 cm odpovídá 0,25 m. Značku metru píšeme malým písmenem m s mezerou za číslem. Za značkou v samostatném údaji nepíšeme tečku."]
      ]
    }
  ]
};
