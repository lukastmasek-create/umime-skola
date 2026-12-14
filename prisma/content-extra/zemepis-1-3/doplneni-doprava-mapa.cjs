// Doplňky pro zemepis-1-3: doprava, cesta do školy, plán a mapa.
// Existující otázky opakují slovník („Co znamená pojem zebra?“). Doplňuji
// situace z reálného provozu a práci s mapou.
module.exports = { extra: {
  // ---------------- Doprava a dopravní značky ----------------
  "zem-2-doprava-bezpecnost": [
    [1, "Kdo řídí vlak?", "strojvedoucí", ["pilot", "kapitán", "řidič"], "Vlak vede strojvedoucí."],
    [1, "Kde čekáme na autobus?", "na zastávce", ["na přechodu", "v obchodě", "na mostě"], "Vozidlo zastaví na zastávce."],
    [2, "Co znamená značka s bílým klíčem na modrém podkladu?", "dálnice", ["parkoviště", "zákaz vjezdu", "pěší zóna"], "Dálnice je pro rychlá vozidla."],
    [2, "Čím jezdí tramvaj?", "po kolejích", ["po vodě", "vzduchem", "po dálnici"], "Tramvaj je kolejové vozidlo."],
    [3,"Co znamená přerušovaná žlutá čára podél okraje vozovky v Česku?","zákaz stání",["přechod pro chodce","vyhrazené parkoviště","přejezd pro cyklisty"],"Žlutá přerušovaná čára u okraje vozovky zakazuje stání. Přechod pro chodce poznáš podle širokých pruhů přes vozovku."],
    [4, "Které vozidlo má přednost při jízdě se sirénou?", "sanitka, hasiči a policie", ["autobus", "osobní auto", "kolo"], "Vozidla s právem přednostní jízdy."],
    [5, "Proč nesmíme telefonovat při řízení?", "rozptyluje to pozornost řidiče", ["ničí to motor", "je to drahé", "ruší to rádio"], "Pozornost patří silnici."],
    [5, "Co je to dálniční známka?", "poplatek za jízdu po dálnici", ["vstupenka do muzea", "nálepka na auto", "doklad o pojištění"], "V ČR od 2021 elektronická."],
  ],

  // ---------------- Cesta do školy ----------------
  "zem-1-cesta-do-skoly": [
    [1, "Po které straně chodníku chodíme?", "po pravé straně", ["po levé straně", "uprostřed", "po vozovce"], "Plynulý provoz chodců."],
    [1, "Co uděláme, když na přechodu svítí červená?", "zastavíme a počkáme", ["přejdeme rychle", "přejdeme opatrně", "zavoláme policii"], "Červená = stůj."],
    [2, "Kde přecházíme silnici, když není přechod?", "na místě s dobrým výhledem", ["u zábradlí", "za zatáčkou", "mezi auty"], "Musíme vidět a být viděni."],
    [3, "Co je zábradlí u přechodu?", "zábrana, aby chodci nevbíhali do silnice", ["ozdoba", "sedačka", "svodidlo pro auta"], "Bezpečnost chodců."],
    [4, "Proč se nemá na kole jezdit po chodníku?", "ohrožuje to chodce", ["je to pomalejší", "kolo se opotřebí", "je to dražší"], "Cyklostezka je bezpečnější."],
    [5, "Co uděláme, když na přechodu svítí zelená, ale jede auto?", "počkáme, až auto zastaví", ["přejdeme rychle", "zavoláme policii", "vrátíme se domů"], "Vždy se ujistíme, že auto opravdu zastaví."],
    [4, "Proč nemáme přecházet za autobusem?", "řidič nás nevidí a může vyjet jiné auto", ["je to daleko", "je to zakázané", "je tam horko"], "Autobus zakrývá výhled."],
  ],

  // ---------------- Plán a mapa ----------------
  "zem-1-plan-mapa": [
    [1, "Co je náčrt?", "rychlý obrázek místa od ruky", ["hotová mapa", "fotografie", "plán města"], "Pomůže, když chybí mapa."],
    [3, "Co znamená modrá barva na mapě?", "voda", ["les", "hory", "silnice"], "Řeky, jezera, moře."],
    [1, "Co je mapový symbol?", "malý obrázek, který na mapě zastupuje skutečný objekt", ["název města", "barva papíru", "okraj mapy"], "Symboly vysvětluje legenda."],
    [2, "Proč je na mapě legenda?", "aby se daly přečíst značky", ["aby byla mapa barevná", "aby byla mapa větší", "aby byla mapa nová"], "Bez legendy se mapa nečte."],
    [3, "Co znamená, když je mapa zmenšená?", "vzdálenosti jsou na ní menší než ve skutečnosti", ["je stará", "je nepřesná", "je bez souřadnic"], "Měřítko udává poměr."],
    [4, "Co je severka na mapě?", "šipka, která ukazuje sever", ["bod uprostřed mapy", "název mapy", "barevná linka"], "Bývá v rohu mapy."],
    [5, "K čemu slouží turistická mapa?", "k orientaci v krajině a plánování túr", ["k jízdě autem po dálnici", "k předpovědi počasí", "k výuce vaření"], "Značí cesty a památky."],
    [5, "Co je mapa ČR?", "mapa celého území České republiky", ["plán jedné ulice", "mapa světa", "plánek školy"], "Na mapě ČR jsou kraje a města."],
  ],
} };
