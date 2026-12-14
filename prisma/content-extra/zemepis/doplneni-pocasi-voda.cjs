// Doplňky pro zemepis: počasí a podnebí, voda v krajině.
module.exports = { extra: {
  // ---------------- Počasí, podnebí, roční období ----------------
  "zem-pocasi-podnebi": [
    [1,"Kolik ročních období obvykle rozlišujeme v Česku v mírném pásu?","čtyři",["dvě","tři","šest"],"Během roku po sobě následují jaro, léto, podzim a zima."],
    [1,"Která dvojice uvádí srážky typické pro letní bouřku v Česku?","déšť a kroupy",["rosa a jinovatka","písek a prach","mlha a náledí"],"Při bouřce může pršet a někdy padají i kroupy. Ne každou bouřku ale provází krupobití."],
    [1,"Který měsíc je v Česku prvním měsícem meteorologické zimy?","prosinec",["listopad","leden","únor"],"Meteorologická zima na severní polokouli zahrnuje prosinec, leden a únor. Začíná tedy 1. prosince."],
    [1,"Co tvoří sněhové vločky?","drobné ledové krystalky",["kapky tekuté vody","zrníčka písku","bublinky vzduchu"],"V mrazivém oblaku rostou krystalky ledu. Když se spojí, vznikne větší vločka."],

    [2,"Jak se nazývá přístroj na měření rychlosti větru?","anemometr",["barometr","srážkoměr","teploměr"],"Anemometr ukazuje, jak rychle vzduch proudí. Rychlost větru se dá vyjádřit například v metrech za sekundu."],
    [2,"Kdy mluvíme o mrazu podle teploty vzduchu?","když je pod 0 °C",["když je nad 30 °C","když je přesně 10 °C","když je mezi 5 a 8 °C"],"Při záporné teplotě vzduchu je mráz. Například −3 °C jsou tři stupně pod nulou."],
    [2,"Jaká byla podle ČHMÚ průměrná teplota vzduchu na území Česka za celé léto 2025, od června do srpna?","kolem 18 °C",["kolem 5 °C","kolem 35 °C","kolem 40 °C"],"ČHMÚ uvádí 17,9 °C. Do průměru se započítávají i chladnější noci a horské oblasti, nejde o odpolední maxima."],
    [2,"Kdy v Česku uplyne mezi východem a západem Slunce nejméně hodin?","kolem 21. prosince",["kolem 21. června","kolem 21. března","kolem 21. září"],"Nejméně hodin denního světla máme při zimním slunovratu. Ten u nás připadá obvykle na 21. nebo 22. prosince."],
    [2,"Co je mlha?","oblak u země",["déšť","sníh","vítr"],"Při mlze jsou ve vzduchu u země drobné kapičky nebo ledové krystalky. Rozptylují světlo a zhoršují dohlednost."],

    [3,"Jak se v dolní části atmosféry obvykle mění teplota vzduchu při výstupu z údolí na horu?","s výškou klesá",["s výškou vždy roste","nezávisí na výšce","vždy zůstane přesně na nule"],"Ve vyšších polohách bývá chladněji. Při teplotní inverzi to ale může být naopak."],
    [3,"Co je vlhkost vzduchu?","množství vodní páry ve vzduchu",["množství kyslíku","teplota","tlak"],"Vlhkost závisí na obsahu vodní páry ve vzduchu. Vodní páru přitom na rozdíl od mlhy nevidíme."],
    [3,"Podle čeho na rozdíl od obyčejné dešťové přeháňky poznáme bouřku?","podle blesků a hřmění",["podle mokré silnice","podle větru v korunách stromů","podle kapek na okně"],"Při bouřce dochází k elektrickým výbojům. Viditelným projevem je blesk a zvukovým hrom."],
    [3,"Na stanici v Česku naměřili za jaro 140 mm, za léto 210 mm, za podzim 130 mm a za zimu 95 mm srážek. Které období mělo největší úhrn srážek?","léto",["zima","jaro","podzim"],"Ze čtyř úhrnů srážek je největší letní hodnota 210 mm. Porovnáváme jen danou stanici a uvedená období."],

    [4,"Co znamená, že oblast postihlo sucho?","delší dobu je v ní méně vody, než bývá obvyklé",["silný déšť","mráz","vítr"],"Při suchu může občas i pršet. Srážky ale nemusí stačit k doplnění zásob vody."],
    [4,"Jak se nazývá místní pobřežní vánek, který v noci často vane z chladnější pevniny nad teplejší moře?","pevninský vánek",["mořský vánek","föhn","monzun"],"V noci se pevnina obvykle ochlazuje rychleji než voda. Při pobřeží tak může vzniknout pevninský vánek."],
    [4,"Proč za jasného dne vidíme oblohu modrou?","vzduch rozptyluje modrou složku slunečního světla silněji než červenou",["odráží se moře","je to barva vzduchu","svítí Slunce modře"],"Molekuly vzduchu rozptylují krátkovlnné modré světlo silněji než dlouhovlnné červené. Modré světlo k nám proto přichází z mnoha směrů."],
    [4,"Který plyn tvořený třemi atomy kyslíku v molekule pohlcuje ve stratosféře velkou část škodlivého UV záření?","ozon",["dusík","kyslík O₂","argon"],"Ozon má vzorec O₃. Zvýšená koncentrace ozonu ve stratosféře pomáhá chránit život na Zemi před UV zářením."],

    [5,"Co je globální oteplování?","zvyšování průměrné teploty Země",["ochlazování planety","vítr","déšť"],"Globální oteplování znamená dlouhodobý růst průměrné teploty u povrchu celé Země, nikoli oteplení na jediném místě během dne."],
    [5,"V modelu je u hladiny moře 15 °C a s každým kilometrem výšky teplota klesne o 6,5 °C. Jakou teplotu model udává ve výšce 10 km?","asi −50 °C",["asi +20 °C","asi 0 °C","asi −100 °C"],"Za 10 km je pokles 10 × 6,5 = 65 °C. Od 15 °C odečteme 65 °C a vyjde −50 °C. Ve skutečné atmosféře se pokles mění."],
    [5,"Co je typické pro mírné oceánské podnebí na západě Evropy?","mírné zimy, chladnější léta a srážky během roku",["sucho po celý rok","velmi mrazivé zimy a horká léta","celoroční mráz"],"Oceán se ohřívá a ochlazuje pomaleji než pevnina. Zmírňuje tak rozdíly teplot mezi létem a zimou."],
    [5,"Která vrstva atmosféry leží nejvýš?","exosféra",["troposféra","stratosféra","mezosféra"],"Exosféra je vnější vrstva atmosféry, která postupně přechází do meziplanetárního prostoru."],
  ],

  // ---------------- Voda v krajině ----------------
  "zem-voda-krajina": [
    [1,"Co je řeka?","větší přirozený vodní tok",["stojatá voda v rybníku","hráz na potoce","uměle vyhloubený kanál"],"Voda v řece teče korytem od vyšších míst k nižším. Řeka může přijímat vodu i z dalších toků."],
    [1,"Co je rybník?","umělá vodní nádrž často určená k chovu ryb",["proud vody na horském svahu","přirozené jezero v horách","slaná voda mezi světadíly"],"Rybník zpravidla zadržuje vodu pomocí hráze. Lidé v něm často chovají ryby."],
    [1,"Co je potok?","menší přirozený vodní tok",["vodní plocha bez proudění","nádrž za hrází","voda zadržená v půdě"],"Potok teče vlastním korytem. Může se vlévat do většího potoka nebo řeky."],
    [1,"Odkud se do domů v Česku dostává pitná voda z veřejného vodovodu?","z vhodných povrchových či podzemních zdrojů po potřebné úpravě",["přímo z nejbližší louže","z moře bez úpravy","přímo z kanalizace"],"Vodárny upravují vodu podle její kvality. Ke spotřebitelům potom teče vodovodním potrubím."],

    [2,"Co je ústí řeky?","místo, kde řeka vtéká do moře, jezera či jiné řeky",["místo, kde vyvěrá podzemní voda","nejvyšší bod nad údolím","hráz na kraji rybníka"],"Ústím se označuje zakončení toku. Například Sázava má své ústí ve Vltavě."],
    [2,"Co označuje pojem soutok na příkladu Labe a Vltavy?","místo, kde se obě řeky spojí",["místo, kde Labe pramení","území oddělující povodí","hráz přehrazující Vltavu"],"U Mělníka se Vltava vlévá do Labe. Z pohledu obou řek je to jejich soutok."],
    [2,"Co je přehrada?","hráz zadržující vodu",["rybník","jezero","potok"],"Hráz přehradí údolí řeky. Nad ní se hromadí voda a vzniká přehradní nádrž."],
    [2,"Co je bažina?","mokřad s podmáčenou půdou",["poušť","louka","les"],"V bažině je půda po dlouhou dobu nasycená vodou. Takovým podmínkám se přizpůsobují místní rostliny."],

    [3,"Co je podzemní voda?","voda pod povrchem v mezerách a puklinách hornin",["voda v řekách","voda v moři","déšť"],"K podzemní vodě se lidé mohou dostat například pomocí studny. Přirozeně může vyvěrat v prameni."],
    [3,"Co je povodí?","území, ze kterého voda odtéká do jedné řeky",["pramen","jezero","přehrada"],"Jedno povodí zahrnuje i plochy, odkud voda přitéká menšími přítoky. Například povodí Vltavy zahrnuje i povodí Sázavy."],
    [3,"Co je mokřad?","území dlouhodobě nebo pravidelně zamokřené",["suchá poušť","skalnatý vrchol bez vody","suchý písečný přesyp"],"Mokřad nemusí být pod vodou celý rok. Voda ovlivňuje, jaké rostliny a živočichové tam mohou žít."],
    [3,"Co je vodní elektrárna?","zařízení vyrábějící elektřinu z energie proudící vody",["zařízení na měření srážek","zařízení k úpravě pitné vody","zařízení využívající jen energii větru"],"Voda roztočí turbínu spojenou s generátorem. Ten vyrábí elektřinu."],

    [4,"Co je koloběh vody?","neustálý pohyb vody mezi pevninou, oceány a vzduchem",["příliv a odliv","mrznutí","eroze"],"Voda se vypařuje, vytváří oblaky a padá zpět v podobě srážek. Potom se může vsáknout nebo odtékat."],
    [4,"Co je půdní eroze způsobená vodou nebo větrem?","uvolňování a odnos částic půdy",["usazování hornin","mrznutí","výpar"],"Při silném dešti může voda odnést část zeminy z pole. Podobně ji může odnášet vítr."],
    [4,"Který zdroj se běžně využívá k získávání pitné vody v Česku pomocí studní?","podzemní voda",["mořská voda","ledovce","dešťová voda"],"Ve studních se zachycuje podzemní voda. Vodárny v Česku využívají také povrchové zdroje, například nádrže."],
    [4,"Co je úpravna vody?","zařízení pro úpravu surové vody na pitnou",["přehrada","rybník","čistírna odpadních vod"],"Úpravna připravuje pitnou vodu ze zdroje. Čistírna odpadních vod naproti tomu pracuje s již použitou vodou."],

    [5,"Jaký je hlavní účel retenční nádrže?","dočasně zadržet vodu a zpomalit její odtok",["čerpat vodu ze studny","zvyšovat rychlost povodně","měřit množství deště"],"Při prudkém dešti se v nádrži může nahromadit voda. Postupné vypouštění snižuje rychlost odtoku."],
    [5,"Co je příkladem vodohospodářské meliorace zemědělské půdy?","odvodnění nebo zavlažování pozemku",["výsadba lesa","stavba silnic","těžba"],"Taková opatření upravují množství vody v půdě, aby se zlepšily podmínky pro hospodaření."],
    [5,"Který druh vody tvoří podle objemu největší část všech zásob vody na Zemi?","slaná voda v oceánech",["sladká voda v jezerech","sladká voda v řekách","led v horských ledovcích"],"Oceány uchovávají asi 96,5 % veškeré vody na Zemi. Jen malou část zásob tvoří sladká voda."],
    [5,"Co zahrnuje vodní hospodářství?","péči o vodní zdroje, zásobování vodou a ochranu před povodněmi",["jen prodej ryb","jen těžbu kamene","jen péči o lesní zvěř"],"Vodní hospodářství řeší využívání a ochranu vody, třeba zásobování obcí vodou i řízení odtoku z nádrží."],
  ],
} };
