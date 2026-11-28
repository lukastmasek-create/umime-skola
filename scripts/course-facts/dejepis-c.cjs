// Dějepis: novověk, 19. století a 20. století.
"use strict";
const { compose } = require("./_compose.cjs");
const G = require("./_gen.cjs");

const B = {};

B["dej-7-zamorske-objevy"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["Kryštof Kolumbus", "objevitel Ameriky roku 1492"],
    ["1492", "rok objevení Ameriky"],
    ["Vasco da Gama", "objevitel námořní cesty do Indie"],
    ["Fernão Magalhães", "vedl první cestu kolem světa"],
    ["Amerigo Vespucci", "podle něj je pojmenována Amerika"],
    ["karavela", "loď mořeplavců"],
    ["kompas", "přístroj pro určení světových stran"],
    ["Nový svět", "označení pro Ameriku"],
    ["koření a zlato", "hlavní cíl zámořských plaveb"],
    ["Tordesillaská smlouva", "rozdělení světa mezi Španělsko a Portugalsko"],
  ], 0),
  ...G.records([
    ["1492", "objevení Ameriky"], ["Kolumbus", "objevitel Ameriky"],
    ["Magalhães", "první plavba kolem světa"], ["Vasco da Gama", "cesta do Indie"],
  ], 0),
], { avoid, seed: 3601 });

B["dej-objevy-novovek"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["zámořské objevy", "plavby za novými územími"],
    ["Kolumbus", "objevitel Ameriky"],
    ["Magalhães", "plavba kolem světa"],
    ["Vasco da Gama", "námořní cesta do Indie"],
    ["karavela", "loď vhodná pro dlouhé plavby"],
    ["kompas", "pomůcka pro navigaci"],
    ["astroláb", "přístroj na určení polohy"],
    ["Nový svět", "Amerika"],
    ["střelný prach", "vynález, který změnil válčení"],
    ["knihtisk", "vynález Gutenberga"],
  ], 1),
  ...G.concepts([
    ["karavela", "loď zámořských objevů"], ["knihtisk", "vynález Johannese Gutenberga"],
    ["kompas", "přístroj pro navigaci"], ["Nový svět", "označení Ameriky"],
  ], 0),
], { avoid, seed: 3611 });

B["dej-7-renesance-humanismus"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["renesance", "umělecký směr od 14. století v Itálii"],
    ["humanismus", "myšlenkový směr zaměřený na člověka"],
    ["Leonardo da Vinci", "univerzální umělec a vynálezce"],
    ["Michelangelo", "autor Michelangelova Davida"],
    ["Rafael", "malíř Sixtinské madony"],
    ["Dante", "autor Božské komedie"],
    ["Shakespeare", "anglický dramatik"],
    ["Gutenberg", "vynálezce knihtisku"],
    ["perspektiva", "nový způsob zobrazení v malířství"],
    ["Florencie", "centrum italské renesance"],
  ], 0),
  ...G.records([
    ["Leonardo da Vinci", "autor Mony Lisy"], ["Michelangelo", "malíř Sixtinské kaple"],
    ["Gutenberg", "vynálezce knihtisku"], ["Shakespeare", "autor Romea a Julie"],
  ], 0),
], { avoid, seed: 3621 });

B["dej-7-reformace"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["reformace", "hnutí za nápravu církve"],
    ["Martin Luther", "autor 95 tezí"],
    ["95 tezí", "Lutherova kritika církve"],
    ["1517", "rok zveřejnění 95 tezí"],
    ["protestantství", "nová církev vzešlá z reformace"],
    ["Jan Kalvín", "reformátor v Ženevě"],
    ["Jindřich VIII.", "anglický král, který se rozešel s Římem"],
    ["augsburské vyznání", "vyznání luteránů"],
    ["protireformace", "hnutí proti reformaci"],
    ["Tridentský koncil", "koncil, který obnovil katolickou církev"],
  ], 0),
  ...G.records([
    ["1517", "počátek reformace"], ["Martin Luther", "autor 95 tezí"],
    ["Jan Kalvín", "reformátor v Ženevě"], ["protestantství", "církev vzešlá z reformace"],
  ], 0),
], { avoid, seed: 3631 });

