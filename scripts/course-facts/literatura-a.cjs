// Literatura: pohádky, básničky, první čtení a autoři pro mladší žáky.
"use strict";
const { compose } = require("./_compose.cjs");
const G = require("./_gen.cjs");

const B = {};

B["lit-1-lidove-pohadky"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["lidová pohádka", "pohádka bez známého autora"],
    ["princ", "hrdina pohádek, který zachraňuje"],
    ["princezna", "dcera krále v pohádce"],
    ["drak", "pohádková bytost s křídly a ohněm"],
    ["ježibaba", "pohádková stařena v perníkové chaloupce"],
    ["vodník", "pohádková bytost ve vodě"],
    ["čert", "pohádková bytost s rohy"],
    ["kouzelná babička", "pomocník v pohádkách"],
    ["tři přání", "typický motiv pohádek"],
    ["šťastný konec", "typický rys pohádek"],
  ], 0),
  ...G.records(
    [
      ["drak", "pohádková bytost s ohněm"], ["vodník", "bytost žijící ve vodě"],
      ["ježibaba", "stařena z perníkové chaloupky"], ["princ", "zachránce v pohádce"],
    ],
    3
  ),
], { avoid, seed: 9001 });

B["lit-1-rymy-a-basnicky"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["rym", "zvuková shoda na konci veršů"],
    ["verš", "jeden řádek básně"],
    ["sloka", "skupina veršů"],
    ["báseň", "text psaný ve verších"],
    ["říkadlo", "krátká básnička pro děti"],
    ["rozpočítadlo", "říkadlo při hře"],
    ["ukolébavka", "píseň pro uspávání"],
    ["básník", "autor básní"],
    ["refrén", "opakující se část básně"],
    ["zvukomalba", "napodobení zvuku slovy"],
  ], 0),
  ...G.records(
    [
      ["rym", "shoda na konci veršů"], ["sloka", "skupina veršů"],
      ["verš", "jeden řádek básně"], ["refrén", "opakující se část"],
    ],
    3
  ),
], { avoid, seed: 9011 });

B["lit-1-knihy-ctenar"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["kniha", "svazek listů s textem"],
    ["autor", "ten, kdo knihu napsal"],
    ["ilustrátor", "ten, kdo knihu nakreslil"],
    ["nakladatelství", "firma vydávající knihy"],
    ["knihovna", "místo půjčování knih"],
    ["čtenář", "ten, kdo čte knihy"],
    ["obálka", "vnější strana knihy"],
    ["obsah", "seznam kapitol na začátku knihy"],
    ["stránka", "list knihy"],
    ["kapitola", "oddíl knihy"],
  ], 0),
  ...G.records(
    [
      ["autor", "napsal knihu"], ["ilustrátor", "nakreslil obrázky"],
      ["knihovna", "půjčuje knihy"], ["obálka", "vnější strana knihy"],
    ],
    3
  ),
], { avoid, seed: 9021 });

B["lit-2-ceske-pohadky-autori"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["Božena Němcová", "autorka českých pohádek"],
    ["Karel Jaromír Erben", "sběratel českých pohádek a básník"],
    ["Babička", "nejznámější dílo Boženy Němcové"],
    ["Tři zlaté vlasy děda Vševěda", "pohádka Erbena"],
    ["Zlatovláska", "pohádka K. J. Erbena"],
    ["Kytice", "sbírka balad Erbena"],
    ["Honza", "typický český pohádkový hrdina"],
    ["Smolíček", "pohádková postava s jelínkem"],
    ["Perníková chaloupka", "pohádka o Jeníčkovi a Mařence"],
    ["Otesánek", "pohádková postava, která jí"],
  ], 0),
  ...G.records(
    [
      ["Němcová", "autorka Babičky"], ["Erben", "autor Kytice"],
      ["Kytice", "sbírka balad"], ["Zlatovláska", "pohádka Erbena"],
    ],
    3
  ),
], { avoid, seed: 9031 });

