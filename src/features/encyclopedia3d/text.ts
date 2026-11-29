import type { CategoryId, ModelText } from "./types";

export const UI = {
  pageTitle: "3D encyklopedie",
  pageLead: "Procedurální 3D modely: otáčej, přibližuj, rozkládej na díly a klikej na označené části.",
  experimentalBadge: "Experiment",
  metaDescription: "Experimentální 3D encyklopedie s interaktivními modely (motor, buňka, sluneční soustava a další).",
  search: "Hledat model nebo součást",
  searchPlaceholder: "např. píst, jádro, Jupiter, klenba",
  allCategories: "Vše",
  noResults: "Nic jsme nenašli. Zkus jiné slovo.",
  models: "Modely",
  parts: "Součásti",
  explode: "Rozložení",
  explodeHint: "Rozloží model na jednotlivé díly.",
  crossSection: "Řez",
  crossSectionOn: "Zobrazit řez",
  crossSectionPos: "Poloha řezu",
  crossSectionNote: "Řez je jen odříznutí modelu rovinou, bez výplně vnitřku.",
  animation: "Animace",
  play: "Spustit",
  pause: "Pozastavit",
  speed: "Rychlost",
  isolate: "Izolovat vybraný díl",
  highlight: "Zvýrazněný díl",
  clearSelection: "Zrušit výběr",
  resetView: "Obnovit pohled",
  hotspots: "Štítky",
  hotspotsOn: "Zobrazit štítky",
  accuracy: "Přesnost a zjednodušení",
  noSelection: "Klikni na díl modelu nebo na položku v seznamu.",
  loading: "Načítám 3D model…",
  failed: "Model se nepodařilo zobrazit.",
  noWebgl: "Tvůj prohlížeč nebo zařízení nepodporuje WebGL, proto místo 3D zobrazení vidíš seznam.",
  paused: "Animace je pozastavená, protože je karta skrytá nebo model mimo obrazovku.",
  reducedMotion: "Omezený pohyb je zapnutý, animace běží jen zpomaleně nebo vůbec.",
  controlsHelp: "Myš nebo prst: otáčení. Kolečko nebo štípnutí: přiblížení. Pravé tlačítko nebo dva prsty: posun.",
  backToList: "Zpět na seznam",
  fallbackTitle: "Seznam modelů a jejich součástí",
};

export const CATEGORY_LABELS: Record<CategoryId, string> = {
  technika: "Technika",
  biologie: "Biologie",
  vesmir: "Vesmír",
  pocitace: "Počítače a elektronika",
  zeme: "Země",
  dejiny: "Architektura a dějiny",
};

