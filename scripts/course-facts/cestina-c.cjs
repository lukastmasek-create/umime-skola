// Čeština: zbývající kurzy (pravopis, interpunkce, tvarosloví, sloh)
// a kurzy "navíc", které jsou v obsahu vedené pod češtinou, ale patří jinam.
"use strict";
const { compose } = require("./_compose.cjs");
const G = require("./_gen.cjs");
const D = require("./_cestina.cjs");

const B = {};

// ---------- pravopis: vyjmenovaná slova B, L, M ----------
B["cjp-vyjmenovana-b-l-m"] = ({ avoid = [] } = {}) => compose([
  ...G.fillIn(
    [
      ["Včera jsme šli na houby do lesa a našli jsme krásný hř_.", "hřib", "Po B v kořeni píšeme Y: hřib, ryba, bystrý."],
      ["Na rybníku plave velká r_ba.", "ryba", "Po B píšeme Y: ryba."],
      ["Tento žák je velmi b_strý.", "bystrý", "Po B píšeme Y: bystrý."],
      ["V kuchyni jsme si dali čerstvý chléb s b_lím máslem.", "bílým", "Po B píšeme Y: bílý."],
      ["V obchodě prodávají nábytek z masivního dřeva.", "nábytek", "Po B píšeme Y: nábytek."],
      ["Na polici leží stará k_iha.", "kniha", "Po B po předponě píšeme I: kniha."],
      ["Přijď k nám v sobotu odpoledne.", "k nám", "Po B po předponě píšeme I."],
      ["Včely sbírají pyl z květin.", "sbírají", "Po B po předponě s- píšeme I: sbírat."],
      ["Rozb_li jsme okno.", "rozbili", "Po B po předponě píšeme I: rozbít."],
      ["Na louce se pásly b_lé ovce.", "bílé", "Po B píšeme Y: bílý."],
      ["Podzimní listí bylo žluté a červené.", "listí", "Po L po předponě píšeme I: listí."],
      ["Na stole stála láhev s mlékem.", "mlékem", "Po L píšeme Y: mléko."],
      ["Z nebe padaly blesky a ozýval se hrom.", "blesky", "Po L píšeme Y: blesk."],
      ["Do školy jsme šli pěšky.", "pěšky", "Po L píšeme Y: pěšky."],
      ["Na jaře se vrací ptáci z teplých krajin.", "krajin", "Po L píšeme Y: krajina."],
      ["V lese jsme našli malé ptáče.", "ptáče", "Po L píšeme Y: pták."],
      ["Hrad stojí na vysokém kopci.", "vysokém", "Po L píšeme Y: vysoký."],
      ["Chlapec se usmál na kamaráda.", "usmál", "Po L píšeme Y: smát se."],
      ["V zahradě roste mladá jabloň.", "jabloň", "Po L píšeme Y: jabloň."],
      ["Máma koupila dvě kila jablek.", "jablek", "Po L po předponě píšeme Y: jablko."],
    ],
    0
  ),
], { avoid, seed: 10001 });

// ---------- pravopis: vyjmenovaná slova P, S, V, Z ----------
B["cjp-vyjmenovana-p-s-v-z"] = ({ avoid = [] } = {}) => compose([
  ...G.fillIn(
    [
      ["Na zahradě nám vyrostl velký p_rh.", "pýr", "Po P píšeme Y: pýr."],
      ["Na p_sku se pálí oheň.", "písku", "Po P píšeme I: písek."],
      ["V obchodě jsme si koupili p_vo.", "pivo", "Po P píšeme I: pivo."],
      ["Pes dostal k večeři suché krmivo.", "krmivo", "Po P po předponě píšeme I."],
      ["Ve stanu jsme spali na tvrdé zemi.", "spali", "Po P po předponě s- píšeme I: spát."],
      ["Na obloze zářilo slunce.", "slunce", "Po S po předponě píšeme I."],
      ["Přes řeku vede nový most.", "most", "Po S po předponě píšeme I."],
      ["Sousedé si koupili nový dům.", "sousedé", "Po S po předponě píšeme I."],
      ["Velké sucho způsobilo neúrodu.", "sucho", "Po S píšeme Y: suchý."],
      ["S_lnice se táhla až k lesu.", "silnice", "Po S píšeme I: silnice."],
      ["V lese jsme sbírali sledě.", "sledě", "Po S píšeme Y: sleď."],
      ["Na jaře se sází semínka.", "sází", "Po S píšeme Y: sázet."],
      ["Starý mlýn stojí u řeky.", "mlýn", "Po L píšeme Y: mlýn."],
      ["Na louce se pásl vysoký dobytek.", "vysoký", "Po S píšeme Y: vysoký."],
      ["Babička nám vyprávěla o _ýru.", "pýru", "Po P píšeme Y: pýr."],
      ["Pes vyje na měsíc.", "vyje", "Po V píšeme Y: výt."],
      ["Viděl jsem vysokého muže.", "vysokého", "Po S píšeme Y: vysoký."],
      ["Koupil jsem si nový výtah.", "výtah", "Po V píšeme Y: výtah."],
      ["Z rána jsem z_jistil, že prší.", "zjistil", "Po Z po předponě z- píšeme I: zjistit."],
      ["Babička zakryla stůl ubrusem.", "zakryla", "Po Z píšeme Y: zakrýt."],
    ],
    0
  ),
], { avoid, seed: 10011 });