B["lit-2-zvirata-v-pohadkach"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["liška", "pohádková postava, je chytrá"],
    ["vlk", "pohádková postava, je zlý"],
    ["medvěd", "pohádková postava, je silný"],
    ["zajíc", "pohádková postava, je rychlý"],
    ["ježek", "pohádková postava s bodlinami"],
    ["myš", "malá pohádková postava"],
    ["koza", "pohádková postava s kůzlaty"],
    ["pes", "věrný pomocník v pohádkách"],
    ["kocour", "pohádková postava s vousy"],
    ["sova", "moudrá pohádková postava"],
  ], 0),
  ...G.records(
    [
      ["liška", "chytrá pohádková postava"], ["vlk", "zlá pohádková postava"],
      ["sova", "moudrá pohádková postava"], ["zajíc", "rychlá pohádková postava"],
    ],
    3
  ),
], { avoid, seed: 9041 });

B["lit-2-ctenari-ilustrace"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["ilustrace", "obrázek v knize"],
    ["ilustrátor", "autor obrázků v knize"],
    ["Josef Lada", "ilustrátor Mikeše"],
    ["Helena Zmatlíková", "ilustrátorka dětských knih"],
    ["Jiří Trnka", "ilustrátor a loutkář"],
    ["komiks", "příběh v obrázcích"],
    ["bublina", "text v komiksu"],
    ["obrázková kniha", "kniha s převahou obrázků"],
    ["malba", "obraz vytvořený barvami"],
    ["kresba", "obraz vytvořený tužkou"],
  ], 0),
  ...G.records(
    [
      ["ilustrace", "obrázek v knize"], ["komiks", "příběh v obrázcích"],
      ["Josef Lada", "ilustrátor Mikeše"], ["bublina", "text v komiksu"],
    ],
    3
  ),
], { avoid, seed: 9051 });

B["lit-3-erben-kytice"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["Kytice", "sbírka balad K. J. Erbena"],
    ["Karel Jaromír Erben", "autor Kytice"],
    ["balada", "báseň s pochmurným dějem"],
    ["Vodník", "balada z Kytice"],
    ["Polednice", "balada z Kytice"],
    ["Svatební košile", "balada z Kytice"],
    ["Záhořovo lože", "balada z Kytice"],
    ["Kytice (úvodní báseň)", "první báseň sbírky"],
    ["Poklad", "balada z Kytice"],
    ["básník", "autor básní"],
  ], 0),
  ...G.records(
    [
      ["Kytice", "sbírka balad"], ["Erben", "sběratel pohádek a básník"],
      ["Polednice", "balada z Kytice"], ["balada", "báseň s pochmurným dějem"],
    ],
    3
  ),
], { avoid, seed: 9061 });

B["lit-3-dobrodruzstvi-foglar-twain"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["Mark Twain", "autor Dobrodružství Toma Sawyera"],
    ["Tom Sawyer", "chlapec z Mississippi"],
    ["Huckleberry Finn", "kamarád Toma Sawyera"],
    ["Jules Verne", "autor vědecko-fantastických románů"],
    ["Cesta kolem světa za 80 dní", "román Julese Verna"],
    ["Dvacet tisíc mil pod mořem", "román Julese Verna"],
    ["Nautilus", "ponorka kapitána Nema"],
    ["Ostrov pokladů", "román Stevensona"],
    ["Robinson Crusoe", "román o ztroskotanci"],
    ["dobrodružný román", "žánr plný napětí a cest"],
  ], 0),
  ...G.records(
    [
      ["Mark Twain", "autor Toma Sawyera"], ["Jules Verne", "autor vědeckofantastických románů"],
      ["Nautilus", "ponorka kapitána Nema"], ["Robinson Crusoe", "román o ztroskotanci"],
    ],
    3
  ),
], { avoid, seed: 9071 });

