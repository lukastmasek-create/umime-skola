// Přírodopis: 6.–9. třída – buňka, biomy, bezobratlí, obratlovci, člověk, geologie.
"use strict";
const { compose } = require("./_compose.cjs");
const G = require("./_gen.cjs");

const B = {};

B["prir-6-bunka"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["buňka", "základní jednotka života"],
    ["buněčná membrána", "obal buňky"],
    ["jádro", "řídící centrum buňky"],
    ["cytoplazma", "výplň buňky"],
    ["mitochondrie", "buněčná elektrárna"],
    ["chloroplast", "zelené tělísko rostlinné buňky"],
    ["buněčná stěna", "pevný obal rostlinné buňky"],
    ["vakuola", "váček s vodou v rostlinné buňce"],
    ["mikroskop", "přístroj pro pozorování buněk"],
    ["dělení buněk", "způsob rozmnožování buněk"],
  ], 0),
  ...G.records(
    [
      ["jádro", "řídí buňku"], ["mitochondrie", "energie buňky"],
      ["chloroplast", "fotosyntéza"], ["vakuola", "váček s vodou"],
    ],
    0
  ),
], { avoid, seed: 7501 });

B["prir-6-bakterie-viry"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["bakterie", "nejjednodušší organismy bez jádra"],
    ["vir", "nebuněčný organismus"],
    ["antibiotika", "léky proti bakteriím"],
    ["virová infekce", "onemocnění způsobené virem"],
    ["chřipka", "virové onemocnění"],
    ["covid-19", "virové onemocnění dýchacích cest"],
    ["vakcinace", "očkování proti virům"],
    ["hygiena", "ochrana před bakteriemi"],
    ["kvašení", "činnost bakterií a kvasinek"],
    ["rozklad", "činnost bakterií v půdě"],
  ], 0),
  ...G.records(
    [
      ["bakterie", "bez jádra"], ["vir", "nebuněčný"],
      ["antibiotika", "lék proti bakteriím"], ["vakcinace", "očkování"],
    ],
    0
  ),
], { avoid, seed: 7511 });

B["prir-6-mechy-kapradiny"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["mech", "rostlina bez cévních svazků"],
    ["rašeliník", "mech tvořící rašeliniště"],
    ["kapradina", "rostlina s listy a výtrusy"],
    ["přeslička", "rostlina s přesleny listů"],
    ["plavuň", "plazivá výtrusná rostlina"],
    ["výtrusy", "způsob rozmnožování mechů"],
    ["prokel", "předchůdce kapradiny"],
    ["mechorost", "skupina rostlin s mechy"],
    ["rašeliniště", "mokřad s rašeliníkem"],
    ["cévní svazky", "vodivé pletivo vyšších rostlin"],
  ], 0),
  ...G.records(
    [
      ["mech", "bez cévních svazků"], ["kapradina", "rostlina s výtrusy"],
      ["rašeliník", "mech v rašeliništi"], ["výtrusy", "rozmnožování mechů"],
    ],
    0
  ),
], { avoid, seed: 7521 });

B["prir-6-trideni-zivocichu"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["obratlovci", "živočichové s páteří"],
    ["bezobratlí", "živočichové bez páteře"],
    ["strunatci", "kmen živočichů s hřbetní strunou"],
    ["savci", "obratlovci s mléčnými žlázami"],
    ["ptáci", "obratlovci s peřím"],
    ["plazi", "obratlovci se šupinatou kůží"],
    ["obojživelníci", "obratlovci s vlhkou kůží"],
    ["ryby", "obratlovci s žábry"],
    ["hmyz", "nejpočetnější třída bezobratlých"],
    ["měkkýši", "bezobratlí s ulitou nebo bez"],
  ], 0),
  ...G.records(
    [
      ["obratlovci", "mají páteř"], ["bezobratlí", "nemají páteř"],
      ["savci", "mléčné žlázy"], ["plazi", "šupinatá kůže"],
    ],
    0
  ),
], { avoid, seed: 7531 });

B["prir-6-biomy"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["biom", "velká přírodní oblast se zvířaty a rostlinami"],
    ["tundra", "bezlesý biom polárních oblastí"],
    ["tajga", "jehličnatý les severních zemí"],
    ["step", "travnatý biom mírného pásu"],
    ["savana", "travnatý biom s řídkými stromy"],
    ["poušť", "nejsušší biom"],
    ["deštný prales", "biom s celoročními dešti"],
    ["listnatý les", "biom mírného pásu"],
    ["tropický prales", "les kolem rovníku"],
    ["polární pustina", "nejchladnější biom"],
  ], 0),
  ...G.records(
    [
      ["tundra", "bezlesá polární oblast"], ["tajga", "severský jehličnatý les"],
      ["savana", "travnatá oblast s akáciemi"], ["poušť", "nejvyprahlejší biom"],
    ],
    0
  ),
], { avoid, seed: 7541 });

