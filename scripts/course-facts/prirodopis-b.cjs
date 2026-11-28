// Přírodopis: 3.–5. třída – ptáci, stromy, voda, houby, vesmír, lidské tělo.
"use strict";
const { compose } = require("./_compose.cjs");
const G = require("./_gen.cjs");

const B = {};

B["prir-3-ptaci-nase-prirody"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["datel", "pták, který klove do kmenů"],
    ["sojka", "lesní pták s modrým peřím"],
    ["straka", "černobílý pták"],
    ["havran", "velký černý pták"],
    ["káně", "dravý pták kroužící nad poli"],
    ["poštolka", "dravý pták lovící myši"],
    ["labuť", "velký bílý vodní pták"],
    ["kachna divoká", "vodní pták s kachňaty"],
    ["volavka", "šedý vodní pták s dlouhým krkem"],
    ["čáp", "pták, který hnízdí na komínech"],
  ], 0),
  ...G.records(
    [
      ["datel", "klove do kmenů"], ["labuť", "velký bílý vodní pták"],
      ["čáp", "hnízdí na komínech"], ["káně", "dravý pták nad poli"],
    ],
    0
  ),
], { avoid, seed: 7201 });

B["prir-3-listnate-jehlicnate"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["dub", "listnatý strom s žaludy"],
    ["buk", "listnatý strom s hladkou kůrou"],
    ["bříza", "strom s bílou kůrou"],
    ["lípa", "národní strom ČR"],
    ["javor", "strom s křídlatými semeny"],
    ["smrk", "jehličnan s krátkými jehlicemi"],
    ["borovice", "jehličnan s dlouhými jehlicemi"],
    ["jedle", "jehličnan s plochými jehlicemi"],
    ["modřín", "jehličnan, který na zimu opadává"],
    ["žalud", "plod dubu"],
  ], 0),
  ...G.records(
    [
      ["dub", "strom se žaludy"], ["lípa", "národní strom"],
      ["modřín", "jehličnan, který opadává"], ["bříza", "strom s bílou kůrou"],
    ],
    0
  ),
], { avoid, seed: 7211 });

B["prir-3-rybnik-potok"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["rybník", "stojatá vodní plocha s rybami"],
    ["potok", "menší tekoucí voda"],
    ["vodní rostliny", "rostliny rostoucí ve vodě"],
    ["leknín", "vodní rostlina s bílými květy"],
    ["okřehek", "drobná vodní rostlinka"],
    ["skokan", "zelená žába rybníka"],
    ["vážka", "hmyz létající nad vodou"],
    ["komár", "hmyz s bodavým sosákem"],
    ["pijavice", "kroužkovec v bahně"],
    ["pstruh", "ryba v čistém potoce"],
  ], 0),
  ...G.records(
    [
      ["leknín", "vodní rostlina s květy"], ["vážka", "hmyz nad vodou"],
      ["potok", "tekoucí voda"], ["pstruh", "ryba v potoce"],
    ],
    0
  ),
], { avoid, seed: 7221 });

B["prir-3-houby"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["hřib", "houba s hnědým kloboukem"],
    ["muchomůrka", "jedovatá houba s bílými tečkami"],
    ["klobouk", "horní část houby"],
    ["třeň", "spodní část houby"],
    ["podhoubí", "vláknitá část houby"],
    ["správné sbírání hub", "houbu vykroutit, ne vytrhnout"],
    ["lišejník", "symbióza houby a řasy"],
    ["plíseň", "houba rostoucí na potravinách"],
    ["droždí", "kvasinky používané při pečení"],
    ["houbař", "člověk sbírající houby"],
  ], 0),
  ...G.records(
    [
      ["muchomůrka", "jedovatá houba"], ["klobouk", "horní část houby"],
      ["plíseň", "houba na potravinách"], ["lišejník", "symbióza houby a řasy"],
    ],
    0
  ),
], { avoid, seed: 7231 });