B["cj-predpony-s-z-vz"] = ({ avoid = [] } = {}) => compose([
  ...G.fillIn(
    [
      ["Babička _vařila oběd.", "svařila", "Předpona s- znamená dohromady."],
      ["Petr _běhl ze schodů dolů.", "seběhl", "Předpona s- znamená z povrchu dolů."],
      ["Otec _volal celou rodinu k večeři.", "svolal", "Předpona s- znamená dohromady."],
      ["Ráno jsme si _balili věci na výlet.", "sbalili", "Předpona s- znamená dohromady."],
      ["Museli jsme _klidit ze stolu.", "sklidit", "Předpona s- znamená z povrchu dolů."],
      ["Zpráva se rychle _šířila městem.", "šířila", "Předpona vz- znamená vzhůru."],
      ["Orel _létl nad horami.", "vzlétl", "Předpona vz- znamená vzhůru."],
      ["Děti _rostly jako z vody.", "vzrostly", "Předpona vz- znamená vzhůru."],
      ["Rostlina _klíčila na jaře.", "vzklíčila", "Předpona vz- znamená vzhůru."],
      ["Voda z kopce _tékala do potoka.", "stékala", "Stékat se píše s předponou s- (dolů)."],
      ["Peří jsme _lepili na papír.", "slepili", "Předpona s- znamená dohromady."],
      ["Musím _kontrolovat práci.", "zkontrolovat", "Předpona z- znamená úplně."],
      ["Ráno jsem _jistil, že sněžilo.", "zjistil", "Předpona z- znamená úplně."],
      ["Nemohl jsem to _pomenout.", "zapomenout", "Předpona za- znamená pryč."],
      ["Chlapec _bil hřebík do desky.", "zabil", "Předpona za- znamená pryč."],
      ["Z okna jsme _hlédli do údolí.", "shlédli", "Shlédnout = podívat se dolů, předpona s-."],
      ["Sestra _dělila dort na osm dílů.", "rozdělila", "Předpona roz- znamená na části."],
      ["Musíme _mazat tabuli.", "smazat", "Předpona s- znamená z povrchu dolů."],
      ["_pravil jsem si boty.", "spravil", "Předpona s- znamená dohromady."],
      ["Bratr se _blížil k domu.", "přiblížil", "Předpona při- znamená blízkost."],
    ],
    0
  ),
], { avoid, seed: 10021 });

// ---------- interpunkce ----------
B["cj-veta-tecka"] = ({ avoid = [] } = {}) => compose([
  ...G.rules(
    [
      ["tečka", "ukončuje oznamovací větu"],
      ["otazník", "ukončuje tázací větu"],
      ["vykřičník", "ukončuje rozkazovací nebo zvolací větu"],
      ["čárka", "odděluje části souvětí"],
      ["dvojtečka", "uvozuje výčet nebo přímou řeč"],
      ["středník", "odděluje volněji související části"],
      ["pomlčka", "naznačuje přestávku v řeči"],
      ["tři tečky", "naznačují nedokončenou myšlenku"],
      ["uvozovky", "ohraničují přímou řeč"],
      ["závorky", "vymezují doplňující informaci"],
    ],
    0
  ),
  ...G.feature(
    [
      ["tečka", "znaménko na konci oznamovací věty"],
      ["otazník", "znaménko na konci otázky"],
      ["vykřičník", "znaménko na konci rozkazu"],
      ["čárka", "znaménko uvnitř věty"],
      ["dvojtečka", "znaménko před výčtem"],
      ["uvozovky", "znaménka kolem přímé řeči"],
      ["pomlčka", "znaménko pro přestávku"],
      ["závorka", "znaménko pro doplnění"],
      ["tři tečky", "znaménko pro nedokončenou myšlenku"],
      ["středník", "znaménko mezi větami"],
    ],
    0
  ),
], { avoid, seed: 10031 });