B["prir-6-vyvoj-zivota"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["vznik života", "proces před 3,5 miliardami let"],
    ["jednobuněčné organismy", "nejstarší formy života"],
    ["prvohory", "období prvních suchozemských rostlin"],
    ["druhohory", "období dinosaurů"],
    ["třetihory", "období vývoje savců"],
    ["čtvrtohory", "období ledových dob"],
    ["dinosauři", "plazi druhohor"],
    ["zkamenělina", "doklad o pravěkém životě"],
    ["evoluce", "vývoj druhů v čase"],
    ["člověk moudrý", "současný druh člověka"],
  ], 0),
  ...G.records(
    [
      ["druhohory", "období dinosaurů"], ["prvohory", "první suchozemské rostliny"],
      ["zkamenělina", "doklad o pravěkém životě"], ["evoluce", "vývoj druhů"],
    ],
    0
  ),
], { avoid, seed: 7551 });

B["prir-6-odpady"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["recyklace", "znovuvyužití odpadu"],
    ["třídění odpadu", "rozdělování odpadu podle druhu"],
    ["modrá popelnice", "kontejner na papír"],
    ["žlutá popelnice", "kontejner na plasty"],
    ["zelená popelnice", "kontejner na sklo"],
    ["bioodpad", "zbytky z kuchyně a zahrady"],
    ["kompost", "místo pro rozklad bioodpadu"],
    ["skládka", "místo ukládání odpadu"],
    ["elektroodpad", "staré spotřebiče"],
    ["nebezpečný odpad", "odpad škodlivý pro přírodu"],
  ], 0),
  ...G.records(
    [
      ["modrá popelnice", "papír"], ["žlutá popelnice", "plasty"],
      ["zelená popelnice", "sklo"], ["kompost", "rozklad bioodpadu"],
    ],
    0
  ),
], { avoid, seed: 7561 });

B["prir-6-zdroje-energie"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["obnovitelný zdroj", "zdroj, který se obnovuje"],
    ["neobnovitelný zdroj", "zdroj, který se vyčerpá"],
    ["sluneční energie", "energie ze Slunce"],
    ["větrná energie", "energie z větru"],
    ["vodní energie", "energie z vody"],
    ["uhelná elektrárna", "elektrárna spalující uhlí"],
    ["jaderná elektrárna", "elektrárna štěpící jádra"],
    ["geotermální energie", "teplo ze země"],
    ["fotovoltaika", "výroba elektřiny ze slunce"],
    ["biomasa", "energie z rostlinných zbytků"],
  ], 0),
  ...G.records(
    [
      ["obnovitelný zdroj", "slunce a vítr"], ["neobnovitelný zdroj", "uhlí a ropa"],
      ["fotovoltaika", "elektřina ze Slunce"], ["biomasa", "energie z rostlin"],
    ],
    0
  ),
], { avoid, seed: 7571 });

B["prir-7-prvoci-bezobratli-nizsi"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["prvoci", "jednobuněční živočichové"],
    ["trepka", "prvok s brvami"],
    ["měňavka", "prvok bez stálého tvaru"],
    ["žahavci", "živočichové s žahavými buňkami"],
    ["nezmar", "sladkovodní žahavec"],
    ["medúza", "volně plovoucí žahavec"],
    ["ploštěnci", "ploší bezobratlí"],
    ["ploštěnka", "sladkovodní ploštěnec"],
    ["hlísti", "červi válcovitého těla"],
    ["rýma", "onemocnění horních cest dýchacích"],
  ], 0),
  ...G.records(
    [
      ["trepka", "prvok s brvami"], ["měňavka", "prvok bez tvaru"],
      ["nezmar", "sladkovodní žahavec"], ["ploštěnka", "sladkovodní ploštěnec"],
    ],
    0
  ),
], { avoid, seed: 7601 });

B["prir-7-meekkysi-clenovci"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["měkkýši", "bezobratlí s měkkým tělem"],
    ["hlemýžď", "suchozemský plž s ulitou"],
    ["slimák", "plž bez ulity"],
    ["škeble", "mlž s lasturami"],
    ["sépie", "hlavonožec s chapadly"],
    ["členovci", "bezobratlí s článkovanými končetinami"],
    ["pavouci", "členovci s osmi nohami"],
    ["korýši", "členovci s krunýřem"],
    ["hmyz", "členovci se šesti nohami"],
    ["raci", "sladkovodní korýši"],
  ], 0),
  ...G.records(
    [
      ["hlemýžď", "plž s ulitou"], ["sépie", "hlavonožec s chapadly"],
      ["pavouci", "osm nohou"], ["raci", "sladkovodní korýši"],
    ],
    0
  ),
], { avoid, seed: 7611 });

