// Sdílená zeměpisná data (pole řádků), ze kterých se skládají banky kurzů.
// Soubor začíná podtržítkem, generátor ho nenačítá jako banku kurzů.
"use strict";

// kraj → krajské město
const CZ_KRAJE = [
  ["Hlavní město Praha", "Praha"],
  ["Středočeský kraj", "Praha"],
  ["Jihočeský kraj", "České Budějovice"],
  ["Plzeňský kraj", "Plzeň"],
  ["Karlovarský kraj", "Karlovy Vary"],
  ["Ústecký kraj", "Ústí nad Labem"],
  ["Liberecký kraj", "Liberec"],
  ["Královéhradecký kraj", "Hradec Králové"],
  ["Pardubický kraj", "Pardubice"],
  ["Kraj Vysočina", "Jihlava"],
  ["Jihomoravský kraj", "Brno"],
  ["Olomoucký kraj", "Olomouc"],
  ["Zlínský kraj", "Zlín"],
  ["Moravskoslezský kraj", "Ostrava"],
];

// město → kraj
const CZ_MESTA = [
  ["Praha", "Hlavní město Praha"], ["Brno", "Jihomoravský kraj"], ["Ostrava", "Moravskoslezský kraj"],
  ["Plzeň", "Plzeňský kraj"], ["Liberec", "Liberecký kraj"], ["Olomouc", "Olomoucký kraj"],
  ["České Budějovice", "Jihočeský kraj"], ["Hradec Králové", "Královéhradecký kraj"],
  ["Ústí nad Labem", "Ústecký kraj"], ["Pardubice", "Pardubický kraj"], ["Zlín", "Zlínský kraj"],
  ["Jihlava", "Kraj Vysočina"], ["Karlovy Vary", "Karlovarský kraj"], ["Kladno", "Středočeský kraj"],
  ["Mladá Boleslav", "Středočeský kraj"], ["Český Krumlov", "Jihočeský kraj"], ["Karlštejn", "Středočeský kraj"],
  ["Kutná Hora", "Středočeský kraj"], ["Tábor", "Jihočeský kraj"], ["Opava", "Moravskoslezský kraj"],
];

// české řeky → kde pramení / kam tečou
const CZ_REKY = [
  ["Vltava", "pramení na Šumavě a ústí do Labe", ["pramení v Krkonoších a ústí do Odry", "pramení v Jeseníkách a ústí do Dunaje", "pramení v Beskydech a ústí do Visly"]],
  ["Labe", "pramení v Krkonoších a ústí do Severního moře", ["pramení na Šumavě a ústí do Černého moře", "pramení v Alpách a ústí do Baltského moře", "pramení v Jeseníkách a ústí do Jaderského moře"]],
  ["Morava", "pramení v Jeseníkách a ústí do Dunaje", ["pramení na Šumavě a ústí do Labe", "pramení v Krkonoších a ústí do Odry", "pramení v Beskydech a ústí do Visly"]],
  ["Odra", "pramení v Oderských vrších a ústí do Baltského moře", ["pramení na Šumavě a ústí do Severního moře", "pramení v Krkonoších a ústí do Černého moře", "pramení v Jeseníkách a ústí do Dunaje"]],
  ["Ohře", "pramení v Německu a ústí do Labe", ["pramení v Polsku a ústí do Odry", "pramení na Šumavě a ústí do Vltavy", "pramení v Rakousku a ústí do Moravy"]],
  ["Berounka", "vzniká soutokem a ústí do Vltavy", ["pramení v Krkonoších a ústí do Labe", "pramení v Jeseníkách a ústí do Moravy", "pramení v Alpách a ústí do Dunaje"]],
  ["Sázava", "přitéká do Vltavy", ["přitéká do Labe", "přitéká do Moravy", "přitéká do Odry"]],
  ["Jihlava", "přitéká do Dyje", ["přitéká do Labe", "přitéká do Odry", "přitéká do Vltavy"]],
  ["Dyje", "přitéká do Moravy", ["přitéká do Labe", "přitéká do Vltavy", "přitéká do Odry"]],
];

