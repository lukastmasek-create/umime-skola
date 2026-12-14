// Doplňky pro zemepis-prijimacky: mapa/měřítko a svět.
// Kmenové kurzy mají hodně šablonovitých definic („Co znamená pojem buzola?“),
// tady přidávám počítání s měřítkem a zeměpisné rekordy.
module.exports = { extra: {
  // ---------------- Mapa, měřítko, souřadnice ----------------
  "zem-p-mapa": [
    [1,"Co je tištěný zeměpisný atlas?","kniha map",["přístroj na měření","seznam měst","druh kompasu"],"V atlase jsou mapy uspořádané podle území nebo témat. Abecední rejstřík může pomoci konkrétní místo vyhledat."],
    [1,"Která barva obvykle označuje nížiny na školní mapě znázorňující výškové stupně?","zelená",["hnědá","modrá","bílá"],"Zelené odstíny na takové mapě zpravidla označují nejnižší polohy. Přesné výškové rozmezí uvádí legenda."],
    [1,"K čemu slouží GPS?","k určení polohy a navigaci",["k měření teploty","k fotografování","k měření vlhkosti"],"Přijímač počítá polohu ze signálů družic. Navigace ji pak může porovnat s mapou a plánovanou cestou."],
    [2,"Co jsou poledníky?","čáry spojující severní a jižní pól",["čáry rovnoběžné s rovníkem","hranice států","vrstevnice"],"Poledníky jsou na glóbu půlkružnice. Každý prochází místy o stejné zeměpisné délce mezi oběma póly."],
    [2,"Co je nadmořská výška?","výška místa nad hladinou moře",["výška budovy","hloubka řeky","vzdálenost od rovníku"],"Udáváme ji zpravidla v metrech nad střední hladinou moře. Výšku budovy naopak měříme od její základny."],
    [2, "Co znamená měřítko 1 : 1 000 000?", "1 cm na mapě = 10 km", ["1 cm = 1 km", "1 cm = 100 m", "1 cm = 100 km"], "Milion cm = 10 km."],
    [3,"Kde se sbíhají všechny poledníky?","v pólech",["na rovníku","na obratníku","v Greenwichi"],"Na rovníku jsou sousední poledníky nejdál od sebe. Směrem k pólům se přibližují, až se společně setkají."],
    [3,"Co je zeměpisná síť?","síť rovnoběžek a poledníků",["síť silnic","síť řek","síť vrstevnic"],"Průsečík vybrané rovnoběžky a poledníku udává polohu podle zeměpisné šířky a délky."],
    [3, "Co znamená měřítko 1 : 10 000?", "1 cm na mapě = 100 m", ["1 cm = 10 m", "1 cm = 1 km", "1 cm = 10 km"], "10 000 cm = 100 m."],
    [4,"Jak se nazývá mapa zaměřená na jedno téma (např. podnebí)?","tematická mapa",["plán","atlas","glóbus"],"Tematická mapa zdůrazňuje vybraný jev. Na mapě podnebí například porovnáš různé oblasti podle teploty."],
    [4, "Na mapě 1 : 500 000 jsou dvě města 4 cm od sebe. Jaká je vzdálenost?", "20 km", ["2 km", "200 km", "5 km"], "4 × 5 km = 20 km."],
    [4, "Jaká je skutečná délka 3 cm na mapě 1 : 200 000?", "6 km", ["600 m", "60 km", "2 km"], "3 × 2 km = 6 km."],
    [5, "Na mapě 1 : 400 000 je vzdálenost 7,5 cm. Kolik je to kilometrů?", "30 km", ["3 km", "75 km", "300 km"], "7,5 × 4 km = 30 km."],
    [5, "Jak dlouhá bude na mapě 1 : 50 000 trasa dlouhá 15 km?", "30 cm", ["3 cm", "7,5 cm", "15 cm"], "15 km = 1 500 000 cm, děleno 50 000 = 30 cm."],
    [5,"Kolik úhlových minut představuje jeden stupeň zeměpisné šířky?","60",["100","30","360"],"Stupeň se dělí na 60 úhlových minut. Například půl stupně je tedy 30′."],
    [5,"Na jaké zeměpisné délce leží nultý poledník?","0°",["90°","180°","23,5°"],"Základní poledník má hodnotu 0° a od něj počítáme délku na východ a západ."],
    [5,"Který údaj přibližně odpovídá zeměpisné šířce obratníku Kozoroha?","23,5° jižní šířky",["23,5° severní šířky","0°","66,5° jižní šířky"],"Obratník Kozoroha leží asi 23,5° jižně od rovníku. Na severní polokouli mu odpovídá obratník Raka."],
  ],

  // ---------------- Svět: kontinenty a oceány ----------------
  "zem-p-svet": [
    [1,"Na kterém světadílu leží Sahara?","v Africe",["v Asii","v Austrálii","v Jižní Americe"],"Sahara se táhne severní částí Afriky od Atlantského oceánu až k Rudému moři."],
    [1,"Na kterém světadílu leží Brazílie?","v Jižní Americe",["v Severní Americe","v Africe","v Asii"],"Brazílie zabírá velkou část východu Jižní Ameriky a na východě ji omývá Atlantský oceán."],
    [1,"Na kterém světadílu leží Mount Everest?","v Asii",["v Africe","v Evropě","v Americe"],"Mount Everest leží v asijském pohoří Himálaj na hranici Nepálu a Číny."],
    [2,"Které pohoří tvoří tradiční hranici Evropy a Asie mezi Východoevropskou a Západosibiřskou rovinou?","Ural",["Alpy","Kavkaz","Pyreneje"],"Obě roviny odděluje Ural. V některých vymezeních prochází jiná část hranice také Kavkazem."],
    [2,"Který průplav spojuje Středozemní a Rudé moře?","Suezský průplav",["Panamský průplav","Kielský průplav","Korintský průplav"],"Suezský průplav prochází Egyptem. Lodě jím mohou z Evropy do Indického oceánu plout bez obeplutí Afriky."],
    [2,"Které jezero má největší rozlohu na světě?","Kaspické moře",["Bajkal","Hořejší jezero","Viktoriino jezero"],"Kaspické moře je navzdory názvu bezodtoké jezero. Bajkal je sice hlubší, ale rozlohou menší."],
    [3,"Který ostrov leží u východní Afriky a žijí na něm lemuři?","Madagaskar",["Cejlon","Borneo","Sokotra"],"Madagaskar odděluje od jihovýchodní Afriky Mosambický průliv. Lemuři patří mezi jeho typické živočichy."],
    [3,"Který poloostrov leží mezi Rudým mořem a Perským zálivem?","Arabský poloostrov",["Balkánský poloostrov","Apeninský poloostrov","Pyrenejský poloostrov"],"Rudé moře leží západně od Arabského poloostrova, Perský záliv při jeho severovýchodním okraji."],
    [3,"Která poušť leží na jihozápadě Afriky u Atlantiku?","Namib",["Sahara","Kalahari","Gobi"],"Namib se táhne při pobřeží Namibie. Chladný mořský proud při pobřeží přispívá k častému výskytu mlh."],
    [4,"Která z nejsušších pouští světa leží v severním Chile?","Atacama",["Sahara","Gobi","Kalahari"],"Atacama leží mezi Tichým oceánem a Andami. Některé části této pouště dostávají jen nepatrné množství srážek."],
    [4,"Které pohoří dosahuje největší nadmořské výšky na Zemi?","Himálaj",["Andy","Alpy","Ural"],"Nejvýše položeným vrcholem Země je Mount Everest. Patří do Himálaje v Asii."],
    [4,"Která hora je nejvyšší v Evropě, vedeme-li hranici s Asií po hlavním rozvodí Velkého Kavkazu?","Elbrus",["Mont Blanc","Matterhorn","Sněžka"],"Elbrus leží severně od hlavního rozvodí a měří 5 642 m. Při vymezení Evropy bez Kavkazu bývá jako nejvyšší uváděn Mont Blanc."],
    [5,"Která řeka má u ústí největší průměrný průtok vody na světě?","Amazonka",["Nil","Kongo","Jenisej"],"Amazonka odvádí vodu z rozsáhlého povodí s vydatnými srážkami. Průtok vyjadřuje objem vody za jednotku času."],
    [5,"Který průliv odděluje jižní Španělsko od severního Maroka?","Gibraltarský průliv",["Beringův průliv","Bospor","Doverský průliv"],"Gibraltarský průliv odděluje Evropu od Afriky a spojuje Atlantský oceán se Středozemním mořem."],
    [5,"Která řeka protéká Bagdádem?","Tigris",["Eufrat","Nil","Jordán"],"Tigris protéká hlavním městem Iráku. Eufrat, druhá velká řeka Mezopotámie, teče západně od Bagdádu."],
    [5,"Který stát leží v Evropě i Asii a na obou březích Bosporu se v něm rozkládá Istanbul?","Turecko",["Řecko","Egypt","Rusko"],"Část Turecka leží v evropské Thrákii a většina v asijské Anatolii. Také samotný Istanbul zasahuje do obou světadílů."],
    [5,"Které moře leží mezi jižní Evropou a severní Afrikou?","Středozemní moře",["Černé moře","Rudé moře","Baltské moře"],"Středozemní moře omývá například jižní pobřeží Itálie a severní pobřeží Egypta."],
  ],
} };