B["cj-interpunkce"] = ({ avoid = [] } = {}) => compose([
  ...G.fillIn(
    [
      ["Přišel jsem domů pozdě_", "pozdě.", "Oznamovací věta končí tečkou."],
      ["Kde jsi byl celý den_", "den?", "Tázací věta končí otazníkem."],
      ["Okamžitě si umyj ruce_", "ruce!", "Rozkazovací věta může končit vykřičníkem."],
      ["Koupil jsem chléb_ máslo a sýr.", "chléb,", "Mezi složkami výčtu píšeme čárku."],
      ["Na trhu bylo ovoce_ jablka, hrušky a švestky.", "ovoce:", "Před výčtem píšeme dvojtečku."],
      ["Babička řekla_ „Přijď včas.“", "řekla:", "Před přímou řečí píšeme dvojtečku."],
      ["Petr se zeptal_ „Kdo jde se mnou?“", "zeptal:", "Před přímou řečí píšeme dvojtečku."],
      ["Když pršelo_ zůstali jsme doma.", "pršelo,", "V souvětí oddělujeme věty čárkou."],
      ["Musím jít domů_ protože mě čeká úkol.", "domů,", "Vedlejší větu oddělujeme čárkou."],
      ["Je to pravda_ opravdu nevím.", "pravda…", "Nedokončenou myšlenku naznačíme třemi tečkami."],
      ["Vzal jsem si deštník_ pršelo.", "deštník,", "V souvětí oddělujeme věty čárkou."],
      ["Přišel pozdě_ proto nestihl začátek.", "pozdě,", "Vedlejší větu oddělujeme čárkou."],
      ["Když jsme dorazili domů_ začalo pršet.", "domů,", "Vedlejší větu oddělujeme čárkou."],
      ["Nevěděl jsem_ co mám dělat.", "jsem,", "Vedlejší větu oddělujeme čárkou."],
      ["Ptal se_ jestli přijdu.", "se,", "Vedlejší větu oddělujeme čárkou."],
      ["Bylo slyšet_ jak se blíží vlak.", "slyšet,", "Vedlejší větu oddělujeme čárkou."],
      ["Kdo jde s námi_", "námi?", "Tázací věta končí otazníkem."],
      ["Přines mi vodu_", "vodu!", "Rozkazovací věta končí vykřičníkem."],
      ["Nevím_ jestli to stihneme.", "nevím,", "Vedlejší větu oddělujeme čárkou."],
      ["Zítra_ pokud bude hezky, pojedeme ven.", "Zítra,", "Vloženou vedlejší větu oddělujeme čárkami."],
    ],
    0
  ),
], { avoid, seed: 10041 });

// ---------- velká písmena ----------
B["cj-velka-pismena-jmena"] = ({ avoid = [] } = {}) => compose([
  ...G.fillIn(
    [
      ["Můj kamarád se jmenuje _etr.", "Petr", "Vlastní jména píšeme s velkým písmenem."],
      ["Ve městě bydlí _ana.", "Jana", "Vlastní jména píšeme s velkým písmenem."],
      ["Otec se jmenuje _arel.", "Karel", "Vlastní jména píšeme s velkým písmenem."],
      ["Učitelka se jmenuje _artina.", "Martina", "Vlastní jména píšeme s velkým písmenem."],
      ["Kamarád z Brna je _omáš.", "Tomáš", "Vlastní jména píšeme s velkým písmenem."],
      ["Moje sestra se jmenuje _va.", "Eva", "Vlastní jména píšeme s velkým písmenem."],
      ["Pes naší babičky se jmenuje _rex.", "Rex", "Jména zvířat píšeme s velkým písmenem."],
      ["Naše kočka se jmenuje _icka.", "Micka", "Jména zvířat píšeme s velkým písmenem."],
      ["Jeli jsme na výlet do _rahy.", "Prahy", "Názvy měst píšeme s velkým písmenem."],
      ["Řeka protéká městem _rno.", "Brno", "Názvy měst píšeme s velkým písmenem."],
      ["V Čechách teče řeka _ltava.", "Vltava", "Názvy řek píšeme s velkým písmenem."],
      ["Nejvyšší hora Česka je _něžka.", "Sněžka", "Názvy hor píšeme s velkým písmenem."],
      ["Moje teta se jmenuje _ana.", "Jana", "Vlastní jména píšeme s velkým písmenem."],
      ["Bratranec se jmenuje _onda.", "Jonda", "Vlastní jména píšeme s velkým písmenem."],
      ["Dědeček se jmenuje _ladimír.", "Vladimír", "Vlastní jména píšeme s velkým písmenem."],
      ["Sestřenice se jmenuje _lžběta.", "Alžběta", "Vlastní jména píšeme s velkým písmenem."],
      ["Vnouček se jmenuje _ilip.", "Filip", "Vlastní jména píšeme s velkým písmenem."],
      ["Sousedka se jmenuje _udmila.", "Ludmila", "Vlastní jména píšeme s velkým písmenem."],
      ["Kocour se jmenuje _ourek.", "Mourek", "Jména zvířat píšeme s velkým písmenem."],
      ["Pes se jmenuje _azar.", "Lazar", "Jména zvířat píšeme s velkým písmenem."],
    ],
    0
  ),
], { avoid, seed: 10051 });