export const MODEL_TEXT: Record<string, ModelText> = {
  motor: {
    title: "Spalovací motor",
    subtitle: "Řadový čtyřválec, čtyřtakt",
    summary:
      "Čtyřtaktní zážehový motor. Každý válec projde za dvě otáčky kliky (720°) čtyřmi takty: sání, komprese, expanze a výfuk. Píst se pohybuje podle skutečného vztahu klikového mechanismu, vačkový hřídel se otáčí poloviční rychlostí než klika.",
    accuracy:
      "Zjednodušení: jeden sací a jeden výfukový ventil na válec (moderní motory mívají čtyři), chybí rozvodový řemen, pružiny ventilů, mazání, chlazení a vstřikování. Pořadí zážehů je 1-3-4-2. Rozměry (zdvih, délka ojnice) jsou ilustrační. Oranžový záblesk je schematické spalování.",
    parts: {
      blok: { name: "Blok motoru", description: "Nosná část motoru. Obsahuje válce, v nichž se pohybují písty, a klikovou skříň. Zde je průhledný, aby bylo vidět dovnitř." },
      hlava: { name: "Hlava válců", description: "Uzavírá válce shora a nese ventily, svíčky a vačkový hřídel. Spolu s pístem tvoří spalovací prostor." },
      vana: { name: "Olejová vana", description: "Nádrž na motorový olej ve spodní části motoru. Olej maže ložiska, odvádí teplo a čistí součásti." },
      klika: { name: "Klikový hřídel", description: "Mění přímočarý pohyb pístů na otáčivý. Čepy kliky jsou natočené tak, že válce 1 a 4 jsou vždy opačně než válce 2 a 3, což vyrovnává chod." },
      setrvacnik: { name: "Setrvačník", description: "Těžký kotouč na konci hřídele. Díky setrvačnosti vyhlazuje nerovnoměrný chod, protože zážehy přicházejí jen jednou za půl otáčky na válec." },
      piest: { name: "Písty", description: "Pohybují se ve válcích nahoru a dolů. Stlačují směs a při expanzi je tlak plynů tlačí dolů. Pístní kroužky těsní a stírají olej." },
      ojnice: { name: "Ojnice", description: "Spojují píst s klikovým hřídelem. Mají stálou délku, ale při chodu se vychylují z osy válce až o několik desítek stupňů." },
      "ventil-sani": { name: "Sací ventily", description: "Modré ventily otevírají cestu směsi paliva a vzduchu do válce během taktu sání." },
      "ventil-vyfuk": { name: "Výfukové ventily", description: "Oranžové ventily vypouštějí spálené plyny během výfukového taktu. Mají horší chlazení než sací, proto jsou namáhanější." },
      vacka: { name: "Vačkový hřídel", description: "Hrotem vaček tlačí na ventily a otevírá je ve správný okamžik. Otáčí se poloviční rychlostí než klika, protože cyklus trvá dvě otáčky kliky." },
      svicka: { name: "Zapalovací svíčky", description: "Jiskrou zapalují stlačenou směs krátce před horní úvratí na konci komprese." },
      spalovani: { name: "Spalovací prostor", description: "Prostor nad pístem, kde směs hoří. Oranžový záblesk ukazuje, který válec je právě v taktu expanze." },
    },
  },
  bunka: {
    title: "Živočišná buňka",
    subtitle: "Eukaryotní buňka s organelami",
    summary:
      "Typická živočišná buňka měří řádově 10 až 30 mikrometrů. Organely rozdělují buňku na oddíly, kde probíhají různé děje: uložení dědičné informace, výroba energie, tvorba a třídění bílkovin.",
    accuracy:
      "Schematický model: organely jsou výrazně větší a méně početné než ve skutečnosti a nejsou v měřítku. Chybí třeba hladké endoplazmatické retikulum, peroxizomy a volné ribozomy v cytoplazmě. Rostlinné buňky mají navíc buněčnou stěnu, chloroplasty a velkou vakuolu.",
    parts: {
      membrana: { name: "Buněčná membrána", description: "Tenká fosfolipidová dvojvrstva s bílkovinami. Odděluje buňku od okolí a řídí, co smí dovnitř a ven (selektivní propustnost)." },
      jadro: { name: "Jádro", description: "Obsahuje většinu dědičné informace (DNA) uložené v chromozomech a řídí činnost buňky. Obklopuje ho dvojitý jaderný obal s póry. Tmavé jadérko tvoří ribozomální RNA." },
      mitochondrie: { name: "Mitochondrie", description: "Vyrábějí většinu ATP, tedy energetické „měny“ buňky, při buněčném dýchání. Mají dvě membrány a vnitřní řasy zvané kristy. Obsahují vlastní malou DNA." },
      er: { name: "Drsné endoplazmatické retikulum", description: "Systém plochých váčků navazující na jaderný obal. Na povrchu nese ribozomy a podílí se na tvorbě bílkovin určených k vylučování nebo do membrán." },
      ribozomy: { name: "Ribozomy", description: "Drobné částice z RNA a bílkovin, které podle instrukcí z mRNA skládají bílkoviny z aminokyselin." },
      golgi: { name: "Golgiho aparát", description: "Stoh zploštělých váčků, kde se bílkoviny a lipidy upravují, třídí a balí do váčků k odeslání na správné místo." },
      lysozom: { name: "Lysozomy", description: "Váčky s trávicími enzymy. Rozkládají zbytky organel, pohlcené částice a bakterie." },
      vakuola: { name: "Vakuola", description: "Váček na zásobu látek a vody. U živočišných buněk jsou vakuoly malé a četné, u rostlinných jedna velká." },
      centriol: { name: "Centrioly", description: "Dvojice válečků z mikrotubulů uložená kolmo k sobě. Podílejí se na vzniku dělicího vřeténka při dělení buňky." },
      cytoskelet: { name: "Cytoskelet", description: "Síť bílkovinných vláken (mikrotubuly, aktinová a intermediární vlákna). Dává buňce tvar, umožňuje pohyb a přepravu váčků." },
    },
  },
  slunecni: {
    title: "Sluneční soustava",
    subtitle: "Slunce, osm planet a pás planetek",
    summary:
      "Slunce obsahuje asi 99,86 % hmotnosti celé soustavy. Planety obíhají po málo výstředných drahách v přibližně jedné rovině. Oběžné doby v modelu odpovídají skutečným poměrům: jeden pozemský rok trvá 10 sekund.",
    accuracy:
      "Vzdálenosti jsou stlačené (poloměr dráhy je úměrný odmocnině ze vzdálenosti v AU) a velikosti těles jsou zvětšené, jinak by planety nebyly vidět. Dráhy jsou kružnice, ne elipsy, počáteční polohy planet jsou libovolné a nezobrazují skutečný dnešní stav. Chybí ostatní měsíce, trpasličí planety a komety.",
    parts: {
      slunce: { name: "Slunce", description: "Hvězda spektrální třídy G s průměrem asi 1,39 milionu km. Energii získává termojadernou fúzí vodíku na helium v jádře." },
      merkur: { name: "Merkur", description: "Nejmenší a Slunci nejbližší planeta. Rok trvá jen 88 pozemských dnů. Téměř nemá atmosféru, takže teploty kolísají od zhruba −180 °C do 430 °C." },
      venuse: { name: "Venuše", description: "Hustá atmosféra z oxidu uhličitého způsobuje silný skleníkový efekt, povrch má kolem 465 °C. Otáčí se pomalu a opačným směrem než většina planet." },
      zeme: { name: "Země", description: "Jediné těleso, o kterém víme, že má život. Střední vzdálenost od Slunce je 1 AU, tedy asi 149,6 milionu km. Má jediný velký přirozený satelit, Měsíc." },
      mars: { name: "Mars", description: "Rudá barva pochází z oxidů železa. Rok trvá asi 687 dní. Najdeme na něm největší sopku soustavy Olympus Mons, vysokou kolem 22 km." },
      jupiter: { name: "Jupiter", description: "Největší planeta, plynný obr s hmotností asi 318 Zemí. Velká rudá skvrna je bouře pozorovaná po staletí. Jeden oběh trvá téměř 12 let." },
      saturn: { name: "Saturn", description: "Plynný obr s výraznými prstenci z ledových a prachových částic. Jeho střední hustota je menší než hustota vody. Jeden oběh trvá asi 29,5 roku." },
      uran: { name: "Uran", description: "Ledový obr, jehož osa rotace je skloněná asi o 98°, takže „leží na boku“. Oběh trvá 84 let." },
      neptun: { name: "Neptun", description: "Nejvzdálenější planeta, ledový obr se silnými větry. Jeden oběh kolem Slunce mu trvá asi 165 let." },
      pas: { name: "Pás planetek", description: "Oblast mezi Marsem a Jupiterem s velkým počtem skalnatých těles. Celková hmotnost je jen zlomkem hmotnosti Měsíce, tělesa jsou daleko od sebe." },
    },
  },
  dna: {
    title: "DNA",
    subtitle: "Dvoušroubovice a páry bází",
    summary:
      "Molekula DNA nese dědičnou informaci. Dvě vlákna jsou spojená páry bází: adenin s thyminem (dva vodíkové můstky) a guanin s cytosinem (tři můstky). Jeden závit šroubovice má přibližně 10,5 páru bází.",
    accuracy:
      "Zjednodušeno: cukr-fosfátová vlákna jsou nakreslena jako hladké trubice, báze jsou jen tyčinky s kuličkou a pořadí bází je ukázkové, ne skutečný gen. Rozteč a průměr jsou ve skutečnosti 3,4 nm na pár a asi 2 nm; zde je poměr jen přibližný. Barvy: adenin žlutě, thymin zeleně, guanin fialově, cytosin oranžově.",
    parts: {
      retezec1: { name: "Cukr-fosfátový řetězec 1", description: "Střídají se v něm deoxyribóza a fosfát. Tvoří páteř jednoho vlákna DNA." },
      retezec2: { name: "Cukr-fosfátový řetězec 2", description: "Druhé vlákno je k prvnímu antiparalelní, tedy probíhá opačným směrem (5′ → 3′ proti 3′ → 5′)." },
      "pary-at": { name: "Páry A–T", description: "Adenin a thymin se spojují dvěma vodíkovými můstky. Párování je komplementární, takže známe-li jedno vlákno, známe i druhé." },
      "pary-gc": { name: "Páry G–C", description: "Guanin a cytosin se spojují třemi vodíkovými můstky, proto jsou úseky bohaté na G–C stabilnější a hůř se oddělují." },
    },
  },
  pocitac: {
    title: "Základní deska počítače",
    subtitle: "Procesor, paměť, grafická karta, SSD",
    summary:
      "Základní deska propojuje všechny součásti počítače. Procesor provádí instrukce, operační paměť drží právě používaná data a grafická karta počítá obraz. Trvalá data ukládá SSD.",
    accuracy:
      "Schematický model: poměry rozměrů nejsou skutečné, rozmístění je zjednodušené a součástky nejsou propojené do funkčního celku. Chybí napájecí zdroj, kabeláž, desítky drobných součástek a zadní panel je jen naznačen.",
    parts: {
      "zakladni-deska": { name: "Základní deska", description: "Plošný spoj, který propojuje součásti sběrnicemi a rozhraními a rozvádí napájení. Obsahuje i baterii pro hodiny a nastavení BIOSu." },
      cipset: { name: "Čipset", description: "Řídí komunikaci mezi procesorem a dalšími zařízeními (USB, disky, rozšiřující sloty). Pasivně se chladí žebrovaným chladičem." },
      patice: { name: "Patice procesoru", description: "Mechanicky a elektricky spojuje procesor s deskou. Typ patice určuje, jaké procesory lze použít." },
      procesor: { name: "Procesor (CPU)", description: "Provádí instrukce programů. Moderní procesory mají více jader a několik úrovní rychlé vyrovnávací paměti cache." },
      chladic: { name: "Chladič procesoru", description: "Kovové lamely zvětšují plochu, přes kterou se odvádí teplo z procesoru do proudícího vzduchu." },
      ventilator: { name: "Ventilátor", description: "Žene vzduch lamelami chladiče. Jeho otáčky se obvykle řídí podle teploty." },
      ram: { name: "Operační paměť (RAM)", description: "Rychlá paměť pro právě běžící programy a data. Po vypnutí napájení její obsah zmizí. Dva moduly umožňují dvoukanálový režim s vyšším průtokem dat." },
      slot: { name: "Slot PCI Express", description: "Rychlé rozhraní pro rozšiřující karty, nejčastěji grafickou kartu." },
      "graficka-karta": { name: "Grafická karta (GPU)", description: "Má vlastní procesor a paměť a počítá obraz. Díky mnoha jednoduchým jádrům se hodí i na paralelní výpočty. Má vlastní chlazení." },
      ssd: { name: "SSD disk M.2", description: "Úložiště s flash pamětí bez pohyblivých částí. Je mnohem rychlejší než klasický pevný disk a zachovává data i bez napájení." },
    },
  },
  srdce: {
    title: "Lidské srdce (zjednodušené)",
    subtitle: "Čtyři dutiny a hlavní cévy",
    summary:
      "Srdce je svalová pumpa. Pravá polovina posílá odkysličenou krev do plic (malý oběh), levá polovina okysličenou krev do celého těla (velký oběh). Model ukazuje tep s frekvencí 72 za minutu: nejdřív se stáhnou předsíně, potom komory.",
    accuracy:
      "Anatomie je výrazně zjednodušená. Dutiny jsou elipsoidy, cévy jsou jednoduché trubice, chlopně jsou naznačeny disky a chybí věnčité tepny, ouška předsíní a převodní systém. Model slouží k výuce a nenahrazuje lékařský atlas. Modrá znamená odkysličenou a červená okysličenou krev (běžná konvence).",
    parts: {
      "prava-sin": { name: "Pravá síň", description: "Přijímá odkysličenou krev z těla horní a dolní dutou žilou a posílá ji do pravé komory." },
      "prava-komora": { name: "Pravá komora", description: "Vypuzuje odkysličenou krev plicní tepnou do plic. Stěna je tenčí než vlevo, protože plicní oběh klade menší odpor." },
      "leva-sin": { name: "Levá síň", description: "Přijímá okysličenou krev z plic plicními žilami a posílá ji do levé komory." },
      "leva-komora": { name: "Levá komora", description: "Má nejsilnější svalovou stěnu. Vypuzuje okysličenou krev aortou do velkého oběhu." },
      prepazka: { name: "Mezikomorová přepážka", description: "Svalová stěna, která odděluje pravou a levou komoru, aby se okysličená a odkysličená krev nemísila." },
      aorta: { name: "Aorta (srdečnice)", description: "Největší tepna těla. Odvádí okysličenou krev z levé komory a větví se do celého těla." },
      "plicni-tepna": { name: "Plicní tepna", description: "Vede odkysličenou krev z pravé komory do plic. Je to výjimka: tepna, která nese odkysličenou krev." },
      "horni-dute-zila": { name: "Horní dutá žíla", description: "Přivádí odkysličenou krev z horní poloviny těla do pravé síně." },
      "plicni-zily": { name: "Plicní žíly", description: "Přivádějí okysličenou krev z plic do levé síně. Jsou to žíly, které nesou okysličenou krev." },
      chlopne: { name: "Cípaté chlopně", description: "Brání zpětnému toku krve z komor do síní: vpravo trojcípá, vlevo dvojcípá (mitrální) chlopeň. Poloměsíčité chlopně na výtocích zde nejsou zobrazeny." },
    },
  },
  elektronika: {
    title: "Elektronické součástky",
    subtitle: "Základní prvky obvodů",
    summary:
      "Základní součástky, ze kterých se skládají elektronické obvody: rezistor, kondenzátor, dioda, LED, tranzistor, cívka, integrovaný obvod a zdroj. LED v modelu bliká.",
    accuracy:
      "Součástky jsou nakresleny schematicky a pole není zapojeno do funkčního obvodu. Vývody pouzder jsou zjednodušené. Pásky rezistoru odpovídají hodnotě 4,7 kΩ (žlutá, fialová, červená) s tolerancí 5 % (zlatá).",
    parts: {
      deska: { name: "Nepájivé pole", description: "Deska s otvory pro zasouvání součástek bez pájení. Řady otvorů jsou uvnitř propojené, proto se hodí na zkoušení zapojení." },
      rezistor: { name: "Rezistor", description: "Omezuje proud. Podle Ohmova zákona platí U = R·I. Barevné pásky udávají odpor: tady 4,7 kΩ ± 5 %." },
      kondenzator: { name: "Elektrolytický kondenzátor", description: "Ukládá elektrický náboj a vyhlazuje napětí. Elektrolytický má polaritu: pruh na pouzdru značí záporný vývod." },
      led: { name: "LED dioda", description: "Svítí, když jí prochází proud v propustném směru. Potřebuje předřadný rezistor, aby ji proud nezničil. Delší vývod je anoda." },
      tranzistor: { name: "Tranzistor", description: "Spínač nebo zesilovač řízený malým proudem nebo napětím. Má tři vývody: báze, kolektor a emitor (u unipolárního hradlo, kolektor, emitor či gate, drain, source)." },
      dioda: { name: "Dioda", description: "Propouští proud jen jedním směrem, od anody ke katodě. Pruh na pouzdru značí katodu." },
      civka: { name: "Cívka", description: "Vodič navinutý do závitů. Při průchodu proudu vytváří magnetické pole a brání rychlým změnám proudu (indukčnost)." },
      "integrovany-obvod": { name: "Integrovaný obvod", description: "Pouzdro DIP s tisíci až miliardami tranzistorů na jednom čipu. Důlek nebo tečka označuje vývod číslo 1." },
      baterie: { name: "Baterie 9 V", description: "Zdroj stejnosměrného napětí. Vyrábí elektrickou energii chemickou reakcí. Dva vývody nahoře jsou plus a mínus." },
    },
  },
  sopka: {
    title: "Sopka a vrstvy Země",
    subtitle: "Řez stratovulkánem",
    summary:
      "Stratovulkán roste ze střídajících se vrstev lávy a sopečného popela. Magma stoupá z magmatického krbu sopouchem ke kráteru. Pod ním vidíš schematické vrstvy zemské kůry.",
    accuracy:
      "Schematické a nikoli v měřítku: zemská kůra je pod pevninami tlustá zhruba 30 až 70 km, tady jsou vrstvy jen několik jednotek. Vrchní plášť není tekutý, jen se místy taví. Doporučujeme zapnout řez, ve kterém uvidíš dovnitř.",
    parts: {
      plast: { name: "Svrchní plášť", description: "Hornina nad jádrem, převážně pevná, ale tvárná. Magma vzniká jejím částečným tavením, například při poklesu tlaku nebo přidání vody." },
      "spodni-kura": { name: "Spodní kůra", description: "Hustší a teplejší část zemské kůry, převážně z hornin bohatých na železo a hořčík." },
      horniny: { name: "Horniny kůry", description: "Magmatické a přeměněné horniny, třeba žula nebo rula, které tvoří většinu kůry." },
      usazeniny: { name: "Usazené horniny", description: "Pískovce, jílovce a vápence vzniklé usazením materiálu. Často obsahují zkameněliny." },
      "pudni-vrstva": { name: "Půda", description: "Tenká svrchní vrstva z rozvětrané horniny a organických zbytků. Je základem pro rostliny." },
      kuzel: { name: "Sopečný kužel", description: "Stratovulkán se skládá z vrstev ztuhlé lávy a popela, které se při erupcích střídají. Proto jsou svahy tvarovaného profilu." },
      "magmaticke-ohnisko": { name: "Magmatické ohnisko", description: "Zásobárna magmatu v kůře několik kilometrů pod povrchem. Při tlaku plynů se magma tlačí vzhůru." },
      sopouch: { name: "Sopouch", description: "Kanál, kterým magma stoupá z ohniska ke kráteru." },
      zila: { name: "Boční žíla", description: "Magma, které pronikne do trhliny v hornině a ztuhne. Může napájet vedlejší kráter." },
      krater: { name: "Kráter", description: "Prohlubeň na vrcholu, kudy se vyvrhuje láva, popel a plyny." },
      lava: { name: "Lávový proud", description: "Roztavená hornina, která vytekla na povrch. Teplota bývá kolem 700 až 1200 °C." },
      popel: { name: "Sopečný oblak", description: "Popel a plyny vynesené do atmosféry. Může se šířit stovky kilometrů a ohrožovat letecký provoz." },
    },
  },
  katedrala: {
    title: "Gotická katedrála",
    subtitle: "Stavební soustava gotiky",
    summary:
      "Gotika (12.–15. století) umožnila vyšší stavby a větší okna díky lomenému oblouku, žebrové klenbě a opěrnému systému. Zatímco klenba tlačí do stran, pilíře a opěrné oblouky tento tlak převádějí mimo stěny.",
    accuracy:
      "Obecný model, nevychází z jedné konkrétní stavby (například Chartres, Notre-Dame nebo svatý Vít v Praze mají jiné poměry). Počty polí a věží jsou zjednodušené. Doporučujeme zapnout řez a podívat se na klenbu zevnitř.",
    parts: {
      "hlavni-lod": { name: "Hlavní loď", description: "Střední, nejvyšší a nejširší prostor kostela. Dlouhé stěny nesou klenbu a v horní části okna." },
      "bocni-lode": { name: "Boční lodě", description: "Nižší lodě po stranách hlavní lodi. Jejich střechy zachycují boční sílu z opěrných oblouků." },
      "pricna-lod": { name: "Příčná loď (transept)", description: "Křížící se prostor, který dává půdorysu tvar kříže." },
      apsida: { name: "Apsida", description: "Půlkruhový závěr kněžiště na východním konci, kde stál hlavní oltář." },
      strecha: { name: "Střecha", description: "Strmá sedlová střecha odvádí vodu a sníh. Nad klenbou bývala dřevěná konstrukce krovu." },
      veze: { name: "Věže", description: "Západní průčelí často nese dvě věže zakončené jehlanem. Zvony v nich svolávaly věřící a tvořily dominantu města." },
      vitraje: { name: "Vitráže a růžice", description: "Okna ze skleněných kousků spojených olovem, často s příběhy z Bible. Kruhové okno nad portálem se nazývá růžice." },
      portal: { name: "Portál", description: "Slavnostní vstup do kostela s lomeným obloukem. Ostění bývalo bohatě zdobeno sochami." },
      pilire: { name: "Opěrné pilíře", description: "Masivní svislé podpěry, které nesou sílu z opěrných oblouků dolů do základů." },
      "opernymi-oblouky": { name: "Opěrné oblouky", description: "Oblouky nad bočními loděmi přenášejí boční tlak klenby hlavní lodi na pilíře. Díky nim mohly být stěny tenké a okna velká." },
      klenba: { name: "Křížová žebrová klenba", description: "Klenba se zesilujícími žebry. Žebra převádějí tíhu do bodových podpor, takže zbytek stěn může být odlehčený." },
      podlaha: { name: "Podlaha", description: "Základní deska modelu. Skutečné katedrály stojí na hlubokých základech a podlahy bývaly dlážděné kamenem." },
    },
  },
};
