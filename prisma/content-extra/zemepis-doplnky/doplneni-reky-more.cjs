// Doplňky pro zemepis-doplnky: řeky a moře, do kterých ústí.
// Kmenový kurz má jen otázky „Do kterého moře ústí X?“ (a část z nich je
// gramaticky špatně – „Do které řeky se vlévá Nil?“), tady přidávám přítoky,
// prameny, státy a soutoky.
module.exports = { extra: {
  "zem-p-reky-more": [
    // --- obtížnost 1 ---
    [1,"Která řeka protéká centrem Prahy přímo pod Karlovým mostem?","Vltava",["Labe","Ohře","Berounka"],"Vltava protéká pod Karlovým mostem. Berounka také zasahuje na území Prahy, ale vlévá se do Vltavy již na jihu města."],
    [1,"Která řeka v Paříži obtéká ostrov s katedrálou Notre-Dame?","Seina",["Loira","Rhôna","Garonna"],"Katedrála stojí na ostrově v Seině. Řeka pokračuje k Lamanšskému průlivu."],
    [1,"Která řeka protéká Londýnem?","Temže",["Severn","Trent","Mersey"],"Temže protéká hlavním městem Spojeného království. V Londýně ji překlenuje známý most Tower Bridge."],
    [1,"Která řeka protéká Vídní?","Dunaj",["Inn","Morava","Váh"],"Dunaj protéká rakouským hlavním městem a poté pokračuje směrem ke slovenské Bratislavě."],
    [1,"Která řeka protéká Římem?","Tibera",["Arno","Pád","Adiže"],"Tibera protéká Římem a ústí do Tyrhénského moře. Arno protéká jiným italským městem, Florencií."],

    // --- obtížnost 2 ---
    [2,"Který přítok se vlévá do Labe u Mělníka?","Vltava",["Ohře","Jizera","Berounka"],"Pod zámkem v Mělníku se Vltava připojuje zleva k Labi. Ohře se do Labe vlévá dále po proudu u Litoměřic."],
    [2,"Do které řeky se vlévá Morava?","do Dunaje",["do Labe","do Odry","do Vltavy"],"Morava se u Děvína v Bratislavě vlévá do Dunaje. Společně s ním její voda dospěje do Černého moře."],
    [2,"Která řeka protéká Budapeští?","Dunaj",["Tisa","Dráva","Sáva"],"Dunaj v Budapešti odděluje historické části Budín a Pešť. Sáva se do Dunaje vlévá až v Bělehradě."],
    [2,"Která řeka v Bělehradě přijímá vodu ze Sávy?","Dunaj",["Tisa","Dráva","Váh"],"Sáva se v hlavním městě Srbska vlévá do Dunaje. Pod soutokem nese řeka dál název Dunaj."],
    [2,"Která řeka protéká Krakovem a Varšavou?","Visla",["Odra","Warta","Bug"],"Visla teče od jihu Polska přes Krakov a Varšavu k Baltskému moři. Odra leží dále na západě."],

    // --- obtížnost 3 ---
    [3,"Která africká řeka má u ústí největší dlouhodobý průměrný průtok?","Kongo",["Nil","Niger","Zambezi"],"Kongo odvádí vodu z rozsáhlé vlhké oblasti kolem rovníku do Atlantiku. Protéká jím více vody než Nilem, přestože Nil je delší."],
    [3,"Která řeka tvoří dlouhý úsek hranice mezi americkým Texasem a Mexikem?","Rio Grande",["Mississippi","Colorado","Rio Pecos"],"Rio Grande lemuje hranici Texasu s Mexikem až k Mexickému zálivu. Colorado tvoří krátkou část americko-mexické hranice dále na západě, mimo Texas."],
    [3,"Která řeka protéká Bagdádem?","Tigris",["Eufrat","Jordán","Kárún"],"Bagdád leží na Tigridu. Níže po proudu se Tigris spojuje s Eufratem a vytváří řeku Šatt al-Arab."],
    [3,"Do kterého zálivu odtéká voda Eufratu poté, co se spojí s Tigridem v řeku Šatt al-Arab?","do Perského zálivu",["do Ománského zálivu","do Bengálského zálivu","do Adenského zálivu"],"Eufrat neústí do zálivu přímo. S Tigridem vytváří společný tok Šatt al-Arab, který ústí do Perského zálivu."],

    // --- obtížnost 4 ---
    [4,"Která řeka pramení v Krkonoších a ústí do Severního moře?","Labe",["Odra","Vltava","Morava"],"Labe pramení v českých Krkonoších, protéká také německým Hamburkem a končí v Severním moři."],
    [4,"Která řeka protéká Innsbruckem?","Inn",["Dunaj","Isar","Salzach"],"Innsbruck v Tyrolsku leží na Innu. Podle této řeky a mostu přes ni dostalo město své jméno."],
    [4,"Která řeka je nejdelší v Polsku?","Visla",["Odra","Warta","Bug"],"Visla je nejdelší řeka Polska. Měří přes tisíc kilometrů a celý její tok leží na polském území."],
    [4,"Na které řece leží Vysoká asuánská přehrada v Egyptě?","na Nilu",["na Kongu","na Nigeru","na Zambezi"],"Přehrada na Nilu zadržuje vodu v Násirově jezeře. Modrý a Bílý Nil se spojily již výše po proudu v Súdánu."],

    // --- obtížnost 5 ---
    [5,"Který z hlavních přítoků Nilu vytéká z etiopského jezera Tana a významně přispívá k letním vysokým průtokům?","Modrý Nil",["Bílý Nil","Atbara","Sobat"],"Modrý Nil přivádí vodu z Etiopské vysočiny. V súdánském Chartúmu se spojuje s Bílým Nilem."],
    [5,"Která řeka je podle Geoscience Australia nejdelší v Austrálii, počítáme-li jednotlivé řeky, nikoli soustavy více toků?","Murray",["Darling","Murrumbidgee","Lachlan"],"Murray je nejdelší jednotlivou australskou řekou. Darling je její přítok a název Murray–Darling označuje celou soustavu."],
    [5,"Do kterého moře ústí řeka Jenisej?","do Karského moře",["do Laptevova moře","do Barentsova moře","do Černého moře"],"Jenisej teče ze střední Sibiře na sever a ústí do Karského moře. To je součástí Severního ledového oceánu."],
    [5,"Které dvě řeky v Plzni vytvářejí svým soutokem Berounku?","Mže a Radbuza",["Vltava a Sázava","Labe a Ohře","Otava a Vltava"],"Mže se stéká s Radbuzou a odtud se společný tok jmenuje Berounka. Úhlava se předtím vlévá do Radbuzy."],
    [5,"Která je nejdelší řeka v Jižní Americe?","Amazonka",["Paraná","Orinoko","São Francisco"],"Amazonka patří mezi nejdelší řeky světa a v Jižní Americe má nejdelší tok. Řeka teče přes Brazílii do Atlantiku."],
  ],
} };
