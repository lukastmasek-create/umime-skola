// Literatura: 6.–9. třída a přehled literární historie.
"use strict";
const { compose } = require("./_compose.cjs");
const G = require("./_gen.cjs");

const B = {};

B["lit-6-nemcova-babicka"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["Božena Němcová", "autorka Babičky"],
    ["Babička", "nejznámější dílo Boženy Němcové"],
    ["Babička (postava)", "laskavá stařenka z Ratibořic"],
    ["Barunka", "vnučka babičky"],
    ["Ratibořice", "místo děje Babičky"],
    ["Staré bělidlo", "obydlí babičky u zámku"],
    ["Viktorka", "tragická postava Babičky"],
    ["Divá Bára", "povídka Boženy Němcové"],
    ["povídka", "kratší prozaický útvar"],
    ["obrození", "období vzniku Babičky"],
  ], 0),
  ...G.records(
    [
      ["Němcová", "autorka Babičky"], ["Ratibořice", "místo děje Babičky"],
      ["Barunka", "vnučka babičky"], ["Divá Bára", "povídka Němcové"],
    ],
    3
  ),
], { avoid, seed: 9301 });

B["lit-6-jirasek-stare-povesti"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["Alois Jirásek", "autor Starých pověstí českých"],
    ["Staré pověsti české", "kniha českých pověstí"],
    ["pověst", "příběh s historickým základem"],
    ["praotec Čech", "pověst o příchodu na Říp"],
    ["Libuše", "kněžna a věštkyně"],
    ["Krok", "soudce a otec Libuše"],
    ["Přemysl", "zakladatel dynastie"],
    ["Horymír", "pověst o skoku přes hradby"],
    ["Blaník", "hora s blanickými rytíři"],
    ["Kosmas", "kronikář, který pověsti zapsal"],
  ], 0),
  ...G.records(
    [
      ["Jirásek", "autor Starých pověstí"], ["Libuše", "kněžna a věštkyně"],
      ["Blaník", "hora s rytíři"], ["Horymír", "skok přes hradby"],
    ],
    3
  ),
], { avoid, seed: 9311 });

B["lit-6-capek-bajky-povidky"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["Karel Čapek", "autor Devatera pohádek"],
    ["Devatero pohádek", "kniha pohádek Karla Čapka"],
    ["Bajky", "kniha bajek"],
    ["Povídky z jedné kapsy", "sbírka povídek Karla Čapka"],
    ["Povídky z druhé kapsy", "sbírka povídek Karla Čapka"],
    ["Bílá nemoc", "drama Karla Čapka"],
    ["R.U.R.", "drama o robotech"],
    ["Válka s mloky", "román Karla Čapka"],
    ["bajka", "příběh se zvířaty a ponaučením"],
    ["povídka", "kratší prozaický útvar"],
  ], 0),
  ...G.records(
    [
      ["Karel Čapek", "autor Devatera pohádek"], ["R.U.R.", "drama o robotech"],
      ["Bílá nemoc", "drama proti diktaturám"], ["Devatero pohádek", "kniha pohádek"],
    ],
    3
  ),
], { avoid, seed: 9321 });

B["lit-7-macha-maj"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["Karel Hynek Mácha", "autor Máje"],
    ["Máj", "nejznámější česká báseň"],
    ["1836", "rok vydání Máje"],
    ["Jarmila", "dívka v Máji"],
    ["Vilém", "loupežník v Máji"],
    ["Bezděz", "hrad spojovaný s Máchou"],
    ["romantismus", "umělecký směr Máje"],
    ["lyrickoepická báseň", "žánr Máje"],
    ["Máchovo jezero", "jezero spojené s Máchou"],
    ["básník", "autor básní"],
  ], 0),
  ...G.records(
    [
      ["Mácha", "autor Máje"], ["Máj", "báseň Karla Hynka Máchy"],
      ["Jarmila", "dívka z Máje"], ["1836", "vydání Máje"],
    ],
    3
  ),
], { avoid, seed: 9331 });

