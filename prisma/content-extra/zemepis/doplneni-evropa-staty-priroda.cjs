// Doplňky pro zemepis: Evropa státy, Evropa příroda.
// Kurzy zkoušejí hlavně hlavní města a šablony, tady přidávám hospodářství,
// symboly států a konkrétní evropské rekordy.
module.exports = { extra: {
  // ---------------- Evropa: státy a hlavní města ----------------
  "zem-evropa-staty": [
    [1, "Který stát má tvar boty?", "Itálie", ["Řecko", "Španělsko", "Portugalsko"], "Itálie, Apeninský poloostrov."],
    [1, "Který stát je známý větrnými mlýny a tulipány?", "Nizozemsko", ["Belgie", "Dánsko", "Německo"], "Nizozemsko, tulipány."],
    [1, "Ve kterém státě leží Eiffelova věž?", "ve Francii", ["v Itálii", "v Belgii", "ve Španělsku"], "Eiffelovka v Paříži."],
    [1, "Který stát je známý fotbalem a královskou rodinou?", "Velká Británie", ["Irsko", "Norsko", "Dánsko"], "Britská královská rodina."],

    [2, "Který stát leží na Balkánském poloostrově a jeho hlavní město je Sofie?", "Bulharsko", ["Rumunsko", "Srbsko", "Řecko"], "Bulharsko, Sofie."],
    [2, "Který stát má nejvíce obyvatel v Evropě (bez Ruska)?", "Německo", ["Francie", "Velká Británie", "Itálie"], "Německo 84 mil."],
    [2, "Který stát sousedí s Francií přes Lamanšský průliv?", "Velká Británie", ["Irsko", "Belgie", "Nizozemsko"], "Lamanšský průliv."],
    [2, "Který stát tvoří Pyrenejský poloostrov vedle Portugalska?", "Španělsko", ["Francie", "Itálie", "Andorra"], "Španělsko a Portugalsko."],

    [3, "Který stát vstoupil do EU v roce 2013 jako poslední?", "Chorvatsko", ["Rumunsko", "Bulharsko", "Srbsko"], "Chorvatsko, 2013."],
    [3, "Který stát používá měnu švýcarský frank?", "Švýcarsko", ["Rakousko", "Německo", "Lichtenštejnsko"], "Švýcarsko, frank."],
    [3, "Který stát leží na severu Evropy a má tisíce jezer?", "Finsko", ["Norsko", "Švédsko", "Dánsko"], "Finsko, země tisíců jezer."],
    [3, "Který stát leží na východě Evropy a jeho hlavní město je Kyjev?", "Ukrajina", ["Bělorusko", "Moldavsko", "Rusko"], "Ukrajina, Kyjev."],

    [4, "Které dva státy leží na Pyrenejském poloostrově?", "Španělsko a Portugalsko", ["Španělsko a Francie", "Portugalsko a Andorra", "Španělsko a Itálie"], "Pyrenejský poloostrov."],
    [4, "Který stát má nejdelší pobřeží v Evropě?", "Norsko", ["Řecko", "Itálie", "Velká Británie"], "Norsko, fjordy."],
    [4, "Který stát se rozkládá na dvou kontinentech a leží u Bosporu?", "Turecko", ["Řecko", "Rusko", "Egypt"], "Turecko, Bospor."],
    [4, "Který stát má nejmenší počet obyvatel v Evropě?", "Vatikán", ["Monako", "San Marino", "Lichtenštejnsko"], "Vatikán, 800 obyvatel."],

    [5, "Který stát vznikl rozdělením Československa v roce 1993?", "Slovensko", ["Slovinsko", "Chorvatsko", "Srbsko"], "1. 1. 1993."],
    [5, "Který stát není členem EU, ale používá euro?", "Černá Hora", ["Chorvatsko", "Srbsko", "Albánie"], "Černá Hora používá euro bez členství."],
    [5, "Který stát má nejvyšší HDP na obyvatele v Evropě?", "Lucembursko", ["Švýcarsko", "Norsko", "Irsko"], "Lucembursko, finance."],
    [5, "Který stát leží na ostrově a používá měnu euro?", "Irsko", ["Velká Británie", "Island", "Norsko"], "Irsko, euro."],
  ],

  // ---------------- Evropa: pohoří, řeky a moře ----------------
  "zem-evropa-priroda": [
    [1, "Která řeka protéká Paříží?", "Seina", ["Loire", "Rhôna", "Garonna"], "Seina, Paříž."],
    [1, "Které moře omývá Itálii na východě?", "Jaderské moře", ["Tyrhénské moře", "Černé moře", "Egejské moře"], "Jaderské moře."],
    [1, "Které pohoří leží na severu Česka?", "Krkonoše", ["Alpy", "Karpáty", "Pyreneje"], "Krkonoše, Sněžka."],
    [1, "Který ostrov leží v Severním moři a patří Skotsku?", "Shetlandy", ["Sicílie", "Korsika", "Sardinie"], "Shetlandy, Severní moře."],

    [2, "Která řeka protéká Hamburkem a ústí do Severního moře?", "Labe", ["Rýn", "Vezera", "Emže"], "Labe, Hamburk."],
    [2, "Které pohoří leží v Itálii a tvoří její páteř?", "Apeniny", ["Alpy", "Pyreneje", "Karpaty"], "Apeniny, Apeninský poloostrov."],
    [2, "Které pohoří se táhne od Slovenska přes Ukrajinu a Rumunsko?", "Karpaty", ["Alpy", "Balkán", "Pyreneje"], "Karpaty, 1500 km."],
    [2, "Který záliv leží u Norska a je známý fjordy?", "Sognefjord", ["Biskajský záliv", "Botnický záliv", "Finský záliv"], "Sognefjord, Norsko."],

    [3, "Která řeka je nejdelší v Německu?", "Rýn", ["Dunaj", "Labe", "Mohan"], "Rýn v Německu."],
    [3, "Které jezero leží mezi Švýcarskem, Rakouskem a Německem?", "Bodamské jezero", ["Gardské jezero", "Balaton", "Ženevské jezero"], "Bodamské jezero."],
    [3, "Který poloostrov leží na severu Evropy mezi Norskem a Ruskem?", "Kola", ["Bretaň", "Jutsko", "Krym"], "Kola, Murmansk."],
    [3, "Která řeka protéká Vídní a Budapeští?", "Dunaj", ["Volha", "Dněpr", "Odra"], "Dunaj, Vídeň i Budapešť."],

    [4, "Které pohoří se táhne na Balkáně a je nejvyšší v Bulharsku?", "Rila", ["Balkán", "Rhodopy", "Pirin"], "Rila, Musala 2925 m."],
    [4, "Který ostrov leží ve Středozemním moři a patří Francii?", "Korsika", ["Sardinia", "Sicílie", "Kréta"], "Korsika, Francie."],
    [4, "Která řeka teče z Alp do Černého moře a je druhá nejdelší v Evropě?", "Dunaj", ["Volha", "Dněpr", "Dněstr"], "Dunaj, 2850 km."],
    [4, "Která hora je nejvyšší v Pyrenejích?", "Aneto", ["Mont Blanc", "Elbrus", "Mulhacén"], "Aneto 3404 m."],

    [5, "Které moře leží mezi Itálií a Sardinií?", "Tyrhénské moře", ["Jaderské moře", "Jónské moře", "Ligurské moře"], "Tyrhénské moře."],
    [5, "Která řeka protéká Kyjevem a vlévá se do Černého moře?", "Dněpr", ["Dunaj", "Don", "Dněstr"], "Dněpr, Kyjev."],
    [5, "Které pohoří leží mezi Francií a Švýcarskem a je známé Mont Blancem?", "Alpy", ["Pyreneje", "Jura", "Vogézy"], "Mont Blanc v Alpách."],
    [5, "Který ostrov leží ve Středozemním moři a je největší v Řecku?", "Kréta", ["Euboia", "Lesbos", "Rhodos"], "Kréta, 8300 km²."],
  ],
} };
