// Doplňky pro zemepis: orientace a mapa, ČR příroda a kraje.
module.exports = { extra: {
  // ---------------- Orientace a mapa ----------------
  "zem-orientace-mapa": [
    [1, "Která světová strana je opačná k východu?", "západ", ["sever", "jih", "severozápad"], "Opačná k východu je západ."],
    [1,"Kolik vedlejších směrů doplňuje čtyři hlavní na osmisměrné růžici?","čtyři",["dvě","osm","šest"],"Jsou to severovýchod, jihovýchod, jihozápad a severozápad."],
    [1,"Která světová strana odpovídá zeměpisnému azimutu 0°?","sever",["jih","východ","západ"],"Zeměpisný azimut měříme od severu ve směru hodinových ručiček. Hodnota 0° tedy míří na sever."],
    [1,"Který přístroj ukazuje sever pomocí magnetické střelky?","kompas",["teploměr","barometr","krokoměr"],"Kompas má střelku, která se natáčí podle magnetického pole Země. Určíme tak přibližný sever."],

    [2,"Která možnost nejlépe vystihuje mapu velkého měřítka?","podrobná mapa malé oblasti",["přehledná mapa světa","mapa všech oceánů na jedné stránce","mapa polokoulí v kapesním atlase"],"Na mapě velkého měřítka jsou skutečné vzdálenosti méně zmenšené, takže na ní může být víc podrobností."],
    [2,"Čím se zpravidla liší plán jedné městské čtvrti od mapy celého státu na stejně velkém listu?","plán je podrobnější a zobrazuje menší území",["plán je barevný","mapa je vždy 3D","plán nemá měřítko"],"Plán zabírá menší území ve větším měřítku. Může tedy ukázat i jednotlivé domy."],
    [2,"K čemu slouží souřadnicová síť na mapě?","k určení polohy místa",["k měření teploty","k určení stáří mapy","k měření výšky"],"Průsečík vybrané rovnoběžky a poledníku určuje polohu místa mimo póly."],
    [2, "Co znamená 1 cm na mapě v měřítku 1 : 50 000?", "500 m", ["50 m", "5 km", "50 km"], "50 000 cm = 500 m."],

    [3,"Kterou hlavní světovou stranu najdeme na směrové růžici čtvrt otáčky od severu proti směru hodinových ručiček?","západ",["východ","jih","jihovýchod"],"Čtvrt otáčky odpovídá 90°. Proti směru hodinových ručiček se od severu dostaneme na západ."],
    [3,"Jak je na vrstevnicovém plánu vyznačen tvar terénu?","pomocí čar stejné nadmořské výšky",["pouze šipkami severu","jen barvou vodních ploch","výhradně čísly domů"],"Každá vrstevnice spojuje místa se stejnou nadmořskou výškou. Z jejich uspořádání odhadneme tvar krajiny."],
    [3,"Kam směřuje stín svislé tyče na vodorovné ploše v Česku v pravé sluneční poledne?","na sever",["na jih","na východ","na západ"],"Slunce je v tu chvíli na jihu, a stín tedy míří na sever. Na hodinkách přitom nemusí být 12 hodin."],
    [3,"Která mapa se hodí k plánování pěší túry po značených trasách s ohledem na stoupání?","turistická mapa s trasami a vrstevnicemi",["mapa světa s časovými pásmy","mapa států Evropy","mapa mořských proudů"],"Značené trasy pomohou vybrat cestu a vrstevnice ukážou, kde bude stoupání strmé."],

    [4,"Který přístroj při chůzi počítá kroky?","krokoměr",["kompas","buzola","kurvimetr"],"Krokoměr zaznamenává kroky. Pokud známe jejich průměrnou délku, můžeme odhadnout i ušlou vzdálenost."],
    [4,"Co je magnetická deklinace?","odchylka magnetického a skutečného severu",["sklon mapy","výška hory","poledník"],"Magnetický a zeměpisný sever nemusí mít stejný směr. Úhel mezi těmito směry se mění podle místa i času."],
    [4,"Legenda mapy výšek má u pásma nad 1 000 m nejtmavší odstín hnědé. Která barva v této mapě označuje výšku 1 200 m?","tmavě hnědá",["zelená","modrá","bílá"],"Výška 1 200 m spadá do pásma nad 1 000 m. Rozhoduje legenda této mapy, ne obecné pravidlo pro všechny mapy."],
    [4,"Co je plán města?","podrobný nákres města, ulic a budov",["mapa státu","atlas","glóbus"],"Na plánu města lze díky velkému měřítku rozpoznat ulice, náměstí i jednotlivé budovy."],

    [5,"Jakou zeměpisnou délku má základní poledník, tradičně spojovaný s londýnskou čtvrtí Greenwich?","0°",["90° v. d.","180°","23,5°"],"Od nultého poledníku se měří zeměpisná délka na východ nebo na západ."],
    [5,"Jak se přesněji nazývá mapa, která rozlišuje pásma nadmořských výšek pomocí barevné stupnice?","hypsometrická mapa",["geologická mapa","politická mapa","mapa hustoty obyvatelstva"],"Na hypsometrické mapě přiřazuje legenda jednotlivým barvám rozsahy výšek."],
    [5,"Co znamená interpolace u vrstevnic?","odhad výšky mezi dvěma vrstevnicemi",["přesné měření","barvení mapy","odečet azimutu"],"Mezi vrstevnicemi 200 a 220 metrů při rovnoměrném stoupání odhadneme výšku místa v polovině cesty na 210 metrů."],
    [5,"Která pomůcka ukazuje povrch Země bez převodu kulového povrchu do roviny?","glóbus",["mapa světa","atlas","plán"],"Glóbus je zmenšený prostorový model. U ploché mapy vzniká při zobrazení zakřiveného povrchu zkreslení."],
  ],

  // ---------------- ČR: příroda a kraje ----------------
  "zem-cr-priroda": [
    [1,"Které pohoří u hranice Česka s Polskem dosahuje největší nadmořské výšky v Česku?","Krkonoše",["Šumava","Jeseníky","Beskydy"],"Nejvyšším bodem Krkonoš je Sněžka. Ta je zároveň nejvyšším vrcholem republiky."],
    [1,"Která řeka protéká Prahou?","Vltava",["Labe","Morava","Ohře"],"Vltava protéká Prahou od jihu na sever a u Mělníka se vlévá do Labe."],
    [1,"Který kraj leží kolem Prahy?","Středočeský kraj",["Ústecký kraj","Vysočina","Plzeňský kraj"],"Středočeský kraj obklopuje celou Prahu. Jeho krajský úřad sídlí v Praze, přestože Praha tvoří samostatný kraj."],
    [1,"Do kterého moře doputuje voda z řeky Moravy přes Dunaj?","do Černého moře",["do Baltského moře","do Severního moře","do Středozemního moře"],"Dunaj odvádí vodu Moravy do Černého moře. Území historické Moravy ale nepatří celé do jediného úmoří."],

    [2,"Která řeka se v Plzni stéká s Radbuzou, čímž vzniká Berounka?","Mže",["Ohře","Úslava","Vltava"],"Mže a Radbuza dávají společně vzniknout Berounce. Úslava se do ní vlévá níže po proudu."],
    [2,"Která vrchovina se rozkládá po obou stranách historické hranice Čech a Moravy?","Českomoravská vrchovina",["Šumava","Jeseníky","Krkonoše"],"Českomoravská vrchovina zasahuje do východních Čech i západní Moravy. Její součástí jsou například Žďárské vrchy."],
    [2,"Který kraj zahrnuje nejsevernější bod Česka u obce Lobendava ve Šluknovském výběžku?","Ústecký kraj",["Liberecký kraj","Královéhradecký kraj","Moravskoslezský kraj"],"Lobendava leží v okrese Děčín v Ústeckém kraji. Právě zde zasahuje české území nejdál na sever."],
    [2,"Která řeka pramení v Oderských vrších a teče do Baltského moře?","Odra",["Morava","Labe","Vltava"],"Odra teče z Oderských vrchů přes Ostravsko do Polska. Její vody odtékají přes Štětínský záliv do Baltu."],

    [3,"Který z uvedených krajů nemá žádnou hranici s jiným státem?","Středočeský kraj",["Jihočeský kraj","Plzeňský kraj","Liberecký kraj"],"Středočeský kraj je obklopen dalšími českými kraji. Ani Kraj Vysočina se nedotýká státní hranice."],
    [3,"Které z uvedených pohoří se u vrcholu Plechý dotýká hranice Česka s Rakouskem?","Šumava",["Krušné hory","Beskydy","Krkonoše"],"Plechý je nejvyšším bodem české části Šumavy. Přes vrchol prochází česko-rakouská hranice."],
    [3,"Která řeka protéká Českým Těšínem a tvoří hranici s Polskem?","Olše",["Odra","Ostravice","Bečva"],"Olše odděluje Český Těšín od polského města Cieszyn. Níže po proudu se vlévá do Odry."],
    [3,"Ve kterém kraji skončila v roce 2026 hlubinná těžba černého uhlí v dole ČSM na Karvinsku?","v Moravskoslezském kraji",["v Olomouckém kraji","ve Zlínském kraji","v Pardubickém kraji"],"Karvinsko patří do Moravskoslezského kraje. Důl ČSM byl posledním činným hlubinným černouhelným dolem v Česku."],

    [4,"Který vrchol je nejvyšším bodem české části Šumavy?","Plechý",["Sněžka","Praděd","Lysá hora"],"Plechý leží na hranici s Rakouskem. Nejvyšší bod Šumavy včetně německé části, Velký Javor, se nachází v Bavorsku."],
    [4,"Která řeka protéká Táborem a vlévá se do Vltavy?","Lužnice",["Nežárka","Otava","Sázava"],"Lužnice protéká Táborem v jižních Čechách a do Vltavy se vlévá poblíž Týna nad Vltavou."],
    [4,"Které pohoří na hranici se Slovenskem je známé loukami s orchidejemi a vrcholem Velká Javořina?","Bílé Karpaty",["Jeseníky","Beskydy","Orlické hory"],"Velká Javořina je nejvyšší horou Bílých Karpat. Beskydy také zasahují k hranici se Slovenskem, ale leží severněji."],
    [4,"Který kraj leží na jihu Čech a jeho sídlem jsou České Budějovice?","Jihočeský kraj",["Plzeňský kraj","Vysočina","Jihomoravský kraj"],"České Budějovice leží v jižních Čechách na soutoku řek Vltavy a Malše. Sídlí v nich krajský úřad Jihočeského kraje."],

    [5,"Která přehrada leží na horním toku Vltavy na Šumavě?","Lipno",["Orlík","Slapy","Vranov"],"Lipno leží na Vltavě na Šumavě a podle rozlohy vodní plochy je největší nádrží Česka. Orlík a Slapy leží dál po proudu téže řeky."],
    [5,"Který vrch je nejvyšší v Českém středohoří?","Milešovka",["Klínovec","Praděd","Smrk"],"Milešovka dosahuje asi 837 m n. m. Klínovec je sice vyšší, ale leží v Krušných horách, nikoli v Českém středohoří."],
    [5,"Který kraj měl podle ČSÚ na konci roku 2024 více obyvatel než samotná Praha, ačkoli do něj Praha nepatří?","Středočeský kraj",["Moravskoslezský kraj","Jihomoravský kraj","Ústecký kraj"],"Středočeský kraj měl přes 1,4 milionu obyvatel, Praha necelých 1,4 milionu. Nejvíce obyvatel tak měl Středočeský kraj, nikoli Praha."],
    [5,"Která z uvedených přehradních nádrží leží na Dyji v okrese Znojmo?","Vranov",["Lipno","Orlík","Slapy"],"Vranovská přehrada je na Dyji ve Vranově nad Dyjí. Ostatní tři nabízené nádrže leží na Vltavě."],
  ],
} };