B["cj-velka-pismena-mista"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(
    [
      ["Praha", "hlavní město Česka"],
      ["Brno", "druhé největší město Česka"],
      ["Vltava", "nejdelší česká řeka"],
      ["Sněžka", "nejvyšší hora Česka"],
      ["Morava", "řeka protékající Moravou"],
      ["Šumava", "pohoří na jihozápadě Čech"],
      ["Krkonoše", "nejvyšší české pohoří"],
      ["České Budějovice", "město v jižních Čechách"],
      ["Plzeň", "město na západě Čech"],
      ["Ostrava", "město na severu Moravy"],
    ],
    0
  ),
  ...G.records(
    [
      ["Praha", "hlavní město Česka"], ["Sněžka", "nejvyšší hora Česka"],
      ["Vltava", "nejdelší česká řeka"], ["Krkonoše", "nejvyšší české pohoří"],
    ],
    0
  ),
], { avoid, seed: 10061 });

B["cj-9-velka-pismena"] = ({ avoid = [] } = {}) => compose([
  ...G.rules(
    [
      ["názvy států", "píšeme s velkým písmenem"],
      ["názvy měst", "píšeme s velkým písmenem"],
      ["jména osob", "píšeme s velkým písmenem"],
      ["přídavná jména od vlastních jmen", "píšeme s malým písmenem"],
      ["názvy ulic", "píšeme s velkým písmenem"],
      ["názvy institucí", "píšeme s velkým písmenem"],
      ["obecná jména", "píšeme s malým písmenem"],
      ["názvy svátků", "píšeme s velkým písmenem"],
      ["názvy zvířat", "píšeme s velkým písmenem"],
      ["názvy pohoří", "píšeme s velkým písmenem"],
    ],
    0
  ),
  ...G.fillIn(
    [
      ["Bydlím v _esku.", "Česku", "Názvy států píšeme s velkým písmenem."],
      ["Učím se _esky.", "česky", "Názvy jazyků píšeme s malým písmenem."],
      ["Navštívili jsme Paříž a _ígl.", "Bru", "Názvy měst píšeme s velkým písmenem."],
      ["Naše ulice se jmenuje _torokova.", "Švehlova", "Názvy ulic píšeme s velkým písmenem."],
      ["Oslavujeme _ánoce.", "Vánoce", "Názvy svátků píšeme s velkým písmenem."],
      ["Jeli jsme do _rna.", "Brna", "Názvy měst píšeme s velkým písmenem."],
      ["Přijeli jsme z _lzně.", "Plzně", "Názvy měst píšeme s velkým písmenem."],
      ["Vracíme se z _stravy.", "Ostravy", "Názvy měst píšeme s velkým písmenem."],
      ["Projížděli jsme _rnem.", "Brnem", "Názvy měst píšeme s velkým písmenem."],
      ["Bydlím na _alostranském náměstí.", "Malostranském", "Názvy náměstí píšeme s velkým písmenem."],
      ["Učíme se o _oravě.", "Moravě", "Názvy řek píšeme s velkým písmenem."],
      ["Procházeli jsme se po _eských Budějovicích.", "Českých", "Názvy měst píšeme s velkým písmenem."],
      ["Mluvili jsme o _umavě.", "Šumavě", "Názvy pohoří píšeme s velkým písmenem."],
      ["Navštívili jsme _rkonoše.", "Krkonoše", "Názvy pohoří píšeme s velkým písmenem."],
      ["Vracíme se z _aribic.", "Karibiku", "Zeměpisné názvy píšeme s velkým písmenem."],
      ["Jeli jsme přes _ěčín.", "Děčín", "Názvy měst píšeme s velkým písmenem."],
      ["Koupali jsme se v _echu.", "Labi", "Názvy řek píšeme s velkým písmenem."],
      ["Projeli jsme _eskomoravskou vrchovinou.", "Českomoravskou", "Názvy vrchovin píšeme s velkým písmenem."],
      ["Bydlíme nedaleko _oločky.", "Kolín", "Názvy měst píšeme s velkým písmenem."],
      ["Na jaře jedeme do _ater.", "Tater", "Názvy pohoří píšeme s velkým písmenem."],
    ],
    0
  ),
], { avoid, seed: 10071 });

