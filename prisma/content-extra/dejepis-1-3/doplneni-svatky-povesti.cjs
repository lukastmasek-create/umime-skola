// Doplňky pro dejepis-1-3: státní svátky a české pověsti.
// Existující extra soubory (topup-1, topup-9-arena) obsahují hlavně
// šablonovité „Co znamená pojem X?“, tady jdou otázky jinam: význam,
// zvyky, původ svátků a postavy pověstí.
module.exports = { extra: {
  // ---------------- Státní svátky a významné dny ----------------
  "dej-2-statni-svatky": [
    // obtížnost 1 (potřeba 3)
    [1, "Co děláme 24. prosince?", "slavíme Štědrý den a večeříme", ["zapalujeme svíčky na hrobech", "dáváme si dárky 1. ledna", "slavíme Silvestr"], "Štědrý večer je 24. 12."],
    [1, "Co slavíme 31. prosince?", "Silvestr, poslední den roku", ["Nový rok", "Štědrý den", "Velikonoce"], "Poslední den kalendářního roku."],
    [1, "Které svátky patří mezi pohyblivé?", "Velikonoce", ["Vánoce", "Den vzniku ČSR", "Svátek práce"], "Velikonoce se řídí měsícem."],

    // obtížnost 2 (potřeba 4)
    [2, "Proč je 1. leden státním svátkem?", "je to Den obnovy samostatného českého státu", ["je to den vzniku Československa", "je to den vstupu do EU", "je to den voleb"], "Připomíná 1. 1. 1993."],
    [2, "Co oslavujeme 8. května?", "konec druhé světové války v Evropě", ["konec první světové války", "vznik Československa", "zrušení nevolnictví"], "Kapitulace Německa 1945."],
    [2, "Co se připomíná 6. července?", "upálení mistra Jana Husa", ["příchod Cyrila a Metoděje", "založení univerzity", "smrt Karla IV."], "Hus byl upálen 1415."],
    [2, "Proč jsou 5. a 6. červenec dva svátky po sobě?", "5. 7. přišli Cyril a Metoděj, 6. 7. byl upálen Hus", ["oba dny patří Vánocům", "oba dny patří Velikonocům", "jsou to dny vzniku ČR"], "Dva církevní svátky za sebou."],

    // obtížnost 3 (potřeba 3)
    [3, "Kdo byl sv. Václav, jemuž patří 28. září?", "český kníže a patron země", ["první český král", "papež", "husitský vojevůdce"], "Den české státnosti."],
    [3, "Co je 21. prosince?", "zimní slunovrat, nejkratší den roku", ["letní slunovrat", "den jarní rovnodennosti", "Štědrý den"], "Nejkratší den v roce."],
    [3, "Proč se 17. listopadu připomíná i Mezinárodní den studentstva?", "protože 1939 nacisté zavřeli české vysoké školy", ["protože 1989 začala revoluce", "protože vznikla univerzita", "protože začal školní rok"], "1939 i 1989 – dva důvody."],

    // obtížnost 4 (potřeba 5)
    [4, "Co je Velký pátek?", "křesťanský svátek před Velikonocemi, kdy byl ukřižován Ježíš", ["den před Vánocemi", "den po Velikonocích", "den vzniku ČSR"], "Státním svátkem od 2016."],
    [4, "Co je Velikonoční pondělí?", "den po Velikonoční neděli, svátek pomlázky", ["den před Velkým pátkem", "svátek 24. prosince", "den vzniku ČR"], "Chlapci chodí s pomlázkou."],
    [4, "Jaký svátek připadá na 2. svátek vánoční?", "26. prosince, sv. Štěpán", ["27. prosince", "25. prosince", "1. ledna"], "Druhý svátek vánoční."],
    [4, "Proč je 28. říjen státním svátkem?", "vzniklo Československo v roce 1918", ["vznikla Česká republika v roce 1993", "vstoupila ČR do EU", "skončila válka"], "Den vzniku samostatného čs. státu."],
    [4, "Kdy se slaví Mezinárodní den dětí?", "1. června", ["1. května", "8. května", "24. prosince"], "V ČR 1. června."],

    // obtížnost 5 (potřeba 5)
    [5, "Kdo v roce 1989 vyhlásil generální stávku, jež vedla k pádu režimu?", "studenti a herci, k nimž se přidala veřejnost", ["jen armáda", "jen vláda", "jen policie"], "Stávka 27. listopadu 1989."],
    [5, "Proč je 1. květen svátkem práce?", "připomíná boj dělníků za osmihodinovou pracovní dobu", ["připomíná vznik ČSR", "připomíná vstup do EU", "připomíná konec války"], "Od roku 1890."],
    [5, "Co znamená pojem „státní svátek“ oproti „významnému dni“?", "státní svátek je den pracovního klidu", ["významný den je vždy volno", "oba jsou vždy volné", "významný den je vždy volných 5 dní"], "Významný den nemusí být volný."],
    [5, "Který svátek se v ČR slaví 1. ledna vedle Nového roku?", "Den obnovy samostatného českého státu", ["Den vzniku ČSR", "Den boje za svobodu", "Den české státnosti"], "Od roku 2000."],
    [5, "Co je 25. prosince?", "1. svátek vánoční, Boží hod vánoční", ["2. svátek vánoční", "Štědrý den", "Nový rok"], "Narození Ježíše."],
  ],

  // ---------------- České pověsti ----------------
  "dej-3-povesti": [
    // obtížnost 1 (potřeba 3)
    [1, "Kdo je praotec Čech?", "pověstná postava, která přivedla lid do Čech", ["první český král", "husitský vojevůdce", "světec"], "Podle pověsti přišel k Řípu."],
    [1, "Kdo je Šemík?", "pověstný kůň, který skočil z Vyšehradu", ["pes", "rytíř", "král"], "Kůň Horymíra."],
    [1, "Kdo je kněžna Libuše?", "pověstná věštkyně a kněžna, zakladatelka Prahy", ["královna Anglie", "manželka Karla IV.", "svatá"], "Sídlo na Vyšehradě."],

    // obtížnost 2 (potřeba 3)
    [2, "Kdo byl Přemysl Oráč?", "pověstný zakladatel rodu Přemyslovců", ["husitský král", "první prezident", "světec"], "Libuše si ho vybrala za muže."],
    [2, "Co udělal Horymír a Šemík?", "skočili z Vyšehradu a zachránili Horymíra", ["odjeli do války", "založili Prahu", "našli poklad"], "Pověst o Horymírovi."],
    [2, "Kdo je Vlasta?", "vůdkyně dívčí války", ["kněžna založivší Prahu", "královna Přemyslovců", "světice"], "Pověst o dívčí válce."],

    // obtížnost 3 (potřeba 3)
    [3, "Kdo je Kosmas?", "kronikář, který zapsal staré pověsti", ["král", "husitský vojevůdce", "malíř"], "Kronika Čechů, počátek 12. století."],
    [3, "Kdo je Bruncvík?", "pověstný rytíř se lvem ve znaku", ["král Přemysl", "husitský hejtman", "světec"], "Jeho socha je u Karlova mostu."],
    [3, "Kde podle pověsti sídlila kněžna Libuše?", "na Vyšehradě", ["na Pražském hradě", "na Karlštejně", "na Řípu"], "Vyšehrad je spojen s Přemyslovci."],

    // obtížnost 4 (potřeba 5)
    [4, "Kdo byl Krok?", "pověstný soudce a otec Libuše", ["král", "vojevůdce", "kronikář"], "Libuše byla jeho dcera."],
    [4, "Kdo byly Kazi, Teta a Libuše?", "dcery Kroka, které soudily lid", ["sestry Karla IV.", "manželky Přemysla", "kněžky v Blaníku"], "Tři dcery Krokovy."],
    [4, "Kdo je Bivoj?", "pověstný hrdina, který přemohl kance", ["rytíř se psem", "král", "kronikář"], "Kvůli Kazi."],
    [4, "Co je Vyšehrad v pověstech?", "sídlo prvních českých knížat", ["místo upálení Husa", "klášter v Praze", "hrad Karla IV."], "Sídlo Libuše a Přemysla."],
    [4, "Co je Blaník?", "hora, v níž spí rytíři na pomoc národu", ["hora, na kterou vystoupil praotec Čech", "hrad v Praze", "řeka"], "Rytíři vyjedou, až bude nejhůř."],

    // obtížnost 5 (potřeba 5)
    [5, "Kdo zpracoval Staré pověsti české v knižní podobě?", "Alois Jirásek", ["Karel Hynek Mácha", "Božena Němcová", "Jan Neruda"], "Vydáno 1894."],
    [5, "Kdy vznikla Kosmova kronika?", "na počátku 12. století", ["ve 14. století", "v 16. století", "v 19. století"], "Kosmas zemřel 1125."],
    [5, "Co znamená pojem „pověst“?", "vyprávění, které vychází z dávné události, ale mísí se s fantazií", ["přesná historická zpráva", "pohádka o zvířatech", "novinový článek"], "Mezi pohádkou a historií."],
    [5, "Který panovník z rodu Přemyslovců je spojen s pověstí o Libuši?", "Přemysl Oráč", ["Karel IV.", "Jiří z Poděbrad", "Rudolf II."], "Pověst o založení rodu."],
    [5, "Kdo je v pověsti o Blaníku hlavním hrdinou?", "spící rytíři", ["praotec Čech", "Horymír", "Bruncvík"], "Vyjíždějí z hory, až bude nejhůř."],
  ],
} };