// česká pohoří → nejvyšší hora
const CZ_HORY = [
  ["Krkonoše", "Sněžka"], ["Šumava", "Plechý"], ["Jeseníky", "Praděd"], ["Beskydy", "Lysá hora"],
  ["Orlické hory", "Velká Deštná"], ["Krušné hory", "Klínovec"], ["Jizerské hory", "Smrk"],
  ["České středohoří", "Milešovka"], ["Moravskoslezské Beskydy", "Lysá hora"], ["Žďárské vrchy", "Devět skal"],
];

// řeky světa
const SVET_REKY = [
  ["Nil", "Afrika", "Středozemní moře"], ["Amazonka", "Jižní Amerika", "Atlantský oceán"],
  ["Jang-c'-ťiang", "Asie", "Východočínské moře"], ["Mississippi", "Severní Amerika", "Mexický záliv"],
  ["Jenisej", "Asie", "Karské moře"], ["Ob", "Asie", "Karské moře"], ["Lena", "Asie", "Moře Laptevových"],
  ["Kongo", "Afrika", "Atlantský oceán"], ["Niger", "Afrika", "Guinejský záliv"], ["Dunaj", "Evropa", "Černé moře"],
  ["Volha", "Evropa", "Kaspické moře"], ["Rýn", "Evropa", "Severní moře"], ["Labe", "Evropa", "Severní moře"],
  ["Ganga", "Asie", "Bengálský záliv"], ["Indus", "Asie", "Arabské moře"], ["Eufrat", "Asie", "Perský záliv"],
  ["Mekong", "Asie", "Jihočínské moře"], ["Paraná", "Jižní Amerika", "Atlantský oceán"], ["Orinoko", "Jižní Amerika", "Atlantský oceán"],
  ["Murray", "Austrálie", "Jižní oceán"], ["Zambezi", "Afrika", "Indický oceán"], ["Huang He", "Asie", "Bohajský záliv"],
];

// hory světa
const SVET_HORY = [
  ["Mount Everest", "Himálaj", "Asie", 8849],
  ["K2", "Karákorám", "Asie", 8611],
  ["Kangčendženga", "Himálaj", "Asie", 8586],
  ["Aconcagua", "Andy", "Jižní Amerika", 6961],
  ["Denali", "Aljašské hory", "Severní Amerika", 6190],
  ["Kilimandžáro", "Východoafrická vysočina", "Afrika", 5895],
  ["Elbrus", "Kavkaz", "Evropa", 5642],
  ["Mont Blanc", "Alpy", "Evropa", 4808],
  ["Vinson", "Ellsworthovo pohoří", "Antarktida", 4892],
  ["Puncak Jaya", "Maokské hory", "Austrálie a Oceánie", 4884],
];

// jezera
const JEZERA = [
  ["Kaspické moře", "největší jezero světa", "Asie/Evropa"],
  ["Bajkal", "nejhlubší jezero světa", "Asie"],
  ["Horní jezero", "největší z Velkých jezer", "Severní Amerika"],
  ["Viktoriino jezero", "největší jezero Afriky", "Afrika"],
  ["Tanganika", "druhé nejhlubší jezero světa", "Afrika"],
  ["Mrtvé moře", "nejníže položené jezero světa", "Asie"],
  ["Ladožské jezero", "největší jezero Evropy", "Evropa"],
  ["Titicaca", "nejvýše položené velké jezero", "Jižní Amerika"],
];

// pouště
const POUSTE = [
  ["Sahara", "Afrika", "největší horká poušť světa"],
  ["Gobi", "Asie", "poušť v Číně a Mongolsku"],
  ["Kalahari", "Afrika", "poušť na jihu Afriky"],
  ["Atacama", "Jižní Amerika", "nejsušší poušť světa"],
  ["Arabská poušť", "Asie", "poušť na Arabském poloostrově"],
  ["Velká Viktoriina poušť", "Austrálie a Oceánie", "poušť v Austrálii"],
  ["Thar", "Asie", "poušť v Indii a Pákistánu"],
  ["Namib", "Afrika", "poušť u pobřeží Atlantiku"],
];

