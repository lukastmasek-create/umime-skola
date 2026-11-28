// Přírodopis: příroda kolem nás, zvířata a rostliny prvního stupně.
"use strict";
const { compose } = require("./_compose.cjs");
const G = require("./_gen.cjs");

const B = {};

const SVET = [
  ["prales", "les bez zásahu člověka", 5],
  ["savana", "travnatá krajina s řídkými stromy", 5],
  ["poušť", "nejsušší oblast na Zemi", 4],
  ["polární oblast", "nejchladnější oblast na Zemi", 4],
  ["deštný prales", "les v tropech s celoročními dešti", 5],
  ["jezero", "vnitrozemská vodní plocha", 2],
  ["řeka", "tekoucí vodní tok", 2],
];

B["prir-ekosystemy"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["ekosystém", "společenství organismů a prostředí"],
    ["les", "ekosystém s dřevinami"],
    ["louka", "ekosystém travin a květin"],
    ["rybník", "vodní ekosystém v krajině"],
    ["pole", "člověkem obdělávaný ekosystém"],
    ["park", "městská zeleň"],
    ["potok", "menší tekoucí voda"],
    ["zahrada", "člověkem udržovaný pozemek"],
    ["okraj lesa", "přechod mezi lesem a polem"],
    ["půda", "základ života rostlin v ekosystému"],
  ], 0),
  ...G.records(
    [
      ["les", "místo, kde rostou stromy"],
      ["louka", "místo porostlé travinami"],
      ["rybník", "vodní plocha s rybami"],
      ["pole", "místo, kde se pěstuje obilí"],
    ],
    0
  ),
], { avoid, seed: 7001 });

B["prir-1-rocni-obdobi"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["jaro", "období, kdy kvetou stromy a vrací se ptáci"],
    ["léto", "nejteplejší roční období"],
    ["podzim", "období sklizně a padání listí"],
    ["zima", "nejchladnější roční období"],
    ["sníh", "typický jev zimy"],
    ["opadávání listí", "jev podzimu"],
    ["pramení", "jev jara"],
    ["dozrávání ovoce", "jev léta"],
    ["12 měsíců", "počet měsíců v roce"],
    ["den a noc", "střídání světla a tmy"],
  ], 0),
  ...G.records(
    [
      ["jaro", "období kvetení"], ["léto", "období prázdnin"],
      ["podzim", "období sklizně"], ["zima", "období sněhu"],
    ],
    0
  ),
], { avoid, seed: 7011 });

B["prir-1-pece-o-mazlicka"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["pes", "mazlíček, potřebuje venčení"],
    ["kočka", "mazlíček, který si čistí srst sám"],
    ["králík", "mazlíček, který hlodá"],
    ["křeček", "noční hlodavec v kleci"],
    ["rybičky", "mazlíčci v akváriu"],
    ["morče", "hlodavec z Jižní Ameriky"],
    ["krmení", "základní péče o mazlíčka"],
    ["veterinář", "lékař zvířat"],
    ["venčení", "péče o psy"],
    ["čistá voda", "základ péče o mazlíčka"],
  ], 0),
  ...G.records(
    [
      ["pes", "mazlíček pro venčení"], ["kočka", "mazlíček, který přede"],
      ["rybičky", "zvířata v akváriu"], ["veterinář", "lékař zvířat"],
    ],
    0
  ),
], { avoid, seed: 7021 });

B["prir-1-ovoce-zelenina"] = ({ avoid = [] } = {}) => compose([
  ...G.records(
    [
      ["jablko", "ovoce ze stromu, sladké, kulaté"],
      ["hruška", "ovoce ze stromu, sladké, zelené"],
      ["mrkev", "zelenina oranžové barvy"],
      ["brambor", "zelenina, ze které se dělá kaše"],
      ["cibule", "zelenina, při krájení slzí"],
      ["rajče", "zelenina červená, používá se do salátu"],
      ["švestka", "ovoce modrofialové barvy"],
      ["okurka", "zelenina zelená a protáhlá"],
    ],
    1
  ),
  ...G.feature([
    ["ovoce", "plody rostlin, které se jedí syrové"],
    ["zelenina", "rostliny pěstované na zahradě"],
    ["jablko", "ovoce ze stromu"],
    ["mrkev", "oranžová zelenina"],
    ["brambor", "zelenina z hlízy"],
    ["rajče", "červená zelenina do salátu"],
    ["cibule", "zelenina s ostrými slupkami"],
    ["okurka", "zelená protáhlá zelenina"],
  ], 0),
], { avoid, seed: 7031 });

