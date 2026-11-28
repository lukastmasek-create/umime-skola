// Dějepis: 19. století ve světě a 20. století.
"use strict";
const { compose } = require("./_compose.cjs");
const G = require("./_gen.cjs");

const B = {};

B["dej-8-revoluce-1848"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["1848", "rok revolucí v Evropě"],
    ["Metternich", "rakouský kancléř svržený roku 1848"],
    ["Slovanský sjezd", "sjezd v Praze v červnu 1848"],
    ["Svatováclavské shromáždění", "shromáždění na Václavském náměstí"],
    ["ústava", "dokument o právech občanů"],
    ["parlament", "zastupitelský sbor"],
    ["zrušení poddanství", "reforma roku 1848"],
    ["barikáda", "pouliční překážka z revoluce"],
    ["národní garda", "ozbrojené sbory měšťanů"],
    ["Palacký", "politik, který odmítl Frankfurt"],
  ], 0),
  ...G.records([
    ["1848", "rok revolucí"], ["Metternich", "svržený rakouský kancléř"],
    ["zrušení poddanství", "reforma z roku 1848"], ["Slovanský sjezd", "sjezd v Praze 1848"],
  ], 0),
], { avoid, seed: 3801 });

B["dej-8-rakousko-uhersko"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["1867", "rok rakousko-uherského vyrovnání"],
    ["Rakousko-Uhersko", "dvojstátí vzniklé roku 1867"],
    ["František Josef I.", "císař rakousko-uherské monarchie"],
    ["dualismus", "uspořádání dvou států"],
    ["Budapešť", "hlavní město Uherska"],
    ["Vídeň", "hlavní město Rakouska"],
    ["ministr", "člen vlády monarchie"],
    ["národnostní otázka", "problém menšin v monarchii"],
    ["Sarajeva", "místo atentátu na následníka"],
    ["1914", "rok sarajevského atentátu"],
  ], 0),
  ...G.records([
    ["1867", "vyrovnání Rakouska a Uher"], ["František Josef I.", "císař monarchie"],
    ["Sarajevo", "místo atentátu 1914"], ["Budapešť", "hlavní město Uherska"],
  ], 0),
], { avoid, seed: 3811 });

B["dej-8-sjednoceni-nemecka-italie"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["Bismarck", "pruský kancléř, sjednotitel Německa"],
    ["1871", "rok sjednocení Německa"],
    ["Prusko", "nejsilnější německý stát"],
    ["Vilém I.", "první německý císař"],
    ["Garibaldi", "italský bojovník za sjednocení"],
    ["Cavour", "italský politik sjednocení"],
    ["Viktor Emanuel II.", "první italský král"],
    ["krvavé sjednocení", "způsob sjednocení Německa válkami"],
    ["Risorgimento", "italské národní obrození"],
    ["Rakousko", "soupeř Pruska ve sjednocení"],
  ], 0),
  ...G.records([
    ["Bismarck", "sjednotitel Německa"], ["1871", "sjednocení Německa"],
    ["Garibaldi", "sjednotitel Itálie"], ["Risorgimento", "italské národní obrození"],
  ], 0),
], { avoid, seed: 3821 });

B["dej-8-kolonialismus-imperialismus"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["kolonialismus", "ovládnutí zámořských území"],
    ["impérium", "rozsáhlá koloniální říše"],
    ["Britské impérium", "největší koloniální říše"],
    ["Indie", "britská kolonie zvaná perla impéria"],
    ["kolonie", "území ovládané cizí mocí"],
    ["imperialismus", "politika rozšiřování moci"],
    ["Afrika", "kontinent rozdělený mezi mocnosti"],
    ["suroviny a trhy", "důvody kolonialismu"],
    ["nové odběratele", "zisk z kolonií"],
    ["Búrské války", "války v jižní Africe"],
  ], 0),
  ...G.records([
    ["Britské impérium", "největší koloniální říše"], ["Indie", "perla britského impéria"],
    ["kolonie", "území ovládané cizí mocí"], ["Afrika", "kontinent rozdělený roku 1884"],
  ], 0),
], { avoid, seed: 3831 });

B["dej-8-obcanska-valka-usa"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["Lincoln", "prezident USA během občanské války"],
    ["1861–1865", "období americké občanské války"],
    ["Sever a Jih", "strany americké občanské války"],
    ["otrokářství", "hlavní příčina války"],
    ["Gettysburg", "nejkrvavější bitva války"],
    ["zrušení otroctví", "výsledek občanské války"],
    ["Unie", "severní státy"],
    ["Konfederace", "jižní státy"],
    ["Lincolnův atentát", "vražda prezidenta Lincolna"],
    ["plantáž", "velkostatek na Jihu"],
  ], 0),
  ...G.records([
    ["Lincoln", "prezident USA 1861–1865"], ["1861–1865", "občanská válka v USA"],
    ["otrokářství", "hlavní příčina války"], ["Konfederace", "jižní státy"],
  ], 0),
], { avoid, seed: 3841 });