// evropské státy – rozšířený seznam (stát, hlavní město, oblast)
const EVROPA_STATY = [
  ["Česko", "Praha"], ["Slovensko", "Bratislava"], ["Polsko", "Varšava"], ["Německo", "Berlín"],
  ["Rakousko", "Vídeň"], ["Maďarsko", "Budapešť"], ["Slovinsko", "Lublaň"], ["Chorvatsko", "Záhřeb"],
  ["Itálie", "Řím"], ["Francie", "Paříž"], ["Španělsko", "Madrid"], ["Portugalsko", "Lisabon"],
  ["Belgie", "Brusel"], ["Nizozemsko", "Amsterdam"], ["Lucembursko", "Lucemburk"], ["Švýcarsko", "Bern"],
  ["Dánsko", "Kodaň"], ["Norsko", "Oslo"], ["Švédsko", "Stockholm"], ["Finsko", "Helsinky"],
  ["Island", "Reykjavík"], ["Irsko", "Dublin"], ["Velká Británie", "Londýn"], ["Estonsko", "Tallinn"],
  ["Lotyšsko", "Riga"], ["Litva", "Vilnius"], ["Bělorusko", "Minsk"], ["Ukrajina", "Kyjev"],
  ["Rumunsko", "Bukurešť"], ["Bulharsko", "Sofie"], ["Řecko", "Atény"], ["Srbsko", "Bělehrad"],
  ["Bosna a Hercegovina", "Sarajevo"], ["Černá Hora", "Podgorica"], ["Severní Makedonie", "Skopje"],
  ["Albánie", "Tirana"], ["Moldavsko", "Kišiněv"], ["Malta", "Valletta"], ["Kypr", "Nikósie"],
  ["Rusko", "Moskva"], ["Turecko", "Ankara"],
];

// svět – státy a hlavní města
const SVET_STATY = [
  ["Čína", "Peking"], ["Japonsko", "Tokio"], ["Indie", "Nové Dillí"], ["Indonésie", "Jakarta"],
  ["Vietnam", "Hanoj"], ["Thajsko", "Bangkok"], ["Jižní Korea", "Soul"], ["Mongolsko", "Ulánbátar"],
  ["Írán", "Teherán"], ["Irák", "Bagdád"], ["Turecko", "Ankara"], ["Saúdská Arábie", "Rijád"],
  ["Izrael", "Jeruzalém"], ["Egypt", "Káhira"], ["Maroko", "Rabat"], ["Alžírsko", "Alžír"],
  ["Nigérie", "Abuja"], ["Keňa", "Nairobi"], ["Etiopie", "Addis Abeba"], ["Jihoafrická republika", "Pretoria"],
  ["USA", "Washington, D.C."], ["Kanada", "Ottawa"], ["Mexiko", "Ciudad de México"], ["Brazílie", "Brasília"],
  ["Argentina", "Buenos Aires"], ["Chile", "Santiago de Chile"], ["Peru", "Lima"], ["Kolumbie", "Bogotá"],
  ["Venezuela", "Caracas"], ["Austrálie", "Canberra"], ["Nový Zéland", "Wellington"], ["Rusko", "Moskva"],
  ["Kazachstán", "Astana"], ["Pákistán", "Islámábád"], ["Bangladéš", "Dháka"], ["Filipíny", "Manila"],
  ["Malajsie", "Kuala Lumpur"], ["Norsko", "Oslo"], ["Švédsko", "Stockholm"], ["Finsko", "Helsinky"],
];

// světadíly a jejich rozloha / počet obyvatel
const SVETADILY = [
  ["Asie", "největší světadíl", "nejvíce obyvatel"],
  ["Afrika", "druhý největší světadíl", "nejrychleji rostoucí populace"],
  ["Severní Amerika", "třetí největší světadíl", "USA a Kanada"],
  ["Jižní Amerika", "čtvrtý největší světadíl", "Amazonie"],
  ["Antarktida", "nejchladnější světadíl", "žádní stálí obyvatelé"],
  ["Evropa", "šestý největší světadíl", "nejhustěji osídlená část světa"],
  ["Austrálie", "nejmenší světadíl", "kontinent a stát v jednom"],
  ["Evropa", "světadíl, kde leží Česko", "střední Evropa"],
  ["Asie", "světadíl, kde leží Čína", "nejvyšší hora světa"],
  ["Afrika", "světadíl, kde leží Egypt", "Sahara"],
  ["Antarktida", "kolem jižního pólu", "tučňáci"],
];