B["prir-7-ryby-obojzivelnici"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["ryby", "obratlovci s žábry"],
    ["obojživelníci", "obratlovci žijící ve vodě i na souši"],
    ["skokan", "zelená žába"],
    ["ropucha", "obojživelník s bradavičnatou kůží"],
    ["mlok", "obojživelník s ocasem"],
    ["pulec", "larva žáby"],
    ["proměna", "vývoj z pulce v žábu"],
    ["vlhká kůže", "znak obojživelníků"],
    ["studenokrevnost", "tělesná teplota závisí na okolí"],
    ["tření", "rozmnožování ryb"],
  ], 0),
  ...G.records(
    [
      ["pulec", "larva žáby"], ["mlok", "obojživelník s ocasem"],
      ["vlhká kůže", "znak obojživelníků"], ["studenokrevnost", "teplota podle okolí"],
    ],
    0
  ),
], { avoid, seed: 7621 });

B["prir-7-plazi-ptaci"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["plazi", "obratlovci se šupinatou kůží"],
    ["ještěrka", "plaz s ocasem"],
    ["zmije", "jedovatý had"],
    ["užovka", "nejedovatý had"],
    ["želva", "plaz s krunýřem"],
    ["ptáci", "obratlovci s peřím"],
    ["peří", "povrch těla ptáků"],
    ["pera", "hřejivá vrstva ptáků"],
    ["zobák", "orgán ptáků místo zubů"],
    ["vejce", "způsob rozmnožování ptáků"],
  ], 0),
  ...G.records(
    [
      ["ještěrka", "plaz s ocasem"], ["zmije", "jedovatý had"],
      ["želva", "plaz s krunýřem"], ["zobák", "orgán ptáků"],
    ],
    0
  ),
], { avoid, seed: 7631 });

B["prir-7-savci"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["savci", "obratlovci s mléčnými žlázami"],
    ["mléčné žlázy", "orgány pro krmení mláďat mlékem"],
    ["srst", "povrch těla savců"],
    ["hmyzožravci", "savci živící se hmyzem"],
    ["ježek", "savec s bodlinami"],
    ["letouni", "savci schopní letu"],
    ["netopýr", "létající savec"],
    ["šelmy", "savci živící se masem"],
    ["sudokopytníci", "savci se sudým počtem prstů"],
    ["hlodavci", "savci s hlodavými zuby"],
  ], 0),
  ...G.records(
    [
      ["srst", "osrstění těla savců"], ["ježek", "savec s bodlinami"],
      ["netopýr", "létající savec"], ["hmyzožravci", "živí se hmyzem"],
    ],
    0
  ),
], { avoid, seed: 7641 });

B["prir-7-ekologie-zivocichu"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["ekologie", "věda o vztazích organismů a prostředí"],
    ["populace", "jedinci jednoho druhu na území"],
    ["společenstvo", "všechny organismy na území"],
    ["ekosystém", "společenstvo a prostředí"],
    ["biotop", "prostředí, ve kterém organismus žije"],
    ["teritorium", "území bráněné jedincem"],
    ["potravní síť", "síť potravních vztahů"],
    ["symbióza", "vzájemně prospěšné soužití"],
    ["parazitismus", "jeden organismus škodí druhému"],
    ["konkurence", "soupeření o zdroje"],
  ], 0),
  ...G.records(
    [
      ["populace", "jedinci jednoho druhu"], ["biotop", "prostředí organismu"],
      ["symbióza", "vzájemně prospěšné soužití"], ["parazitismus", "škodí druhému"],
    ],
    0
  ),
], { avoid, seed: 7651 });

B["prir-8-kostra-svaly"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["kostra", "soustava kostí"],
    ["kost", "tvrdá tkáň s minerály"],
    ["okostice", "blána pokrývající kost"],
    ["kloub", "spojení dvou kostí"],
    ["chrupavka", "pružná tkáň v kloubu"],
    ["vazivo", "spojuje kosti v kloubu"],
    ["kost hlezenní", "kost v kotníku"],
    ["sval", "tkáň umožňující pohyb"],
    ["svalové napětí", "trvalé mírné napětí svalů"],
    ["stah svalu", "zkrácení svalu při pohybu"],
  ], 0),
  ...G.records(
    [
      ["okostice", "blána kosti"], ["chrupavka", "pružná tkáň"],
      ["vazivo", "spojuje kosti"], ["stah svalu", "pohyb svalu"],
    ],
    0
  ),
], { avoid, seed: 7701 });

B["prir-8-travici-soustava"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["trávicí trubice", "cesta potravy tělem"],
    ["žaludek", "orgán trávící potravu"],
    ["dvanáctník", "první část tenkého střeva"],
    ["kyčelník", "poslední část tenkého střeva"],
    ["tlusté střevo", "vstřebává vodu"],
    ["játra", "největší žláza těla"],
    ["žlučník", "skladuje žluč"],
    ["slinivka břišní", "produkuje inzulin"],
    ["enzymy", "urychlují trávení"],
    ["vstřebávání", "přechod živin do krve"],
  ], 0),
  ...G.records(
    [
      ["játra", "největší žláza těla"], ["žlučník", "skladuje žluč"],
      ["slinivka břišní", "produkuje inzulin"], ["enzymy", "urychlují trávení"],
    ],
    0
  ),
], { avoid, seed: 7711 });

