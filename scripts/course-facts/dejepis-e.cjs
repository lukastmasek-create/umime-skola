// Dějepis: české dějiny 20. století a přehledové kurzy.
"use strict";
const { compose } = require("./_compose.cjs");
const G = require("./_gen.cjs");

const B = {};

B["dej-9-vznik-csr"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["28. říjen 1918", "vznik Československa"],
    ["Tomáš Garrigue Masaryk", "první československý prezident"],
    ["Edvard Beneš", "druhý československý prezident"],
    ["Milan Rastislav Štefánik", "slovenský politik a generál"],
    ["zahraniční odboj", "odboj vedený Masarykem"],
    ["československé legie", "vojáci bojující v zahraničí"],
    ["Washingtonská deklarace", "prohlášení o vzniku státu"],
    ["Pittsburghská dohoda", "dohoda Čechů a Slováků"],
    ["Martinská deklarace", "slovenská deklarace o společném státu"],
    ["mnichovská dohoda", "dohoda o odstoupení pohraničí"],
  ], 0),
  ...G.records([
    ["28. říjen 1918", "vznik Československa"], ["Masaryk", "první prezident"],
    ["Beneš", "druhý prezident"], ["Štefánik", "generál a politik"],
  ], 0),
], { avoid, seed: 3901 });

B["dej-9-mezivalecne-csr"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["první republika", "období 1918–1938"],
    ["Masaryk", "prezident první republiky"],
    ["Beneš", "prezident od roku 1935"],
    ["politická demokracie", "uspořádání první republiky"],
    ["hospodářská krize", "krize po roce 1929"],
    ["Mnichov", "dohoda z roku 1938"],
    ["1938", "rok mnichovské dohody"],
    ["sudety", "pohraničí odstoupené Německu"],
    ["agrární strana", "nejsilnější politická strana"],
    ["Bratislava", "město, kde se rozhodovalo o Slovensku"],
  ], 0),
  ...G.records([
    ["Masaryk", "první prezident"], ["1938", "mnichovská dohoda"],
    ["první republika", "období 1918–1938"], ["hospodářská krize", "krize od roku 1929"],
  ], 0),
], { avoid, seed: 3911 });

B["dej-9-druha-svetova-valka"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["1939–1945", "období druhé světové války"],
    ["1. září 1939", "napadení Polska"],
    ["Adolf Hitler", "vůdce nacistického Německa"],
    ["Mnichov", "dohoda, která předcházela válce"],
    ["protektorát", "útvar na našem území od 1939"],
    ["15. březen 1939", "obsazení Čech a Moravy"],
    ["heydrichiáda", "teror po atentátu na Heydricha"],
    ["atentát na Heydricha", "akce Anthropoid"],
    ["8. květen 1945", "konec války v Evropě"],
    ["Slovenské národní povstání", "povstání roku 1944"],
  ], 0),
  ...G.records([
    ["1939–1945", "druhá světová válka"], ["1. září 1939", "napadení Polska"],
    ["8. květen 1945", "konec války v Evropě"], ["protektorát", "útvar od roku 1939"],
  ], 0),
], { avoid, seed: 3921 });

B["dej-9-holocaust"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["holocaust", "vyvražďování Židů nacisty"],
    ["koncentrační tábor", "místo hromadného věznění"],
    ["Osvětim", "největší nacistický tábor"],
    ["Terezín", "český tábor a ghetto"],
    ["ghetto", "uzavřená čtvrť pro Židy"],
    ["norimberské zákony", "zákony zbavující Židy práv"],
    ["konečné řešení", "nacistický plán na vyvraždění Židů"],
    ["Antonín Kalina", "zachránce židovských dětí"],
    ["Milena Jesenská", "novinářka a odbojářka"],
    ["transport", "transport Židů do táborů"],
  ], 0),
  ...G.records([
    ["Osvětim", "největší nacistický tábor"], ["Terezín", "český koncentrační tábor"],
    ["holocaust", "vyvražďování Židů"], ["norimberské zákony", "zákony proti Židům"],
  ], 0),
], { avoid, seed: 3931 });