B["dej-7-tricetileta-valka-dopady"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["třicetiletá válka", "válka 1618–1648"],
    ["1618", "rok druhé pražské defenestrace"],
    ["1620", "bitva na Bílé hoře"],
    ["1648", "vestfálský mír"],
    ["vestfálský mír", "ukončil třicetiletou válku"],
    ["Albrecht z Valdštejna", "český vojevůdce ve válce"],
    ["žoldnéř", "námezdní voják"],
    ["útrapy civilního obyvatelstva", "důsledek války pro vesnici"],
    ["úbytek obyvatel", "důsledek třicetileté války"],
    ["druhá pražská defenestrace", "vypuknutí války v Čechách"],
  ], 0),
  ...G.records([
    ["1648", "vestfálský mír"], ["1618", "druhá pražská defenestrace"],
    ["Bílá hora", "bitva 1620"], ["Albrecht z Valdštejna", "český vojevůdce"],
  ], 0),
], { avoid, seed: 3641 });

B["dej-7-absolutismus"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["absolutismus", "vláda panovníka s neomezenou mocí"],
    ["Ludvík XIV.", "francouzský král zvaný Král Slunce"],
    ["Versailles", "sídlo Ludvíka XIV."],
    ["merkantilismus", "hospodářská politika absolutismu"],
    ["stát přede mnou já jsem stát", "výrok Ludvíka XIV."],
    ["poručník", "vládce místo nezletilého krále"],
    ["bytrokratismus", "vláda úředníků"],
    ["Petr Veliký", "car, který zavedl absolutismus v Rusku"],
    ["Fridrich II.", "pruský král a osvícený panovník"],
    ["Marie Terezie", "panovnice budující absolutismus"],
  ], 0),
  ...G.records([
    ["Ludvík XIV.", "Král Slunce"], ["Versailles", "sídlo Králu Slunce"],
    ["absolutismus", "neomezená moc panovníka"], ["merkantilismus", "hospodářská politika absolutismu"],
  ], 0),
], { avoid, seed: 3651 });

B["dej-7-osvicenstvi-americka-revoluce"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["osvícenství", "myšlenkový směr 18. století"],
    ["Montesquieu", "filozof dělby moci"],
    ["Voltaire", "filozof kritizující církev"],
    ["Jan Jakub Rousseau", "filozof společenské smlouvy"],
    ["1776", "vyhlášení nezávislosti USA"],
    ["4. červenec 1776", "den vyhlášení nezávislosti USA"],
    ["George Washington", "první prezident USA"],
    ["Boston", "město, kde začala revoluce"],
    ["čajová párty", "protest kolonistů proti daním"],
    ["Boj za nezávislost", "válka kolonií s Anglií"],
  ], 0),
  ...G.records([
    ["1776", "nezávislost USA"], ["Washington", "první prezident USA"],
    ["Montesquieu", "autor dělby moci"], ["Rousseau", "autor společenské smlouvy"],
  ], 0),
], { avoid, seed: 3661 });

B["dej-6-francouzska-revoluce"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["1789", "rok vypuknutí francouzské revoluce"],
    ["Bastila", "pevnost, kde revoluce začala"],
    ["14. července 1789", "den dobytí Bastily"],
    ["Ludvík XVI.", "král popravený za revoluce"],
    ["Marie Antoinetta", "královna popravená za revoluce"],
    ["gilotina", "nástroj poprav"],
    ["Jakobíni", "radikální revoluční skupina"],
    ["Robespierre", "vůdce jakobínů"],
    ["Deklarace práv člověka", "dokument revoluce"],
    ["Tři stavy", "rozdělení francouzské společnosti"],
  ], 0),
  ...G.records([
    ["1789", "počátek francouzské revoluce"], ["Bastila", "pevnost dobytá 1789"],
    ["Robespierre", "vůdce jakobínů"], ["gilotina", "nástroj poprav"],
  ], 0),
], { avoid, seed: 3671 });

B["dej-6-napoleon"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["Napoleon Bonaparte", "francouzský císař"],
    ["1804", "rok korunovace Napoleona"],
    ["Austerlitz", "bitva roku 1805"],
    ["Waterloo", "bitva, která ukončila Napoleonovu moc"],
    ["1815", "rok bitvy u Waterloo"],
    ["kontinentální blokáda", "zákaz obchodu s Anglií"],
    ["code civil", "občanský zákoník Napoleona"],
    ["Elba", "ostrov Napoleonova prvního vyhnanství"],
    ["Svatá Helena", "místo úmrtí Napoleona"],
    ["bitva u Slavkova", "bitva u Austerlitzu"],
  ], 0),
  ...G.records([
    ["Napoleon", "francouzský císař"], ["1815", "bitva u Waterloo"],
    ["Elba", "první Napoleonovo vyhnanství"], ["Austerlitz", "bitva roku 1805"],
  ], 0),
], { avoid, seed: 3681 });

