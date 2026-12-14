// Doplňky pro chemie-dalsi.cjs: vodík a voda + kovy a koroze.
module.exports = { extra: {
  "chem-vodik-voda": [
    [1,"Jaké skupenství má čistá voda v hrnku při 20 °C a normálním tlaku?","kapalné",["pevné","plynné","plazma"],"Při této teplotě je voda mezi teplotou tání a teplotou varu, takže je kapalná."],
    [1, "Co je led?", "pevné skupenství vody", ["plynné skupenství vody", "směs vody a soli", "vodní pára"], "led – pevná voda."],
    [1, "Která látka má vzorec H₂O₂?", "peroxid vodíku", ["voda", "ozon", "kyselina chlorovodíková"], "H₂O₂ – peroxid vodíku."],

    [2, "Jak se nazývá přeměna kapalné vody na páru?", "vypařování", ["kondenzace", "tuhnutí", "sublimace"], "vypařování – kapalina → plyn."],
    [2, "Jak se nazývá přechod vodní páry v kapalinu?", "kondenzace", ["vypařování", "tání", "sublimace"], "kondenzace – plyn → kapalina."],
    [2,"Proč může led bez vzduchových bublinek plavat na hladině kapalné vody?","led má menší hustotu než voda",["led je těžší než voda","led obsahuje vzduchové bubliny","led má vyšší teplotu"],"Při tuhnutí zaujme stejná hmotnost vody větší objem. Led má proto menší hustotu než kapalná voda i bez vzduchových bublinek."],

    [3,"Kolik atomů vodíku obsahuje molekula vody?","dva",["jeden","tři","čtyři"],"Ve vzorci H₂O přísluší dvojka značce H. Molekula vody tedy obsahuje dva atomy vodíku a jeden atom kyslíku."],
    [3,"Jaký je přibližný hmotnostní podíl kyslíku ve vodě H₂O, počítáme-li s relativními atomovými hmotnostmi H = 1 a O = 16?","89 %",["11 %","50 %","75 %"],"Z celkových 18 hmotnostních dílů připadá na kyslík 16. Podíl 16 / 18 odpovídá přibližně 89 %."],

    [4,"Jaká vlastnost vody pomáhá vysvětlit rozpustnost kuchyňské soli?","polární molekuly vody obklopují a stabilizují oddělené ionty",["voda je nepolární","sůl se ve vodě při pokojové teplotě taví","voda mění sůl na cukr"],"Molekuly vody se díky své polaritě mohou různě orientovat kolem kladných i záporných iontů. Rozpouštění není tání."],
    [4,"Která hodnota v g/cm³ přibližně odpovídá hustotě kapalné vody při 20 °C?","1",["0,5","2","10"],"Jeden centimetr krychlový vody má při 20 °C hmotnost přibližně jeden gram. Hustota je tedy zhruba 1 g/cm³."],
    [4,"Proč může posypová sůl pomoci na vozovce při teplotě jen mírně pod 0 °C?","sůl snižuje teplotu tuhnutí vody",["sůl vodu ohřívá","sůl vodu barví","sůl zabraňuje vypařování"],"Teplota tuhnutí slané vody je nižší než teplota tuhnutí čisté vody. Ani slaná voda ale nezůstane kapalná při libovolně nízké teplotě."],

    [5, "Jak se nazývá rozklad vody elektrickým proudem?", "elektrolýza", ["destilace", "neutralizace", "kondenzace"], "elektrolýza vody → H₂ a O₂."],
    [5,"Kolik molekul vody H₂O obsahuje celkem čtyři atomy vodíku?","dvě",["jedna","čtyři","osm"],"V každé molekule vody jsou dva atomy vodíku. Celkem čtyři atomy vodíku proto odpovídají 4 / 2 = 2 molekulám vody."],
    [5,"Co pomáhá vysvětlit vysokou měrnou tepelnou kapacitu kapalné vody?","mezi molekulami vody se vytvářejí vodíkové vazby",["voda je nepolární","voda má malou hmotnost","voda obsahuje rozpuštěné plyny"],"Při zahřívání se část dodané energie využívá na změny uspořádání vodíkových vazeb. Na zvýšení teploty vody je tak třeba poměrně mnoho energie."],
    [5,"Co nazýváme vodíkovou vazbou mezi dvěma molekulami vody?","přitažlivé působení vodíku jedné molekuly a kyslíku druhé",["chemická vazba mezi dvěma vodíky","vazba v kovu","iontová vazba v soli"],"Vodík a kyslík uvnitř jedné molekuly vody spojuje kovalentní vazba. Vodíková vazba mezi molekulami je odlišné, slabší působení."],
  ],

  "chem-kovy-koroze": [
    [1,"Který z uvedených kovů je načervenalý a běžně se používá v elektrických vodičích?","měď",["hliník","olovo","cín"],"Měď má načervenalou barvu a dobře vede elektrický proud. Ve vodičích se používá také hliník, ten však není načervenalý."],
    [1, "Co je ocel?", "slitina železa a uhlíku", ["slitina mědi a cínu", "čisté železo", "slitina hliníku a zinku"], "ocel – Fe + C."],
    [1, "Který kov se nanáší na plech při pozinkování?", "zinek", ["měď", "zlato", "hliník"], "pozinkování – zinek."],

    [2,"Který plyn ze vzduchu se spolu s vlhkostí podílí na běžném rezivění železa?","kyslík",["dusík","vodík","helium"],"Při rezivění železa ve vlhkém vzduchu se uplatňuje molekulární kyslík. Výsledkem je směs sloučenin nazývaná rez."],
    [2,"Jak označujeme slitinu železa s uhlíkem, která má na rozdíl od běžné oceli zpravidla více než 2 % uhlíku?","litina",["mosaz","bronz","dural"],"Litina obvykle obsahuje více uhlíku než ocel. Mosaz a bronz jsou naopak slitiny založené na mědi."],

    [3,"Která dvojice vlastností přispívá k využití vhodných druhů mosazi ve vodovodních armaturách?","dobrá obrobitelnost a odolnost proti korozi",["vysoká radioaktivita a průhlednost","velmi nízká hustota a silný magnetismus","rozpustnost ve vodě a křehkost"],"Mosaz je slitina mědi a zinku. Vhodně zvolené druhy se dobře obrábějí a při daném použití odolávají korozi."],
    [3,"Který kov je obsažen v rudě hematitu Fe₂O₃?","železo",["hliník","měď","zinek"],"Značkou Fe se označuje železo. Hematit je oxid železitý, a proto patří mezi železné rudy."],

    [4,"Který z uvedených kovů může chránit ocel ve vlhku i v místě drobného škrábnutí ochranné kovové vrstvy?","zinek",["zlato","měď","olovo"],"Zinek je reaktivnější než železo. Ve vodivém spojení s ocelí může korodovat přednostně a tím omezit korozi železa."],
    [4,"Které využití elektrolýzy souvisí se získáváním kovů?","získávání kovů elektrickým proudem",["tavení kovů v peci","koroze kovů","slévání dvou kovů"],"Elektrolýza využívá elektrický proud k chemické přeměně. Liší se tím například od tavení kovu, které jen mění skupenství."],
    [4,"Proč se pro některé části letadel používají vhodné slitiny hliníku?","mají nízkou hustotu a zároveň dostatečnou pevnost",["mají nejvyšší hustotu ze všech kovů","nevedou teplo","všechny jsou silně feromagnetické"],"Hliníkové slitiny umožňují při potřebné pevnosti snížit hmotnost konstrukce. Jejich vlastnosti se liší od vlastností čistého hliníku."],

    [5,"Který děj je příkladem přirozené pasivace hliníku?","vznik ochranné vrstvy oxidu na povrchu",["rozpouštění kovu v kyselině","zahřátí kovu na teplotu tání","pokrytí kovu barvou"],"Tenká vrstva oxidu na povrchu hliníku omezuje jeho další reakci s okolím. Tomuto snížení reaktivity se říká pasivace."],
    [5,"Jak chrom přispívá ke korozní odolnosti nerezavějící oceli?","chrom vytváří na povrchu ochrannou vrstvu oxidu",["chrom ocel zlevňuje","chrom zvyšuje hustotu","chrom zabraňuje tání"],"Na povrchu se vytváří tenká ochranná vrstva bohatá na oxid chromu. Tato pasivní vrstva omezuje další korozi oceli."],
    [5,"Jak nazýváme korozi spojenou s elektrickým kontaktem dvou různých kovů v přítomnosti společného elektrolytu?","galvanická koroze",["suchá koroze","termická koroze","biokoroze"],"Kovová dvojice a elektrolyt tvoří galvanický článek. Méně ušlechtilý kov se zpravidla oxiduje přednostně."],
    [5, "Proč se zinek používá jako obětovaná anoda?", "je reaktivnější než železo a koroduje první", ["je dražší než zlato", "nevede elektrický proud", "má vyšší teplotu tání než železo"], "chrání železo na lodích či potrubí."],
  ],
} };