B["dej-9-studena-valka"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["studená válka", "soupeření USA a SSSR po roce 1945"],
    ["železná opona", "rozdělení Evropy po válce"],
    ["Berlínská zeď", "zeď rozdělující Berlín"],
    ["1961", "rok postavení Berlínské zdi"],
    ["karibská krize", "krize roku 1962"],
    ["NATO", "západní vojenský pakt"],
    ["Varšavská smlouva", "východní vojenský pakt"],
    ["závody ve zbrojení", "soupeření ve zbrojení"],
    ["kosmický závod", "soupeření o vesmír"],
    ["Gagarin", "první člověk ve vesmíru"],
  ], 0),
  ...G.records([
    ["1945", "konec války a počátek studené války"], ["1961", "Berlínská zeď"],
    ["NATO", "západní vojenský pakt"], ["Gagarin", "první člověk ve vesmíru"],
  ], 0),
], { avoid, seed: 3941 });

B["dej-9-komunismus-v-csr"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["1948", "únorový převrat v Československu"],
    ["25. únor 1948", "den komunistického převratu"],
    ["KSČ", "Komunistická strana Československa"],
    ["Klement Gottwald", "první komunistický prezident"],
    ["procesy", "politické soudní procesy 50. let"],
    ["kolektivizace", "zestátnění zemědělství"],
    ["Pražské jaro", "reformní hnutí roku 1968"],
    ["1968", "rok sovětské invaze"],
    ["normalizace", "období po roce 1968"],
    ["Charta 77", "iniciativa za lidská práva"],
  ], 0),
  ...G.records([
    ["1948", "komunistický převrat"], ["1968", "sovětská invaze"],
    ["Gottwald", "první komunistický prezident"], ["Pražské jaro", "reformy roku 1968"],
  ], 0),
], { avoid, seed: 3951 });

B["dej-9-sametova-revoluce-a-dnes"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["17. listopad 1989", "počátek sametové revoluce"],
    ["sametová revoluce", "nenásilný převrat roku 1989"],
    ["Václav Havel", "první polistopadový prezident"],
    ["1. leden 1993", "vznik samostatné České republiky"],
    ["1. leden 1993 (rozdělení)", "zánik Československa"],
    ["Václav Klaus", "premiér a později prezident"],
    ["NATO", "členství od roku 1999"],
    ["Evropská unie", "členství od roku 2004"],
    ["2004", "vstup do EU"],
    ["cestovní svoboda", "získaná po roce 1989"],
  ], 0),
  ...G.records([
    ["1989", "sametová revoluce"], ["1993", "vznik České republiky"],
    ["2004", "vstup do EU"], ["Havel", "první polistopadový prezident"],
  ], 0),
], { avoid, seed: 3961 });

B["dej-nase-historie-vlastiveda"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["Praha", "hlavní město České republiky"],
    ["Přemyslovci", "první česká dynastie"],
    ["Svatý Václav", "patron české země"],
    ["Karel IV.", "nejvýznamnější český král"],
    ["Jan Hus", "reformátor církve"],
    ["Bílá hora", "bitva roku 1620"],
    ["28. říjen 1918", "vznik Československa"],
    ["17. listopad 1989", "sametová revoluce"],
    ["prezident", "hlava státu"],
    ["státní znak", "symbol České republiky"],
  ], 0),
  ...G.records([
    ["Praha", "hlavní město"], ["Přemyslovci", "první česká dynastie"],
    ["28. říjen 1918", "vznik Československa"], ["Karel IV.", "král a císař"],
  ], 0),
], { avoid, seed: 3971 });

B["dej-p-letopocty-cesko"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["863", "příchod Cyrila a Metoděje"],
    ["1348", "založení pražské univerzity"],
    ["1415", "upálení Jana Husa"],
    ["1620", "bitva na Bílé hoře"],
    ["1918", "vznik Československa"],
    ["1939", "obsazení Československa"],
    ["1945", "konec druhé světové války"],
    ["1948", "komunistický převrat"],
    ["1968", "sovětská invaze"],
    ["1989", "sametová revoluce"],
  ], 0),
  ...G.records([
    ["1918", "vznik Československa"], ["1989", "sametová revoluce"],
    ["1620", "bitva na Bílé hoře"], ["1348", "založení univerzity"],
  ], 0),
], { avoid, seed: 3981 });

B["dej-p-letopocty-svet"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["776 př. n. l.", "první olympijské hry"],
    ["1492", "objevení Ameriky"],
    ["1789", "začátek francouzské revoluce"],
    ["1815", "bitva u Waterloo"],
    ["1914", "začátek první světové války"],
    ["1939", "začátek druhé světové války"],
    ["1945", "konec druhé světové války"],
    ["1969", "přistání na Měsíci"],
    ["1989", "pád Berlínské zdi"],
    ["2001", "útoky na USA"],
  ], 0),
  ...G.records([
    ["1492", "objevení Ameriky"], ["1945", "konec druhé světové války"],
    ["1789", "francouzská revoluce"], ["1969", "přistání na Měsíci"],
  ], 0),
], { avoid, seed: 3991 });

