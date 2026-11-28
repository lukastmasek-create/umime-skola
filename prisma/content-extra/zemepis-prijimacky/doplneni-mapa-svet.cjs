// Doplňky pro zemepis-prijimacky: mapa/měřítko a svět.
// Kmenové kurzy mají hodně šablonovitých definic („Co znamená pojem buzola?“),
// tady přidávám počítání s měřítkem a zeměpisné rekordy.
module.exports = { extra: {
  // ---------------- Mapa, měřítko, souřadnice ----------------
  "zem-p-mapa": [
    [1, "Co je atlas?", "kniha map", ["přístroj na měření", "seznam měst", "druh kompasu"], "Atlas je kniha map."],
    [1, "Která barva na mapě obvykle označuje nížiny?", "zelená", ["hnědá", "modrá", "bílá"], "Zelená = nížina, hnědá = hora."],
    [1, "K čemu slouží GPS?", "k určení polohy a navigaci", ["k měření teploty", "k fotografování", "k měření vlhkosti"], "GPS určuje polohu."],
    [2, "Co jsou poledníky?", "čáry spojující severní a jižní pól", ["čáry rovnoběžné s rovníkem", "hranice států", "vrstevnice"], "Poledníky jdou od pólu k pólu."],
    [2, "Co je nadmořská výška?", "výška místa nad hladinou moře", ["výška budovy", "hloubka řeky", "vzdálenost od rovníku"], "Nadmořská výška se měří v metrech."],
    [2, "Co znamená měřítko 1 : 1 000 000?", "1 cm na mapě = 10 km", ["1 cm = 1 km", "1 cm = 100 m", "1 cm = 100 km"], "Milion cm = 10 km."],
    [3, "Kde se sbíhají všechny poledníky?", "v pólech", ["na rovníku", "na obratníku", "v Greenwichi"], "Poledníky se sbíhají v pólech."],
    [3, "Co je zeměpisná síť?", "síť rovnoběžek a poledníků", ["síť silnic", "síť řek", "síť vrstevnic"], "Zeměpisná síť pokrývá glóbus."],
    [3, "Co znamená měřítko 1 : 10 000?", "1 cm na mapě = 100 m", ["1 cm = 10 m", "1 cm = 1 km", "1 cm = 10 km"], "10 000 cm = 100 m."],
    [4, "Jak se nazývá mapa zaměřená na jedno téma (např. podnebí)?", "tematická mapa", ["plán", "atlas", "glóbus"], "Tematická mapa má jedno téma."],
    [4, "Na mapě 1 : 500 000 jsou dvě města 4 cm od sebe. Jaká je vzdálenost?", "20 km", ["2 km", "200 km", "5 km"], "4 × 5 km = 20 km."],
    [4, "Jaká je skutečná délka 3 cm na mapě 1 : 200 000?", "6 km", ["600 m", "60 km", "2 km"], "3 × 2 km = 6 km."],
    [5, "Na mapě 1 : 400 000 je vzdálenost 7,5 cm. Kolik je to kilometrů?", "30 km", ["3 km", "75 km", "300 km"], "7,5 × 4 km = 30 km."],
    [5, "Jak dlouhá bude na mapě 1 : 50 000 trasa dlouhá 15 km?", "30 cm", ["3 cm", "7,5 cm", "15 cm"], "15 km = 1 500 000 cm, děleno 50 000 = 30 cm."],
    [5, "Kolik minut má jeden stupeň zeměpisné šířky?", "60", ["100", "30", "360"], "1° = 60 minut."],
    [5, "Na jaké zeměpisné délce leží nultý poledník?", "0°", ["90°", "180°", "23,5°"], "Nultý poledník má 0°."],
    [5, "Co je obratník Kozoroha?", "23,5° jižní šířky", ["23,5° severní šířky", "0°", "66,5° jižní šířky"], "Obratník Kozoroha na jihu."],
  ],

  // ---------------- Svět: kontinenty a oceány ----------------
  "zem-p-svet": [
    [1, "Na kterém světadílu leží Sahara?", "v Africe", ["v Asii", "v Austrálii", "v Jižní Americe"], "Sahara leží v Africe."],
    [1, "Na kterém světadílu leží Brazílie?", "v Jižní Americe", ["v Severní Americe", "v Africe", "v Asii"], "Brazílie je v Jižní Americe."],
    [1, "Kde leží Mount Everest?", "v Asii (Himálaj)", ["v Africe", "v Evropě", "v Americe"], "Everest leží v Himálaji."],
    [2, "Které pohoří odděluje Evropu od Asie?", "Ural", ["Alpy", "Kavkaz", "Pyreneje"], "Ural tvoří hranici."],
    [2, "Který průplav spojuje Středozemní a Rudé moře?", "Suezský průplav", ["Panamský průplav", "Kielský průplav", "Korintský průplav"], "Suezský průplav."],
    [2, "Které jezero je největší na světě?", "Kaspické moře", ["Bajkal", "Hořejší jezero", "Viktoriino jezero"], "Kaspické moře je jezero."],
    [3, "Který ostrov leží u východní Afriky a žijí na něm lemuři?", "Madagaskar", ["Cejlon", "Borneo", "Sokotra"], "Madagaskar, lemuři."],
    [3, "Který poloostrov leží mezi Rudým mořem a Perským zálivem?", "Arabský poloostrov", ["Balkánský poloostrov", "Apeninský poloostrov", "Pyrenejský poloostrov"], "Arabský poloostrov."],
    [3, "Která poušť leží na jihozápadě Afriky u Atlantiku?", "Namib", ["Sahara", "Kalahari", "Gobi"], "Namib, mlha z oceánu."],
    [4, "Která poušť je nejsušší na světě?", "Atacama", ["Sahara", "Gobi", "Kalahari"], "Atacama v Chile."],
    [4, "Které pohoří je nejvyšší na světě?", "Himálaj", ["Andy", "Alpy", "Ural"], "Himálaj s Everestem."],
    [4, "Která hora je nejvyšší v Evropě?", "Elbrus", ["Mont Blanc", "Matterhorn", "Sněžka"], "Elbrus 5642 m."],
    [5, "Která řeka je nejvodnatější na světě?", "Amazonka", ["Nil", "Kongo", "Jenisej"], "Amazonka má nejvíc vody."],
    [5, "Který průliv odděluje Afriku od Evropy?", "Gibraltarský průliv", ["Beringův průliv", "Bospor", "Doverský průliv"], "Gibraltarský průliv."],
    [5, "Která řeka protéká Bagdádem?", "Tigris", ["Eufrat", "Nil", "Jordán"], "Bagdád leží na Tigridu."],
    [5, "Který stát leží na dvou světadílech a jeho největší město je Istanbul?", "Turecko", ["Řecko", "Egypt", "Rusko"], "Turecko leží v Evropě i Asii."],
    [5, "Které moře leží mezi Evropou a Afrikou?", "Středozemní moře", ["Černé moře", "Rudé moře", "Baltské moře"], "Středozemní moře."],
  ],
} };