B["dej-6-prumyslova-revoluce"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["průmyslová revoluce", "přechod od ruční k tovární výrobě"],
    ["parní stroj", "vynález Jamese Watta"],
    ["James Watt", "vynálezce zdokonaleného parního stroje"],
    ["Anglie", "země, kde revoluce začala"],
    ["továrna", "místo strojní výroby"],
    ["železnice", "dopravní prostředek industrializace"],
    ["Stephensonova lokomotiva", "první praktická parní lokomotiva"],
    ["dělnická třída", "nová společenská vrstva"],
    ["manufaktura", "ruční dílnová výroba"],
    ["bavlna a uhlí", "klíčové suroviny revoluce"],
  ], 0),
  ...G.records([
    ["Anglie", "kolébka průmyslové revoluce"], ["James Watt", "vynálezce parního stroje"],
    ["parní stroj", "vynález pohánějící továrny"], ["železnice", "symbol industrializace"],
  ], 0),
], { avoid, seed: 3691 });

B["dej-prumyslova-revoluce"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["průmyslová revoluce", "přechod k tovární výrobě"],
    ["parní stroj", "zdroj energie továren"],
    ["textilní průmysl", "první odvětví revoluce"],
    ["uhlí", "palivo průmyslové revoluce"],
    ["dělnická třída", "nová vrstva společnosti"],
    ["městská chudina", "důsledek rychlé urbanizace"],
    ["železnice", "dopravní novinka 19. století"],
    ["Watt", "vynálezce parního stroje"],
    ["tovární systém", "nové uspořádání práce"],
    ["sociální otázka", "problém chudoby dělníků"],
  ], 1),
  ...G.concepts([
    ["parní stroj", "zdroj energie továren"], ["dělnická třída", "nová společenská vrstva"],
    ["továrna", "místo strojní výroby"], ["železnice", "parní doprava 19. století"],
  ], 0),
], { avoid, seed: 3701 });

B["dej-6-narodni-obrozeni"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["národní obrození", "hnutí za český jazyk a kulturu"],
    ["Josef Dobrovský", "zakladatel české jazykovědy"],
    ["Josef Jungmann", "autor českého slovníku"],
    ["František Palacký", "autor Dějin národu českého"],
    ["Ján Kollár", "básník slovanské vzájemnosti"],
    ["Jan Neruda", "autor Povídek malostranských"],
    ["Národní divadlo", "divadlo otevřené roku 1883"],
    ["Rukopisy královédvorský a zelenohorský", "sporné literární památky"],
    ["Matice česká", "spolek pro vydávání českých knih"],
    ["Tyl", "autor písně Kde domov můj"],
  ], 0),
  ...G.records([
    ["Dobrovský", "zakladatel české jazykovědy"], ["Palacký", "autor dějin národa"],
    ["Jungmann", "autor českého slovníku"], ["Národní divadlo", "otevřeno roku 1883"],
  ], 0),
], { avoid, seed: 3711 });

B["dej-ceske-zeme-19-stoleti"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["revoluce 1848", "rok revolučních událostí v Praze"],
    ["Slovanský sjezd", "sjezd v Praze roku 1848"],
    ["Bachův absolutismus", "období po roce 1849"],
    ["dualistické Rakousko-Uhersko", "uspořádání od roku 1867"],
    ["1867", "rok rakousko-uherského vyrovnání"],
    ["Národní divadlo", "otevřeno 1883"],
    ["Palacký", "český historik a politik"],
    ["první česká továrna", "začátek industrializace"],
    ["Česká spořitelna", "instituce českého hospodářství"],
    ["české školství", "rozvoj českých škol po roce 1869"],
  ], 0),
  ...G.records([
    ["1867", "rakousko-uherské vyrovnání"], ["1848", "revoluční rok"],
    ["Národní divadlo", "divadlo otevřené 1883"], ["Palacký", "historik a politik"],
  ], 0),
], { avoid, seed: 3721 });

module.exports = B;