B["lit-7-neruda"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["Jan Neruda", "autor Povídek malostranských"],
    ["Povídky malostranské", "sbírka povídek z Malé Strany"],
    ["Malá Strana", "pražská čtvrť v povídkách"],
    ["Svatováclavská mše", "povídka z Povídek malostranských"],
    ["Jak to přišlo, že…", "povídka z Povídek malostranských"],
    ["Hřbitovní kvítí", "básnická sbírka Nerudy"],
    ["Písně kosmické", "básnická sbírka Nerudy"],
    ["fejeton", "literární útvar, který Neruda psal"],
    ["májovci", "básnická skupina, ke které Neruda patřil"],
    ["Národní listy", "noviny, do kterých Neruda psal"],
  ], 0),
  ...G.records(
    [
      ["Jan Neruda", "autor Povídek malostranských"], ["Písně kosmické", "sbírka básní"],
      ["májovci", "básnická skupina"], ["fejeton", "útvar psaný Nerudou"],
    ],
    3
  ),
], { avoid, seed: 9341 });

B["lit-7-havlicek-borovsky"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["Karel Havlíček Borovský", "český novinář a básník"],
    ["Tyrolské elegie", "satirická báseň Havlíčka"],
    ["Král Lávra", "satirická báseň Havlíčka"],
    ["Křest svatého Vladimíra", "satirická báseň Havlíčka"],
    ["Brixen", "místo Havlíčkova vyhnanství"],
    ["Národní noviny", "noviny, které Havlíček založil"],
    ["Slovan", "noviny Karla Havlíčka"],
    ["satira", "výsměch společenským poměrům"],
    ["epigram", "krátká satirická báseň"],
    ["novinář", "povolání Havlíčka"],
  ], 0),
  ...G.records(
    [
      ["Havlíček", "autor Tyrolských elegií"], ["Král Lávra", "satirická báseň"],
      ["Brixen", "místo vyhnanství"], ["satira", "výsměch poměrům"],
    ],
    3
  ),
], { avoid, seed: 9351 });

B["lit-7-svetovy-romantismus"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["romantismus", "umělecký směr 19. století"],
    ["Victor Hugo", "francouzský romantik"],
    ["Bídníci", "román Victora Huga"],
    ["Chrám Matky Boží v Paříži", "román Victora Huga"],
    ["Alexandr Puškin", "ruský romantický básník"],
    ["Evžen Oněgin", "veršovaný román Puškina"],
    ["George Byron", "anglický romantický básník"],
    ["Johann Wolfgang Goethe", "německý básník"],
    ["Utrpení mladého Werthera", "román Goetha"],
    ["individualismus", "důraz na jedince v romantismu"],
  ], 0),
  ...G.records(
    [
      ["Victor Hugo", "autor Bídníků"], ["Puškin", "autor Evžena Oněgina"],
      ["Byron", "anglický romantik"], ["Goethe", "autor Werthera"],
    ],
    3
  ),
], { avoid, seed: 9361 });

B["lit-7-shakespeare"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["William Shakespeare", "nejznámější anglický dramatik"],
    ["Romeo a Julie", "tragédie o milencích"],
    ["Hamlet", "tragédie o dánském princi"],
    ["Macbeth", "tragédie o skotském králi"],
    ["Othello", "tragédie o žárlivosti"],
    ["Král Lear", "tragédie o králi"],
    ["Sen noci svatojánské", "komedie Shakespeara"],
    ["Kupec benátský", "komedie Shakespeara"],
    ["Stratford", "rodné město Shakespeara"],
    ["Globe", "divadlo Shakespeara v Londýně"],
  ], 0),
  ...G.records(
    [
      ["Shakespeare", "anglický dramatik"], ["Hamlet", "dánský princ"],
      ["Romeo a Julie", "veronští milenci"], ["Globe", "Shakespearovo divadlo"],
    ],
    3
  ),
], { avoid, seed: 9371 });