B["prir-1-smysly"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["zrak", "smysl, kterým vnímáme světlo očima"],
    ["sluch", "smysl, kterým vnímáme zvuk ušima"],
    ["čich", "smysl, kterým vnímáme vůně nosem"],
    ["chuť", "smysl, kterým vnímáme chutě jazykem"],
    ["hmat", "smysl, kterým vnímáme dotyk kůží"],
    ["oko", "orgán zraku"],
    ["ucho", "orgán sluchu"],
    ["nos", "orgán čichu"],
    ["jazyk", "orgán chuti"],
    ["kůže", "orgán hmatu"],
  ], 0),
  ...G.records(
    [
      ["oko", "orgán zraku"], ["ucho", "orgán sluchu"],
      ["nos", "orgán čichu"], ["jazyk", "orgán chuti"],
    ],
    0
  ),
], { avoid, seed: 7041 });

B["prir-1-stromy-kvetiny"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["listnatý strom", "strom se širokými listy"],
    ["jehličnan", "strom s jehlicemi"],
    ["kmen", "hlavní stonek stromu"],
    ["koruna stromu", "část stromu s větvemi a listy"],
    ["kořen", "podzemní část rostliny"],
    ["stonek", "část rostliny nesoucí listy"],
    ["list", "zelená část rostliny"],
    ["květ", "barevná část rostliny"],
    ["bříza", "listnatý strom s bílou kůrou"],
    ["smrk", "jehličnatý strom"],
  ], 0),
  ...G.records(
    [
      ["bříza", "strom s bílou kůrou"], ["smrk", "jehličnatý strom"],
      ["kořen", "saje vodu z půdy"], ["květ", "vonná část rostliny"],
    ],
    0
  ),
], { avoid, seed: 7051 });

B["prir-1-voda-vzduch"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["voda", "tekutina potřebná k životu"],
    ["vzduch", "směs plynů kolem nás"],
    ["kyslík", "plyn potřebný k dýchání"],
    ["pára", "plynné skupenství vody"],
    ["led", "pevné skupenství vody"],
    ["déšť", "padající voda z mraků"],
    ["vítr", "pohyb vzduchu"],
    ["čištění vody", "odstranění nečistot z vody"],
    ["pitná voda", "voda bezpečná k pití"],
    ["sníh", "zmrzlá voda vločkách"],
  ], 0),
  ...G.records(
    [
      ["kyslík", "plyn k dýchání"], ["voda", "tekutina nutná k životu"],
      ["vítr", "pohyb vzduchu"], ["led", "zmrzlá voda"],
    ],
    0
  ),
], { avoid, seed: 7061 });

B["prir-1-hygiena"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["mytí rukou", "základní hygienický návyk"],
    ["čištění zubů", "hygiena ústní dutiny"],
    ["sprchování", "hygiena celého těla"],
    ["čisté oblečení", "součást hygieny"],
    ["spánek", "odpočinek nutný pro zdraví"],
    ["zdravá strava", "ovoce a zelenina v jídelníčku"],
    ["pohyb", "aktivita prospívající zdraví"],
    ["pitný režim", "pravidelné pití"],
    ["kašel", "příznak nemoci dýchacích cest"],
    ["bacily", "mikroorganismy způsobující nemoc"],
  ], 0),
  ...G.records(
    [
      ["mytí rukou", "prevence před bacily"], ["čištění zubů", "hygiena úst"],
      ["spánek", "odpočinek těla"], ["pitný režim", "pravidelné pití"],
    ],
    0
  ),
], { avoid, seed: 7071 });

