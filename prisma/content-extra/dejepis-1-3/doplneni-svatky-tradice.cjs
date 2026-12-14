// Doplňky pro dejepis-1-3: svátky a tradice, první lidé, minulost a rodina.
// Existující extra soubory (topup-1, topup-3, part-1/2) mají hodně
// šablonovitých „Co znamená pojem X?“, tady jdou otázky po významech
// a souvislostech, které v kurzu chybí.
module.exports = { extra: {
  // ---------------- Svátky a tradice ----------------
  "dej-1-svatky-tradice": [
    // obtížnost 1 (potřeba 4)
    [1, "Kdy se slaví Štědrý den?", "24. prosince", ["31. prosince", "25. prosince", "1. ledna"], "Štědrý večer je 24. 12."],
    [1, "Co děláme na Silvestra?", "loučíme se se starým rokem", ["zdobíme stromeček", "malujeme vajíčka", "chodíme s pomlázkou"], "31. 12."],
    [1, "Co se jí o Velikonocích?", "beránek a mazanec", ["kapr a cukroví", "husa a brambory", "knedlíky se zelím"], "Velikonoční pečivo."],
    [1, "Co se zdobí o Vánocích?", "vánoční stromeček", ["studna", "statek", "kostel"], "Zdobení stromečku je tradice 19. století."],

    // obtížnost 2 (potřeba 4)
    [2, "Co je adventní věnec?", "věnec se čtyřmi svíčkami před Vánocemi", ["věnec na dveře na jaře", "ozdoba na hrob", "velikonoční pomlázka"], "Zapalují se čtyři svíčky."],
    [2, "Co se dělá na Škaredou středu?", "pečou se jidáše", ["zdobí se stromeček", "pálí se čarodějnice", "chodí Mikuláš"], "Poslední postní středa."],
    [2, "Co je nejznámější velikonoční koleda?", "Hody, hody, doprovody", ["Když jsem já sloužil", "Narodil se Kristus Pán", "Koleda, koleda, Štěpáne"], "Koleduje se s pomlázkou."],
    [2, "Co děláme na Dušičky?", "navštěvujeme hřbitovy a zapalujeme svíčky", ["zdobíme stromeček", "chodíme s pomlázkou", "pečeme beránka"], "2. listopadu."],

    // obtížnost 3 (potřeba 3)
    [3, "Kdy se slaví Tři králové?", "6. ledna", ["24. prosince", "1. ledna", "5. prosince"], "Kašpar, Melichar a Baltazar."],
    [3, "Co se dělá na Tři krále?", "chodí koledníci s hvězdou a píší K+M+B", ["zdobí se stromeček", "pálí se čarodějnice", "malují se vajíčka"], "Nápis K+M+B na dveřích."],
    [3, "Kdy začíná masopust?", "po Třech králích", ["po Vánocích", "po Velikonocích", "v srpnu"], "Končí Popeleční středou."],

    // obtížnost 4 (potřeba 5)
    [4, "Co je Popeleční středa?", "začátek čtyřicetidenního postu před Velikonocemi", ["konec masopustu", "den před Vánocemi", "den dětí"], "Končí masopust."],
    [4, "Proč je na Vánoce kapr?", "je to tradiční postní jídlo štědrovečerní večeře", ["je to symbolem Velikonoc", "je to národní jídlo", "kvůli Mikuláši"], "Kapr se kupuje živý."],
    [4, "Co je Štěpán?", "druhý svátek vánoční 26. prosince", ["první svátek vánoční", "Štědrý den", "Nový rok"], "Chodí se na koledu."],
    [4, "Co se dělá na Hromnice?", "žehnají se svíčky, říká se, že se mění zima", ["zdobí se stromeček", "pálí se čarodějnice", "malují se vajíčka"], "2. února."],
    [4, "Co je Smrtná neděle?", "neděle před Květnou nedělí, vynáší se Morana", ["neděle po Velikonocích", "poslední neděle v roce", "neděle adventní"], "Vynášení zimy z vesnice."],

    // obtížnost 5 (potřeba 5)
    [5, "Co znamená pojem „hody“ v tradicích?", "lidová slavnost na počest obce nebo sklizně", ["velikonoční pondělí", "štědrovečerní večeře", "adventní neděle"], "Posvícení."],
    [5, "Co je posvícení?", "svátek na Památku posvěcení kostela", ["svátek sklizně obilí", "konec adventu", "den dětí"], "Slaví se v různých obcích jindy."],
    [5, "Proč se o Vánocích zpívají koledy?", "připomínají narození Ježíše a šíří radost", ["jsou to lidové tance", "jsou určeny jen dětem", "jsou to církevní modlitby"], "Koledy jsou součástí tradice."],
    [5, "Co je Morana?", "figura zimy, která se na jaře vynáší a hází do vody", ["figura Mikuláše", "ozdoba na stromeček", "velikonoční beránek"], "Vynášení smrti."],
    [5, "Co je Květná neděle?", "poslední neděle před Velikonocemi", ["první adventní neděle", "neděle po Velikonocích", "neděle po Štědrém dni"], "Začíná Svatý týden."],
  ],

  // ---------------- První lidé: lovci a sběrači ----------------
  "dej-2-prvni-lide": [
    // obtížnost 1 (potřeba 2)
    [1, "Co je pravěk?", "nejstarší období dějin před vynálezem písma", ["doba dinosaurů", "středověk", "novověk"], "Končí vynálezem písma."],
    [1, "Co dělali první lidé?", "lovili zvířata a sbírali plody", ["pěstovali obilí a chovali krávy", "stavěli města", "jezdili na koních"], "Byli lovci a sběrači."],

    // obtížnost 2 (potřeba 1)
    [2, "Co je mamut?", "pravěké zvíře podobné slonu s dlouhou srstí", ["druh dinosaura", "velký pták", "druh koně"], "Mamuti žili v době ledové."],

    // obtížnost 3 (potřeba 1)
    [3, "Kde první lidé bydleli?", "v jeskyních nebo v chatrčích", ["v panelových domech", "v hradech", "v městských domech"], "Podle počasí a místa."],

    // obtížnost 4 (potřeba 4)
    [4, "Co je pazourek?", "tvrdý kámen, ze kterého se vyráběly nástroje", ["druh dřeva", "ozdobná látka", "kov"], "Pazourkové nástroje."],
    [4, "Co je oheň pro pravěké lidi?", "zdroj tepla, světla a ochrany před zvířaty", ["pouze ozdoba", "nebezpečná věc, které se báli", "druh jídla"], "Naučili se ho rozdělávat."],
    [4, "Co znamená pojem „neolit“?", "mladší doba kamenná, kdy lidé začali pěstovat rostliny", ["starší doba kamenná", "doba bronzová", "doba železná"], "Zemědělská revoluce."],
    [4, "Co je megalit?", "velký kámen vztyčený pravěkými lidmi", ["pravěká zbraň", "druh ohniště", "jeskynní malba"], "Stonehenge je megalitická stavba."],

    // obtížnost 5 (potřeba 4)
    [5, "Co je jeskynní malba?", "obraz zvířat na stěnách jeskyní", ["první písmo", "mapa světa", "náboženský text"], "Například Altamira nebo Lascaux."],
    [5, "Jak se nazývá doba, kdy lidé začali používat kovy?", "doba bronzová a železná", ["doba kamenná", "novověk", "středověk"], "Po době kamenné."],
    [5, "Z čeho je vyrobena Věstonická venuše?", "z pálené hlíny", ["z pazourku", "ze dřeva", "z bronzu"], "Nalezena na Moravě roku 1925."],
    [5, "Proč se pravěk nazývá „pravěk“?", "je to doba před písemnými prameny", ["je to doba před lidmi", "je to doba po válce", "je to doba dinosaurů"], "Dějiny začínají písmem."],
  ],

  // ---------------- Rodina a předkové ----------------
  "dej-1-rodina-predkove": [
    // obtížnost 1 (potřeba 2)
    [1, "Kdo je teta?", "sestra maminky nebo tatínka", ["maminka tatínka", "dcera maminky", "manželka strýce"], "Je to sourozenec rodiče."],
    [1, "Kdo je strýc?", "bratr maminky nebo tatínka", ["tatínek maminky", "syn tatínka", "manžel tety"], "Sourozenec rodiče."],

    // obtížnost 2 (potřeba 1)
    [2, "Kdo je sestřenice?", "dcera tety nebo strýce", ["sestra maminky", "dcera maminky", "babička"], "Dívka ze stejné generace."],

    // obtížnost 3 (potřeba 0) – kurz už má 12, ale přidávám pro pestrost? ne, přeskočeno

    // obtížnost 4 (potřeba 2)
    [4, "Kde se hledají záznamy o narození dávných předků?", "v matrikách", ["v novinách", "v učebnicích", "v kronikách obcí"], "Matriky se vedou od 16. století."],
    [4, "Jak se nazývá badatel, který sestavuje rodokmeny?", "genealog", ["historik umění", "archeolog", "kartograf"], "Genealogie je věda o původu."],

    // obtížnost 5 (potřeba 2)
    [5, "Kdo je pravnuk?", "syn vnuka nebo vnučky", ["syn syna", "bratr dědečka", "syn tety"], "Čtvrtá generace."],
    [5, "Co znamená, že rodina má „kořeny“?", "známe své předky a jejich příběhy", ["máme velkou zahradu", "bydlíme daleko", "máme hodně dětí"], "Odtud slovo rodokmen."],
  ],
  // ---------------- Minulost, přítomnost, budoucnost ----------------
  "dej-1-minulost-pritomnost": [
    // obtížnost 1 (potřeba 1)
    [1,"Která věta říká, co se teprve stane?","Příští týden pojedu na výlet.",["Včera jsem byl na výletě.","Právě teď jsem na výletě.","Minulý týden jsem jel na výlet."],"Příští týden je teprve před námi. Včera a minulý týden už byly."],

    // obtížnost 2 (potřeba 1)
    [2, "Kolik dní má jeden týden?", "sedm", ["pět", "deset", "dvanáct"], "Týden má sedm dní."],

    // obtížnost 5 (potřeba 1)
    [5, "Proč historikové porovnávají více pramenů najednou?", "aby si ověřili, co se opravdu stalo", ["aby měli více práce", "aby si vybrali nejzajímavější", "aby nemuseli psát"], "Jeden pramen může lhát."],
  ],
} };