// ---------- tvarosloví ----------
B["cj-me-mne"] = ({ avoid = [] } = {}) => compose([
  ...G.fillIn(
    [
      ["_ se to líbí.", "Mně", "Tvar mně se používá ve 3. a 6. pádě."],
      ["Dej to _.", "mně", "Tvar mně se používá ve 3. pádě."],
      ["Bez _ to nejde.", "mě", "Tvar mě se používá ve 2. pádě."],
      ["Viděl jsi _?", "mě", "Tvar mě se používá ve 4. pádě."],
      ["_ se zdá, že prší.", "Mně", "Tvar mně se používá ve 3. pádě."],
      ["O _ se neboj.", "mě", "Tvar mě se používá ve 6. pádě."],
      ["Ke _ přišel kamarád.", "mně", "Tvar mně se používá ve 3. pádě."],
      ["U _ doma je klid.", "mě", "Tvar mě se používá ve 2. pádě."],
      ["Pověz _ to.", "mně", "Tvar mně se používá ve 3. pádě."],
      ["Nech _ být.", "mě", "Tvar mě se používá ve 4. pádě."],
      ["_ to nevadí.", "Mně", "Tvar mně se používá ve 3. pádě."],
      ["Bez _ by to nešlo.", "mě", "Tvar mě se používá ve 2. pádě."],
      ["Pomoz _ s úkolem.", "mně", "Tvar mně se používá ve 3. pádě."],
      ["Viděls _ včera?", "mě", "Tvar mě se používá ve 4. pádě."],
      ["Kvůli _ jsme šli domů.", "mně", "Tvar mně se používá ve 3. pádě."],
      ["Sešli jsme se u _ doma.", "mě", "Tvar mě se používá ve 2. pádě."],
      ["Řekni _ to nahlas.", "mně", "Tvar mně se používá ve 3. pádě."],
      ["Nedělej si ze _ legraci.", "mě", "Tvar mě se používá ve 2. pádě."],
      ["_ se to zdá správné.", "Mně", "Tvar mně se používá ve 3. pádě."],
      ["Na _ se nezlob.", "mě", "Tvar mě se používá ve 6. pádě."],
    ],
    0,
    ["tě", "tobě", "sebe", "si", "tebe", "mým"]
  ),
], { avoid, seed: 10081 });

B["cj-cislovky"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(
    [
      ["číslovka", "slovní druh vyjadřující počet"],
      ["jeden", "základní číslovka"],
      ["první", "řadová číslovka"],
      ["dvakrát", "násobná číslovka"],
      ["dvoje", "druhová číslovka"],
      ["kolik", "tázací číslovka"],
      ["mnoho", "neurčitá číslovka"],
      ["pět", "určitá základní číslovka"],
      ["tisíc", "číslovka vyjadřující velký počet"],
      ["polovina", "vyjádření části"],
    ],
    0
  ),
  ...G.records(
    [
      ["první", "řadová číslovka"], ["pět", "základní číslovka"],
      ["dvakrát", "násobná číslovka"], ["mnoho", "neurčitá číslovka"],
    ],
    0
  ),
], { avoid, seed: 10091 });

B["cj-zajmena"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(
    [
      ["já", "osobní zájmeno 1. osoby"],
      ["ty", "osobní zájmeno 2. osoby"],
      ["on", "osobní zájmeno 3. osoby"],
      ["můj", "přivlastňovací zájmeno"],
      ["kdo", "tázací zájmeno"],
      ["někdo", "neurčité zájmeno"],
      ["ten", "ukazovací zájmeno"],
      ["se", "zvratné zájmeno"],
      ["svůj", "přivlastňovací zvratné zájmeno"],
      ["který", "vztažné zájmeno"],
    ],
    0
  ),
  ...G.records(
    [
      ["já", "osobní zájmeno"], ["můj", "přivlastňovací zájmeno"],
      ["kdo", "tázací zájmeno"], ["ten", "ukazovací zájmeno"],
    ],
    0
  ),
], { avoid, seed: 10101 });

B["cj-7-zajmena-ciselovky"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(
    [
      ["zájmeno", "slovní druh zastupující jméno"],
      ["osobní zájmeno", "já, ty, on"],
      ["přivlastňovací zájmeno", "můj, tvůj, jeho"],
      ["tázací zájmeno", "kdo, co, který"],
      ["číslovka", "slovní druh vyjadřující počet"],
      ["základní číslovka", "jeden, dva, tři"],
      ["řadová číslovka", "vyjadřuje pořadí"],
      ["násobná číslovka", "vyjadřuje kolikrát"],
      ["skloňování zájmen", "já – mě – mně"],
      ["skloňování číslovek", "dva – dvou – dvěma"],
    ],
    0
  ),
  ...G.records(
    [
      ["zájmeno", "zastupuje jméno"], ["číslovka", "vyjadřuje počet"],
      ["pátý", "vyjadřuje pořadí"], ["můj", "vyjadřuje vlastnictví"],
    ],
    0
  ),
], { avoid, seed: 10111 });