B["prir-3-latky-skupenstvi"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["pevná látka", "skupenství s vlastním tvarem"],
    ["kapalina", "skupenství bez vlastního tvaru"],
    ["plyn", "skupenství, které vyplní prostor"],
    ["tuhnutí", "přeměna kapaliny na pevnou látku"],
    ["tání", "přeměna pevné látky na kapalinu"],
    ["vypařování", "přeměna kapaliny na plyn"],
    ["kondenzace", "přeměna plynu na kapalinu"],
    ["led", "pevné skupenství vody"],
    ["pára", "plynné skupenství vody"],
    ["teplota varu vody", "100 °C"],
  ], 0),
  ...G.records(
    [
      ["tání", "pevná látka na kapalinu"], ["tuhnutí", "kapalina na pevnou látku"],
      ["vypařování", "kapalina na plyn"], ["kondenzace", "plyn na kapalinu"],
    ],
    0
  ),
], { avoid, seed: 7241 });

B["prir-3-slunce-zeme-mesic"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["Slunce", "hvězda ve středu naší soustavy"],
    ["Země", "planeta, na které žijeme"],
    ["Měsíc", "přirozená družice Země"],
    ["oběh Země", "365 dní kolem Slunce"],
    ["rotace Země", "otáčení kolem osy za 24 hodin"],
    ["den a noc", "důsledek rotace Země"],
    ["fáze Měsíce", "změny tvaru Měsíce na obloze"],
    ["zatmění Slunce", "Měsíc mezi Zemí a Sluncem"],
    ["hvězda", "plynné těleso svítící vlastním světlem"],
    ["planeta", "těleso obíhající kolem hvězdy"],
  ], 0),
  ...G.records(
    [
      ["Měsíc", "družice Země"], ["Slunce", "hvězda naší soustavy"],
      ["365 dní", "délka oběhu Země"], ["24 hodin", "délka rotace Země"],
    ],
    0
  ),
], { avoid, seed: 7251 });

B["prir-3-prvni-pomoc"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["tísňové volání", "hasiči, záchranka i policie"],
    ["112", "jednotné evropské číslo tísňového volání"],
    ["150", "číslo hasičů"],
    ["155", "číslo záchranné služby"],
    ["158", "číslo policie"],
    ["obvaz", "pomůcka na krytí rány"],
    ["dezinfekce", "prostředek na očištění rány"],
    ["dýchání z úst do úst", "první pomoc při zástavě dechu"],
    ["tlakový obvaz", "pomoc při silném krvácení"],
    ["volání o pomoc", "první krok při úrazu"],
  ], 0),
  ...G.records(
    [
      ["155", "záchranná služba"], ["150", "hasiči"],
      ["158", "policie"], ["112", "jednotné tísňové číslo"],
    ],
    0
  ),
], { avoid, seed: 7261 });

B["prir-3-chranene-druhy"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["chráněný druh", "živočich nebo rostlina chráněná zákonem"],
    ["sokol stěhovavý", "chráněný dravý pták"],
    ["krkavec", "chráněný velký krkavcovitý pták"],
    ["čáp černý", "chráněný lesní pták"],
    ["vydra", "chráněná šelma žijící u vody"],
    ["bobr", "chráněný hlodavec stavějící hráze"],
    ["ropucha", "chráněný obojživelník"],
    ["mlok", "chráněný obojživelník"],
    ["chráněná území", "místa ochrany přírody"],
    ["národní park", "nejvyšší stupeň ochrany území"],
  ], 0),
  ...G.records(
    [
      ["vydra", "chráněná šelma u vody"], ["bobr", "staví hráze"],
      ["národní park", "nejvyšší ochrana území"], ["mlok", "chráněný obojživelník"],
    ],
    0
  ),
], { avoid, seed: 7271 });

B["prir-4-travici-soustava"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["trávicí soustava", "soustava zpracovávající potravu"],
    ["žaludek", "orgán trávicí potravu"],
    ["tenké střevo", "orgán vstřebávající živiny"],
    ["tlusté střevo", "orgán vstřebávající vodu"],
    ["játra", "orgán produkující žluč"],
    ["slinivka břišní", "orgán produkující trávicí enzymy"],
    ["zuby", "orgán rozmělňující potravu"],
    ["jícen", "trubice vedoucí do žaludku"],
    ["sliny", "tekutina v ústech"],
    ["vstřebávání živin", "funkce tenkého střeva"],
  ], 0),
  ...G.records(
    [
      ["žaludek", "tráví potravu"], ["tenké střevo", "vstřebává živiny"],
      ["játra", "produkují žluč"], ["tlusté střevo", "vstřebává vodu"],
    ],
    0
  ),
], { avoid, seed: 7301 });

