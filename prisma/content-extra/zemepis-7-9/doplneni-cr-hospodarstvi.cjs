// Doplňky pro zemepis-7-9: Česko – hospodářství.
// Kmenový kurz má tři čtvrtiny otázek jako šablony („Co znamená HDP?“),
// nové otázky jdou po konkrétních firmách, odvětvích a regionech.
module.exports = { extra: {
  "zem-8-cr-hospodarstvi": [
    // --- obtížnost 1 ---
    [1,"Ve kterém městě má původ pivní značka Pilsner Urquell?","v Plzni",["v Českých Budějovicích","v Praze","ve Velkých Popovicích"],"Pilsner Urquell je mezinárodní název plzeňského piva, jehož první várka vznikla v roce 1842."],
    [1,"Která značka osobních automobilů má hlavní výrobní závod v Mladé Boleslavi?","Škoda",["Tatra","Iveco","Hyundai"],"V Mladé Boleslavi sídlí Škoda Auto. Kopřivnická Tatra je naproti tomu známá především nákladními vozy."],
    [1,"Která surovina se na Karvinsku dobývala v hlubinném dole ČSM do začátku roku 2026?","černé uhlí",["hnědé uhlí","železná ruda","kaolin"],"Pro Karvinsko byla typická hlubinná těžba černého uhlí. Hnědé uhlí je naopak spojováno především s povrchovými lomy na severozápadě Čech."],

    // --- obtížnost 2 ---
    [2,"Které město je známé výrobou skla a bižuterie v severních Čechách?","Jablonec nad Nisou",["Kladno","Most","Děčín"],"V Jablonci nad Nisou se rozvinulo zpracování skla a výroba bižuterie. Připomíná to i tamní Muzeum skla a bižuterie."],
    [2,"Které město je známé výrobou piva Budvar?","České Budějovice",["Plzeň","Brno","Ostrava"],"Pivovar Budvar sídlí v Českých Budějovicích v jižních Čechách. Plzeň je spojena s pivovarem Plzeňský Prazdroj."],
    [2,"Která česká jaderná elektrárna leží v Jihočeském kraji severně od Českých Budějovic?","Temelín",["Dukovany","Prunéřov","Chvaletice"],"Temelín leží v jižních Čechách nedaleko Týna nad Vltavou. Druhá česká jaderná elektrárna, Dukovany, leží na Vysočině."],
    [2,"Ve které z uvedených oblastí severozápadních Čech najdeš chmelnice kolem města s Chrámem chmele a piva?","na Žatecku",["na Děčínsku","na Sokolovsku","na Chebsku"],"Chrám chmele a piva v Žatci připomíná tradici pěstování a zpracování chmele v okolní krajině."],
    [2,"Kterou rostlinu na jižní Moravě pěstitelé vysazují na vinice kvůli sklizni hroznů?","révu vinnou",["chmel","cukrovku","len"],"Na vinicích roste réva vinná. Z jejích plodů, hroznů, se získává mošt a vyrábí víno."],

    // --- obtížnost 3 ---
    [3,"Ve kterém sektoru pracovalo podle ČSÚ v Česku roku 2024 nejvíce zaměstnaných osob?","ve službách",["v zemědělství, lesnictví a rybářství","v průmyslu a stavebnictví","ve všech třech sektorech stejně"],"Ve službách pracovala v roce 2024 více než polovina zaměstnaných. Vedle obchodu sem patří například školství, zdravotnictví a doprava."],
    [3,"Která automobilka sídlí v Kopřivnici?","Tatra",["Škoda","Karosa","Avia"],"Kopřivnice v Moravskoslezském kraji má dlouhou tradici výroby vozidel značky Tatra, zejména nákladních aut."],
    [3,"Které město proslulo výrobou obuvi Baťa?","Zlín",["Prostějov","Uherské Hradiště","Kroměříž"],"Sourozenci Baťovi založili ve Zlíně obuvnický podnik. Jeho rozvoj se výrazně promítl i do výstavby města."],
    [3,"Kterou výrobou je známý průmyslový areál Spolany v Neratovicích?","výrobou chemických látek",["výrobou piva","výrobou automobilů","výrobou obuvi"],"Spolana v Neratovicích na Labi je tradičním podnikem českého chemického průmyslu."],

    // --- obtížnost 4 ---
    [4,"U kterého z těchto měst se v severních Čechách nachází rafinerie ropy v Záluží?","u Litvínova",["u Pardubic","u Ostravy","u Brna"],"Záluží je částí Litvínova na Mostecku. Další velká česká rafinerie je v Kralupech nad Vltavou."],
    [4,"Ve kterém kraji podporují cestovní ruch lázně v Mariánských Lázních a Františkových Lázních?","v Karlovarském kraji",["v Ústeckém kraji","v Moravskoslezském kraji","v Kraji Vysočina"],"Obě města tvoří s Karlovými Vary západočeský lázeňský trojúhelník. Všechna tři leží v Karlovarském kraji."],
    [4,"Která dálnice vede z Prahy přes Brno a kolem Přerova až k Ostravě?","D1",["D5","D8","D11"],"D1 propojuje Prahu, Brno a Ostravu a pokračuje k hranici s Polskem. Nejde o dálnici D35."],
    [4,"Ve kterém městě na jihovýchodě Moravy se vyrábějí dopravní letadla řady L 410?","v Kunovicích",["v Kladně","v Kolíně","v Plzni"],"Kunovice u Uherského Hradiště jsou tradičním centrem výroby letadel řady L 410."],

    // --- obtížnost 5 ---
    [5,"Který okres Kraje Vysočina zahrnuje obec Dukovany se stejnojmennou elektrárnou?","Třebíč",["Znojmo","Jihlava","Brno-venkov"],"Obec Dukovany patří do okresu Třebíč. Elektrárna neleží přímo v okresním městě."],
    [5,"Co je to průmyslová zóna?","území určené pro továrny a sklady",["chráněná krajina","obytná čtvrť","pole"],"V průmyslových zónách jsou soustředěny výrobní a skladové areály, často s dobrým přístupem k silnicím nebo železnici."],
    [5,"Které odvětví v Brně zastupují firmy vyvíjející počítačové programy?","informační technologie",["těžba uhlí","hutnictví","rybolov"],"Vývoj softwaru patří do informačních technologií. Rozvoj oboru v Brně souvisí mimo jiné s místními vysokými školami."],
    [5,"Která firma v ČR vyrábí léky a sídlí v Praze?","Zentiva",["Škoda","Budvar","Baťa"],"Zentiva má v Praze výrobní závod zaměřený na léčiva. Patří tedy k farmaceutickému průmyslu."],
    [5,"Který kraj měl podle ČSÚ v roce 2024 nejvyšší podíl zaměstnaných v zemědělství, lesnictví a rybářství?","Kraj Vysočina",["Praha","Moravskoslezský kraj","Ústecký kraj"],"Na Vysočině pracovalo v primárním sektoru 7,0 % zaměstnaných. Je to podíl na zaměstnanosti v kraji, ne počet hektarů polí."],
  ],
} };