B["lit-3-zvirata-kipling-capek"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["Rudyard Kipling", "autor Knihy džunglí"],
    ["Mauglí", "chlapec vychovaný vlky"],
    ["Kniha džunglí", "kniha Rudyarda Kiplinga"],
    ["Balú", "medvěd z Knihy džunglí"],
    ["Bagíra", "panter z Knihy džunglí"],
    ["Karel Čapek", "autor Dášeňky"],
    ["Dášeňka", "knížka o štěněti"],
    ["Pejsek a kočička", "kniha Josefa Čapka"],
    ["Bílá velryba", "román Hermana Melvilla"],
    ["zvířecí hrdina", "zvíře v hlavní roli příběhu"],
  ], 0),
  ...G.records(
    [
      ["Kipling", "autor Knihy džunglí"], ["Mauglí", "chlapec z džungle"],
      ["Čapek", "autor Dášeňky"], ["Balú", "medvěd z džungle"],
    ],
    3
  ),
], { avoid, seed: 9081 });

B["lit-4-andersen-pohadky"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["Hans Christian Andersen", "dánský autor pohádek"],
    ["Ošklivé káčátko", "pohádka o labuti"],
    ["Malá mořská víla", "pohádka o mořské panně"],
    ["Sněhová královna", "pohádka o zlé královně"],
    ["Císařovy nové šaty", "pohádka o lichotkách"],
    ["Paleček", "pohádka o holčičce z květu"],
    ["Děvčátko se sirkami", "smutná pohádka Andersena"],
    ["Dánsko", "země původu Andersena"],
    ["Sněhová královna", "zlá vládkyně zimy"],
    ["cínový vojáček", "pohádková postava Andersena"],
  ], 0),
  ...G.records(
    [
      ["Andersen", "dánský autor pohádek"], ["Malá mořská víla", "dívka s rybím ocasem"],
      ["Ošklivé káčátko", "labuť mezi kachnami"], ["Sněhová královna", "vládkyně zimy"],
    ],
    3
  ),
], { avoid, seed: 9091 });

B["lit-4-tisic-a-jedna-noc"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["Tisíc a jedna noc", "arabská sbírka pohádek"],
    ["Šeherezáda", "vypravěčka příběhů"],
    ["Aladdin", "pohádka o kouzelné lampě"],
    ["Alí Baba", "pohádka o loupežnících"],
    ["koberec", "létající koberec z pohádek"],
    ["Otevři se, sezame", "kouzelná formulka v pohádce"],
    ["arabská sbírka", "zdroj pochází z Orientu"],
    ["velbloud", "zvíře přezdívané loď pouště"],
    ["Persie", "země původu příběhů"],
    ["chalífa", "vládce v arabských příbězích"],
  ], 0),
  ...G.records(
    [
      ["Šeherezáda", "vypravěčka příběhů"], ["Aladdin", "kouzelná lampa"],
      ["Alí Baba", "příběh o loupežnících"], ["Tisíc a jedna noc", "arabská sbírka pohádek"],
    ],
    3
  ),
], { avoid, seed: 9101 });

B["lit-4-basnicke-prostredky"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["metafora", "přenášení významu na základě podobnosti"],
    ["přirovnání", "srovnání pomocí slova jako"],
    ["personifikace", "polidštění neživých věcí"],
    ["epiteton", "básnický přívlastek"],
    ["hyperbola", "zveličení skutečnosti"],
    ["rym", "zvuková shoda na konci veršů"],
    ["verš", "jeden řádek básně"],
    ["sloka", "skupina veršů"],
    ["refrén", "opakující se část básně"],
    ["básnický prostředek", "nástroj básnické řeči"],
  ], 0),
  ...G.records(
    [
      ["metafora", "přenos významu"], ["přirovnání", "srovnání pomocí jako"],
      ["personifikace", "polidštění věcí"], ["hyperbola", "zveličení skutečnosti"],
    ],
    3
  ),
], { avoid, seed: 9111 });

