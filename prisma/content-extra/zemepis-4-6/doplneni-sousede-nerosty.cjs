// Doplňky pro zemepis-4-6: sousedé ČR a nerostné bohatství.
// Obě témata mají hlavně šablonovité „Jak bys popsal Německo? → nejdelší
// hranice s ČR“ a pár nesmyslných definic („Co je kaolin? → Karlovarsko“).
module.exports = { extra: {
  // ---------------- Sousedé České republiky ----------------
  "zem-4-sousedni-staty": [
    [1, "Který stát leží na severozápadě ČR?", "Německo", ["Polsko", "Rakousko", "Slovensko"], "Německo je na západě a severozápadě."],
    [1, "Který stát leží na východě ČR?", "Slovensko", ["Polsko", "Rakousko", "Německo"], "Slovensko je na východě."],
    [2, "Který soused má nejdelší hranici s ČR?", "Německo", ["Polsko", "Slovensko", "Rakousko"], "Německo má nejdelší hranici."],
    [3, "Jak se jmenuje řeka na hranici s Rakouskem?", "Dyje", ["Morava", "Labe", "Odra"], "Dyje tvoří část hranice."],
    [3, "Kterým jazykem se mluví v Rakousku?", "německy", ["slovensky", "polsky", "česky"], "Rakousko je německojazyčné."],
    [4, "Která země používá zlotý?", "Polsko", ["Slovensko", "Rakousko", "Německo"], "Polský zlotý."],
    [1, "Které hlavní město má Slovensko?", "Bratislava", ["Brno", "Vídeň", "Budapešť"], "Bratislava leží na Dunaji."],
    [1, "Které hlavní město má Rakousko?", "Vídeň", ["Štýrský Hradec", "Linec", "Salzburg"], "Vídeň je hlavní město."],
    [1, "Které hlavní město má Německo?", "Berlín", ["Mnichov", "Hamburk", "Drážďany"], "Berlín je spolkové hlavní město."],
    [2, "Které hlavní město má Polsko?", "Varšava", ["Krakov", "Gdaňsk", "Vratislav"], "Varšava leží na Visle."],
    [2, "Které země sousedí s ČR na jihu?", "Rakousko", ["Německo", "Polsko", "Slovensko"], "Jižní hranice s Rakouskem."],
    [2, "Kolik kilometrů má česká hranice s Polskem?", "přibližně 760 km", ["150 km", "400 km", "1500 km"], "Nejdelší hranice je s Německem."],
    [3, "Která řeka tvoří část hranice s Polskem?", "Odra", ["Visla", "Labe", "Morava"], "Odra na severu Moravy."],
    [3, "Ve kterém pohoří leží nejvyšší hora Slovenska?", "v Tatrách", ["v Krkonoších", "v Alpách", "v Bílých Karpatech"], "Gerlachovský štít."],
    [4, "Které pohoří tvoří hranici s Rakouskem na jihu Čech?", "Šumava", ["Krušné hory", "Jeseníky", "Krkonoše"], "Šumava a Novohradské hory."],
    [4, "Který německý stát leží u hranic s ČR na jihozápadě?", "Bavorsko", ["Sasko", "Braniborsko", "Durynsko"], "Bavorsko s Mnichovem."],
    [5, "Které pohoří tvoří hranici s Německem na severozápadě?", "Krušné hory", ["Šumava", "Krkonoše", "Jizerské hory"], "Krušné hory s Klínovcem."],
    [5, "Která řeka protéká Drážďany a teče do Čech?", "Labe", ["Dunaj", "Odra", "Visla"], "Labe teče z ČR do Německa."],
    [5, "Které hlavní město leží nejblíž ČR?", "Bratislava", ["Vídeň", "Praha", "Berlín"], "Bratislava je 60 km od Břeclavi."],
    [5, "Co je euroregion?", "přeshraniční sdružení obcí a regionů", ["měnová unie", "vojenská aliance", "soudní obvod"], "Například Euroregion Nisa."],
  ],

  // ---------------- Nerostné bohatství ČR ----------------
  "zem-4-nerostne-bohatstvi": [
    [1, "Co je vápenec?", "hornina, ze které se vyrábí cement a vápno", ["druh uhlí", "kov", "palivo"], "Vápence v krasu."],
    [1, "Kde se v ČR těží hnědé uhlí?", "v Podkrušnohoří u Mostu", ["na Ostravsku", "na Šumavě", "na Vysočině"], "Mostecká pánev."],
    [2, "Kde se v ČR těží černé uhlí?", "na Ostravsku a Karvinsku", ["u Mostu", "na Šumavě", "v Polabí"], "Ostravsko-karvinská pánev."],
    [3, "Na co se používá kaolin?", "na výrobu porcelánu a keramiky", ["jako palivo", "na výrobu skla", "jako hnojivo"], "Bílá jílovitá surovina."],
    [4, "Které suroviny se používají ve stavebnictví?", "písek, štěrk, cement a cihly", ["uhlí a ropa", "zlato a stříbro", "uran a granát"], "Stavby potřebují kámen."],
    [4, "Co je štěrk?", "drobný kámen pro stavby a cesty", ["druh uhlí", "kov", "palivo"], "Štěrk se těží v lomech."],
    [1, "Co je nerostná surovina?", "látka z přírody, kterou lidé využívají", ["výrobek z továrny", "rostlina", "zvíře"], "Rudy, uhlí, písek."],
    [1, "Co je důl?", "místo, kde se těží nerosty", ["továrna", "elektrárna", "sklad"], "Doly jsou hlubinné i povrchové."],
    [1, "Co se těží v povrchovém lomu?", "písek, kaolín a hnědé uhlí", ["jen zlato", "jen ropa", "jen stříbro"], "Povrchová těžba."],
    [2, "Z čeho se vyrábí sklo?", "z křemičitého písku", ["z hlíny", "z vápence", "ze železa"], "Sklářský písek."],
    [2, "Z čeho se vyrábí beton?", "z cementu, písku a vody", ["z uhlí", "z ropy", "ze skla"], "Cement je pojivo."],
    [2, "Kde se u nás těží vápenec pro cementárny?", "v Českém a Moravském krasu", ["na Ostravsku", "v Krušných horách", "na Šumavě"], "Vápence jsou v krasu."],
    [3, "K čemu se používá žula?", "na dlažbu a obklady", ["na výrobu skla", "na výrobu léků", "jako palivo"], "Je to tvrdá hornina."],
    [3, "Co je uhlí?", "usazená hornina, která se spaluje", ["druh rudy", "kov", "minerál"], "Hnědé a černé uhlí."],
    [4, "Kde se v ČR těží sádrovec?", "na Opavsku", ["v Krušných horách", "na Šumavě", "v Českém středohoří"], "Sádrovec pro stavebnictví."],
    [5, "Co je obnovitelný zdroj energie?", "zdroj, který se v přírodě stále doplňuje", ["zdroj, který nenávratně mizí", "druh uhlí", "druh rudy"], "Slunce, vítr, voda."],
    [5, "Proč je těžba uhlí problém?", "ničí krajinu a znečišťuje ovzduší", ["nevadí lidem", "je zdarma", "dává práci navždy"], "Útlum těžby."],
    [5, "Kde se v ČR těží uran?", "v Dolní Rožínce", ["na Ostravsku", "v Kutné Hoře", "v Jáchymově"], "Dolní Rožínka na Vysočině."],
    [5, "Která surovina se těží v Českém středohoří?", "granát", ["uran", "zlato", "ropa"], "Pyrop z Českého středohoří."],
    [5, "Co je povrchová těžba?", "těžba z povrchu, například v lomech", ["těžba ze šachty", "těžba v moři", "těžba v jeskyních"], "Vidíme ji z dálky."],
  ],
} };