B["lit-7-renesance-literatura"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["renesance", "umělecký směr 14.–16. století"],
    ["humanismus", "myšlenkový směr renesance"],
    ["Dante Alighieri", "autor Božské komedie"],
    ["Božská komedie", "dílo Danta"],
    ["Francesco Petrarca", "italský básník, sonety Lauře"],
    ["Giovanni Boccaccio", "autor Dekameronu"],
    ["Dekameron", "sbírka povídek Boccaccia"],
    ["Erasmus Rotterdamský", "humanistický myslitel"],
    ["François Rabelais", "francouzský renesanční spisovatel"],
    ["sonet", "básnická forma z renesance"],
  ], 0),
  ...G.records(
    [
      ["Dante", "autor Božské komedie"], ["Boccaccio", "autor Dekameronu"],
      ["Petrarca", "autor sonetů Lauře"], ["sonet", "básnická forma"],
    ],
    3
  ),
], { avoid, seed: 9381 });

B["lit-8-svetovy-realismus"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["realismus", "umělecký směr 19. století"],
    ["Honoré de Balzac", "francouzský realista"],
    ["Otec Goriot", "román Balzaca"],
    ["Charles Dickens", "anglický realista"],
    ["Oliver Twist", "román Charlese Dickense"],
    ["Lev Nikolajevič Tolstoj", "ruský realista"],
    ["Vojna a mír", "román Tolstého"],
    ["Anna Kareninová", "román Tolstého"],
    ["Fjodor Dostojevskij", "ruský realista"],
    ["Zločin a trest", "román Dostojevského"],
  ], 0),
  ...G.records(
    [
      ["Dickens", "autor Olivera Twista"], ["Tolstoj", "autor Vojny a míru"],
      ["Dostojevskij", "autor Zločinu a trestu"], ["Balzac", "autor Otec Goriot"],
    ],
    3
  ),
], { avoid, seed: 9391 });

B["lit-8-cesky-realismus"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["Jan Neruda", "představitel českého realismu"],
    ["Povídky malostranské", "sbírka Nerudy"],
    ["Alois Jirásek", "autor historických románů"],
    ["Psohlavci", "román Aloise Jiráska"],
    ["Proti všem", "román Aloise Jiráska"],
    ["Bratrstvo", "román Aloise Jiráska"],
    ["Karel Václav Rais", "český realista"],
    ["Zapadlí vlastenci", "román Raise"],
    ["Václav Beneš Třebízský", "autor historických próz"],
    ["realismus", "umělecký směr 19. století"],
  ], 0),
  ...G.records(
    [
      ["Jirásek", "autor Psohlavců"], ["Psohlavci", "román z Chodska"],
      ["Rais", "autor Zapadlých vlastenců"], ["Neruda", "představitel realismu"],
    ],
    3
  ),
], { avoid, seed: 9401 });

B["lit-8-moderna-bezruc-wolker"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["Petr Bezruč", "autor Slezských písní"],
    ["Slezské písně", "sbírka Petra Bezruče"],
    ["Maryčka Magdónová", "báseň z Bezručových Slezských písní"],
    ["Jiří Wolker", "český proletářský básník"],
    ["Těžká hodina", "sbírka Jiřího Wolkera"],
    ["Host do domu", "sbírka Jiřího Wolkera"],
    ["proletářská poezie", "směr 20. let"],
    ["literární moderna", "směr přelomu 19. a 20. století"],
    ["Viktor Dyk", "český básník a novinář"],
    ["Krysař", "novela Viktora Dyka"],
  ], 0),
  ...G.records(
    [
      ["Bezruč", "autor Slezských písní"], ["Wolker", "proletářský básník"],
      ["Krysař", "novela Viktora Dyka"], ["Slezské písně", "sbírka Petra Bezruče"],
    ],
    3
  ),
], { avoid, seed: 9411 });

