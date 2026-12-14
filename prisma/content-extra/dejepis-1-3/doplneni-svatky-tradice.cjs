// Doplňky pro dejepis-1-3: svátky a tradice, první lidé, minulost a rodina.
// Existující extra soubory (topup-1, topup-3, part-1/2) mají hodně
// šablonovitých „Co znamená pojem X?“, tady jdou otázky po významech
// a souvislostech, které v kurzu chybí.
module.exports = { extra: {
  // ---------------- Svátky a tradice ----------------
  "dej-1-svatky-tradice": [
    // obtížnost 1 (potřeba 4)
    [1, "Kdy se slaví Štědrý den?", "24. prosince", ["31. prosince", "25. prosince", "1. ledna"], "Štědrý večer je 24. 12."],
    [1,"Co děláme na Silvestra?","loučíme se se starým rokem",["zdobíme stromeček","malujeme vajíčka","chodíme s pomlázkou"],"Silvestr připadá na 31. prosince. Je to poslední den starého roku."],
    [1,"Která dvojice patří k tradičnímu sladkému velikonočnímu pečivu v Česku?","beránek a mazanec",["kapr a cukroví","husa a brambory","knedlíky se zelím"],"Beránek a mazanec jsou jarní sváteční pečivo. Smažený kapr patří spíše k Vánocům."],
    [1,"Pod čím děti podle české tradice často najdou na Štědrý večer dárky?","pod vánočním stromečkem",["pod velikonočním beránkem","pod školní lavicí","pod májkou"],"Ozdobený stromek bývá místem, kam se o Vánocích dávají dárky."],

    // obtížnost 2 (potřeba 4)
    [2,"Jak vypadá běžný adventní věnec na českém stole?","věnec se čtyřmi svíčkami před Vánocemi",["věnec na dveře na jaře","ozdoba na hrob","velikonoční pomlázka"],"Před Vánocemi přicházejí čtyři adventní neděle. Každou z nich se tradičně zapaluje další svíčka."],
    [2,"Který zvyk se v některých rodinách pojí se Škaredou středou a pečivem na Zelený čtvrtek?","pečou se jidáše",["zdobí se stromeček","pálí se čarodějnice","chodí Mikuláš"],"Jidáše se někde pečou už ve středu, aby byly připravené na Zelený čtvrtek."],
    [2,"Která z uvedených koled patří k českým Velikonocům?","Hody, hody, doprovody",["Když jsem já sloužil","Narodil se Kristus Pán","Koleda, koleda, Štěpáne"],"Při velikonoční obchůzce s pomlázkou děti často říkají koledu začínající Hody, hody, doprovody."],
    [2,"Který zvyk je spojený s Památkou zesnulých 2. listopadu?","navštěvujeme hřbitovy a zapalujeme svíčky",["zdobíme stromeček","chodíme s pomlázkou","pečeme beránka"],"Na Dušičky lidé vzpomínají na zemřelé třeba zapálením svíčky u hrobu."],

    // obtížnost 3 (potřeba 3)
    [3,"Kdy se slaví Tři králové?","6. ledna",["24. prosince","1. ledna","5. prosince"],"Svátek Tří králů připadá na šestý den nového roku. Připomínají ho také koledníci."],
    [3, "Co se dělá na Tři krále?", "chodí koledníci s hvězdou a píší K+M+B", ["zdobí se stromeček", "pálí se čarodějnice", "malují se vajíčka"], "Nápis K+M+B na dveřích."],
    [3,"Po kterém lednovém svátku tradičně začíná masopust?","po Třech králích",["po Velikonocích","po Hromnicích","po svátku svatého Martina"],"Masopust tradičně začíná po Třech králích a končí před Popeleční středou."],

    // obtížnost 4 (potřeba 5)
    [4,"Které křesťanské období začíná Popeleční středou?","postní doba před Velikonocemi",["advent","vánoční doba","velikonoční doba po neděli Vzkříšení"],"Na Popeleční středu začíná v západní církvi postní období, tradičně spojované se čtyřiceti dny."],
    [4,"Proč se kapr hodil k tradiční české štědrovečerní večeři?","ryba se hodila k postnímu zvyku",["byl povinným jídlem pro všechny","připomínal velikonoční koledování","patřil k mikulášské nadílce"],"K postním pokrmům se tradičně řadily i ryby. V Česku se postupně rozšířil kapr, ale ne každá rodina ho jí."],
    [4,"Který den se v Česku slaví svátek svatého Štěpána?","druhý svátek vánoční 26. prosince",["první svátek vánoční","Štědrý den","Nový rok"],"Svatý Štěpán má svátek 26. prosince. Je to druhý svátek vánoční."],
    [4,"Který církevní zvyk se pojí s Hromnicemi?","žehnají se svíčky",["zdobí se stromeček","pálí se čarodějnice","malují se vajíčka"],"Na Hromnice 2. února se žehnají svíčky zvané hromničky."],
    [4, "Co je Smrtná neděle?", "neděle před Květnou nedělí, vynáší se Morana", ["neděle po Velikonocích", "poslední neděle v roce", "neděle adventní"], "Vynášení zimy z vesnice."],

    // obtížnost 5 (potřeba 5)
    [5,"Jak se v některých moravských obcích používá slovo hody?","označuje místní slavnost podobnou posvícení",["velikonoční pondělí","štědrovečerní večeře","adventní neděle"],"Hody jsou obecní slavnost často spojená se svátkem patrona kostela. Oslava skončené sklizně obilí se nazývá dožínky."],
    [5,"Co je posvícení?","slavnost připomínající posvěcení kostela",["svátek sklizně obilí","konec adventu","den dětí"],"Posvícení se tradičně vztahuje k výročí posvěcení místního kostela, proto bývá v obcích různě."],
    [5, "Proč se o Vánocích zpívají koledy?", "připomínají narození Ježíše a šíří radost", ["jsou to lidové tance", "jsou určeny jen dětem", "jsou to církevní modlitby"], "Koledy jsou součástí tradice."],
    [5, "Co je Morana?", "figura zimy, která se na jaře vynáší a hází do vody", ["figura Mikuláše", "ozdoba na stromeček", "velikonoční beránek"], "Vynášení smrti."],
    [5, "Co je Květná neděle?", "poslední neděle před Velikonocemi", ["první adventní neděle", "neděle po Velikonocích", "neděle po Štědrém dni"], "Začíná Svatý týden."],
  ],

  // ---------------- První lidé: lovci a sběrači ----------------
  "dej-2-prvni-lide": [
    // obtížnost 1 (potřeba 2)
    [1,"Co je pravěk?","nejstarší období dějin člověka",["doba dinosaurů","středověk","novověk"],"Pravěk začal dávno před písmem. V jednotlivých oblastech skončil v různé době."],
    [1, "Co dělali první lidé?", "lovili zvířata a sbírali plody", ["pěstovali obilí a chovali krávy", "stavěli města", "jezdili na koních"], "Byli lovci a sběrači."],

    // obtížnost 2 (potřeba 1)
    [2,"Co byl mamut srstnatý?","pravěké zvíře podobné slonu s dlouhou srstí",["druh dinosaura","velký pták","druh koně"],"Tento příbuzný slonů žil i v chladných obdobích a měl hustou srst."],

    // obtížnost 3 (potřeba 1)
    [3,"Kde mohly ve starší době kamenné žít skupiny lidí?","v jeskyních nebo v chatrčích",["v panelových domech","v hradech","v městských domech"],"Lidé využívali přírodní úkryty i vlastní přístřešky. Záleželo na místě a období."],

    // obtížnost 4 (potřeba 4)
    [4, "Co je pazourek?", "tvrdý kámen, ze kterého se vyráběly nástroje", ["druh dřeva", "ozdobná látka", "kov"], "Pazourkové nástroje."],
    [4,"Co lidem v pravěku mohl poskytnout oheň?","teplo a světlo",["jen ozdobu","pouze chlad","zdroj pitné vody"],"Oheň hřál a svítil, lidé ho využívali také k přípravě jídla."],
    [4, "Co znamená pojem „neolit“?", "mladší doba kamenná, kdy lidé začali pěstovat rostliny", ["starší doba kamenná", "doba bronzová", "doba železná"], "Zemědělská revoluce."],
    [4,"Co je megalit?","velký kámen použitý v dávné stavbě",["malovaná nádoba","druh ohniště","jeskynní malba"],"Velké kameny megalitických staveb mohly stát i ležet. Příkladem takové stavby je Stonehenge."],

    // obtížnost 5 (potřeba 4)
    [5,"Co je jeskynní malba?","obraz na stěně nebo stropě jeskyně",["první písmo","mapa světa","náboženský text"],"V jeskyních jako Lascaux se dochovaly malby zvířat i další znaky."],
    [5,"Která dvě období pravěku se v základním dělení nazývají podle využívaných kovů?","doba bronzová a železná",["doba kamenná a středověk","novověk a starověk","doba kamenná a doba ledová"],"Doba bronzová a železná nesou jména po používaných materiálech. Už před dobou bronzovou však lidé znali například měď."],
    [5, "Z čeho je vyrobena Věstonická venuše?", "z pálené hlíny", ["z pazourku", "ze dřeva", "z bronzu"], "Nalezena na Moravě roku 1925."],
    [5,"Jaké nejstarší dějiny lidí poznáváme hlavně z nálezů, protože nemáme jejich vlastní písemné záznamy?","pravěk",["dobu po vynálezu knihtisku","současnost","dějiny televize"],"I před vznikem písma lidé měli své dějiny. O nich vypovídají třeba zbytky obydlí."],
  ],

  // ---------------- Rodina a předkové ----------------
  "dej-1-rodina-predkove": [
    // obtížnost 1 (potřeba 2)
    [1,"Kdo je moje teta z řad sourozenců rodičů?","sestra maminky nebo tatínka",["maminka tatínka","dcera maminky","maminka mé maminky"],"Sestra maminky nebo tatínka je teta. Tak se často říká také manželce strýce."],
    [1,"Kdo je můj strýc z řad sourozenců rodičů?","bratr maminky nebo tatínka",["tatínek maminky","syn tatínka","tatínek mého tatínka"],"Bratr jednoho z rodičů je strýc. Tak se často říká také manželovi tety."],

    // obtížnost 2 (potřeba 1)
    [2,"Kdo je sestřenice?","dcera tety nebo strýce",["sestra maminky","dcera maminky","babička"],"Dcera sestry nebo bratra jednoho z rodičů je moje sestřenice."],

    // obtížnost 3 (potřeba 0) – kurz už má 12, ale přidávám pro pestrost? ne, přeskočeno

    // obtížnost 4 (potřeba 2)
    [4,"Ve kterých úředních knihách hledáme zápisy o narození předků?","v matrikách",["v novinách","v učebnicích","v kronikách obcí"],"V historických matrikách najdeme například záznamy o narození či křtu. Obecní kronika není úřední knihou narození."],
    [4, "Jak se nazývá badatel, který sestavuje rodokmeny?", "genealog", ["historik umění", "archeolog", "kartograf"], "Genealogie je věda o původu."],

    // obtížnost 5 (potřeba 2)
    [5,"Kdo je pravnuk?","syn vnuka nebo vnučky",["syn syna","bratr dědečka","syn tety"],"Když má můj vnuk nebo moje vnučka syna, je to můj pravnuk. Syn mého dítěte je ale vnuk."],
    [5,"Co znamená, když někdo říká „znám své rodinné kořeny“?","vím, odkud pochází moje rodina",["máme velkou zahradu","bydlíme daleko","máme hodně dětí"],"Kořeny tady nejsou část rostliny. Přeneseně znamenají původ rodiny."],
  ],
  // ---------------- Minulost, přítomnost, budoucnost ----------------
  "dej-1-minulost-pritomnost": [
    // obtížnost 1 (potřeba 1)
    [1,"Která věta říká, co se teprve stane?","Příští týden pojedu na výlet.",["Včera jsem byl na výletě.","Právě teď jsem na výletě.","Minulý týden jsem jel na výlet."],"Příští týden je teprve před námi. Včera a minulý týden už byly."],

    // obtížnost 2 (potřeba 1)
    [2, "Kolik dní má jeden týden?", "sedm", ["pět", "deset", "dvanáct"], "Týden má sedm dní."],

    // obtížnost 5 (potřeba 1)
    [5,"Proč historikové porovnávají více pramenů najednou?","aby si ověřili, co se opravdu stalo",["aby měli více práce","aby si vybrali nejzajímavější","aby nemuseli psát"],"Dva lidé si mohou stejnou událost pamatovat různě. Historik proto porovná víc dokladů a zjišťuje, v čem se shodují."],
  ],
} };