B["cj-osoby-zvirata-veci"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(
    [
      ["podstatné jméno obecné", "označuje osoby a věci obecně"],
      ["podstatné jméno vlastní", "označuje konkrétní osobu nebo místo"],
      ["životné podstatné jméno", "skloňuje se podle životného vzoru"],
      ["neživotné podstatné jméno", "skloňuje se podle neživotného vzoru"],
      ["rod mužský", "jeden ze tří rodů"],
      ["rod ženský", "rod podstatných jmen zakončených -a"],
      ["rod střední", "rod podstatných jmen zakončených -o"],
      ["osoba", "podstatné jméno označující člověka"],
      ["zvíře", "podstatné jméno označující zvíře"],
      ["věc", "podstatné jméno označující předmět"],
    ],
    0
  ),
  ...G.records(
    [
      ["obecné jméno", "pes, město"], ["vlastní jméno", "Praha, Rex"],
      ["rod mužský", "skloňuje se podle pán, hrad"], ["rod ženský", "skloňuje se podle žena, růže"],
    ],
    0
  ),
], { avoid, seed: 10121 });

// ---------- skladba ----------
B["cj-nadrazena-podrazena"] = ({ avoid = [] } = {}) => compose([
  ...G.rules(
    [
      ["věta hlavní", "může existovat samostatně"],
      ["věta vedlejší", "nemůže existovat samostatně"],
      ["souvětí souřadné", "věty jsou na sobě rovnocenné"],
      ["souvětí podřadné", "jedna věta je řídící, druhá závislá"],
      ["poměr slučovací", "věty se doplňují"],
      ["poměr odporovací", "věty si odporují"],
      ["poměr důsledkový", "jedna věta vyplývá z druhé"],
      ["poměr příčinný", "jedna věta je příčinou druhé"],
      ["spojka aby", "uvozuje vedlejší větu účelovou"],
      ["spojka protože", "uvozuje vedlejší větu příčinnou"],
    ],
    0
  ),
], { avoid, seed: 10131 });

B["cj-prima-rec"] = ({ avoid = [] } = {}) => compose([
  ...G.rules(
    [
      ["přímá řeč", "řeč postavy uvedená v uvozovkách"],
      ["nepřímá řeč", "řeč postavy převedená do vedlejší věty"],
      ["uvozovací věta", "uvádí přímou řeč"],
      ["dvojtečka", "stojí před přímou řečí"],
      ["uvozovky", "ohraničují přímou řeč"],
      ["pomlčka", "může uvést přímou řeč"],
      ["otazník", "ukončuje tázací přímou řeč"],
      ["věta uvozovací", "může stát uprostřed přímé řeči"],
      ["nepřímá řeč se spojkou že", "příklad převodu přímé řeči"],
      ["vnitřní monolog", "řeč postavy v myšlenkách"],
    ],
    0
  ),
  ...G.fillIn(
    [
      ["Otec řekl_ „Zítra jedeme na výlet.“", "řekl:", "Před přímou řečí píšeme dvojtečku."],
      ["Učitel se zeptal_ „Kdo to napsal?“", "zeptal:", "Před přímou řečí píšeme dvojtečku."],
      ["„Přijdu zítra_“ slíbila sestra.", "zítra,", "Přímou řeč oddělujeme od uvozovací věty čárkou."],
      ["„Nevím_“ odpověděl chlapec.", "nevím,", "Přímou řeč oddělujeme čárkou."],
    ],
    0
  ),
], { avoid, seed: 10141 });

B["cj-prirovnani-prislovi"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(
    [
      ["přirovnání", "srovnání pomocí slova jako"],
      ["Lež má krátké nohy", "přísloví o pravdě"],
      ["Kdo jinému jámu kopá, sám do ní padá", "přísloví o odplatě"],
      ["Bez práce nejsou koláče", "přísloví o práci"],
      ["Komu se nelení, tomu se zelení", "přísloví o píli"],
      ["Mluviti stříbro, mlčeti zlato", "přísloví o mlčení"],
      ["Ranní ptáče dál doskáče", "přísloví o časném vstávání"],
      ["Kdo šetří, má za tři", "přísloví o šetrnosti"],
      ["Jak se do lesa volá, tak se z lesa ozývá", "přísloví o odplatě"],
      ["Jablko nepadá daleko od stromu", "přísloví o rodové podobnosti"],
    ],
    0
  ),
], { avoid, seed: 10151 });