B["lit-8-hasek-kafka"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["Jaroslav Hašek", "autor Osudů dobrého vojáka Švejka"],
    ["Švejk", "dobrý voják z románu Haška"],
    ["Franz Kafka", "pražský německy píšící autor"],
    ["Proměna", "povídka Franze Kafky"],
    ["Proces", "román Franze Kafky"],
    ["Zámek", "román Franze Kafky"],
    ["kafkovský", "přízvisko pro absurdní svět"],
    ["Osudy dobrého vojáka Švejka", "román Jaroslava Haška"],
    ["satira", "výsměch poměrům"],
    ["groteskno", "prvek Kafkova díla"],
  ], 0),
  ...G.records(
    [
      ["Hašek", "autor Švejka"], ["Kafka", "autor Proměny"],
      ["Švejk", "voják z románu"], ["Proces", "román Franze Kafky"],
    ],
    3
  ),
], { avoid, seed: 9421 });

B["lit-8-svetova-literatura-20-stoleti"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["Ernest Hemingway", "americký spisovatel"],
    ["Stařec a moře", "novela Hemingwaye"],
    ["F. Scott Fitzgerald", "autor Velkého Gatsbyho"],
    ["Velký Gatsby", "román Fitzgeralda"],
    ["George Orwell", "autor Farma zvířat"],
    ["Farma zvířat", "román George Orwella"],
    ["1984", "román George Orwella"],
    ["Antoine de Saint-Exupéry", "autor Malého prince"],
    ["Malý princ", "kniha Saint-Exupéryho"],
    ["Gabriel García Márquez", "autor Sto roků samoty"],
  ], 0),
  ...G.records(
    [
      ["Hemingway", "autor Stařce a moře"], ["Orwell", "autor Farmy zvířat"],
      ["Saint-Exupéry", "autor Malého prince"], ["1984", "román George Orwella"],
    ],
    3
  ),
], { avoid, seed: 9431 });

B["lit-9-valka-a-holocaust-v-literature"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["holocaust", "vyvražďování Židů nacisty"],
    ["Anne Franková", "autorka deníku z úkrytu"],
    ["Deník Anne Frankové", "deník židovské dívky"],
    ["Arnošt Lustig", "autor próz o holocaustu"],
    ["Modlitba pro Kateřinu Horovitzovou", "novela Arnošta Lustiga"],
    ["Jiří Weil", "autor Života s hvězdou"],
    ["Život s hvězdou", "román Jiřího Weila"],
    ["Jan Otčenášek", "autor Romance pro křídlovku"],
    ["Romeo, Julie a tma", "novela Jana Otčenáška"],
    ["válečný román", "žánr o válce"],
  ], 0),
  ...G.records(
    [
      ["Anne Franková", "autorka deníku"], ["Lustig", "autor próz o holocaustu"],
      ["Weil", "autor Života s hvězdou"], ["Otčenášek", "autor Romance pro křídlovku"],
    ],
    3
  ),
], { avoid, seed: 9441 });

B["lit-9-hrabal-kundera-havel"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["Bohumil Hrabal", "český spisovatel"],
    ["Ostře sledované vlaky", "novela Bohumila Hrabala"],
    ["Obsluhoval jsem anglického krále", "román Hrabala"],
    ["Postřižiny", "novela Bohumila Hrabala"],
    ["Milan Kundera", "český spisovatel"],
    ["Nesnesitelná lehkost bytí", "román Kundery"],
    ["Žert", "román Milana Kundery"],
    ["Václav Havel", "dramatik a prezident"],
    ["Zahradní slavnost", "drama Václava Havla"],
    ["disident", "odpůrce režimu"],
  ], 0),
  ...G.records(
    [
      ["Hrabal", "autor Ostře sledovaných vlaků"], ["Kundera", "autor Žertu"],
      ["Havel", "autor Zahradní slavnosti"], ["Postřižiny", "novela Hrabala"],
    ],
    3
  ),
], { avoid, seed: 9451 });