B["prir-4-dychani-krevni-obeh"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["plíce", "orgán dýchání"],
    ["průdušky", "trubice v plicích"],
    ["kyslík", "plyn, který přijímáme dýcháním"],
    ["oxid uhličitý", "plyn, který vydechujeme"],
    ["srdce", "orgán pohánějící krev"],
    ["cévy", "trubice pro krev"],
    ["tepna", "céva vedoucí krev od srdce"],
    ["žíla", "céva vedoucí krev k srdci"],
    ["červené krvinky", "buňky přenášející kyslík"],
    ["krevní oběh", "pohyb krve v těle"],
  ], 0),
  ...G.records(
    [
      ["plíce", "orgán dýchání"], ["srdce", "pohání krev"],
      ["tepna", "krev od srdce"], ["červené krvinky", "přenášejí kyslík"],
    ],
    0
  ),
], { avoid, seed: 7311 });

B["prir-4-kostra-svaly"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["kostra", "soustava kostí v těle"],
    ["lebka", "kostěná schránka mozku"],
    ["páteř", "soubor obratlů"],
    ["žebra", "kosti hrudníku"],
    ["pánev", "kostěný prstenec v pánvi"],
    ["stehenní kost", "nejdelší kost v těle"],
    ["kloub", "spojení dvou kostí"],
    ["sval", "tkáň umožňující pohyb"],
    ["šlacha", "spojení svalu s kostí"],
    ["vazivo", "spojení kostí v kloubu"],
  ], 0),
  ...G.records(
    [
      ["lebka", "chrání mozek"], ["stehenní kost", "nejdelší kost"],
      ["kloub", "spojení kostí"], ["šlacha", "spojení svalu s kostí"],
    ],
    0
  ),
], { avoid, seed: 7321 });

B["prir-4-nervy-smysly"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["mozek", "řídící orgán těla"],
    ["nervy", "vedou vzruchy z těla do mozku"],
    ["mícha", "centrum nervové soustavy v páteři"],
    ["oko", "orgán zraku"],
    ["ucho", "orgán sluchu a rovnováhy"],
    ["nos", "orgán čichu"],
    ["jazyk", "orgán chuti"],
    ["kůže", "orgán hmatu"],
    ["zrak", "smysl, který vnímá světlo"],
    ["nervová soustava", "soustava řídící tělo"],
  ], 0),
  ...G.records(
    [
      ["mozek", "řídí tělo"], ["mícha", "centrum v páteři"],
      ["ucho", "sluch a rovnováha"], ["kůže", "orgán hmatu"],
    ],
    0
  ),
], { avoid, seed: 7331 });

B["prir-4-horniny-nerosty"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["hornina", "směs více nerostů"],
    ["nerost", "stejnorodá přírodní látka"],
    ["žula", "hornina z křemene, živce a slídy"],
    ["vápenec", "hornina, ze které vzniká vápno"],
    ["pískovec", "hornina ze zrnek písku"],
    ["čedič", "tmavá sopečná hornina"],
    ["křemen", "nerost s ostrými hranami"],
    ["sůl kamenná", "nerost, kterým se solí"],
    ["grafit", "nerost v tužce"],
    ["břidlice", "hornina štípaná na desky"],
  ], 0),
  ...G.records(
    [
      ["žula", "hornina s křemenem"], ["vápenec", "hornina na vápno"],
      ["grafit", "nerost v tužce"], ["křemen", "nerost s ostrými hranami"],
    ],
    0
  ),
], { avoid, seed: 7341 });

B["prir-4-puda"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["půda", "svrchní vrstva země"],
    ["humus", "úrodná složka půdy"],
    ["úrodnost", "schopnost půdy živit rostliny"],
    ["žížala", "tvor, který kypří půdu"],
    ["eroze", "odnos půdy vodou a větrem"],
    ["hnojení", "dodání živin půdě"],
    ["písčitá půda", "půda propouštějící vodu"],
    ["jílovitá půda", "půda zadržující vodu"],
    ["ornice", "vrchní vrstva pole"],
    ["půdní mikroorganismy", "bakterie a houby v půdě"],
  ], 0),
  ...G.records(
    [
      ["humus", "úrodná složka půdy"], ["žížala", "kypří půdu"],
      ["eroze", "odnos půdy"], ["hnojení", "dodání živin"],
    ],
    0
  ),
], { avoid, seed: 7351 });