B["prir-8-dychani-obeh"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["plíce", "orgán dýchání"],
    ["průdušnice", "trubice vedoucí vzduch"],
    ["sklípek plicní", "nejmenší útvar plic"],
    ["srdce", "orgán pohánějící krev"],
    ["srdeční chlopně", "zabraňují zpětnému toku krve"],
    ["tepny", "vedou krev od srdce"],
    ["žíly", "vedou krev k srdci"],
    ["vlásečnice", "nejtenčí cévy"],
    ["červené krvinky", "přenášejí kyslík"],
    ["bílé krvinky", "obranyschopnost těla"],
  ], 0),
  ...G.records(
    [
      ["průdušnice", "vede vzduch"], ["srdce", "pohání krev"],
      ["vlásečnice", "nejtenčí cévy"], ["bílé krvinky", "obranyschopnost"],
    ],
    0
  ),
], { avoid, seed: 7721 });

B["prir-8-nervova-soustava-smysly"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["mozek", "řídí tělo"],
    ["mozková kůra", "vrstva mozku pro myšlení"],
    ["mícha", "vede vzruchy z těla"],
    ["nerv", "vede vzruchy"],
    ["neuron", "nervová buňka"],
    ["oko", "orgán zraku"],
    ["sítnice", "vrstva oka s receptory"],
    ["ucho", "orgán sluchu"],
    ["dutina v uchu", "orgán sluchu ve vnitřním uchu"],
    ["hormony", "látky žláz s vnitřní sekrecí"],
  ], 0),
  ...G.records(
    [
      ["mozková kůra", "myšlení"], ["neuron", "nervová buňka"],
      ["sítnice", "vrstva oka"], ["hormony", "látky žláz"],
    ],
    0
  ),
], { avoid, seed: 7731 });

B["prir-8-rozmnozovani-vyvoj-cloveka"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["vajíčko", "samičí pohlavní buňka"],
    ["spermie", "samčí pohlavní buňka"],
    ["oplození", "spojení vajíčka a spermie"],
    ["děloha", "orgán, kde se vyvíjí plod"],
    ["plod", "vyvíjející se jedinec v děloze"],
    ["pupeční šňůra", "spojení plodu s matkou"],
    ["těhotenství", "období vývoje plodu"],
    ["porod", "narození dítěte"],
    ["dospívání", "období pohlavního zrání"],
    ["menstruace", "cyklus u dívek"],
  ], 0),
  ...G.records(
    [
      ["vajíčko", "ženská pohlavní buňka"], ["spermie", "mužská pohlavní buňka"],
      ["děloha", "vyvíjí se v ní plod"], ["oplození", "spojení buněk"],
    ],
    0
  ),
], { avoid, seed: 7741 });

B["prir-8-zdravi-nemoci-prvni-pomoc"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["infekční onemocnění", "nemoc přenášená nákazou"],
    ["alergie", "přecitlivělost na látky"],
    ["cukrovka", "nemoc s nedostatkem inzulinu"],
    ["vysoký krevní tlak", "rizikový faktor nemocí srdce"],
    ["prevence", "předcházení nemocem"],
    ["očkování", "ochrana před nákazou"],
    ["resuscitace", "první pomoc při zástavě srdce"],
    ["masáž srdce", "stlačování hrudníku"],
    ["automatický defibrilátor", "přístroj pro obnovení rytmu srdce"],
    ["stabilizovaná poloha", "poloha pro bezvědomí"],
  ], 0),
  ...G.records(
    [
      ["alergie", "přecitlivělost"], ["cukrovka", "nedostatek inzulinu"],
      ["očkování", "ochrana před nákazou"], ["masáž srdce", "první pomoc"],
    ],
    0
  ),
], { avoid, seed: 7751 });

B["prir-9-genetika"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["gen", "jednotka dědičnosti"],
    ["DNA", "nositelka genetické informace"],
    ["chromozom", "útvar s DNA v jádře"],
    ["dědičnost", "přenos znaků na potomky"],
    ["dominantní znak", "převládající znak"],
    ["recesivní znak", "ustupující znak"],
    ["genotyp", "soubor genů jedince"],
    ["fenotyp", "vnější projev genů"],
    ["Mendel", "zakladatel genetiky"],
    ["mutace", "změna genetické informace"],
  ], 0),
  ...G.records(
    [
      ["gen", "jednotka dědičnosti"], ["DNA", "nositelka informace"],
      ["chromozom", "útvar s DNA"], ["Mendel", "zakladatel genetiky"],
    ],
    0
  ),
], { avoid, seed: 7801 });

