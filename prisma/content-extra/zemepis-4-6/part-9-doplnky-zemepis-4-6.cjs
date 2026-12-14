// Další otázky k Zeměpisu 4.–6. ročník (přidáno k existujícím).
// Načítá se přes prisma/build-courses-sql.cjs (content-extra/<název souboru>/*.cjs).
module.exports = {
  extra: {
    "zem-4-cechy": [
      [3, "Ve kterém městě se narodil Bedřich Smetana?", "Litomyšl", ["Praha", "Hradec Králové", "Jindřichův Hradec"], "Bedřich Smetana se narodil v Litomyšli."],
      [4, "Který hrad založil Karel IV. na ochranu korunovačních klenotů?", "Karlštejn", ["Křivoklát", "Konopiště", "Orlík"], "Karlštejn byl založen Karlem IV. roku 1348."],
      [5, "Jak se jmenuje řeka, která protéká Karlovými Vary?", "Ohře", ["Vltava", "Berounka", "Jizera"], "Karlovy Vary leží na řece Ohři."],
    ],
    "zem-4-morava-slezsko": [
      [3, "Které město je hlavním městem českého Slezska?", "Opava", ["Ostrava", "Frýdek-Místek", "Karviná"], "Opava je centrem Slezska v ČR."],
      [4, "Které moravské obce je rodištěm Leoše Janáčka?", "Hukvaldy", ["Brno", "Olomouc", "Ostrava"], "Leoš Janáček se narodil v Hukvaldech u Frenštátu."],
      [5, "Která řeka tvoří část hranice Slezska s Polskem?", "Odra", ["Morava", "Bečva", "Dyje"], "Odra tvoří část hranice s Polskem."],
    ],
    "zem-4-unesco-cr": [
      [3,"Ve které jihočeské vesnici zapsané roku 1998 na seznam UNESCO najdeme kolem návsi zdobené statky?","v Holašovicích",["v Hluboké nad Vltavou","v Lidicích","ve Vlkově"],"Tradiční uspořádání návsi se statky a štíty ve stylu selského baroka se dochovalo v Holašovicích."],
      [4,"Který jihočeský hrad a zámek stojí nad meandrem Vltavy a je součástí historického centra zapsaného na seznamu UNESCO?","hrad a zámek Český Krumlov",["zámek Konopiště","zámek Orlík","hrad Kost"],"V Českém Krumlově se chrání zámecký areál spolu s historickým městem. Nejde o dva samostatné zápisy."],
      [5,"Kterému světci je zasvěcený poutní kostel na Zelené hoře u Žďáru nad Sázavou?","svatému Janu Nepomuckému",["svatému Vítovi","svatému Mikuláši","svatému Václavovi"],"Kostel věnovaný Janu Nepomuckému navrhl Santini. Na seznamu UNESCO je od roku 1994."],
    ],
    "zem-4-sousedni-staty": [
      [3, "Jakým jazykem se mluví na Slovensku?", "slovenština", ["polština", "němčina", "maďarština"], "Na Slovensku se mluví slovensky."],
      [4, "Který sousední stát má hlavní město Berlín?", "Německo", ["Polsko", "Rakousko", "Slovensko"], "Berlín je hlavní město Německa."],
      [5, "Které pohoří je součástí hranice ČR s Rakouskem a Německem na jihu?", "Šumava", ["Krkonoše", "Beskydy", "Jeseníky"], "Šumava tvoří hranici s Bavorskem a Rakouskem."],
    ],
    "zem-4-meritko-legenda": [
      [3, "Na mapě je měřítko 1 : 25 000. Kolik metrů odpovídá 4 cm na mapě?", "1 km", ["10 km", "250 m", "100 m"], "4 cm · 25 000 = 100 000 cm = 1 km."],
      [4, "Měřítko mapy je 1 : 200 000. Kolik kilometrů odpovídá 2 cm?", "4 km", ["400 m", "40 km", "2 km"], "2 · 200 000 = 400 000 cm = 4 km."],
      [5, "Co na mapě udává vrstevnice?", "místa stejné nadmořské výšky", ["počet obyvatel", "hustotu silnic", "průměrnou teplotu"], "Vrstevnice spojují místa stejné výšky."],
    ],
    "zem-4-nerostne-bohatstvi": [
      [3, "Z jaké suroviny se získává hliník?", "z bauxitu", ["z hematitu", "z vápence", "z pyritu"], "Hliník se vyrábí z bauxitu."],
      [4, "Co je ropa?", "kapalná směs uhlovodíků", ["pevný kámen", "druh rudy", "plyn ze sopek"], "Ropa je kapalné palivo tvořené uhlovodíky."],
      [5, "Z jaké rudy se získává železo?", "ze železné rudy (hematitu)", ["z bauxitu", "z uranové rudy", "z kaolinu"], "Železo se získává z železných rud."],
    ],
    "zem-5-evropa-vychod": [
      [3, "Do kterého moře ústí řeka Dněpr?", "do Černého moře", ["do Baltského moře", "do Kaspického moře", "do Severního moře"], "Dněpr se vlévá do Černého moře."],
      [4, "Které pohoří na území Ruska odděluje Evropu od Asie?", "Ural", ["Karpaty", "Balkán", "Altaj"], "Ural tvoří přirozenou hranici mezi Evropou a Asií."],
    ],
    "zem-5-evropa-zapad": [
      [3, "Jak se jmenuje hlavní město Španělska?", "Madrid", ["Lisabon", "Barcelona", "Sevilla"], "Madrid je hlavní město Španělska."],
      [4, "Které pohoří tvoří hranici Francie a Španělska?", "Pyreneje", ["Alpy", "Apeniny", "Karpaty"], "Pyreneje odděluje Pyrenejský poloostrov od Francie."],
      [5, "Jak se jmenuje nejvyšší hora Alp?", "Mont Blanc", ["Matterhorn", "Zugspitze", "Grossglockner"], "Mont Blanc je nejvyšší hora Alp."],
    ],
    "zem-5-evropa-jih": [
      [3, "Jak se jmenuje hlavní město Bulharska?", "Sofie", ["Bělehrad", "Bukurešť", "Skopje"], "Sofie je hlavní město Bulharska."],
      [4, "Který řecký ostrov je největší v Egejském moři?", "Kréta", ["Rhodos", "Korfu", "Lesbos"], "Kréta je největší řecký ostrov."],
    ],
    "zem-5-zemepisna-sit": [
      [3, "Jak se nazývá zeměpisná délka na západ od nultého poledníku?", "západní", ["severní", "východní", "jižní"], "Západně od nultého poledníku je délka západní."],
      [4, "Jaká je zeměpisná šířka jižního polárního kruhu?", "66,5° j. š.", ["23,5° j. š.", "90° j. š.", "0°"], "Jižní polární kruh je na 66,5° jižní šířky."],
      [5, "Jak se nazývá souřadnice udávající vzdálenost od nultého poledníku?", "zeměpisná délka", ["zeměpisná šířka", "nadmořská výška", "azimut"], "Délka se měří od nultého poledníku."],
    ],
    "zem-6-asie": [
      [3, "Které moře leží mezi Arábií a Indií?", "Arabské moře", ["Rudé moře", "Jávské moře", "Bengálský záliv"], "Arabské moře odděluje Arabský poloostrov od Indie."],
      [4, "Které město je hlavním městem Korejské republiky (Jižní Korea)?", "Soul", ["Pchjongjang", "Tokio", "Pusan"], "Soul je hlavní město Jižní Koreje."],
    ],
    "zem-6-afrika": [
      [3, "Jak se nazývá hlavní město státu Nigérie?", "Abuja", ["Lagos", "Accra", "Nairobi"], "Abuja je hlavní město Nigérie, Lagos je největší město."],
      [4, "Které město je hlavním městem Keni?", "Nairobi", ["Kampala", "Addis Abeba", "Dar es Salaam"], "Nairobi je hlavní město Keni."],
      [5, "Jak se nazývá hlavní město státu Etiopie?", "Addis Abeba", ["Nairobi", "Kampala", "Chartúm"], "Addis Abeba je hlavní město Etiopie."],
    ],
    "zem-6-severni-amerika": [
      [3, "Které město je hlavním městem Kalifornie?", "Sacramento", ["Los Angeles", "San Francisco", "San Diego"], "Sacramento je hlavní město Kalifornie."],
      [4, "Jak se jmenuje nejvyšší hora Severní Ameriky?", "Denali", ["Mount Logan", "Mount Whitney", "Mount Rainier"], "Denali na Aljašce je nejvyšší hora Severní Ameriky."],
      [5, "Který stát USA leží na jihu a hraničí s Mexikem?", "Texas", ["Florida", "Kalifornie", "Ohio"], "Texas hraničí s Mexikem."],
    ],
    "zem-6-jizni-amerika": [
      [3, "Jak se nazývá hlavní město státu Kolumbie?", "Bogotá", ["Caracas", "Quito", "La Paz"], "Bogotá je hlavní město Kolumbie."],
      [4, "Jak se nazývá hlavní město státu Chile?", "Santiago", ["Lima", "Montevideo", "Asunción"], "Santiago je hlavní město Chile."],
      [5, "Který stát má hlavní město Quito?", "Ekvádor", ["Peru", "Kolumbie", "Venezuela"], "Quito je hlavní město Ekvádoru."],
    ],
    "zem-6-australie-oceanie": [
      [3, "Který je největší ostrov Oceánie?", "Nová Guinea", ["Tasmánie", "Borneo", "Jižní ostrov Nového Zélandu"], "Nová Guinea je největší ostrov Oceánie."],
      [4, "Jak se jmenuje nejvyšší hora Austrálie?", "Mount Kosciuszko", ["Uluru", "Mount Augustus", "Mount Ruapehu"], "Mount Kosciuszko je nejvyšší hora Austrálie."],
      [5, "Jak se jmenuje hlavní město Papuy-Nové Guiney?", "Port Moresby", ["Suva", "Apia", "Honiara"], "Port Moresby je hlavní město Papuy-Nové Guiney."],
    ],
    "zem-6-oceany-polarni": [
      [3, "Který oceán leží u východního pobřeží Afriky?", "Indický", ["Atlantský", "Tichý", "Severní ledový"], "Indický oceán leží na východě Afriky."],
      [4, "Který je největší ostrov světa?", "Grónsko", ["Nová Guinea", "Borneo", "Madagaskar"], "Grónsko je největší ostrov na světě."],
      [5, "Který je největší ostrov Indického oceánu?", "Madagaskar", ["Srí Lanka", "Mauricius", "Zanzibar"], "Madagaskar je největší ostrov Indického oceánu."],
    ],
  },
};
