// Hudební výchova: noty, rytmus, nástroje, dějiny hudby, formy.
"use strict";
const { compose } = require("./_compose.cjs");
const G = require("./_gen.cjs");

const B = {};

B["hud-noty-osnova"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["notová osnova", "pět linek pro zápis not"],
    ["houslový klíč", "klíč pro vyšší polohy"],
    ["basový klíč", "klíč pro nižší polohy"],
    ["nota", "znak pro tón"],
    ["pomlčka", "vodorovná čára pod notou"],
    ["c1", "nota na první pomocné lince"],
    ["osnova", "základ zápisu hudby"],
    ["takt", "část skladby mezi taktovými čarami"],
    ["taktová čára", "svislá čára v notové osnově"],
    ["posuvka", "znaménko měnící výšku tónu"],
  ], 0),
  ...G.records([
    ["notová osnova", "pět linek"], ["houslový klíč", "klíč pro vyšší polohy"],
    ["basový klíč", "klíč pro nižší polohy"], ["takt", "část mezi taktovými čarami"],
  ], 0),
], { avoid, seed: 6001 });

B["hudba-noty-a-rytmus"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["celá nota", "nota trvající čtyři doby"],
    ["půlová nota", "nota trvající dvě doby"],
    ["čtvrťová nota", "nota trvající jednu dobu"],
    ["osminová nota", "nota trvající polovinu doby"],
    ["pomlka", "značka pro ticho"],
    ["2/4 takt", "takt o dvou čtvrťových dobách"],
    ["3/4 takt", "takt valčíku"],
    ["4/4 takt", "takt o čtyřech dobách"],
    ["triola", "tři noty na dvě doby"],
    ["tečka za notou", "prodlužuje notu o polovinu"],
  ], 0),
  ...G.records([
    ["celá nota", "čtyři doby"], ["čtvrťová nota", "jedna doba"],
    ["pomlka", "značka pro ticho"], ["3/4 takt", "takt valčíku"],
  ], 0),
], { avoid, seed: 6011 });

B["hud-zvuk-rytmus"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["zvuk", "vlnění vnímané sluchem"],
    ["frekvence", "určuje výšku tónu"],
    ["výška tónu", "závisí na frekvenci"],
    ["síla zvuku", "závisí na amplitudě"],
    ["barva tónu", "odlišuje nástroje stejné výšky"],
    ["rytmus", "střídání přízvučných a nepřízvučných dob"],
    ["metrum", "pravidelné členění na doby"],
    ["decibel", "jednotka hlasitosti"],
    ["herz", "jednotka frekvence"],
    ["hluk", "nechtěný zvuk"],
  ], 0),
  ...G.records([
    ["frekvence", "určuje výšku tónu"], ["decibel", "jednotka hlasitosti"],
    ["herz", "jednotka frekvence"], ["rytmus", "střídání dob"],
  ], 0),
], { avoid, seed: 6021 });

B["hud-nastroje-orchestr"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["housle", "smyčcový nástroj s nejvyšším zvukem"],
    ["viola", "smyčcový nástroj nižší než housle"],
    ["violoncello", "velký smyčcový nástroj"],
    ["kontrabas", "největší smyčcový nástroj"],
    ["flétna", "dřevěný dechový nástroj"],
    ["klarinet", "dřevěný dechový nástroj s jedním plátkem"],
    ["trubka", "žesťový nástroj"],
    ["lesní roh", "žesťový nástroj s kroucenou trubicí"],
    ["timpán", "bicí nástroj orchestru"],
    ["klavír", "klávesový nástroj se strunami"],
  ], 0),
  ...G.records([
    ["housle", "smyčcový nástroj"], ["flétna", "dřevěný dechový nástroj"],
    ["trubka", "žesťový nástroj"], ["timpán", "bicí nástroj"],
  ], 0),
], { avoid, seed: 6031 });

B["hudba-nastroje-a-zvuk"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["strunné nástroje", "zvuk vzniká chvěním struny"],
    ["dechové nástroje", "zvuk vzniká chvěním vzduchu"],
    ["bicí nástroje", "zvuk vzniká úderem"],
    ["smyčec", "pomůcka pro rozeznívání strun"],
    ["klávesy", "ovládání klavíru"],
    ["trsátko", "pomůcka pro hru na kytaru"],
    ["rezonance", "zesílení zvuku ozvučnou deskou"],
    ["ladění", "nastavení správné výšky tónu"],
    ["ladicí vidlice", "pomůcka pro ladění"],
    ["ozvučnice", "část nástroje zesilující zvuk"],
  ], 0),
  ...G.records([
    ["smyčec", "rozeznívá struny"], ["trsátko", "pomůcka pro kytaru"],
    ["rezonance", "zesílení zvuku"], ["ladicí vidlice", "pomůcka pro ladění"],
  ], 0),
], { avoid, seed: 6041 });

B["hud-dejiny-skladatele"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["Johann Sebastian Bach", "německý barokní skladatel"],
    ["Wolfgang Amadeus Mozart", "rakouský klasicistní skladatel"],
    ["Ludwig van Beethoven", "skladatel přechodu klasicismu a romantismu"],
    ["Antonio Vivaldi", "autor Čtyř ročních období"],
    ["Joseph Haydn", "rakouský klasicistní skladatel"],
    ["baroko", "období Bacha a Vivaldiho"],
    ["klasicismus", "období Mozarta a Haydna"],
    ["romantismus", "období Chopina a Liszta"],
    ["Fryderyk Chopin", "polský klavírní skladatel"],
    ["gregoriánský chorál", "středověký církevní zpěv"],
  ], 0),
  ...G.records([
    ["Bach", "barokní skladatel"], ["Mozart", "rakouský klasicistní skladatel"],
    ["Vivaldi", "autor Čtyř ročních období"], ["Chopin", "polský klavírní skladatel"],
  ], 0),
], { avoid, seed: 6051 });

