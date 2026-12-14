// Doplňky pro zemepis-1-3: doprava, cesta do školy, plán a mapa.
// Existující otázky opakují slovník („Co znamená pojem zebra?“). Doplňuji
// situace z reálného provozu a práci s mapou.
module.exports = { extra: {
  // ---------------- Doprava a dopravní značky ----------------
  "zem-2-doprava-bezpecnost": [
    [1,"Které povolání označuje člověka, který řídí vlak?","strojvedoucí",["pilot","kapitán lodi","průvodčí"],"Strojvedoucí ovládá vlak. Průvodčí se stará o cestující a kontroluje jízdenky."],
    [1,"Kde se čeká na pravidelný městský autobus?","na označené autobusové zastávce",["na pruzích přechodu","uprostřed jízdního pruhu","v kolejišti"],"Na zastávce počkáme v bezpečné vzdálenosti od okraje vozovky, dokud autobus nezastaví."],
    [2,"Co v Česku označuje zelená značka s bílým obrázkem dvou oddělených jízdních pásů a mostu nad nimi?","začátek dálnice",["parkoviště","zákaz vjezdu","pěší zóna"],"Na značce dálnice jsou vyznačeny dva směrově oddělené pásy a most. Nejde o obrázek klíče."],
    [2,"Po čem běžně jezdí tramvaj v ulicích města?","po kolejích",["po vodě","vzduchem","po dálnici"],"Tramvaj má kola vedená kolejnicemi, na rozdíl od autobusu na pneumatikách."],
    [3,"Co znamená přerušovaná žlutá čára podél okraje vozovky v Česku?","zákaz stání",["přechod pro chodce","vyhrazené parkoviště","přejezd pro cyklisty"],"Žlutá přerušovaná čára u okraje vozovky zakazuje stání. Přechod pro chodce poznáš podle širokých pruhů přes vozovku."],
    [4,"Která skupina uvádí příklady vozidel, která při zásahu mohou s výstražnými majáky využít právo přednostní jízdy?","sanitka, hasičské a policejní auto",["běžný autobus, tramvaj a taxi","jízdní kolo, koloběžka a tříkolka","běžné osobní auto, karavan a motocykl"],"Vozidlům záchranářů s příslušnými zapnutými majáky umožníme projet. Samotný název vozidla nestačí."],
    [5,"Proč je nebezpečné, když řidič za jízdy drží telefon v ruce a čte zprávu?","rozptyluje to pozornost řidiče",["ničí to motor","je to drahé","ruší to rádio"],"Řidič se nedívá na cestu a může přehlédnout chodce. Držet při jízdě telefon v ruce nesmí."],
    [5,"K čemu slouží česká elektronická dálniční známka?","k úhradě časového poplatku za jízdu po zpoplatněných úsecích dálnic",["jako vstupenka do muzea","jako jízdenka na vlak","jako doklad o pojištění auta"],"Elektronická známka se váže na registrační značku vozidla. Na sklo se nic nelepí."],
  ],

  // ---------------- Cesta do školy ----------------
  "zem-1-cesta-do-skoly": [
    [1,"Po které straně chodníku je obvykle ohleduplné jít, aby se chodci dobře míjeli?","po pravé straně",["po levé straně","uprostřed","po vozovce"],"Držíme se spíše vpravo, abychom se pohodlně minuli. Chodník si nepleteme s krajnicí silnice."],
    [1,"Teprve se chystáme vykročit na přechod a svítí červený panáček. Co uděláme?","zastavíme a počkáme",["přejdeme rychle","přejdeme opatrně","zavoláme policii"],"Na červenou přecházet nezačínáme. Když se červená rozsvítí až během přecházení, bezpečně ho dokončíme."],
    [2,"Kde s dospělým přejdeme, když nikde v okolí není přechod, podchod ani nadchod?","na přehledném místě s výhledem na obě strany",["za vysokým plotem u zatáčky","v nepřehledné zatáčce","mezi zaparkovanými auty"],"Přejdeme rovně napříč silnicí, až když vidíme na obě strany, řidiči vidí nás a nic nás neohrozí."],
    [3,"Proč bývá podél části chodníku u přechodu zábradlí?","vede chodce k místu určenému k přecházení",["slouží jen jako ozdoba","slouží jako lavička","označuje místo pro parkování"],"Zábradlí nás odděluje od vozovky. Nepřelézáme je ani nepodlézáme."],
    [4,"Proč je při cestě s kolem mezi lidmi na úzkém chodníku bezpečnější kolo vést?","při jízdě bychom mohli srazit chodce",["je to pomalejší","kolo se opotřebí","je to dražší"],"Mezi chodci vedeme kolo pomalu a necháme ostatním dost místa."],
    [5,"Chceš teprve vstoupit na přechod. Máš zelenou, ale před tebe stále míří auto. Co uděláš?","počkám na chodníku, dokud nebude bezpečno",["rychle přeběhnu","vykročím před auto","vstoupím na silnici se zavřenýma očima"],"Zelená nám dává volno, ale neochrání nás před autem. Zkontrolujeme i další jízdní pruhy."],
    [4,"Proč nevstupujeme na vozovku těsně za stojícím autobusem?","přes autobus nemusíme vidět jiné auto a jeho řidič nemusí vidět nás",["autobus zakrývá oblohu","je tam delší cesta","všude za autobusem je horko"],"Počkáme, až autobus odjede, a vybereme přehledné místo k přecházení, nejlépe přechod."],
  ],

  // ---------------- Plán a mapa ----------------
  "zem-1-plan-mapa": [
    [1,"Co je náčrt cesty?","rychlý obrázek místa od ruky",["hotová mapa","fotografie","plán města"],"Při kreslení náčrtu můžeš vyznačit jen důležitá místa, třeba most nebo odbočku."],
    [3,"Co na běžné mapě nejčastěji značí modrá plocha?","voda",["les","hory","silnice"],"Modrá plocha může představovat například jezero nebo rybník."],
    [1, "Co je mapový symbol?", "malý obrázek, který na mapě zastupuje skutečný objekt", ["název města", "barva papíru", "okraj mapy"], "Symboly vysvětluje legenda."],
    [2,"Proč je na mapě legenda?","aby se daly přečíst značky",["aby byla mapa barevná","aby byla mapa větší","aby byla mapa nová"],"V legendě si můžeš zjistit, zda značka připomínající domeček znamená třeba chatu."],
    [3,"Co znamená, když je mapa zmenšená?","vzdálenosti jsou na ní menší než ve skutečnosti",["je stará","je nepřesná","je bez souřadnic"],"Na mapě stačí pár centimetrů i na cestu, kterou bys pěšky šel dlouho."],
    [4, "Co je severka na mapě?", "šipka, která ukazuje sever", ["bod uprostřed mapy", "název mapy", "barevná linka"], "Bývá v rohu mapy."],
    [5, "K čemu slouží turistická mapa?", "k orientaci v krajině a plánování túr", ["k jízdě autem po dálnici", "k předpovědi počasí", "k výuce vaření"], "Značí cesty a památky."],
    [5, "Co je mapa ČR?", "mapa celého území České republiky", ["plán jedné ulice", "mapa světa", "plánek školy"], "Na mapě ČR jsou kraje a města."],
  ],
} };