B["dej-p-osobnosti-cesko"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["Karel IV.", "český král a římský císař"],
    ["Jan Hus", "kněz a reformátor"],
    ["Jan Amos Komenský", "učitel národů"],
    ["Marie Terezie", "panovnice a reformátorka"],
    ["František Palacký", "historik a politik"],
    ["Tomáš Garrigue Masaryk", "první československý prezident"],
    ["Václav Havel", "disident a prezident"],
    ["Karel Čapek", "spisovatel, autor R.U.R."],
    ["Bedřich Smetana", "skladatel"],
    ["Antonín Dvořák", "skladatel"],
  ], 0),
  ...G.records([
    ["Komenský", "učitel národů"], ["Masaryk", "první prezident"],
    ["Havel", "disident a prezident"], ["Karel IV.", "král a císař"],
  ], 0),
], { avoid, seed: 4001 });

B["dej-p-osobnosti-svet"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["Kryštof Kolumbus", "objevitel Ameriky"],
    ["Leonardo da Vinci", "univerzální umělec"],
    ["Napoleon", "francouzský císař"],
    ["George Washington", "první prezident USA"],
    ["Charles Darwin", "autor evoluční teorie"],
    ["Albert Einstein", "fyzik, autor teorie relativity"],
    ["Marie Curie-Skłodowska", "objevitelka radia"],
    ["Winston Churchill", "britský premiér za války"],
    ["Martin Luther King", "bojovník za práva černošského obyvatelstva"],
    ["Gándhí", "vůdce indického odporu"],
  ], 0),
  ...G.records([
    ["Kolumbus", "objevitel Ameriky"], ["Napoleon", "francouzský císař"],
    ["Einstein", "autor teorie relativity"], ["Darwin", "autor evoluční teorie"],
  ], 0),
], { avoid, seed: 4011 });

B["dej-p-stredovek-pojmy"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["středověk", "období mezi starověkem a novověkem"],
    ["feudalismus", "uspořádání středověké společnosti"],
    ["hrad", "sídlo šlechty"],
    ["gotika", "stavební sloh 12.–15. století"],
    ["románský sloh", "stavební sloh 11.–12. století"],
    ["poddaný", "rolník závislý na šlechtě"],
    ["rytíř", "válečník na koni"],
    ["cech", "sdružení řemeslníků"],
    ["kronika", "záznam dějin"],
    ["klášter", "sídlo mnichů"],
  ], 0),
  ...G.concepts([
    ["gotika", "lomený oblouk a žebra"], ["románské stavby", "silné zdi a malá okna"],
    ["feudalismus", "půda jako základ moci"], ["cech", "sdružení řemeslníků"],
  ], 0),
], { avoid, seed: 4021 });

B["dej-2-vynalezy"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["kolo", "nejstarší dopravní vynález"],
    ["písmo", "vynález ukončující pravěk"],
    ["knihtisk", "vynález Gutenberga"],
    ["parní stroj", "vynález průmyslové revoluce"],
    ["žárovka", "vynález Thomase Edisona"],
    ["telegraf", "vynález pro rychlé zprávy"],
    ["telefon", "vynález Alexandra Bella"],
    ["letadlo", "vynález bratří Wrightů"],
    ["penicilin", "objev Alexandra Fleminga"],
    ["internet", "celosvětová počítačová síť"],
  ], 0),
  ...G.records([
    ["knihtisk", "vynález Gutenberga"], ["žárovka", "vynález Edisona"],
    ["penicilin", "objev Fleminga"], ["letadlo", "vynález bratří Wrightů"],
  ], 0),
], { avoid, seed: 4031 });

B["dej-2-hrady-zamky"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["hrad", "opevněné sídlo šlechty"],
    ["zámek", "reprezentativní sídlo šlechty"],
    ["Karlštejn", "hrad Karla IV."],
    ["Pražský hrad", "sídlo českých králů"],
    ["Hluboká", "zámek v jižních Čechách"],
    ["hradní věž", "obranná a pozorovací věž"],
    ["příkop", "ochranný vodní příkop"],
    ["padací most", "most zvedaný při obraně"],
    ["rytíř", "obránce hradu"],
    ["kašna", "zdroj vody na nádvoří"],
  ], 0),
  ...G.records([
    ["Karlštejn", "hrad Karla IV."], ["Pražský hrad", "sídlo českých králů"],
    ["Hluboká", "jihočeský zámek"], ["příkop", "vodní ochrana hradu"],
  ], 0),
], { avoid, seed: 4041 });