// podnebné pásy a jevy
const PODNEBI = [
  ["tropický pás", "celoročně vysoké teploty, hodně srážek", ["střídání čtyř ročních období", "velmi chladné zimy a krátká léta", "výrazné suché a vlhké období"]],
  ["mírný pás", "střídání čtyř ročních období", ["celoročně vysoké teploty", "celoročně mráz a sníh", "jen suché období"]],
  ["polární pás", "nízké teploty a věčný led", ["horká léta a mírné zimy", "střídání čtyř ročních období", "pravidelné monzuny"]],
  ["subtropický pás", "teplá suchá léta a mírné deštivé zimy", ["celoroční mráz", "čtyři roční období", "celoroční déšť"]],
];

// struktura Země / desková tektonika
const ZEME_VRSTVY = [
  ["zemská kůra", "nejtenčí a nejsvrchnější vrstva"],
  ["plášť", "vrstva pod zemskou kůrou s magmatem"],
  ["zemské jádro", "nejhlubší vrstva z železa a niklu"],
  ["litosféra", "pevný obal Země tvořený deskami"],
  ["astenosféra", "částečně roztavený plášť pod litosférou"],
  ["atmosféra", "vzdušný obal Země"],
  ["hydrosféra", "vodní obal Země"],
  ["biosféra", "živý obal Země"],
];

const TEKTONIKA = [
  ["zemětřesení", "uvolnění energie při pohybu litosférických desek"],
  ["sopka", "místo, kde na povrch vystupuje magma"],
  ["vrásnění", "vznik pohoří tlakem při srážce desek"],
  ["zlom", "prasklina v zemské kůře, kde se desky posouvají"],
  ["subdukce", "podsouvání jedné desky pod druhou"],
  ["epicentrum", "bod na povrchu nad ohniskem zemětřesení"],
  ["Ohnivý kruh", "pásmo sopek a zemětřesení kolem Tichého oceánu"],
  ["Pangea", "dávný superkontinent"],
];

// vesmír a planeta Země
const VESMIR = [
  ["Merkur", "planeta nejblíže Slunci", "8"],
  ["Venuše", "druhá planeta od Slunce, nejteplejší", "8"],
  ["Země", "třetí planeta od Slunce", "8"],
  ["Mars", "čtvrtá planeta, červená planeta", "8"],
  ["Jupiter", "největší planeta", "16"],
  ["Saturn", "planeta s nejvýraznějšími prstenci", "16"],
  ["Uran", "planeta, která se otáčí „v leže“", "16"],
  ["Neptun", "nejvzdálenější planeta od Slunce", "16"],
];

module.exports = {
  CZ_KRAJE, CZ_MESTA, CZ_REKY, CZ_HORY, SVET_REKY, SVET_HORY, JEZERA, POUSTE,
  EVROPA_STATY, SVET_STATY, SVETADILY, PODNEBI, ZEME_VRSTVY, TEKTONIKA, VESMIR,
};

// ===== doplňky: ČR =====
const CZ_UNESCO = [
  ["Praha", "historické centrum města"], ["Český Krumlov", "historické centrum města"],
  ["Telč", "historické náměstí s renesančními domy"], ["Kutná Hora", "kostel sv. Barbory a historické centrum"],
  ["Lednice–Valtice", "kulturní krajina se zámky"], ["Kroměříž", "zámek a zahrady"],
  ["Litomyšl", "renesanční zámek"], ["Třebíč", "židovská čtvrť a bazilika sv. Prokopa"],
  ["Holašovice", "vesnice se selským barokem"], ["Villa Tugendhat", "funkcionalistická vila v Brně"],
  ["Kladruby nad Labem", "hřebčín starokladrubských koní"], ["Žatec", "chmelařská krajina a město chmele"],
];

const CZ_MESTA_ZAJIMAVA = [
  ["Brno", "druhé největší město ČR"], ["Ostrava", "průmyslové centrum Moravy"],
  ["Plzeň", "město piva Pilsner Urquell"], ["České Budějovice", "město Budvaru"],
  ["Karlovy Vary", "lázeňské město s horkými prameny"], ["Olomouc", "univerzitní město na Hané"],
  ["Liberec", "město pod Ještědem"], ["Zlín", "město Baťových obuvnických závodů"],
  ["Kutná Hora", "stříbrné doly a kostnice"], ["Telč", "město renesančních domů na náměstí"],
  ["Český Krumlov", "město na Vltavě pod zámkem"], ["Hradec Králové", "město na soutoku Labe a Orlice"],
];