B["prir-1-ptaci-zima"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["sýkora", "pták, který u nás zůstává v zimě"],
    ["kos", "černý pták v zimě"],
    ["vrabec", "drobný pták, zůstává v zimě"],
    ["pěnkava", "pták s barevným peřím v zimě"],
    ["krmítko", "místo pro přikrmování ptáků"],
    ["semínka", "potrava ptáků v zimě"],
    ["lojová koule", "tuková potrava pro ptáky"],
    ["stěhovaví ptáci", "ptáci, kteří odlétají na zimu"],
    ["havran", "černý pták v zimě"],
    ["datel", "pták, který hledá potravu v kůře"],
  ], 0),
  ...G.records(
    [
      ["sýkora", "drobný pták na krmítku"], ["krmítko", "místo pro přikrmování"],
      ["lojová koule", "tuková potrava"], ["kos", "černý pták"],
    ],
    0
  ),
], { avoid, seed: 7081 });

B["prir-2-hmyz-zahrada"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["včela", "hmyz, který opyluje květiny a dává med"],
    ["motýl", "hmyz s barevnými křídly"],
    ["mravenec", "hmyz žijící v mraveništi"],
    ["beruška", "hmyz s tečkami"],
    ["saranče", "hmyz, který skáče"],
    ["pavouk", "osm nohou, není hmyz"],
    ["slimák", "měkkýš se šnečí ulitou"],
    ["žížala", "kroužkovec žijící v půdě"],
    ["vosy", "hmyz s žihadlem"],
    ["opylování", "přenos pylu včelou"],
  ], 0),
  ...G.records(
    [
      ["včela", "hmyz dávající med"], ["mravenec", "hmyz v mraveništi"],
      ["beruška", "hmyz s tečkami"], ["pavouk", "osm nohou"],
    ],
    0
  ),
], { avoid, seed: 7091 });

B["prir-2-lesni-zvirata"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["srna", "plaché zvíře z lesa"],
    ["jelen", "lesní zvíře s parohy"],
    ["divočák", "divoké prase"],
    ["liška", "lesní šelma s huňatým ocasem"],
    ["jezevec", "noční lesní zvíře"],
    ["veverka", "zvíře žijící na stromech"],
    ["ježek", "zvíře s bodlinami"],
    ["sojka", "lesní pták"],
    ["mládě", "nedospělé zvíře"],
    ["doupatko", "obydlí lesního zvířete"],
  ], 0),
  ...G.records(
    [
      ["veverka", "zvíře na stromech"], ["ježek", "zvíře s bodlinami"],
      ["srna", "plaché lesní zvíře"], ["liška", "lesní šelma"],
    ],
    0
  ),
], { avoid, seed: 7101 });

B["prir-2-kolobeh-vody"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["koloběh vody", "opakovaný pohyb vody v přírodě"],
    ["výpar", "odpařování vody"],
    ["kondenzace", "zpětná přeměna páry na vodu"],
    ["déšť", "padající voda z mraků"],
    ["srážky", "déšť, sníh, kroupy"],
    ["podzemní voda", "voda v půdě a horninách"],
    ["pramen", "výron podzemní vody"],
    ["odtok", "voda stékající do řek"],
    ["mrak", "vodní pára v atmosféře"],
    ["jezero", "vnitrozemská vodní plocha"],
  ], 0),
  ...G.records(
    [
      ["výpar", "odpařování vody"], ["déšť", "padající voda"],
      ["koloběh vody", "pohyb vody v přírodě"], ["pramen", "výron podzemní vody"],
    ],
    0
  ),
], { avoid, seed: 7111 });