B["dej-2-rytiri"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["rytíř", "válečník na koni"],
    ["rytířská zbroj", "ochranné vybavení rytíře"],
    ["meč", "hlavní zbraň rytíře"],
    ["turnaj", "rytířská soutěž"],
    ["erb", "rodový znak rytíře"],
    ["panoš", "pomocník rytíře"],
    ["pasování", "obřad přijetí mezi rytíře"],
    ["hrad", "sídlo rytíře"],
    ["kopiník", "rytíř s kopím"],
    ["rytířské ctnosti", "čest a věrnost"],
  ], 0),
  ...G.records([
    ["turnaj", "rytířská soutěž"], ["erb", "rodový znak"],
    ["panoš", "pomocník rytíře"], ["pasování", "obřad přijetí mezi rytíře"],
  ], 0),
], { avoid, seed: 4051 });

B["dej-2-osobnosti"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["Jan Hus", "reformátor církve"],
    ["Karel IV.", "český král a císař"],
    ["Jan Amos Komenský", "učitel národů"],
    ["Marie Terezie", "panovnice, zavedla školní docházku"],
    ["Svatý Václav", "patron české země"],
    ["Přemysl Otakar II.", "král, zakladatel měst"],
    ["František Palacký", "historik a politik"],
    ["Tomáš Garrigue Masaryk", "první prezident"],
    ["Václav Havel", "prezident po roce 1989"],
    ["Božena Němcová", "spisovatelka, autorka Babičky"],
  ], 0),
  ...G.records([
    ["Komenský", "učitel národů"], ["Palacký", "historik"],
    ["Němcová", "autorka Babičky"], ["Masaryk", "první prezident"],
  ], 0),
], { avoid, seed: 4061 });

B["dej-1-minulost-pritomnost"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["minulost", "co se už stalo"],
    ["přítomnost", "co se děje teď"],
    ["budoucnost", "co teprve nastane"],
    ["historie", "věda o minulosti"],
    ["letopočet", "počítání let"],
    ["století", "sto let"],
    ["pramen", "zdroj o minulosti"],
    ["památka", "věc připomínající minulost"],
    ["kronika", "kniha o minulosti"],
    ["muzeum", "místo uchování památek"],
  ], 0),
  ...G.records([
    ["historie", "věda o minulosti"], ["muzeum", "místo uchování památek"],
    ["kronika", "kniha o minulosti"], ["pramen", "zdroj informací o minulosti"],
  ], 0),
], { avoid, seed: 4071 });

B["dej-1-rodina-predkove"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["rodokmen", "schéma předků rodiny"],
    ["předek", "člen rodiny z minulosti"],
    ["potomek", "člen rodiny v budoucnosti"],
    ["babička", "matka rodiče"],
    ["dědeček", "otec rodiče"],
    ["sourozenec", "bratr nebo sestra"],
    ["rodina", "základní společenství lidí"],
    ["tradice", "zvyk předávaný v rodině"],
    ["fotografie", "památka na předky"],
    ["vzpomínka", "paměť na minulost"],
  ], 0),
  ...G.records([
    ["rodokmen", "schéma předků"], ["pradědeček", "otec dědečka"],
    ["tradice", "zvyk předávaný v rodině"], ["potomek", "člen rodiny v budoucnosti"],
  ], 0),
], { avoid, seed: 4081 });

B["dej-1-svatky-tradice"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["Vánoce", "svátky v prosinci"],
    ["Velikonoce", "svátky na jaře"],
    ["Štědrý den", "24. prosince"],
    ["1. leden", "Nový rok"],
    ["28. říjen", "vznik Československa"],
    ["1. květen", "Svátek práce"],
    ["Svátek svatého Mikuláše", "6. prosince"],
    ["Dušičky", "2. listopadu"],
    ["Vánoční stromeček", "tradice Vánoc"],
    ["kraslice", "zdobené velikonoční vejce"],
  ], 0),
  ...G.records([
    ["Vánoce", "prosincové svátky"], ["Velikonoce", "jarní svátky"],
    ["28. říjen", "státní svátek"], ["kraslice", "zdobené vejce"],
  ], 0),
], { avoid, seed: 4091 });

