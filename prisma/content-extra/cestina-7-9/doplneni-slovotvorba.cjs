// Doplňky pro cestina-7-9: slovotvorba a stavba slova.
// Kurz má hodně šablon („Co označuje výraz předpona?“), tady jdou otázky
// po konkrétních slovech a po určení stavby slova.
module.exports = { extra: {
  "cj-7-slovotvorba-stavba": [
    // --- obtížnost 1 ---
    [1,"Které slovo je příbuzné se slovem ryba?","rybník",["rychlost","rýč","rýma"],"Rybník slouží k chovu ryb a má s rybou společný kořen ryb-."],
    [1,"Kterou předponu má slovo „nadpis“, porovnáš-li je se slovem „podpis“?","nad-",["ná-","na-","před-"],"V nad-pis a pod-pis je týž kořen pis. První slovo začíná na nad-."],
    [1,"Co je ve výrazech les a lesník společná část les-?","kořen",["předpona","přípona","koncovka"],"Nese význam, který příbuzné výrazy sdílejí. Předpona by stála před ní."],

    // --- obtížnost 2 ---
    [2,"Kolik slabik má slovo motýl?","dvě",["jednu","tři","čtyři"],"Rozdělení mo-týl odpovídá dvěma slabikám s jádry o a ý."],
    [2,"Jaká je přípona ve slově rybář?","-ář",["-bář","ryb-","-ř"],"Po oddělení kořene ryb- zbude -ář s dlouhým á."],
    [2,"Ve kterém slově je předpona pod-?","podvodní",["vodník","vodní","vodička"],"Výraz podvodní znamená nacházející se pod vodou. Přidává předponu pod-."],
    [2,"Kolik slabik má slovo náramek?","tři",["dvě","čtyři","pět"],"Ná-ra-mek obsahuje tři samohlásky ve třech slabikách."],

    // --- obtížnost 3 ---
    [3,"Které slovo je zdrobnělina od slova dům?","domek",["domov","domácí","domovník"],"Domek je malý dům. Domovník označuje osobu, nikoli velikost domu."],
    [3,"Které slovo je složenina ze dvou kořenů?","vodotrysk",["vodní","vodička","vodník"],"Ve vodotrysku se spojuje význam slova voda a slovesa tryskat."],
    [3,"Kolik předpon má slovo popisovat?","jednu",["dvě","žádnou","tři"],"Po-pisovat má jednu předponu po-. Příponová část za kořenem se do počtu nezahrnuje."],
    [3,"Které slovo vzniklo přechýlením?","kadeřnice",["kadeřník","kadeře","kadeřavý"],"Kadeřnice je ženský protějšek slova kadeřník. Zbývající výrazy ženské povolání nepojmenovávají."],

    // --- obtížnost 4 ---
    [4,"Která třípísmenná část se ve stejném pořadí objevuje ve slovech náramek a rameno?","ram",["náram","ná","ramen"],"V ná-ram-ek i ram-eno najdeš ram. Předpona ná- není součástí této společné části."],
    [4,"Které slovo vzniklo skládáním dvou kořenů?","zemětřesení",["třesení","země","třást"],"V zemětřesení se pojí země a třesení. Jednotlivé výrazy samotné oba kořeny nemají."],
    [4,"Co je slovo základové?","slovo, od kterého se tvoří nová slova",["nově vytvořené slovo","slovo přejaté","slovo zkrácené"],"Při tvoření slova lesík od les je les slovem základovým, lesík odvozeným."],
    [4,"Jaká je koncovka ve slově ženami?","-ami",["-mi","-a","žen-"],"Porovnej žen-a, žen-y a žen-ami. Kmen žen- se nemění, koncovka zní -ami."],

    // --- obtížnost 5 ---
    [5,"Které slovo má předponu i příponu?","předsíňka",["síň","předsíň","síňka"],"V před-síň-k-a je předpona před- i přípona -k-."],
    [5,"Jak se konkrétně nazývá tvoření ženských názvů osob z mužských, například lékařka z lékař?","přechylování",["stupňování","skládání","zkracování"],"Přechylování je zvláštní způsob odvozování. K označení lékař vzniká ženský protějšek lékařka."],
    [5,"Co je iniciálová zkratka, například MHD?","slovo vzniklé z počátečních písmen slov",["slovo přejaté","slovo složené ze dvou kořenů","zdrobnělina"],"Městská hromadná doprava se dá zapsat prvními písmeny jako MHD."],
  ],
} };