B["dej-8-vynalezy-19-stoleti"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["parní lokomotiva", "vynález 19. století pro dopravu"],
    ["telegraf", "vynález pro rychlé zprávy"],
    ["telefon", "vynález Alexandra Grahama Bella"],
    ["žárovka", "vynález Thomase Edisona"],
    ["Edison", "vynálezce žárovky a fonografu"],
    ["Bell", "vynálezce telefonu"],
    ["Braillovo písmo", "písmo pro nevidomé"],
    ["fotografie", "záznam obrazu"],
    ["bleskosvod", "vynález Benjamina Franklina"],
    ["lékařská sterilizace", "objev 19. století"],
  ], 0),
  ...G.records([
    ["Edison", "vynálezce žárovky"], ["Bell", "vynálezce telefonu"],
    ["telegraf", "vynález pro rychlé zprávy"], ["fotografie", "záznam obrazu"],
  ], 0),
], { avoid, seed: 3851 });

B["dej-6-prvni-svetova-valka"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["1914–1918", "období první světové války"],
    ["Sarajevo", "místo atentátu na Ferdinanda"],
    ["František Ferdinand d'Este", "zavražděný následník trůnu"],
    ["zákopová válka", "způsob boje první světové války"],
    ["Verdun", "nejdelší bitva války"],
    ["Trojspolek", "spojenectví Německa, Rakouska a Itálie"],
    ["Dohoda", "spojenectví Francie, Anglie a Ruska"],
    ["11. listopad 1918", "konec války"],
    ["Lusitanie", "potopená loď, která přivedla USA do války"],
    ["rychlopalná zbraň", "nová technika války"],
  ], 0),
  ...G.records([
    ["1914–1918", "první světová válka"], ["Sarajevo", "místo atentátu"],
    ["Verdun", "nejdelší bitva války"], ["11. listopad 1918", "konec války"],
  ], 0),
], { avoid, seed: 3861 });

B["dej-prvni-svetova-valka"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["první světová válka", "válka 1914–1918"],
    ["Sarajevo", "místo atentátu na následníka"],
    ["tank", "nová zbraň první světové války"],
    ["letadlo", "nové bojové prostředky"],
    ["plynová zbraň", "zbraně hromadného ničení"],
    ["československé legie", "českoslovenští vojáci v zahraničí"],
    ["Masaryk", "vůdce zahraničního odboje"],
    ["28. říjen 1918", "vznik samostatného Československa"],
    ["válečné útrapy", "důsledky války pro obyvatelstvo"],
    ["Dohoda a Trojspolek", "znepřátelené bloky"],
  ], 0),
  ...G.records([
    ["28. říjen 1918", "vznik samostatného Československa"], ["1914–1918", "období první světové války"],
    ["Masaryk", "vůdce zahraničního odboje"], ["Sarajevo", "místo atentátu"],
  ], 0),
], { avoid, seed: 3871 });

B["dej-6-20-stoleti"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["první světová válka", "1914–1918"],
    ["druhá světová válka", "1939–1945"],
    ["studená válka", "soupeření USA a SSSR"],
    ["holocaust", "vyvražďování Židů nacisty"],
    ["totalita", "nedemokratické ovládání státu"],
    ["sametová revoluce", "1989, konec komunismu"],
    ["rozpad SSSR", "1991"],
    ["atomová bomba", "zbraň použitá 1945"],
    ["Hirošima", "město zničené atomovou bombou"],
    ["NATO", "vojenský pakt západu"],
  ], 0),
  ...G.records([
    ["1939–1945", "druhá světová válka"], ["1989", "sametová revoluce"],
    ["1991", "rozpad SSSR"], ["Hirošima", "město zničené atomovou bombou"],
  ], 0),
], { avoid, seed: 3881 });

B["dej-6-sametova-revoluce"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["17. listopad 1989", "začátek sametové revoluce"],
    ["sametová revoluce", "nenásilný převrat na konci roku 1989"],
    ["Václav Havel", "první prezident po roce 1989"],
    ["Občanské fórum", "hnutí proti komunismu"],
    ["Charta 77", "iniciativa za lidská práva"],
    ["demonstrace na Národní třídě", "studentská demonstrace roku 1989"],
    ["svobodné volby", "volby roku 1990"],
    ["veřejnost", "lidé na demonstracích"],
    ["odstoupení KSČ od moci", "vyústění revoluce v listopadu 1989"],
    ["28. říjen 1918", "vznik samostatného Československa"],
  ], 0),
  ...G.records([
    ["17. listopad 1989", "počátek revoluce"], ["Havel", "prezident po roce 1989"],
    ["Občanské fórum", "hnutí roku 1989"], ["Charta 77", "iniciativa za lidská práva"],
  ], 0),
], { avoid, seed: 3891 });

module.exports = B;