B["dej-1-stare-veci"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["muzeum", "místo vystavení starých věcí"],
    ["stará fotografie", "doklad o minulosti"],
    ["historická budova", "stavba z minulosti"],
    ["památka", "věc připomínající minulost"],
    ["exponát", "vystavený předmět"],
    ["sbírka", "soubor zajímavých předmětů"],
    ["antikvariát", "obchod se starými věcmi"],
    ["restaurování", "obnova staré věci"],
    ["depozitář", "sklad muzejních předmětů"],
    ["kronika", "kniha o minulosti"],
  ], 0),
  ...G.records([
    ["exponát", "vystavený předmět"], ["restaurování", "obnova staré věci"],
    ["muzeum", "místo vystavení starých věcí"], ["depozitář", "sklad muzejních předmětů"],
  ], 0),
], { avoid, seed: 4101 });

B["dej-1-pamatky-v-okoli"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["památka", "stavba nebo věc z minulosti"],
    ["kaplička", "malá církevní stavba"],
    ["kostel", "církevní stavba pro bohoslužby"],
    ["hrad", "středověké opevněné sídlo"],
    ["zámek", "šlechtické sídlo"],
    ["socha", "umělecké zobrazení postavy"],
    ["muzeum", "místo vystavení památek"],
    ["Boží muka", "drobná stavba u cesty"],
    ["roubenka", "dřevěný lidový dům"],
    ["turistická známka", "památka na výlet"],
  ], 0),
  ...G.records([
    ["kaplička", "malá církevní stavba"], ["roubenka", "dřevěný lidový dům"],
    ["Boží muka", "drobná stavba u cesty"], ["muzeum", "místo vystavení památek"],
  ], 0),
], { avoid, seed: 4111 });

B["dej-1-kalendar-rok"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["kalendář", "přehled dnů v roce"],
    ["rok", "dvanáct měsíců"],
    ["měsíc", "část roku"],
    ["týden", "sedm dní"],
    ["přestupný rok", "rok s 366 dny"],
    ["jaro", "roční období po zimě"],
    ["léto", "nejteplejší roční období"],
    ["podzim", "roční období po létě"],
    ["zima", "nejchladnější roční období"],
    ["století", "sto let"],
  ], 0),
  ...G.records([
    ["týden", "sedm dní"], ["přestupný rok", "rok s 366 dny"],
    ["měsíc", "část roku"], ["století", "sto let"],
  ], 0),
], { avoid, seed: 4121 });

B["dej-1-skola-driv"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["jednotřídka", "škola s více ročníky v jedné třídě"],
    ["tabule", "místo psaní ve škole"],
    ["břidlicová tabulka", "psací pomůcka dřívějších škol"],
    ["kála", "trest v dřívější škole"],
    ["povinná školní docházka", "zavedena Marií Terezií"],
    ["1774", "rok zavedení povinné docházky"],
    ["učitel", "vedoucí výuky"],
    ["školní brašna", "pomůcka pro nošení věcí"],
    ["vysvědčení", "doklad o výsledcích"],
    ["písanka", "sešit na psaní"],
  ], 0),
  ...G.records([
    ["1774", "zavedení školní docházky"], ["jednotřídka", "škola s více ročníky"],
    ["břidlicová tabulka", "stará psací pomůcka"], ["povinná školní docházka", "zavedena Marií Terezií"],
  ], 0),
], { avoid, seed: 4131 });

B["dej-2-statni-svatky"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["1. leden", "Den obnovy samostatného českého státu"],
    ["1. květen", "Svátek práce"],
    ["8. květen", "Den vítězství"],
    ["5. červenec", "Den slovanských věrozvěstů Cyrila a Metoděje"],
    ["6. červenec", "Den upálení mistra Jana Husa"],
    ["28. září", "Den české státnosti"],
    ["28. říjen", "Den vzniku samostatného československého státu"],
    ["17. listopad", "Den boje za svobodu a demokracii"],
    ["24. prosinec", "Štědrý den"],
    ["státní svátek", "den pracovního klidu daný zákonem"],
  ], 0),
  ...G.records([
    ["28. říjen", "den vzniku Československa"], ["17. listopad", "den boje za svobodu"],
    ["6. červenec", "den upálení Jana Husa"], ["28. září", "den české státnosti"],
  ], 0),
], { avoid, seed: 4141 });

module.exports = B;
