// Doplňky pro cestina-7-9: slovotvorba a stavba slova.
// Kurz má hodně šablon („Co označuje výraz předpona?“), tady jdou otázky
// po konkrétních slovech a po určení stavby slova.
module.exports = { extra: {
  "cj-7-slovotvorba-stavba": [
    // --- obtížnost 1 ---
    [1, "Které slovo je příbuzné se slovem ryba?", "rybník", ["rychlost", "rýč", "rýma"], "Ryba, rybník, rybář."],
    [1, "Jaká je předpona ve slově náramek?", "ná-", ["nár-", "nára-", "-ramek"], "Ná-ram-ek."],
    [1, "Která část slova nese základní význam?", "kořen", ["předpona", "přípona", "koncovka"], "Kořen nese základní význam."],

    // --- obtížnost 2 ---
    [2, "Kolik slabik má slovo motýl?", "dvě", ["jednu", "tři", "čtyři"], "Mo-týl."],
    [2, "Jaká je přípona ve slově rybář?", "-ář", ["-bář", "ryb-", "-ř"], "Ryb-ář."],
    [2, "Ve kterém slově je předpona pod-?", "podvod", ["vodník", "vodní", "vodička"], "Pod-vod."],
    [2, "Kolik slabik má slovo náramek?", "tři", ["dvě", "čtyři", "pět"], "Ná-ra-mek."],

    // --- obtížnost 3 ---
    [3, "Které slovo je zdrobnělina od slova dům?", "domek", ["domov", "domácí", "domovník"], "Dům → domek."],
    [3, "Které slovo je složenina ze dvou kořenů?", "vodotrysk", ["vodní", "vodička", "vodník"], "Vodo-trysk."],
    [3, "Kolik předpon má slovo popisovat?", "jednu", ["dvě", "žádnou", "tři"], "Po-pis-ovat."],
    [3, "Které slovo vzniklo přechýlením?", "kadeřnice", ["kadeřník", "kadeře", "kadeřavý"], "Kadeřník → kadeřnice."],

    // --- obtížnost 4 ---
    [4, "Jaký kořen má slovo náramek?", "ram", ["náram", "ná", "ramen"], "Ná-ram-ek."],
    [4, "Které slovo vzniklo skládáním dvou kořenů?", "zemětřesení", ["třesení", "země", "třást"], "Země + třesení."],
    [4, "Co je slovo základové?", "slovo, od kterého se tvoří nová slova", ["nově vytvořené slovo", "slovo přejaté", "slovo zkrácené"], "Základové slovo."],
    [4, "Jaká je koncovka ve slově ženami?", "-ami", ["-mi", "-a", "žen-"], "Žen-ami."],

    // --- obtížnost 5 ---
    [5, "Které slovo má předponu i příponu?", "předsíňka", ["síň", "předsíň", "síňka"], "Před-síň-ka."],
    [5, "Jak se nazývá tvoření slov změnou rodu?", "přechylování", ["odvozování", "skládání", "zkracování"], "Učitel → učitelka."],
    [5, "Co je zkratkové slovo?", "slovo vzniklé z počátečních písmen slov", ["slovo přejaté", "slovo složené ze dvou kořenů", "zdrobnělina"], "Např. Čedok, ČR."],
  ],
} };