// ---------- sloh ----------
B["cj-spisovna"] = ({ avoid = [] } = {}) => compose([
  ...G.rules(
    [
      ["spisovná čeština", "používá se v písemném projevu"],
      ["nespisovná čeština", "používá se v běžné mluvě"],
      ["hovorová čeština", "nespisovná vrstva jazyka"],
      ["slang", "mluva zájmových skupin"],
      ["argot", "mluva okrajových skupin"],
      ["nářečí", "mluva určitého území"],
      ["spisovný jazyk", "jazyk škol a úřadů"],
      ["obecná čeština", "nespisovný útvar jazyka"],
      ["odborný jazyk", "jazyk vědy a techniky"],
      ["básnický jazyk", "jazyk literatury"],
    ],
    0
  ),
  ...G.feature(
    [
      ["spisovná čeština", "jazyk písemných projevů"],
      ["nářečí", "mluva určitého území"],
      ["slang", "mluva zájmových skupin"],
      ["hovorová čeština", "nespisovná běžná mluva"],
    ],
    0
  ),
], { avoid, seed: 10161 });

B["cj-8-utvary-jazyka"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(
    [
      ["útvar jazyka", "spisovná a nespisovná podoba jazyka"],
      ["spisovný jazyk", "útvar používaný v úředním styku"],
      ["nářečí", "útvar vázaný na území"],
      ["slang", "útvar zájmových skupin"],
      ["argot", "útvar okrajových skupin"],
      ["obecná čeština", "nespisovný útvar"],
      ["hovorová čeština", "útvar běžné mluvené komunikace"],
      ["odborný jazyk", "útvar vědy a techniky"],
      ["jazyk reklamy", "útvar propagace"],
      ["jazyk umělecké literatury", "útvar krásné literatury"],
    ],
    0
  ),
], { avoid, seed: 10171 });

B["cj-9-vyvoj-cestiny"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(
    [
      ["praslovanština", "společný jazyk Slovanů"],
      ["staroslověnština", "jazyk Cyrila a Metoděje"],
      ["čeština", "jazyk českého národa"],
      ["Kralická bible", "překlad Bible do češtiny"],
      ["Jan Blahoslav", "autor české gramatiky"],
      ["Josef Dobrovský", "zakladatel české jazykovědy"],
      ["Josef Jungmann", "autor českého slovníku"],
      ["národní obrození", "období rozvoje českého jazyka"],
      ["spisovná čeština", "úřední jazyk Česka"],
      ["slovenština", "jazyk slovenského národa"],
    ],
    0
  ),
  ...G.records(
    [
      ["staroslověnština", "jazyk Cyrila a Metoděje"], ["Dobrovský", "zakladatel jazykovědy"],
      ["Jungmann", "autor českého slovníku"], ["Kralická bible", "překlad Bible"],
    ],
    0
  ),
], { avoid, seed: 10181 });

B["cj-9-vetne-ekvivalenty"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(
    [
      ["větný ekvivalent", "výraz nahrazující větu"],
      ["pozdrav", "např. dobrý den"],
      ["oslovení", "např. Petře"],
      ["otázka", "např. Kde jsi byl?"],
      ["zvolání", "např. Pozor!"],
      ["vybídnutí", "např. Pojď sem!"],
      ["neslovesná věta", "věta bez slovesa"],
      ["heslo", "krátký výraz v reklamě"],
      ["návěští", "krátký text na vývěsce"],
      ["novinový titulek", "krátký nadpis zprávy"],
    ],
    0
  ),
  ...G.concepts(
    [
      ["větný ekvivalent", "výraz nahrazující větu"], ["pozdrav", "např. dobrý den"],
      ["zvolání", "např. pozor"], ["neslovesná věta", "věta bez slovesa"],
    ],
    0
  ),
], { avoid, seed: 10191 });

B["cj-cteni-porozumeni"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(
    [
      ["čtení s porozuměním", "schopnost rozumět textu"],
      ["odstavec", "část textu s jednou myšlenkou"],
      ["nadpis", "název textu"],
      ["hlavní myšlenka", "ústřední sdělení textu"],
      ["osnova", "struktura textu"],
      ["vyhledávání informací", "hledání údajů v textu"],
      ["postava", "účastník příběhu"],
      ["vypravěč", "ten, kdo text vypráví"],
      ["důležité informace", "klíčové údaje textu"],
      ["závěr textu", "poslední část textu"],
    ],
    0
  ),
], { avoid, seed: 10201 });

// ---------- mateřský jazyk: Kurzy z jiných předmětů vedené pod češtinou ----------
B["cj-c-tenari-a-knihy"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(
    [
      ["kniha", "svazek listů s textem"],
      ["autor", "napsal knihu"],
      ["ilustrátor", "nakreslil obrázky v knize"],
      ["nakladatelství", "vydává knihy"],
      ["knihovna", "půjčuje knihy"],
      ["čtenář", "čte knihy"],
      ["obálka", "vnější strana knihy"],
      ["kapitola", "oddíl knihy"],
      ["literární žánr", "druh literárního díla"],
      ["e-kniha", "kniha v elektronické podobě"],
    ],
    0
  ),
], { avoid, seed: 10221 });

