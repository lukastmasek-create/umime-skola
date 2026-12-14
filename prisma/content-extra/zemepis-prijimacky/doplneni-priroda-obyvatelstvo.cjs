// Doplňky pro zemepis-prijimacky: podnebí a přírodní jevy, obyvatelstvo
// a hospodářství. Kurzy mají hodně šablonovitých definic, chybí jim jevy
// a souvislosti, na které se u přijímaček ptají.
module.exports = { extra: {
  // ---------------- Podnebí a přírodní jevy ----------------
  "zem-p-priroda": [
    [1,"Kolik zeměpisných pásů dostaneš, rozdělíš-li povrch Země oběma obratníky a oběma polárními kruhy?","pět",["tři","sedm","dva"],"Vznikne jeden tropický pás, dva mírné a dva polární pásy. Při podrobnějším členění podnebí se mohou používat i jiné počty."],
    [1,"Jak označujeme aktuální teplotu, oblačnost, vítr a další stav ovzduší v určitém místě a čase?","počasí",["podnebí","roční období","podnebný pás"],"Počasí se může změnit i během hodiny. Dlouhodobé poměry v daném místě popisuje podnebí."],
    [2,"Co je podnebí?","dlouhodobý průběh počasí včetně obvyklých hodnot a výkyvů",["dnešní počasí","roční období","vítr"],"Podnebí neboli klima posuzujeme z dlouhodobých údajů. Patří sem například průměrné teploty, jejich změny během roku i četnost sucha."],
    [2,"Jak změříš teplotu vzduchu tak, aby výsledek nezkreslovalo přímé sluneční záření?","teploměrem ve stínu na větraném místě",["teploměrem na slunci","barometrem","vlhkoměrem"],"Na přímém slunci se může ohřívat i samotný teploměr. Proto ho před slunečním zářením chráníme, ale necháme kolem něj proudit vzduch."],
    [3,"Co je zemětřesení?","otřesy zemské kůry",["povodeň","vichřice","sopečný popel"],"Zemětřesení je chvění zemského povrchu při náhlém uvolnění energie, nejčastěji při pohybu hornin na zlomu."],
    [3,"Co nazýváme lávou?","roztavenou horninu, která vystoupila na zemský povrch",["led","popel","písek"],"Magma je roztavená hornina pod zemí. Jakmile se dostane na povrch, nazýváme ji lávou."],
    [4,"Co je epicentrum zemětřesení?","místo na povrchu nad ohniskem",["střed Země","vrchol sopky","dno oceánu"],"Ohnisko neboli hypocentrum je místo vzniku otřesů v hloubce. Epicentrum je bod na zemském povrchu přímo nad ním."],
    [4,"Který děj může vyvolat tsunami tím, že náhle vyzdvihne nebo sníží rozsáhlou část mořského dna?","silné podmořské zemětřesení",["pravidelný příliv","běžný pobřežní vánek","pomalé vypařování vody"],"Náhlá svislá změna polohy dna může uvést do pohybu celý vodní sloupec. Ne každé podmořské zemětřesení proto způsobí tsunami."],
    [5,"Co vystihuje skleníkový efekt?","oteplování povrchu a spodní atmosféry vlivem skleníkových plynů",["ochlazování planety","ozonová díra","kyselý déšť"],"Skleníkové plyny pohlcují a znovu vyzařují část tepelného záření Země, také zpět k povrchu. Přirozený skleníkový efekt pomáhá udržet Zemi teplou."],
    [5,"Co označuje jev El Niño?","občasné nezvyklé oteplení povrchových vod ve středním a východním rovníkovém Pacifiku",["vítr v Evropě","sopka v Chile","poušť v Africe"],"El Niño je teplá fáze změn oceánu a atmosféry v tropickém Pacifiku. Není to stálý teplý proud a může ovlivnit počasí i daleko odtud."],
    [5,"Co znamená označení smog?","výrazné znečištění přízemního ovzduší",["mlha nad polem","déšť","kroupy"],"Smog vzniká, když se v ovzduší nahromadí znečišťující látky nebo v něm vzniknou jejich přeměnou. Nemusí být jen nad městem."],
    [4,"Z místa v Česku pozorujeme během dne zdánlivý pohyb Slunce po obloze a večer jeho západ. Který pohyb Země to vysvětluje?","otáčení Země kolem osy",["oběh Země kolem Slunce","sklon zemské osy","pohyb Měsíce"],"Země se otáčí od západu k východu. Proto se nám Slunce jeví, jako by během dne postupovalo opačným směrem."],
    [4,"Jak se nazývá přístroj na měření tlaku vzduchu?","barometr",["teploměr","srážkoměr","anemometr"],"Barometr měří tlak vzduchu, zatímco teploměr měří teplotu a anemometr rychlost větru."],
    [5,"Který plyn má největší objemový podíl v suchém vzduchu u zemského povrchu?","dusík",["kyslík","oxid uhličitý","vodík"],"Suchý vzduch tvoří přibližně ze 78 % dusík a z 21 % kyslík. Ostatní plyny dohromady zaujímají zhruba jedno procento."],
  ],

  // ---------------- Obyvatelstvo a hospodářství ----------------
  "zem-p-obyvatelstvo": [
    [1,"Který stát měl podle odhadů OSN pro rok 2024 nejvíce obyvatel na světě?","Indie",["Čína","USA","Indonésie"],"Indie měla podle OSN v roce 2024 více než 1,45 miliardy obyvatel. Druhá byla Čína."],
    [1,"Co v přepočtu na 1 000 obyvatel vyjadřuje hrubá míra porodnosti za rok?","počet živě narozených dětí",["počet zemřelých","počet obyvatel","počet sňatků"],"Porovnáváme počet živě narozených dětí se středním počtem obyvatel daného území. Hodnotu často udáváme v promile."],
    [2,"Který počet se v roční hrubé míře úmrtnosti přepočítává na 1 000 obyvatel?","počet zemřelých lidí",["počet narozených","počet obyvatel","počet migrantů"],"Počet zemřelých za rok se vztáhne ke střednímu počtu obyvatel. Výsledek přepočtený na tisíc obyvatel se uvádí v promile."],
    [2,"Co je sčítání lidu?","zjišťování počtu a složení obyvatel k určitému datu",["volba prezidenta","stavba města","měření teploty"],"Český statistický úřad při sčítání zjišťuje například také věkové složení obyvatel a údaje o bydlení."],
    [2,"Který kraj měl podle ČSÚ nejvíce obyvatel k 31. prosinci 2024?","Středočeský kraj",["Praha","Moravskoslezský kraj","Jihočeský kraj"],"Ve Středočeském kraji žilo přes 1,45 milionu lidí. To bylo více než v Praze, která je samostatným krajem."],
    [3,"Co je emigrace?","vystěhování ze země",["přistěhování do země","narození v cizině","cesta na dovolenou"],"Emigrace označuje odchod z určité země za účelem změny obvyklého pobytu. Dovolená v zahraničí emigrací není."],
    [3,"Co je imigrace?","přistěhování do země",["vystěhování ze země","narození doma","návrat z dovolené"],"Imigrace označuje příchod do země za účelem změny obvyklého pobytu. Stejný přesun znamená pro původní zemi emigraci."],
    [4,"Které skupině činností se při běžném dělení hospodářství na tři sektory říká prvovýroba?","zemědělství, lesnictví a rybolovu",["výrobě nábytku a stavbě domů","bankovnictví a pojišťovnictví","obchodu a dopravě"],"V primárním sektoru se produkty získávají přímo z přírody. Patří sem například pěstování plodin, péče o lesy a rybolov."],
    [4,"Co při běžném dělení hospodářství na tři sektory patří do sekundárního sektoru?","zpracovatelský průmysl a stavebnictví",["zemědělství","služby","obchod"],"Tento sektor zpracovává suroviny a vytváří výrobky i stavby. Příkladem je výroba nábytku ze dřeva."],
    [4,"Co je terciární sektor?","služby",["zemědělství","průmysl","těžba"],"Terciární sektor zahrnuje služby, například dopravu, obchod nebo bankovnictví."],
    [4,"Co vyjadřuje obecná míra nezaměstnanosti?","podíl nezaměstnaných na pracovní síle",["počet dětí","počet důchodců","počet firem"],"Pracovní sílu tvoří zaměstnaní a nezaměstnaní. Za nezaměstnané se zde počítají lidé bez práce, kteří ji aktivně hledají a jsou připraveni nastoupit."],
    [5,"Na kterém světadílu leží Jakarta, nejlidnatější město podle jednotného vymezení OSN pro rok 2025?","v Asii",["v Evropě","v Americe","v Africe"],"Jakarta leží na ostrově Jáva v jihovýchodní Asii. V tomto vymezení OSN měla v roce 2025 téměř 42 milionů obyvatel."],
    [5,"Co je městská aglomerace?","město s okolními sídly, která jsou s ním úzce propojená",["vesnice","samota","zahrada"],"Aglomerace často přesahuje správní hranici města. Okolní obce s ním spojuje například každodenní dojíždění do práce."],
    [5,"Co je populační exploze?","rychlý růst počtu obyvatel",["pokles porodnosti","stěhování do měst","stárnutí obyvatel"],"O populační explozi mluvíme při prudkém růstu počtu obyvatel, například když se narodí výrazně více lidí, než kolik jich umírá."],
    [5,"Co je HDP na obyvatele?","HDP vydělený počtem obyvatel",["celkový HDP","počet obyvatel","vývoz zboží"],"HDP na obyvatele je průměr. Umožňuje srovnání různě lidnatých zemí, ale neříká, jak je mezi lidmi rozdělen skutečný příjem."],
  ],
} };