B["prir-2-ovocne-stromy"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["jabloň", "strom s jablky"],
    ["hrušeň", "strom s hruškami"],
    ["švestka", "strom se švestkami"],
    ["třešeň", "strom s třešněmi"],
    ["višeň", "strom s višněmi"],
    ["meruňka", "strom s meruňkami"],
    ["broskvoň", "strom s broskvemi"],
    ["štěpování", "způsob rozmnožování ovocných stromů"],
    ["podzimní sklizeň", "období sběru ovoce"],
    ["kvetení", "jarní fáze ovocného stromu"],
  ], 0),
  ...G.records(
    [
      ["jabloň", "strom s jablky"], ["hrušeň", "strom s hruškami"],
      ["třešeň", "strom s třešněmi"], ["švestka", "strom se švestkami"],
    ],
    0
  ),
], { avoid, seed: 7121 });

B["prir-2-ryby-voda"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["kapr", "nejčastější česká ryba"],
    ["štika", "dravá ryba s dlouhým tělem"],
    ["pstruh", "ryba čistých tekoucích vod"],
    ["plotice", "běžná ryba v rybníce"],
    ["žábry", "dýchací orgán ryby"],
    ["šupiny", "povrch těla ryby"],
    ["ploutve", "orgány pohybu ryby"],
    ["akvárium", "domov pro rybičky"],
    ["tření", "rozmnožování ryb"],
    ["rybník", "vodní plocha s rybami"],
  ], 0),
  ...G.records(
    [
      ["kapr", "běžná ryba rybníka"], ["štika", "dravá ryba"],
      ["žábry", "dýchání ryb"], ["šupiny", "povrch těla ryby"],
    ],
    0
  ),
], { avoid, seed: 7131 });

B["prir-2-pocasi-teplota"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["teploměr", "přístroj na měření teploty"],
    ["Celsiův stupeň", "jednotka teploty"],
    ["slunečno", "počasí bez mraků"],
    ["zataženo", "počasí s mraky"],
    ["déšť", "srážky v podobě kapek"],
    ["sníh", "srážky v podobě vloček"],
    ["vítr", "pohyb vzduchu"],
    ["bouřka", "počasí s blesky a hřměním"],
    ["mlha", "oblak u země"],
    ["předpověď počasí", "informace o budoucím počasí"],
  ], 0),
  ...G.records(
    [
      ["teploměr", "měří teplotu"], ["vítr", "pohyb vzduchu"],
      ["mlha", "oblak u země"], ["bouřka", "blesky a hřmění"],
    ],
    0
  ),
], { avoid, seed: 7141 });

B["prir-2-kosti-svaly"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["kost", "tvrdá součást kostry"],
    ["kostra", "soustava kostí v těle"],
    ["sval", "tkáň umožňující pohyb"],
    ["lebka", "kostěná schránka mozku"],
    ["páteř", "soubor obratlů"],
    ["žebra", "kosti chránící plíce a srdce"],
    ["kloub", "spojení dvou kostí"],
    ["pánev", "kostěný prstenec v dolní části těla"],
    ["tělo svalu", "svalový útvar, který se smršťuje"],
    ["pohyb", "funkce svalů a kostí"],
  ], 0),
  ...G.records(
    [
      ["lebka", "chrání mozek"], ["žebra", "chrání plíce"],
      ["kloub", "spojení kostí"], ["páteř", "soubor obratlů"],
    ],
    0
  ),
], { avoid, seed: 7151 });

B["prir-2-zvirata-na-statku"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["kráva", "zvíře, které dává mléko"],
    ["prase", "zvíře na statku, chová se pro maso"],
    ["slepice", "zvíře, které snáší vejce"],
    ["ovce", "zvíře, které dává vlnu"],
    ["koza", "zvíře, které dává mléko"],
    ["kůň", "zvíře sloužící k jízdě"],
    ["husa", "vodní pták na statku"],
    ["kohout", "samec slepice"],
    ["stáj", "obydlí koní"],
    ["chlév", "obydlí krav"],
  ], 0),
  ...G.records(
    [
      ["kráva", "dává mléko"], ["slepice", "snáší vejce"],
      ["ovce", "dává vlnu"], ["kůň", "zvíře k jízdě"],
    ],
    0
  ),
], { avoid, seed: 7161 });

module.exports = B;