B["lit-5-detektivky-holmes"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["detektivka", "žánr s vyšetřováním zločinu"],
    ["Sherlock Holmes", "nejznámější literární detektiv"],
    ["Doktor Watson", "společník Sherlocka Holmese"],
    ["Arthur Conan Doyle", "autor příběhů o Holmesovi"],
    ["221B Baker Street", "adresa Holmesova bytu"],
    ["profesor Moriarty", "Holmesův protivník"],
    ["inspektor Lestrade", "policista z příběhů"],
    ["detektiv", "vyšetřovatel zločinů"],
    ["záhada", "tajemství k vyřešení"],
    ["pachatel", "viník trestného činu"],
  ], 0),
  ...G.records(
    [
      ["Sherlock Holmes", "slavný detektiv"], ["Watson", "společník detektiva"],
      ["Moriarty", "Holmesův protivník"], ["Conan Doyle", "autor detektivek"],
    ],
    3
  ),
], { avoid, seed: 9121 });

B["lit-5-fantasy-tolkien-rowlingova"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["J. R. R. Tolkien", "autor Hobita a Pána prstenů"],
    ["J. K. Rowlingová", "autorka Harryho Pottera"],
    ["Hobit", "kniha o Bilbovi"],
    ["Pán prstenů", "trilogie o prstenu"],
    ["Frodo", "nositel prstenu"],
    ["Harry Potter", "mladý čaroděj"],
    ["Bradavice", "škola kouzel"],
    ["fantasy", "žánr s kouzly a jinými světy"],
    ["Mordor", "země zla v Pánu prstenů"],
    ["čaroděj", "kouzelník v fantasy příbězích"],
  ], 0),
  ...G.records(
    [
      ["Tolkien", "autor Hobita"], ["Rowlingová", "autorka Harryho Pottera"],
      ["Bradavice", "škola kouzel"], ["fantasy", "žánr s kouzly"],
    ],
    3
  ),
], { avoid, seed: 9131 });

B["lit-5-literarni-druhy-zanry"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["epika", "literární druh s dějem"],
    ["lyrika", "literární druh vyjadřující pocity"],
    ["drama", "literární druh pro divadlo"],
    ["román", "rozsáhlý prozaický útvar"],
    ["povídka", "kratší prozaický útvar"],
    ["báseň", "útvar psaný ve verších"],
    ["pohádka", "útvar s nadpřirozenými prvky"],
    ["bajka", "krátký příběh se zvířaty a ponaučením"],
    ["balada", "báseň s pochmurným dějem"],
    ["komedie", "divadelní hra s veselým koncem"],
  ], 0),
  ...G.records(
    [
      ["epika", "druh s dějem"], ["lyrika", "druh s pocity"],
      ["drama", "druh pro divadlo"], ["bajka", "příběh se zvířaty a ponaučením"],
    ],
    3
  ),
], { avoid, seed: 9141 });

B["lit-rikadla-basnicky"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["říkadlo", "krátká básnička pro děti"],
    ["rozpočítadlo", "říkadlo při hře"],
    ["ukolébavka", "píseň pro uspávání dětí"],
    ["rym", "shoda na konci veršů"],
    ["verš", "jeden řádek básně"],
    ["sloka", "skupina veršů"],
    ["básnička", "krátká báseň"],
    ["říkanka", "dětská básnička"],
    ["prstová hra", "hra s prsty a říkadlem"],
    ["zvukomalba", "napodobení zvuku slovy"],
  ], 0),
  ...G.records(
    [
      ["říkadlo", "krátká básnička"], ["ukolébavka", "píseň pro uspávání"],
      ["rozpočítadlo", "říkadlo při hře"], ["rym", "shoda na konci veršů"],
    ],
    3
  ),
], { avoid, seed: 9151 });