B["prir-9-evoluce"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["evoluce", "vývoj organismů v čase"],
    ["Darwin", "autor teorie evoluce"],
    ["přírodní výběr", "přežívají lépe přizpůsobení"],
    ["přizpůsobení", "vlastnost pomáhající přežít"],
    ["druh", "skupina jedinců schopných plození"],
    ["fylogeneze", "vývoj druhu"],
    ["předek", "původní forma organismu"],
    ["příbuzenské vztahy", "společný původ druhů"],
    ["zkamenělina", "doklad o vývoji"],
    ["vymírání", "zánik druhu"],
  ], 0),
  ...G.records(
    [
      ["Darwin", "autor teorie evoluce"], ["přírodní výběr", "přežití lépe přizpůsobených"],
      ["druh", "skupina podobných jedinců"], ["zkamenělina", "doklad o vývoji"],
    ],
    0
  ),
], { avoid, seed: 7811 });

B["prir-9-nerosty-horniny"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["nerost", "stejnorodá přírodní látka"],
    ["hornina", "směs nerostů"],
    ["mineralogie", "věda o nerostech"],
    ["žula", "vyvřelá hornina"],
    ["vápenec", "usazená hornina"],
    ["pískovec", "usazená hornina z písku"],
    ["břidlice", "přeměněná hornina"],
    ["krystal", "pravidelný tvar nerostu"],
    ["tvrdost", "odolnost nerostu"],
    ["sopečná činnost", "původ vyvřelých hornin"],
  ], 0),
  ...G.records(
    [
      ["nerost", "stejnorodá látka"], ["hornina", "směs nerostů"],
      ["žula", "vyvřelá hornina"], ["krystal", "pravidelný tvar"],
    ],
    0
  ),
], { avoid, seed: 7821 });

B["prir-9-vnitrni-vnejsi-deje-pudy"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["sopečná činnost", "vnitřní geologický děj"],
    ["zemětřesení", "otřesy zemského povrchu"],
    ["tektonické desky", "pohyblivé desky zemské kůry"],
    ["zvětrávání", "vnější děj rozrušující horniny"],
    ["eroze", "odnos zvětralin"],
    ["sesuv půdy", "pohyb půdy ze svahu"],
    ["půda", "svrchní vrstva země"],
    ["humus", "úrodná složka půdy"],
    ["půdní profil", "vrstvy půdy"],
    ["zemská kůra", "nejtenčí vrstva Země"],
  ], 0),
  ...G.records(
    [
      ["sopečná činnost", "vnitřní děj"], ["eroze", "vnější děj"],
      ["zvětrávání", "rozrušování hornin"], ["humus", "úrodná složka půdy"],
    ],
    0
  ),
], { avoid, seed: 7831 });

B["prir-9-ekosystemy-ochrana"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["národní park", "nejvyšší ochrana území"],
    ["chráněná krajinná oblast", "ochrana krajiny"],
    ["přírodní rezervace", "ochrana přírodních hodnot"],
    ["chráněný druh", "druh chráněný zákonem"],
    ["ochrana přírody", "udržování přírody"],
    ["Natura 2000", "soustava chráněných území EU"],
    ["Šumava", "národní park v ČR"],
    ["Krkonoše", "nejvyšší české pohoří s národním parkem"],
    ["Podyjí", "moravský národní park"],
    ["České Švýcarsko", "národní park s pískovcovými skalami"],
  ], 0),
  ...G.records(
    [
      ["národní park", "nejvyšší ochrana"], ["Šumava", "národní park v ČR"],
      ["Krkonoše", "nejvyšší české pohoří"], ["Natura 2000", "soustava EU"],
    ],
    0
  ),
], { avoid, seed: 7841 });

B["prir-p-trida-zivocichu"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["třída živočichů", "skupina v biologickém třídění"],
    ["pavoukovci", "třída s osmi nohami"],
    ["hmyz", "třída se šesti nohami"],
    ["korýši", "třída s krunýřem"],
    ["plži", "třída měkkýšů s ulitou"],
    ["mlži", "třída měkkýšů s lasturami"],
    ["hlavonožci", "třída měkkýšů s chapadly"],
    ["ptáci", "třída s peřím"],
    ["savci", "třída s mléčnými žlázami"],
    ["obojživelníci", "třída žijící ve vodě i na souši"],
  ], 0),
  ...G.records(
    [
      ["pavoukovci", "osm nohou"], ["hmyz", "šest nohou"],
      ["plži", "ulita"], ["savci", "mléčné žlázy"],
    ],
    0
  ),
], { avoid, seed: 7851 });