B["prir-4-slunecni-soustava"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["Slunce", "hvězda naší soustavy"],
    ["Merkur", "nejbližší planeta ke Slunci"],
    ["Venuše", "nejteplejší planeta"],
    ["Země", "planeta se životem"],
    ["Mars", "rudá planeta"],
    ["Jupiter", "největší planeta"],
    ["Saturn", "planeta s prstenci"],
    ["Uran", "planeta polehlá na bok"],
    ["Neptun", "nejvzdálenější planeta"],
    ["planetka", "menší těleso mezi Marsem a Jupiterem"],
  ], 0),
  ...G.records(
    [
      ["Merkur", "nejbližší planeta Slunci"], ["Jupiter", "největší planeta"],
      ["Saturn", "planeta s prstenci"], ["Mars", "rudá planeta"],
    ],
    0
  ),
], { avoid, seed: 7361 });

B["prir-4-elektrina-magnet"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["elektrický proud", "pohyb nabitých částic"],
    ["elektrický obvod", "uzavřená dráha proudu"],
    ["baterie", "zdroj elektrického proudu"],
    ["žárovka", "spotřebič přeměňující proud na světlo"],
    ["vodič", "látka vedoucí proud"],
    ["izolant", "látka nevedoucí proud"],
    ["magnet", "těleso přitahující železo"],
    ["severní pól", "pól magnetu"],
    ["elektromagnet", "magnet vytvořený proudem"],
    ["zkrat", "nebezpečné spojení vodičů"],
  ], 0),
  ...G.records(
    [
      ["baterie", "zdroj proudu"], ["vodič", "vede proud"],
      ["izolant", "nevede proud"], ["elektromagnet", "magnet z proudu"],
    ],
    0
  ),
], { avoid, seed: 7371 });

B["prir-5-ryby"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["ryby", "obratlovci žijící ve vodě"],
    ["žábry", "dýchací orgán ryb"],
    ["ploutve", "orgány pohybu ryb"],
    ["šupiny", "povrch těla ryby"],
    ["kapr", "běžná česká ryba"],
    ["štika", "dravá ryba"],
    ["pstruh", "ryba čistých vod"],
    ["sumec", "největší česká ryba"],
    ["tření", "rozmnožování ryb"],
    ["plovací měchýř", "orgán pro nadnášení ryb"],
  ], 0),
  ...G.records(
    [
      ["žábry", "dýchání ryb"], ["ploutve", "pohyb ryb"],
      ["šupiny", "povrch ryb"], ["sumec", "největší česká ryba"],
    ],
    0
  ),
], { avoid, seed: 7401 });

B["prir-5-hlodavci-selmy"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["hlodavec", "savec s hlodavými zuby"],
    ["myš", "drobný hlodavec"],
    ["veverka", "hlodavec žijící na stromech"],
    ["bobr", "největší český hlodavec"],
    ["šelma", "savec živící se masem"],
    ["liška", "menší psovitá šelma"],
    ["kuny", "lasicovitá šelma"],
    ["rys", "velká kočkovitá šelma"],
    ["vlk", "psovitá šelma žijící ve smečce"],
    ["medvěd hnědý", "největší evropská šelma"],
  ], 0),
  ...G.records(
    [
      ["myš", "drobný hlodavec"], ["bobr", "největší hlodavec"],
      ["rys", "kočkovitá šelma"], ["vlk", "šelem ve smečce"],
    ],
    0
  ),
], { avoid, seed: 7411 });

B["prir-5-dravci-sovy"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["dravci", "ptáci lovící jiné živočichy"],
    ["orel", "velký dravý pták"],
    ["jestřáb", "dravý pták lesů"],
    ["káně", "dravý pták polí"],
    ["poštolka", "dravý pták lovící myši"],
    ["sovy", "noční draví ptáci"],
    ["výr velký", "největší evropská sova"],
    ["puštík", "sova s oušky"],
    ["zahnutý zobák", "znak dravců"],
    ["ostré drápy", "znak dravců"],
  ], 0),
  ...G.records(
    [
      ["sovy", "noční draví ptáci"], ["výr velký", "největší sova"],
      ["orel", "velký dravý pták"], ["poštolka", "loví myši"],
    ],
    0
  ),
], { avoid, seed: 7421 });