B["lit-pohadky-nemcova-erben"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["Božena Němcová", "autorka Babičky a pohádek"],
    ["Karel Jaromír Erben", "sběratel pohádek"],
    ["Babička", "dílo Boženy Němcové"],
    ["Kytice", "sbírka balad Erbena"],
    ["Zlatovláska", "pohádka Erbena"],
    ["Tři zlaté vlasy děda Vševěda", "pohádka Erbena"],
    ["pohádka", "příběh s nadpřirozenými prvky"],
    ["lidová pohádka", "pohádka bez známého autora"],
    ["sběratel", "člověk zapisující lidové příběhy"],
    ["Divá Bára", "povídka Boženy Němcové"],
  ], 0),
  ...G.records(
    [
      ["Němcová", "autorka Babičky"], ["Erben", "sběratel pohádek"],
      ["Babička", "dílo Němcové"], ["Kytice", "sbírka balad"],
    ],
    3
  ),
], { avoid, seed: 9161 });

B["lit-basne-ezop"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["Ezop", "autor starověkých bajek"],
    ["bajka", "krátký příběh se zvířaty a ponaučením"],
    ["ponaučení", "mravní naučení z bajky"],
    ["Liška a hrozny", "bajka o lišce"],
    ["lišák", "chytrá postava bajek"],
    ["zvířecí hrdinové", "postavy bajek"],
    ["báseň", "text psaný ve verších"],
    ["verš", "jeden řádek básně"],
    ["rym", "shoda na konci veršů"],
    ["bajkař", "autor bajek"],
  ], 0),
  ...G.records(
    [
      ["Ezop", "autor bajek"], ["bajka", "příběh se zvířaty a ponaučením"],
      ["Liška a hrozny", "bajka o lišce"], ["ponaučení", "naučení na konci bajky"],
    ],
    3
  ),
], { avoid, seed: 9171 });

B["lit-staro-ceske-povesti"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["pověst", "příběh s historickým základem"],
    ["praotec Čech", "pověst o příchodu na Říp"],
    ["Libuše", "kněžna a věštkyně"],
    ["Přemysl", "zakladatel dynastie"],
    ["dívčí válka", "pověst o boji žen"],
    ["Horymír", "pověst o skoku přes hradby"],
    ["Kosmas", "kronikář, který pověsti zapsal"],
    ["Alois Jirásek", "autor Starých pověstí českých"],
    ["Staré pověsti české", "kniha Aloise Jiráska"],
    ["Blaník", "hora s blanickými rytíři"],
  ], 0),
  ...G.records(
    [
      ["Libuše", "kněžna a věštkyně"], ["praotec Čech", "přišel na Říp"],
      ["Jirásek", "autor Starých pověstí"], ["Horymír", "skok přes hradby"],
    ],
    3
  ),
], { avoid, seed: 9181 });

B["lit-capek-lada"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["Karel Čapek", "autor Dášeňky a R.U.R."],
    ["Josef Lada", "ilustrátor Mikeše"],
    ["Dášeňka", "knížka o štěněti"],
    ["Devatero pohádek", "kniha Karla Čapka"],
    ["Mikeš", "mluvící kocour z knihy Josefa Lady"],
    ["Bubáci a hastrmani", "kniha Josefa Lady"],
    ["R.U.R.", "drama Karla Čapka"],
    ["robot", "slovo vytvořené Karlem Čapkem"],
    ["pohádka", "příběh s nadpřirozenými prvky"],
    ["ilustrace", "obrázky v knize"],
  ], 0),
  ...G.records(
    [
      ["Karel Čapek", "autor Dášeňky"], ["Lada", "ilustrátor Mikeše"],
      ["Mikeš", "mluvící kocour"], ["R.U.R.", "drama s roboty"],
    ],
    3
  ),
], { avoid, seed: 9191 });