B["prir-p-plody"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["plod", "vzniklý z květu po oplození"],
    ["dužnatý plod", "plod s měkkou dužinou"],
    ["suchý plod", "plod se suchým obalem"],
    ["bobule", "dužnatý plod s více semeny"],
    ["peckovice", "dužnatý plod s jednou peckou"],
    ["jablko", "plod jabloně"],
    ["nažka", "suchý plod pampelišky"],
    ["lusek", "suchý plod hrachu"],
    ["tobolka", "suchý plod s víčkem"],
    ["semeno", "zárodek nové rostliny"],
  ], 0),
  ...G.records(
    [
      ["bobule", "dužnatý plod s více semeny"], ["peckovice", "plod s peckou"],
      ["nažka", "suchý plod pampelišky"], ["lusek", "suchý plod hrachu"],
    ],
    0
  ),
], { avoid, seed: 7861 });

B["prir-p-organy"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["orgán", "část těla s určitou funkcí"],
    ["srdce", "orgán krevního oběhu"],
    ["plíce", "orgán dýchání"],
    ["játra", "orgán trávení a detoxikace"],
    ["ledviny", "orgány vylučování"],
    ["žaludek", "orgán trávení"],
    ["mozek", "orgán nervové soustavy"],
    ["kůže", "největší orgán těla"],
    ["oko", "orgán zraku"],
    ["orgánová soustava", "soustava spolupracujících orgánů"],
  ], 0),
  ...G.records(
    [
      ["ledviny", "vylučování"], ["játra", "detoxikace"],
      ["mozek", "nervová soustava"], ["kůže", "největší orgán"],
    ],
    0
  ),
], { avoid, seed: 7871 });

B["prir-p-vitaminy"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["vitamin C", "posiluje imunitu, je v citrusu"],
    ["vitamin D", "vzniká na slunci, pro kosti"],
    ["vitamin A", "pro zrak, je v mrkvi"],
    ["vitamin B", "pro nervy, je v celozrnných potravinách"],
    ["vitamin K", "pro srážlivost krve"],
    ["nedostatek vitaminu C", "způsobuje nemoc kurděje"],
    ["nedostatek vitaminu D", "způsobuje křivici"],
    ["vitaminy", "látky nutné v malém množství"],
    ["ovoce a zelenina", "zdroj vitaminů"],
    ["hypervitaminóza", "předávkování vitaminy"],
  ], 0),
  ...G.records(
    [
      ["vitamin C", "v citrusu, imunita"], ["vitamin D", "ze slunce, kosti"],
      ["vitamin A", "v mrkvi, zrak"], ["vitamin K", "srážlivost krve"],
    ],
    0
  ),
], { avoid, seed: 7881 });

B["prir-p-ekologie-pojmy"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["ekologie", "věda o prostředí"],
    ["biosféra", "živý obal Země"],
    ["biocenóza", "společenstvo organismů"],
    ["populace", "jedinci jednoho druhu"],
    ["producent", "rostlina"],
    ["konzument", "živočich"],
    ["rozkladač", "bakterie a houby"],
    ["potravní pyramida", "uspořádání podle potravy"],
    ["recyklace", "znovuvyužití odpadu"],
    ["trvale udržitelný rozvoj", "rozvoj bez ničení přírody"],
  ], 0),
  ...G.records(
    [
      ["biosféra", "živý obal Země"], ["biocenóza", "společenstvo organismů"],
      ["producent", "vyrábí organické látky"], ["rozkladač", "bakterie a houby"],
    ],
    0
  ),
], { avoid, seed: 7891 });

B["prir-p-horniny"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["vyvřelé horniny", "vzniklé chladnutím magmatu"],
    ["usazené horniny", "vzniklé usazením"],
    ["přeměněné horniny", "vzniklé působením tlaku a tepla"],
    ["žula", "vyvřelá hornina"],
    ["čedič", "vyvřelá hornina ze sopky"],
    ["vápenec", "usazená hornina"],
    ["pískovec", "usazená hornina"],
    ["mramor", "přeměněný vápenec"],
    ["svor", "přeměněná hornina"],
    ["zpevnění", "proces vzniku usazených hornin"],
  ], 0),
  ...G.records(
    [
      ["žula", "vyvřelá hornina"], ["vápenec", "usazená hornina"],
      ["mramor", "přeměněný vápenec"], ["čedič", "sopečná hornina"],
    ],
    0
  ),
], { avoid, seed: 7901 });

B["prir-zvirata-domaci-divoka"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["pes domácí", "domestikovaný potomek vlka"],
    ["kočka domácí", "domestikovaná kočkovitá šelma"],
    ["skot", "domácí zvíře chované pro mléko"],
    ["prase domácí", "domácí zvíře chované pro maso"],
    ["ovce", "domácí zvíře pro vlnu"],
    ["kůň", "domácí zvíře pro jízdu"],
    ["vlk", "divoký předek psa"],
    ["divoké prase", "divoký příbuzný prasete"],
    ["domestikace", "zdomácnění zvířat"],
    ["tur domácí", "jiné označení pro skot"],
  ], 0),
  ...G.records(
    [
      ["vlk", "předek psa"], ["domestikace", "zdomácnění zvířat"],
      ["ovce", "chová se pro vlnu"], ["skot", "chová se pro mléko"],
    ],
    0
  ),
], { avoid, seed: 7911 });