const CZ_SOUSEDE = [
  ["Německo", "nejdelší hranice s ČR"], ["Polsko", "soused na severovýchodě"],
  ["Slovensko", "soused na východě"], ["Rakousko", "soused na jihu"],
];

const CZ_VODNI_DILA = [
  ["Orlík", "přehrada na Vltavě"], ["Lipno", "přehrada na Vltavě na Šumavě"],
  ["Slapy", "přehrada na Vltavě u Prahy"], ["Nové Mlýny", "soustava nádrží na Dyji"],
  ["Nechanice", "přehrada na Úhlavě"], ["Hněvkovice", "přehrada na Vltavě u Temelína"],
];

const CZ_NEROSTNE = [
  ["černé uhlí", "Ostravsko a Karvinsko"], ["hnědé uhlí", "Mostecko a Sokolovsko"],
  ["kaolin", "Karlovarsko"], ["granát", "České středohoří"], ["grafit", "jižní Čechy"],
  ["vápenec", "Český a Moravský kras"], ["sklářský písek", "severní Čechy"], ["uran", "Dolní Rožínka"],
  ["vltavín", "jižní Čechy"], ["sádrovec", "Opavsko"],
];

const EU_FAKTA = [
  ["27", "počet členských států EU"], ["euro", "měna většiny států EU"],
  ["Brusel", "sídlo Evropské komise"], ["Štrasburk", "sídlo Evropského parlamentu"],
  ["9. května", "Den Evropy"], ["Chorvatsko", "stát, který do EU vstoupil v roce 2013"],
  ["Velká Británie", "stát, který z EU vystoupil v roce 2020"], ["Schengen", "oblast bez hraničních kontrol"],
  ["Evropský parlament", "volený orgán EU"], ["Óda na radost", "hymna EU"],
];


// české rybníky a jezera
const RYBNIKY = [
  ["Rožmberk", "největší český rybník"],
  ["Bezdrev", "druhý největší český rybník"],
  ["Máchovo jezero", "rybník v severních Čechách"],
  ["Černé jezero", "největší ledovcové jezero na Šumavě"],
  ["Čertovo jezero", "ledovcové jezero na Šumavě"],
  ["Milada", "rekultivované jezero u Chabařovic"],
];

module.exports.RYBNIKY = RYBNIKY;
module.exports.CZ_UNESCO = CZ_UNESCO;
module.exports.CZ_MESTA_ZAJIMAVA = CZ_MESTA_ZAJIMAVA;
module.exports.CZ_SOUSEDE = CZ_SOUSEDE;
module.exports.CZ_VODNI_DILA = CZ_VODNI_DILA;
module.exports.CZ_NEROSTNE = CZ_NEROSTNE;
module.exports.EU_FAKTA = EU_FAKTA;

const OCEANY = [
  ["Tichý oceán", "největší a nejhlubší oceán"],
  ["Atlantský oceán", "oceán mezi Evropou a Amerikou"],
  ["Indický oceán", "oceán mezi Afrikou, Asií a Austrálií"],
  ["Severní ledový oceán", "nejmenší a nejchladnější oceán"],
  ["Jižní oceán", "oceán kolem Antarktidy"],
];
module.exports.OCEANY = OCEANY;