B["lit-poezie-seifert-zacek"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["Jaroslav Seifert", "český básník, nositel Nobelovy ceny"],
    ["František Halas", "český básník 20. století"],
    ["Vítězslav Hálek", "český básník 19. století"],
    ["poezie", "literární tvorba ve verších"],
    ["recitace", "přednes básně"],
    ["lyrika", "poezie vyjadřující pocity"],
    ["verš", "jeden řádek básně"],
    ["sbírka básní", "kniha básní"],
    ["Nobelova cena", "ocenění Jaroslava Seiferta"],
    ["básník", "autor básní"],
  ], 0),
  ...G.records(
    [
      ["Seifert", "nositel Nobelovy ceny"], ["poezie", "tvorba ve verších"],
      ["lyrika", "poezie s pocity"], ["sbírka básní", "kniha básní"],
    ],
    3
  ),
], { avoid, seed: 9201 });

B["lit-dobrodruzna-verne-twain"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["Jules Verne", "autor Cesty kolem světa za 80 dní"],
    ["Mark Twain", "autor Toma Sawyera"],
    ["Cesta kolem světa za 80 dní", "román Julese Verna"],
    ["Děti kapitána Granta", "román Julese Verna"],
    ["Tajuplný ostrov", "román Julese Verna"],
    ["Tom Sawyer", "chlapec z amerického Jihu"],
    ["Huckleberry Finn", "kamarád Toma Sawyera"],
    ["Nautilus", "ponorka kapitána Nema"],
    ["dobrodružný román", "žánr plný cest a napětí"],
    ["cestopis", "kniha o cestování"],
  ], 0),
  ...G.records(
    [
      ["Verne", "autor Cesty kolem světa"], ["Twain", "autor Toma Sawyera"],
      ["Nautilus", "ponorka"], ["dobrodružný román", "žánr plný cest"],
    ],
    3
  ),
], { avoid, seed: 9211 });

B["lit-literarni-druhy"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["literární druh", "epika, lyrika nebo drama"],
    ["epika", "druh s dějem"],
    ["lyrika", "druh s pocity"],
    ["drama", "druh pro divadlo"],
    ["próza", "text nepsaný ve verších"],
    ["poezie", "text psaný ve verších"],
    ["román", "rozsáhlý prozaický útvar"],
    ["povídka", "kratší prozaický útvar"],
    ["pohádka", "útvar s nadpřirozenými prvky"],
    ["bajka", "příběh se zvířaty a ponaučením"],
  ], 0),
  ...G.records(
    [
      ["epika", "druh s dějem"], ["lyrika", "druh s pocity"],
      ["próza", "text bez veršů"], ["poezie", "text ve verších"],
    ],
    3
  ),
], { avoid, seed: 9221 });

B["lit-recke-baje"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["mýtus", "příběh o bozích a hrdinech"],
    ["Zeus", "nejvyšší řecký bůh"],
    ["Héra", "manželka Dia"],
    ["Poseidon", "bůh moře"],
    ["Hádes", "bůh podsvětí"],
    ["Athéna", "bohyně moudrosti"],
    ["Apolón", "bůh slunce"],
    ["Herkules", "nejsilnější hrdina"],
    ["Odysseus", "hrdina Odyssey"],
    ["Olymp", "sídlo řeckých bohů"],
  ], 0),
  ...G.records(
    [
      ["Zeus", "nejvyšší bůh"], ["Poseidon", "bůh moře"],
      ["Athéna", "bohyně moudrosti"], ["Herkules", "nejsilnější hrdina"],
    ],
    3
  ),
], { avoid, seed: 9231 });

B["lit-biblicke-pribehy"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["Bible", "svatá kniha křesťanů"],
    ["Adam a Eva", "první lidé podle Bible"],
    ["Noe", "muž, který postavil archu"],
    ["archa", "loď Noema"],
    ["Mojžíš", "vůdce Židů z Egypta"],
    ["Desatero", "deset Božích přikázání"],
    ["David a Goliáš", "příběh o obrovi"],
    ["Ježíš Kristus", "ústřední postava Nového zákona"],
    ["Betlém", "místo narození Ježíše"],
    ["Genesis", "první kniha Bible"],
  ], 0),
  ...G.records(
    [
      ["Noe", "postavil archu"], ["Mojžíš", "přinesl Desatero"],
      ["David", "přemohl Goliáše"], ["Betlém", "místo narození Ježíše"],
    ],
    3
  ),
], { avoid, seed: 9241 });