B["prir-rostliny-zaklad"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["rostlina", "organismus schopný fotosyntézy"],
    ["kořen", "orgán přijímající vodu"],
    ["stonek", "orgán nesoucí listy"],
    ["list", "orgán fotosyntézy"],
    ["květ", "orgán rozmnožování"],
    ["plod", "výsledek oplození"],
    ["semeno", "zárodek nové rostliny"],
    ["cibule", "zásobní orgán cibule"],
    ["oddenek", "podzemní stonek"],
    ["dělení rostlin", "na dřeviny a byliny"],
  ], 0),
  ...G.records(
    [
      ["kořen", "přijímá vodu"], ["stonek", "nese listy"],
      ["list", "fotosyntéza"], ["oddenek", "podzemní stonek"],
    ],
    0
  ),
], { avoid, seed: 7921 });

B["prir-les-louka-pole"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["les", "ekosystém s dřevinami"],
    ["louka", "ekosystém travin"],
    ["pole", "obdělávaný ekosystém"],
    ["patrovitost lesa", "vrstvy v lese"],
    ["bylinné patro", "nejnižší patro lesa"],
    ["korunové patro", "nejvyšší patro lesa"],
    ["jetel", "rostlina louky"],
    ["kosení", "péče o louku"],
    ["obilí", "plodina pěstovaná na poli"],
    ["monokultura", "pole jednoho druhu rostlin"],
  ], 0),
  ...G.records(
    [
      ["patrovitost", "vrstvy v lese"], ["jetel", "rostlina louky"],
      ["monokultura", "jeden druh na poli"], ["kosení", "péče o louku"],
    ],
    0
  ),
], { avoid, seed: 7931 });

B["prir-clovek-telo"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["lidské tělo", "tělo člověka"],
    ["kostra", "soustava kostí"],
    ["svaly", "umožňují pohyb"],
    ["srdce", "pohání krev"],
    ["plíce", "dýchání"],
    ["žaludek", "trávení"],
    ["mozek", "řízení těla"],
    ["kůže", "ochrana těla"],
    ["krev", "rozvádí živiny a kyslík"],
    ["smysly", "zrak, sluch, čich, chuť a hmat"],
  ], 0),
  ...G.records(
    [
      ["mozek", "řídí tělo"], ["plíce", "dýchání"],
      ["srdce", "pohání krev"], ["kůže", "ochrana těla"],
    ],
    0
  ),
], { avoid, seed: 7941 });

B["prir-zdravi-vyziva"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["bílkoviny", "živiny pro růst svalů"],
    ["sacharidy", "živiny dodávající energii"],
    ["tuky", "živiny pro zásobu energie"],
    ["vitaminy", "látky pro zdraví"],
    ["minerální látky", "vápník a železo"],
    ["vláknina", "součást zeleniny a ovoce"],
    ["pitný režim", "pravidelné pití"],
    ["pyramida výživy", "přehled správné stravy"],
    ["obezita", "nadváha z přejídání"],
    ["anorexie", "porucha příjmu potravy"],
  ], 0),
  ...G.records(
    [
      ["bílkoviny", "pro růst svalů"], ["sacharidy", "zdroj energie"],
      ["vláknina", "v zelenině a ovoci"], ["pitný režim", "pravidelné pití"],
    ],
    0
  ),
], { avoid, seed: 7951 });

B["prir-savci"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["savci", "třída obratlovců s mléčnými žlázami"],
    ["kojení mláďat", "krmení mláďat mateřským mlékem"],
    ["srst", "povrch těla savců"],
    ["teplokrevnost", "stálá tělesná teplota"],
    ["přezvíkavci", "sudokopytníci přežvykující potravu"],
    ["jelen", "přezvíkavec s parohy"],
    ["sudokopytník", "savec se sudým počtem prstů"],
    ["lichokopytník", "savec s lichým počtem prstů"],
    ["netopýr", "létající savec"],
    ["delfín", "savec žijící ve vodě"],
  ], 0),
  ...G.records(
    [
      ["teplokrevnost", "stálá tělesná teplota"], ["přezvíkavci", "přežvykují"],
      ["netopýr", "létající savec"], ["delfín", "savec ve vodě"],
    ],
    0
  ),
], { avoid, seed: 7961 });