B["hud-skladatele-cesti"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["Bedřich Smetana", "autor Mé vlasti"],
    ["Antonín Dvořák", "autor Novosvětské symfonie"],
    ["Leoš Janáček", "autor opery Její pastorkyňa"],
    ["Bohuslav Martinů", "český skladatel 20. století"],
    ["Má vlast", "cyklus symfonických básní Smetany"],
    ["Prodaná nevěsta", "Smetanova opera"],
    ["Rusalka", "Dvořákova opera"],
    ["Novosvětská", "Dvořákova symfonie z Ameriky"],
    ["Josef Suk", "český skladatel a Smetanův zeť"],
    ["Vltava", "nejznámější báseň z Mé vlasti"],
  ], 0),
  ...G.records([
    ["Smetana", "autor Mé vlasti"], ["Dvořák", "autor Novosvětské"],
    ["Janáček", "autor Její pastorkyně"], ["Vltava", "báseň z Mé vlasti"],
  ], 0),
], { avoid, seed: 6061 });

B["hud-teorie-stupnice-akordy"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["stupnice", "řada tónů v určitém pořadí"],
    ["C dur", "stupnice bez posuvek"],
    ["akord", "souzvuk tří a více tónů"],
    ["kvintakord", "akord ze tří tónů"],
    ["durová stupnice", "stupnice s půltónem mezi 3. a 4. stupněm"],
    ["mollová stupnice", "smutně znějící stupnice"],
    ["chromatická stupnice", "postup po půltónech"],
    ["interval", "vzdálenost dvou tónů"],
    ["oktáva", "interval osmi stupňů"],
    ["kvarta", "interval čtyř stupňů"],
  ], 0),
  ...G.records([
    ["akord", "souzvuk tónů"], ["kvintakord", "akord ze tří tónů"],
    ["C dur", "stupnice bez posuvek"], ["oktáva", "interval osmi stupňů"],
  ], 0),
], { avoid, seed: 6071 });

B["hud-lidova-hudba"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["lidová píseň", "píseň bez známého autora"],
    ["folklor", "lidová kultura"],
    ["Kde domov můj", "česká státní hymna"],
    ["hymna", "slavnostní státní píseň"],
    ["koleda", "vánoční lidová píseň"],
    ["ukolébavka", "píseň pro uspávání dětí"],
    ["polka", "český lidový tanec"],
    ["sólisté", "dudák a další lidoví hudebníci"],
    ["cimbál", "lidový strunný nástroj"],
    ["dudy", "lidový dechový nástroj"],
  ], 0),
  ...G.records([
    ["Kde domov můj", "česká hymna"], ["polka", "český lidový tanec"],
    ["koleda", "vánoční píseň"], ["folklor", "lidová kultura"],
  ], 0),
], { avoid, seed: 6081 });

B["hud-jazz-rock-pop"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["jazz", "hudba z New Orleans s improvizací"],
    ["blues", "hudba z otrokářského jihu USA"],
    ["rock and roll", "hudba 50. let s kytarou"],
    ["Elvis Presley", "král rock and rollu"],
    ["The Beatles", "britská skupina 60. let"],
    ["pop", "hudba pro široké publikum"],
    ["swing", "taneční jazz 30. let"],
    ["rap", "hudba s mluveným rytmem"],
    ["electronic music", "hudba tvořená elektronicky"],
    ["Louis Armstrong", "jazzový trumpetista"],
  ], 0),
  ...G.records([
    ["jazz", "hudba s improvizací"], ["blues", "hudba z jihu USA"],
    ["Elvis Presley", "král rock and rollu"], ["The Beatles", "britská skupina 60. let"],
  ], 0),
], { avoid, seed: 6091 });

B["hud-opera-muzikal"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["opera", "hudebně dramatické dílo se zpěvem"],
    ["muzikál", "hudební divadlo s mluvenými dialogy"],
    ["árie", "sólový zpěv v opeře"],
    ["recitativ", "mluvní zpěv v opeře"],
    ["libreto", "text opery"],
    ["soprán", "nejvyšší ženský hlas"],
    ["bas", "nejhlubší mužský hlas"],
    ["tenor", "vysoký mužský hlas"],
    ["Prodaná nevěsta", "Smetanova opera"],
    ["Muzikál z Broadwaye", "americká tradice muzikálu"],
  ], 0),
  ...G.records([
    ["opera", "hudebně dramatické dílo"], ["árie", "sólový zpěv"],
    ["libreto", "text opery"], ["soprán", "nejvyšší ženský hlas"],
  ], 0),
], { avoid, seed: 6101 });

B["hud-hudebni-formy"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["symfonie", "rozsáhlé dílo pro orchestr"],
    ["sonáta", "skladba obvykle ve třech větách"],
    ["koncert", "skladba pro sólový nástroj a orchestr"],
    ["kvartet", "skladba pro čtyři nástroje"],
    ["fuga", "polyfonní forma s tématem"],
    ["rondo", "forma s opakujícím se tématem"],
    ["píseň", "forma s hudbou a textem"],
    ["symfonická báseň", "jednovětá orchestrální skladba"],
    ["variace", "forma na téma s obměnami"],
    ["mše", "hudební forma bohoslužby"],
  ], 0),
  ...G.records([
    ["symfonie", "dílo pro orchestr"], ["sonáta", "skladba ve třech větách"],
    ["fuga", "polyfonní forma"], ["variace", "téma s obměnami"],
  ], 0),
], { avoid, seed: 6111 });

module.exports = B;