// ===== regionální fakta (pojem → popis) =====
const ASIE_FAKTA = [
  ["Mount Everest", "nejvyšší hora světa v Himálaji"],
  ["Himálaj", "pohoří s nejvyššími horami světa"],
  ["Bajkal", "nejhlubší jezero světa v Rusku"],
  ["Gobi", "poušť v Číně a Mongolsku"],
  ["Jang-c'-ťiang", "nejdelší řeka Číny"],
  ["Huang He", "žlutá řeka v Číně"],
  ["Sibiř", "rozsáhlá řídce osídlená část Ruska"],
  ["Mrtvé moře", "nejslanější jezero světa"],
  ["Indie", "země s nejvíce obyvateli"],
  ["Indonésie", "ostrovní stát s tisíci ostrovy"],
  ["Mekong", "řeka v jihovýchodní Asii"],
  ["Tibet", "náhorní plošina v Asii"],
];
const AFRIKA_FAKTA = [
  ["Sahara", "největší horká poušť světa"],
  ["Nil", "nejdelší řeka Afriky"],
  ["Kilimandžáro", "nejvyšší hora Afriky"],
  ["Viktoriino jezero", "největší jezero Afriky"],
  ["Kongo", "řeka a stát ve střední Africe"],
  ["Kalahari", "poušť na jihu Afriky"],
  ["Madagaskar", "největší ostrov Afriky"],
  ["Kapské město", "město na jihu Afriky"],
  ["Suezský průplav", "průplav mezi Afrikou a Asií"],
  ["Nigérie", "nejlidnatější stát Afriky"],
  ["Egypt", "země s pyramidami u Nilu"],
  ["Tanganika", "druhé nejhlubší jezero světa"],
];
const SEVERNI_AMERIKA_FAKTA = [
  ["Mississippi", "řeka protékající USA"],
  ["Skalnaté hory", "pohoří na západě Severní Ameriky"],
  ["Niagarské vodopády", "vodopády na hranici USA a Kanady"],
  ["Grónsko", "největší ostrov světa"],
  ["Velká jezera", "skupina jezer mezi USA a Kanadou"],
  ["Grand Canyon", "kaňon v Coloradu"],
  ["Denali", "nejvyšší hora Severní Ameriky"],
  ["Mexiko", "země s Aztéky a Mayskou civilizací"],
  ["Ottawa", "hlavní město Kanady"],
  ["Washington, D.C.", "hlavní město USA"],
  ["Florida", "poloostrov na jihovýchodě USA"],
  ["Aljaška", "nejsevernější stát USA"],
];
const JIZNI_AMERIKA_FAKTA = [
  ["Amazonka", "řeka s největším průtokem světa"],
  ["Andy", "nejdelší horské pásmo světa"],
  ["Aconcagua", "nejvyšší hora Jižní Ameriky"],
  ["Atacama", "nejsušší poušť světa"],
  ["Titicaca", "nejvýše položené jezero světa"],
  ["Brazílie", "největší stát Jižní Ameriky"],
  ["Patagonie", "oblast na jihu Jižní Ameriky"],
  ["Galapágy", "ostrovy u Ekvádoru"],
  ["Amazonie", "největší deštný prales světa"],
  ["Orinoko", "řeka ve Venezuele"],
  ["La Paz", "nejvýše položené hlavní město světa"],
  ["Buenos Aires", "hlavní město Argentiny"],
];
const AUSTRALIE_FAKTA = [
  ["Austrálie", "nejmenší světadíl"],
  ["Sydney", "největší město Austrálie"],
  ["Canberra", "hlavní město Austrálie"],
  ["Uluru", "červený monolit v Austrálii"],
  ["Velký bariérový útes", "největší korálový útes světa"],
  ["klokan", "vačnatec typický pro Austrálii"],
  ["koala", "vačnatec žijící na stromech"],
  ["Murray", "nejdelší řeka Austrálie"],
  ["Nový Zéland", "ostrovní stát s Maory"],
  ["Wellington", "hlavní město Nového Zélandu"],
  ["Tasmánie", "ostrov jižně od Austrálie"],
  ["Papua-Nová Guinea", "ostrovní stát severně od Austrálie"],
];
const CINA_JAPONSKO = [
  ["Peking", "hlavní město Číny"],
  ["Tokio", "hlavní město Japonska"],
  ["Šanghaj", "největší čínské město"],
  ["Jang-c'-ťiang", "nejdelší řeka Číny"],
  ["Huang He", "žlutá řeka v Číně"],
  ["Mount Everest", "nejvyšší hora v Himálaji"],
  ["Fudži", "nejvyšší hora Japonska"],
  ["Velká čínská zeď", "opevnění na severu Číny"],
  ["samuraj", "japonský bojovník"],
  ["kimono", "tradiční japonský oděv"],
  ["sushi", "japonské jídlo z rýže a ryb"],
  ["Gobi", "poušť v Číně a Mongolsku"],
];
const INDIE_ASIE = [
  ["Nové Dillí", "hlavní město Indie"],
  ["Jakarta", "hlavní město Indonésie"],
  ["Bangkok", "hlavní město Thajska"],
  ["Hanoj", "hlavní město Vietnamu"],
  ["Manila", "hlavní město Filipín"],
  ["Himálaj", "pohoří severně od Indie"],
  ["Ganga", "posvátná řeka Indie"],
  ["monzun", "sezónní vítr v jižní Asii"],
  ["tajfun", "tropická bouře v jihovýchodní Asii"],
  ["Bali", "indonéský ostrov známý turismem"],
  ["Angkor Wat", "chrámový komplex v Kambodži"],
  ["ríže", "základní potravina jihovýchodní Asie"],
];
const BLIZKY_VYCHOD = [
  ["Ankara", "hlavní město Turecka"],
  ["Teherán", "hlavní město Íránu"],
  ["Bagdád", "hlavní město Iráku"],
  ["Rijád", "hlavní město Saúdské Arábie"],
  ["Jeruzalém", "město v Izraeli"],
  ["Mrtvé moře", "nejslanější jezero světa"],
  ["Eufrat", "řeka v Mezopotámii"],
  ["Tigris", "řeka v Mezopotámii"],
  ["Kaspické moře", "největší jezero světa"],
  ["Arábie", "poloostrov s pouštěmi a ropou"],
  ["ropa", "nejdůležitější surovina regiónu"],
  ["Damask", "hlavní město Sýrie"],
];
const AFRIKA_REGIONY = [
  ["Sahara", "největší horká poušť světa"],
  ["Nil", "nejdelší řeka Afriky"],
  ["Káhira", "hlavní město Egypta"],
  ["Asuánská přehrada", "přehrada na Nilu"],
  ["Kapské město", "město na jihu Afriky"],
  ["Kilimandžáro", "nejvyšší hora Afriky"],
  ["Viktoriiny vodopády", "vodopády na Zambezi"],
  ["Nairobi", "hlavní město Keni"],
  ["Kalahari", "poušť na jihu Afriky"],
  ["Madagaskar", "největší ostrov Afriky"],
  ["savana", "travnatá krajina s baobaby"],
  ["Kongo", "řeka ve střední Africe"],
];
const USA_KANADA = [
  ["Washington, D.C.", "hlavní město USA"],
  ["Ottawa", "hlavní město Kanady"],
  ["New York", "největší město USA"],
  ["Toronto", "největší město Kanady"],
  ["Mississippi", "nejdelší řeka USA"],
  ["Skalnaté hory", "pohoří na západě"],
  ["Niagarské vodopády", "vodopády na hranici USA a Kanady"],
  ["Velká jezera", "jezera mezi USA a Kanadou"],
  ["Aljaška", "nejsevernější stát USA"],
  ["Havaj", "ostrovy v Tichém oceánu"],
  ["Quebec", "francouzsky mluvící provincie Kanady"],
  ["Grand Canyon", "kaňon v Arizoně"],
];
const LATINSKA_AMERIKA = [
  ["Amazonka", "řeka s největším průtokem"],
  ["Andy", "nejdelší horské pásmo světa"],
  ["Amazonie", "největší deštný prales"],
  ["Aconcagua", "nejvyšší hora Ameriky"],
  ["Brasília", "hlavní město Brazílie"],
  ["Buenos Aires", "hlavní město Argentiny"],
  ["Lima", "hlavní město Peru"],
  ["Bogotá", "hlavní město Kolumbie"],
  ["Machu Picchu", "incká pevnost v Peru"],
  ["Titicaca", "jezero v Andách"],
  ["Atacama", "nejsušší poušť světa"],
  ["Patagonie", "jižní část Ameriky"],
];

module.exports.ASIE_FAKTA = ASIE_FAKTA;
module.exports.AFRIKA_FAKTA = AFRIKA_FAKTA;
module.exports.SEVERNI_AMERIKA_FAKTA = SEVERNI_AMERIKA_FAKTA;
module.exports.JIZNI_AMERIKA_FAKTA = JIZNI_AMERIKA_FAKTA;
module.exports.AUSTRALIE_FAKTA = AUSTRALIE_FAKTA;
module.exports.CINA_JAPONSKO = CINA_JAPONSKO;
module.exports.INDIE_ASIE = INDIE_ASIE;
module.exports.BLIZKY_VYCHOD = BLIZKY_VYCHOD;
module.exports.AFRIKA_REGIONY = AFRIKA_REGIONY;
module.exports.USA_KANADA = USA_KANADA;
module.exports.LATINSKA_AMERIKA = LATINSKA_AMERIKA;