B["prir-ptaci"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["ptáci", "třída obratlovců s peřím"],
    ["peří", "povrch těla ptáků"],
    ["pera", "tvoří peří"],
    ["zobák", "orgán místo zubů"],
    ["křídlo", "orgán letu"],
    ["vejce", "rozmnožování ptáků"],
    ["hnízdění", "stavění hnízda a péče o mláďata"],
    ["stěhovaví ptáci", "odlétají na zimu"],
    ["pěvci", "zpívající ptáci"],
    ["dravci", "loví jiné živočichy"],
  ], 0),
  ...G.records(
    [
      ["peří", "povrch těla ptáků"], ["zobák", "orgán ptáků"],
      ["hnízdění", "péče o mláďata"], ["pěvci", "zpívající ptáci"],
    ],
    0
  ),
], { avoid, seed: 7971 });

B["prir-plazi-obojzivelnici-ryby"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["plazi", "šupinatá kůže"],
    ["obojživelníci", "vlhká kůže"],
    ["ryby", "dýchají žábrami"],
    ["ještěrka", "plaz s ocasem"],
    ["žába", "obojživelník"],
    ["kapr", "běžná ryba"],
    ["pulec", "larva žáby"],
    ["studenokrevnost", "teplota podle okolí"],
    ["tření", "rozmnožování ryb"],
    ["šupiny", "povrch těla ryb"],
  ], 0),
  ...G.records(
    [
      ["plazi", "šupinatá kůže"], ["obojživelníci", "vlhká kůže"],
      ["pulec", "larva žáby"], ["šupiny", "povrch ryb"],
    ],
    0
  ),
], { avoid, seed: 7981 });

B["prir-hmyz-bezobratli"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["hmyz", "šest nohou"],
    ["motýl", "hmyz s barevnými křídly"],
    ["včela", "hmyz opylující květiny"],
    ["mravenec", "hmyz v mraveništi"],
    ["pavouk", "osm nohou, není hmyz"],
    ["korýši", "členovci s krunýřem"],
    ["měkkýši", "bezobratlí s ulitou"],
    ["žížala", "kroužkovec v půdě"],
    ["proměna dokonalá", "vajíčko-larva-kukla-dospělec"],
    ["kukla", "stadium proměny"],
  ], 0),
  ...G.records(
    [
      ["hmyz", "šest nohou"], ["pavouk", "osm nohou"],
      ["kukla", "stadium proměny"], ["žížala", "kroužkovec"],
    ],
    0
  ),
], { avoid, seed: 7991 });

B["prir-houby-lisejniky"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["houby", "organismy bez chlorofylu"],
    ["hřib", "houba s hnědým kloboukem"],
    ["muchomůrka", "jedovatá houba"],
    ["lišejník", "symbióza houby a řasy"],
    ["plíseň", "houba na potravinách"],
    ["kvasinky", "houby při kvašení"],
    ["mycelium", "podhoubí"],
    ["výtrusy", "rozmnožování hub"],
    ["saprofyt", "houba živící se zbytky"],
    ["symbióza", "soužití houby s jiným organismem"],
  ], 0),
  ...G.records(
    [
      ["lišejník", "symbióza houby a řasy"], ["mycelium", "podhoubí"],
      ["kvasinky", "houby při kvašení"], ["muchomůrka", "jedovatá houba"],
    ],
    0
  ),
], { avoid, seed: 8001 });

B["prir-ekosystem-ochrana"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["ekosystém", "společenstvo a prostředí"],
    ["ochrana přírody", "péče o přírodu"],
    ["národní park", "nejvyšší ochrana"],
    ["chráněný druh", "druh chráněný zákonem"],
    ["recyklace", "znovuvyužití odpadu"],
    ["trvale udržitelný rozvoj", "rozvoj bez ničení přírody"],
    ["biodiverzita", "rozmanitost druhů"],
    ["invazní druh", "nepůvodní druh škodící přírodě"],
    ["kácení lesa", "zásah do lesního ekosystému"],
    ["ochranné pásmo", "území kolem chráněné oblasti"],
  ], 0),
  ...G.records(
    [
      ["biodiverzita", "rozmanitost druhů"], ["invazní druh", "nepůvodní druh"],
      ["recyklace", "znovuvyužití"], ["národní park", "nejvyšší ochrana"],
    ],
    0
  ),
], { avoid, seed: 8011 });

B["prir-neziva-priroda-horniny"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["neživá příroda", "horniny, voda a vzduch"],
    ["hornina", "směs nerostů"],
    ["nerost", "stejnorodá látka"],
    ["žula", "vyvřelá hornina"],
    ["vápenec", "usazená hornina"],
    ["pískovec", "hornina z písku"],
    ["půda", "svrchní vrstva země"],
    ["humus", "úrodná složka půdy"],
    ["voda", "základ života"],
    ["vzduch", "směs plynů"],
  ], 0),
  ...G.records(
    [
      ["žula", "vyvřelá hornina"], ["vápenec", "usazená hornina"],
      ["humus", "úrodná složka půdy"], ["nerost", "stejnorodá látka"],
    ],
    0
  ),
], { avoid, seed: 8021 });

module.exports = B;