B["prir-5-rozmnozovani-zivocichu"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["vejcorodý", "živočich, který snáší vejce"],
    ["živorodý", "živočich, jehož mláďata se rodí živá"],
    ["mládě", "nedospělý jedinec zvířete"],
    ["páření", "spojení samce a samice"],
    ["hnízdo", "místo pro vejce ptáků"],
    ["péče o mláďata", "ochrana a krmení mláďat"],
    ["vajíčko", "zárodek ptáka či plaza"],
    ["larva", "nedospělé stadium hmyzu"],
    ["proměna dokonalá", "vajíčko – larva – kukla – dospělec"],
    ["kukla", "stadium mezi larvou a dospělcem"],
  ], 0),
  ...G.records(
    [
      ["vejcorodý", "snáší vejce"], ["živorodý", "mláďata se rodí živá"],
      ["kukla", "stadium housenky"], ["hnízdo", "místo pro vejce"],
    ],
    0
  ),
], { avoid, seed: 7431 });

B["prir-5-kvet-plod"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["květ", "orgán rozmnožování rostlin"],
    ["květy", "barevné části rostlin"],
    ["pyl", "prášek z tyčinek"],
    ["tyčinka", "samčí část květu"],
    ["pestík", "samičí část květu"],
    ["opylování", "přenos pylu na pestík"],
    ["plod", "výsledek oplození květu"],
    ["semeno", "zárodek nové rostliny"],
    ["plodenství", "skupina plodů"],
    ["jablko", "plod jabloně"],
  ], 0),
  ...G.records(
    [
      ["tyčinka", "samčí část květu"], ["pestík", "samičí část květu"],
      ["opylování", "přenos pylu"], ["semeno", "zárodek rostliny"],
    ],
    0
  ),
], { avoid, seed: 7441 });

B["prir-5-lecive-rostliny"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["heřmánek", "bylina na čaj při nachlazení"],
    ["máta", "bylina pomáhající trávení"],
    ["lipový květ", "čaj při horečce"],
    ["šalvěj", "bylina proti bolení krku"],
    ["jitrocel", "bylina na rány"],
    ["meduňka", "bylina na uklidnění"],
    ["třezalka", "bylina proti smutku"],
    ["pampeliška", "bylina s žlutými květy"],
    ["léčivé rostliny", "rostliny obsahující léky"],
    ["bylinný čaj", "nápoj léčivých rostlin"],
  ], 0),
  ...G.records(
    [
      ["heřmánek", "čaj při nachlazení"], ["jitrocel", "bylina na rány"],
      ["máta", "bylina na trávení"], ["šalvěj", "bylina proti bolení krku"],
    ],
    0
  ),
], { avoid, seed: 7451 });

B["prir-5-fotosynteza"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["fotosyntéza", "tvorba cukru ze světla ve vodě"],
    ["chlorofyl", "zelené barvivo listů"],
    ["kyslík", "plyn vznikající při fotosyntéze"],
    ["oxid uhličitý", "plyn spotřebovávaný rostlinou"],
    ["sluneční světlo", "energie potřebná k fotosyntéze"],
    ["glukóza", "cukr vzniklý fotosyntézou"],
    ["průduch", "otvor v listu pro výměnu plynů"],
    ["list", "orgán fotosyntézy"],
    ["zelené rostliny", "organismy provádějící fotosyntézu"],
    ["voda", "surovina fotosyntézy"],
  ], 0),
  ...G.records(
    [
      ["chlorofyl", "zelené barvivo"], ["kyslík", "vzniká fotosyntézou"],
      ["list", "orgán fotosyntézy"], ["průduch", "otvor v listu"],
    ],
    0
  ),
], { avoid, seed: 7461 });

B["prir-5-potravni-retezce"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["potravní řetězec", "posloupnost, kdo koho žere"],
    ["producent", "rostlina vyrábějící živiny"],
    ["konzument", "živočich přijímající živiny"],
    ["rozkladač", "organismu rozkládající zbytky"],
    ["predátor", "živočich lovící kořist"],
    ["kořist", "živočich být uloven"],
    ["konec potravního řetězce", "místo rozkladačů"],
    ["býložravec", "živočich živící se rostlinami"],
    ["masožravec", "živočich živící se masem"],
    ["všežravec", "živočich živící se rostlinami i masem"],
  ], 0),
  ...G.records(
    [
      ["producent", "vyrábí živiny z fotosyntézy"], ["konzument", "přijímá živiny"],
      ["rozkladač", "rozkládá zbytky"], ["predátor", "loví kořist"],
    ],
    0
  ),
], { avoid, seed: 7471 });

module.exports = B;