B["lit-9-dystopie-sci-fi"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["dystopie", "žánr o špatné budoucnosti"],
    ["1984", "dystopický román Orwella"],
    ["Farma zvířat", "alegorický román Orwella"],
    ["Velký bratr", "vůdce z románu 1984"],
    ["science fiction", "žánr o vědě a budoucnosti"],
    ["Jules Verne", "zakladatel science fiction"],
    ["Karel Čapek", "autor R.U.R."],
    ["R.U.R.", "drama o robotech"],
    ["robot", "slovo vytvořené Karlem Čapkem"],
    ["Aldous Huxley", "autor dystopie"],
  ], 0),
  ...G.records(
    [
      ["dystopie", "žánr o špatné budoucnosti"], ["Velký bratr", "vůdce z 1984"],
      ["science fiction", "žánr o vědě"], ["robot", "slovo Karla Čapka"],
    ],
    3
  ),
], { avoid, seed: 9461 });

B["lit-9-divadlo-semafor-cimrman"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["divadlo Semafor", "divadlo Jiřího Suchého"],
    ["Jiří Suchý", "zakladatel divadla Semafor"],
    ["Jiří Šlitr", "hudebník divadla Semafor"],
    ["Jára Cimrman", "fiktivní český génius"],
    ["Divadlo Járy Cimrmana", "divadlo Zdeňka Svěráka"],
    ["Zdeněk Svěrák", "herec a autor Cimrmanových her"],
    ["Ladislav Smoljak", "herec a režisér"],
    ["Vyšetřování ztráty třídní knihy", "hra Divadla Járy Cimrmana"],
    ["Dlouhý, Široký a Krátkozraký", "hra Cimrmanova divadla"],
    ["autorské divadlo", "divadlo s vlastní tvorbou"],
  ], 0),
  ...G.records(
    [
      ["Semafor", "divadlo Jiřího Suchého"], ["Cimrman", "fiktivní génius"],
      ["Svěrák", "autor Cimrmanových her"], ["autorské divadlo", "divadlo s vlastní tvorbou"],
    ],
    3
  ),
], { avoid, seed: 9471 });

B["lit-9-poezie-20-stoleti"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["Jaroslav Seifert", "nositel Nobelovy ceny za literaturu"],
    ["Vítězslav Nezval", "český básník, surrealista"],
    ["Jiří Wolker", "proletářský básník"],
    ["Vladimír Holan", "český básník 20. století"],
    ["František Halas", "český básník 20. století"],
    ["Josef Hora", "český básník 20. století"],
    ["surrealismus", "směr Vítězslava Nezvala"],
    ["poezie", "tvorba ve verších"],
    ["sbírka básní", "kniha básní"],
    ["Nobelova cena", "ocenění Seiferta"],
  ], 0),
  ...G.records(
    [
      ["Seifert", "nositel Nobelovy ceny"], ["Nezval", "surrealistický básník"],
      ["Wolker", "proletářský básník"], ["Holan", "český básník 20. století"],
    ],
    3
  ),
], { avoid, seed: 9481 });

B["lit-9-literarni-smery-souhrn"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["renesance", "směr 14.–16. století"],
    ["baroko", "směr 17. století"],
    ["klasicismus", "směr 17.–18. století"],
    ["romantismus", "směr 19. století"],
    ["realismus", "směr 19. století"],
    ["naturalismus", "směr konce 19. století"],
    ["moderna", "směr přelomu 19. a 20. století"],
    ["surrealismus", "směr 20. století"],
    ["proletářská poezie", "směr 20. let 20. století"],
    ["humanismus", "směr renesance"],
  ], 0),
  ...G.records(
    [
      ["baroko", "směr 17. století"], ["romantismus", "směr 19. století"],
      ["realismus", "směr 19. století"], ["surrealismus", "směr 20. století"],
    ],
    3
  ),
], { avoid, seed: 9491 });

module.exports = B;
