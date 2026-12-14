// Doplňující otázky (fyzika – další) – aby každý kurz měl dost otázek pro losování ve hrách.
module.exports = {
  extra: {
    "fyz-hustota-latek": [
      [1,"Znáš hmotnost m a objem V. Kterým výpočtem určíš průměrnou hustotu ρ?","ρ = m / V",["ρ = m · V","ρ = V / m","ρ = m + V"],"Hustota vyjadřuje hmotnost připadající na jednotku objemu. Dělíme proto hmotnost objemem, nikoli obráceně."],
      [1,"Kterou jednotku hustoty dostaneš, dělíš-li hmotnost v kilogramech objemem v metrech krychlových?","kg/m³",["kg·m³","kg/m","m/kg"],"Podíl jednotek se zapíše jako kilogram na metr krychlový, tedy kg/m³."],
      [2,"Voda o objemu 1 m³ má hmotnost přibližně 1 000 kg. Který údaj udává její hustotu?","1 000 kg/m³",["100 kg/m³","10 kg/m³","10 000 kg/m³"],"Vydělíme hmotnost objemem: 1 000 kg / 1 m³ = 1 000 kg/m³."],
      [2,"Které z těchto zcela ponořených těles začne po uvolnění v klidné vodě klesat?","těleso s průměrnou hustotou větší než hustota vody",["těleso se stejnou průměrnou hustotou jako voda","těleso s poloviční průměrnou hustotou oproti vodě","těleso s desetkrát menší průměrnou hustotou než voda"],"Při větší průměrné hustotě má těleso větší hmotnost než jím vytlačená voda. Tíhová síla proto převáží nad vztlakovou."],
      [3,"Hustota železa je přibližně:","7 800 kg/m³",["2 700 kg/m³","11 300 kg/m³","1 000 kg/m³"],"Železo má hustotu kolem 7800 kg/m³."],
      [3,"Kámen o hmotnosti 10 kg a objemu 4 dm³ má hustotu:","2,5 kg/dm³",["40 kg/dm³","0,4 kg/dm³","14 kg/dm³"],"10 kg / 4 dm³ = 2,5 kg/dm³."],
      [4,"Hustota látky je 800 kg/m³. Těleso o objemu 2 m³ má hmotnost:","1 600 kg",["400 kg","800 kg","2 800 kg"],"m = ρ · V = 800 · 2."]
    ],
    "fyz-magnetismus": [
      [1,"Ve směsi stejně velkých kousků dřeva, železa a plastu zůstane po přiblížení magnetu jeden druh materiálu na magnetu. Který?","železo",["dřevo","běžný plast","všechny stejně"],"Železo je feromagnetické, takže se k magnetu výrazně přitahuje. Běžný plast ani dřevo tuto vlastnost nemají."],
      [1,"Které dva póly rozlišujeme u jednoduchého tyčového magnetu?","severní a jižní",["kladný a záporný","východní a západní","horní a dolní"],"Tyčový magnet se dvěma póly má jeden severní a jeden jižní konec."],
      [2,"Dva tyčové magnety jsou k sobě obráceny jižními póly. Jak na sebe tyto póly působí při přiblížení?","odpuzují se",["přitahují se","vzájemně se neovlivňují","přestanou být magnetické"],"Dva jižní póly jsou stejnojmenné, a proto se odpuzují stejně jako dva severní póly."],
      [2,"Magnetické pole kolem vodiče vzniká:","když vodičem prochází elektrický proud",["když je vodič studený","když je vodič z hliníku","když je vodič připojen k zemi"],"Proud vytváří magnetické pole."],
      [3,"Podle čeho se daleko od dalších magnetů a vodičů s proudem obvykle orientuje volně otočná střelka vodorovného kompasu?","magnetického pole Země",["gravitace","větru","slunečního záření"],"Střelka sleduje vodorovnou složku místního magnetického pole Země. Její směr se může lišit od směru k zeměpisnému severu."],
      [3,"Jak se v ideálním modelu změní pole uvnitř dlouhé cívky bez jádra, když proud vzroste na trojnásobek a cívka se jinak nezmění?","vzroste na trojnásobek",["klesne na třetinu","vzroste na devítinásobek","nezmění se"],"Při stejném počtu závitů a stejné délce je velikost pole v cívce přímo úměrná proudu."],
      [4,"Jaký je dohodnutý směr magnetických indukčních čar vně tyčového magnetu?","od severního pólu k jižnímu",["od jižního pólu k severnímu","od středu k oběma pólům","od obou pólů přímo do středu"],"Magnetické indukční čáry tvoří uzavřené křivky. Vně magnetu směřují od severního k jižnímu pólu, uvnitř naopak."]
    ],
    "fyz-prace-vykon": [
      [1,"Jakou jednotku získáš vynásobením newtonu a metru při výpočtu mechanické práce?","joule (J)",["watt (W)","newton (N)","pascal (Pa)"],"Součin 1 N × 1 m znamená při výpočtu práce jeden joule. Jde o jednotku práce i energie."],
      [1,"Jak se nazývá jednotka výkonu odpovídající jednomu joulu za sekundu?","watt (W)",["joule (J)","newton (N)","volt (V)"],"Jednotkou výkonu je watt, značka W. Jeden watt znamená výkon jednoho joulu za sekundu."],
      [2,"Vozík táhneme přímo vpřed stálou silou F. Který předpis udává práci této síly po ujetí dráhy s?","W = F · s",["W = F / s","W = m · g","W = F + s"],"Vozík se pohybuje přesně ve směru síly. Pro práci této síly proto stačí vynásobit její velikost dráhou."],
      [2,"Stroj vykoná práci W za dobu t. Který vztah použiješ, když chceš znát průměrný výkon stroje?","P = W / t",["P = W · t","P = F · t","P = m / t"],"Doba udává, za jak dlouho se práce vykonala. Průměrný výkon je práce vydělená touto dobou."],
      [3,"Člověk zvedne tašku o hmotnosti 10 kg o 2 m. Jakou práci vykoná proti tíhové síle při g = 10 m/s²?","200 J",["20 J","2 J","1 000 J"],"Na tašku působí tíhová síla o velikosti 100 N. Proti této síle vykoná člověk práci 100 × 2 = 200 J."],
      [3,"Jeřáb vykoná práci 6 000 J za 3 s. Jaký je jeho průměrný výkon?","2 000 W",["18 000 W","500 W","2 W"],"Práci vydělíme časem: 6 000 J / 3 s = 2 000 W. Stejnou hodnotu lze vyjádřit jako 2 kW."],
      [4,"Bedna se posune o 4 m ve směru stálé tažné síly 5 N. Jakou práci vykonala samotná tažná síla?","20 J",["1,25 J","9 J","5 J"],"Ptáme se na práci tažné síly, nikoli na práci výslednice. Tažná síla vykonala práci 5 N × 4 m = 20 J."]
    ],
    "fyz-jednotky-mereni": [
      [1,"Která z těchto jednotek patří k veličině měřené pravítkem?","metr",["sekunda","kilogram","kelvin"],"Pravítkem měříme délku. Její základní jednotkou v SI je metr, i když na pravítku zpravidla odečítáme centimetry a milimetry."],
      [1,"Která jednotka hmotnosti je v SI základní, přestože její název už obsahuje předponu?","kilogram",["gram","tuna","libra"],"Základní jednotkou hmotnosti je kilogram. Gram patří také k jednotkám SI, ale je tisíckrát menší než základní jednotka."],
      [2,"Kterou základní jednotku SI představuje na stopkách značka s?","sekunda",["minuta","hodina","den"],"Malé písmeno s je značka sekundy. Minuta se značí min a obsahuje šedesát sekund."],
      [2,"Která možnost uvádí základní jednotku termodynamické teploty v SI?","kelvin",["stupeň Celsia","stupeň Fahrenheita","kilogram"],"Kelvin je základní jednotkou termodynamické teploty. Stupeň Celsia má stejnou velikost, ale jinak umístěný počátek stupnice."],
      [3,"Metr dlouhou stuhu rozdělíš na čtyři stejné díly. Kolik centimetrů má jeden díl?","25 cm",["4 cm","40 cm","250 cm"],"Jeden metr je 100 cm. Čtvrtina této délky je 100 / 4 = 25 cm."],
      [3,"Kolik gramů chybí balíčku o hmotnosti 250 g do jednoho kilogramu?","750 g",["250 g","500 g","1 250 g"],"Jeden kilogram je 1 000 gramů. Odečteme hmotnost balíčku: 1 000 − 250 = 750 g."],
      [4,"Kolik sekund je jedna hodina?","3600 s",["60 s","600 s","360 s"],"1 h = 60 min = 3600 s."]
    ]
  }
};