B["lit-ceska-literatura-19-stoleti"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["Božena Němcová", "autorka Babičky"],
    ["Karel Hynek Mácha", "autor Máje"],
    ["Karel Jaromír Erben", "autor Kytice"],
    ["Josef Kajetán Tyl", "autor Fidlovačky"],
    ["Kde domov můj", "píseň z Fidlovačky"],
    ["Jan Neruda", "autor Povídek malostranských"],
    ["Alois Jirásek", "autor historických románů"],
    ["Jaroslav Vrchlický", "český básník"],
    ["národní obrození", "období rozvoje české kultury"],
    ["Máj", "báseň Karla Hynka Máchy"],
  ], 0),
  ...G.records(
    [
      ["Mácha", "autor Máje"], ["Němcová", "autorka Babičky"],
      ["Neruda", "autor Povídek malostranských"], ["Erben", "autor Kytice"],
    ],
    3
  ),
], { avoid, seed: 9251 });

B["lit-roman-a-povidka"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["román", "rozsáhlý prozaický útvar"],
    ["povídka", "kratší prozaický útvar"],
    ["novela", "středně dlouhý útvar s pointou"],
    ["epika", "literární druh s dějem"],
    ["vypravěč", "ten, kdo v díle vypráví"],
    ["postava", "účastník děje"],
    ["děj", "sled událostí v díle"],
    ["zápletka", "konflikt v příběhu"],
    ["pointa", "překvapivý závěr"],
    ["hlavní hrdina", "ústřední postava díla"],
  ], 0),
  ...G.records(
    [
      ["román", "rozsáhlý útvar"], ["povídka", "kratší útvar"],
      ["novela", "útvar s pointou"], ["pointa", "překvapivý závěr"],
    ],
    3
  ),
], { avoid, seed: 9261 });

B["lit-p-literarni-pojmy"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["metafora", "přenášení významu"],
    ["přirovnání", "srovnání pomocí jako"],
    ["personifikace", "polidštění věcí"],
    ["epiteton", "básnický přívlastek"],
    ["hyperbola", "zveličení"],
    ["ironie", "opak pravého významu"],
    ["symbol", "znak s hlubším významem"],
    ["kontrast", "protiklad dvou jevů"],
    ["rým", "shoda na konci veršů"],
    ["sloka", "skupina veršů"],
  ], 0),
  ...G.records(
    [
      ["metafora", "přenos významu"], ["ironie", "opak pravého významu"],
      ["hyperbola", "zveličení"], ["kontrast", "protiklad jevů"],
    ],
    3
  ),
], { avoid, seed: 9271 });

B["lit-p-hrdinove-a-autori"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["Sherlock Holmes", "detektiv Arthura Conana Doylea"],
    ["Harry Potter", "čaroděj J. K. Rowlingové"],
    ["Robinson Crusoe", "ztroskotanec Daniela Defoa"],
    ["Romeo a Julie", "milenci Williama Shakespeara"],
    ["Mauglí", "chlapec z Knihy džunglí"],
    ["Tom Sawyer", "chlapec Marka Twaina"],
    ["Karel Čapek", "autor R.U.R."],
    ["Jules Verne", "autor Cesty kolem světa"],
    ["Babička", "dílo Boženy Němcové"],
    ["Máj", "báseň Karla Hynka Máchy"],
  ], 0),
  ...G.records(
    [
      ["Sherlock Holmes", "detektiv"], ["Romeo a Julie", "shakespearovi milenci"],
      ["Mauglí", "chlapec z džungle"], ["Robinson Crusoe", "ztroskotanec"],
    ],
    3
  ),
], { avoid, seed: 9281 });

module.exports = B;