B["lit-basne-a-rymy"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(
    [
      ["rym", "shoda na konci veršů"],
      ["verš", "jeden řádek básně"],
      ["sloka", "skupina veršů"],
      ["báseň", "text psaný ve verších"],
      ["refrén", "opakující se část básně"],
      ["básník", "autor básní"],
      ["lyrika", "poezie vyjadřující pocity"],
      ["epika", "literatura s dějem"],
      ["zvukomalba", "napodobení zvuku slovy"],
      ["metafora", "přenos významu"],
    ],
    0
  ),
], { avoid, seed: 10231 });

B["nj-kazdodenni-komunikace"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(
    [
      ["Guten Tag", "německý pozdrav dobrý den"],
      ["Guten Morgen", "německy dobré ráno"],
      ["Auf Wiedersehen", "německy na shledanou"],
      ["Danke", "německy děkuji"],
      ["Bitte", "německy prosím"],
      ["Entschuldigung", "německy promiňte"],
      ["Wie geht es dir?", "německy jak se máš"],
      ["Ich heiße", "německy jmenuji se"],
      ["Ich verstehe nicht", "německy nerozumím"],
      ["Tschüss", "německy ahoj při loučení"],
    ],
    0
  ),
], { avoid, seed: 10241 });

B["rj-cestovani"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(
    [
      ["аэропорт", "rusky letiště"],
      ["вокзал", "rusky nádraží"],
      ["билет", "rusky jízdenka"],
      ["отель", "rusky hotel"],
      ["паспорт", "rusky pas"],
      ["чемодан", "rusky kufr"],
      ["поезд", "rusky vlak"],
      ["самолёт", "rusky letadlo"],
      ["турист", "rusky turista"],
      ["памятник", "rusky památka"],
    ],
    0
  ),
], { avoid, seed: 10251 });

B["zem-voda-na-zemi"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(
    [
      ["řeka", "tekoucí vodní tok"],
      ["jezero", "vnitrozemská vodní plocha"],
      ["rybník", "uměle založená vodní plocha"],
      ["potok", "menší tekoucí voda"],
      ["přehrada", "umělé jezero na řece"],
      ["podzemní voda", "voda v půdě a horninách"],
      ["pramen", "výron podzemní vody"],
      ["srážky", "déšť a sníh"],
      ["koloběh vody", "pohyb vody v přírodě"],
      ["pitná voda", "voda bezpečná k pití"],
    ],
    0
  ),
], { avoid, seed: 10261 });

B["prir-lidske-telo"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(
    [
      ["mozek", "řídí tělo"],
      ["srdce", "pohání krev"],
      ["plíce", "dýchání"],
      ["žaludek", "trávení"],
      ["játra", "největší žláza"],
      ["ledviny", "vylučování"],
      ["kostra", "soustava kostí"],
      ["svaly", "umožňují pohyb"],
      ["kůže", "ochrana těla"],
      ["krev", "rozvádí živiny a kyslík"],
    ],
    0
  ),
], { avoid, seed: 10271 });

B["obc-financni-gramotnost"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(
    [
      ["příjem", "peníze, které dostáváme"],
      ["výdaj", "peníze, které vydáváme"],
      ["rozpočet", "plán příjmů a výdajů"],
      ["úspory", "peníze odložené stranou"],
      ["půjčka", "peníze s povinností splácení"],
      ["úrok", "odměna za půjčku"],
      ["banka", "instituce spravující peníze"],
      ["bankovní účet", "místo pro uložení peněz"],
      ["daň", "povinný odvod státu"],
      ["měna", "platidlo státu"],
    ],
    0
  ),
], { avoid, seed: 10281 });

B["fr-jidlo-a-rodina"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(
    [
      ["le pain", "francouzsky chléb"],
      ["le fromage", "francouzsky sýr"],
      ["la famille", "francouzsky rodina"],
      ["le père", "francouzsky otec"],
      ["la mère", "francouzsky matka"],
      ["le frère", "francouzsky bratr"],
      ["la sœur", "francouzsky sestra"],
      ["l'eau", "francouzsky voda"],
      ["le vin", "francouzsky víno"],
      ["le repas", "francouzsky jídlo"],
    ],
    0
  ),
], { avoid, seed: 10291 });

B["es-mesto-a-smer"] = ({ avoid = [] } = {}) => compose([
  ...G.feature(
    [
      ["la ciudad", "španělsky město"],
      ["la calle", "španělsky ulice"],
      ["la plaza", "španělsky náměstí"],
      ["izquierda", "španělsky vlevo"],
      ["derecha", "španělsky vpravo"],
      ["todo recto", "španělsky stále rovně"],
      ["el centro", "španělsky centrum"],
      ["la estación", "španělsky nádraží"],
      ["el museo", "španělsky muzeum"],
      ["la tienda", "španělsky obchod"],
    ],
    0
  ),
], { avoid, seed: 10301 });

module.exports = B;
