// Doplňky pro fyzika-dalsi-kurzy.cjs: elektrický obvod + teplo a teplota.
module.exports = { extra: {
  "fyz-elektricky-obvod": [
    [1,"Jaké je jmenovité napětí běžné jednofázové zásuvky v Česku?","230 V",["12 V","110 V","400 V"],"Jmenovitá efektivní hodnota je 230 V. Skutečné napětí může mírně kolísat."],
    [1,"Který přístroj měří elektrický proud?","ampérmetr",["voltmetr","teploměr","ohmmetr"],"Elektrický proud se měří ampérmetrem v ampérech. Voltmetr měří napětí, nikoli proud."],

    [2,"Co je stejnosměrný proud?","proud, který nemění směr",["proud, který mění směr 50krát za sekundu","proud bez napětí","proud jen v izolantu"],"U stejnosměrného proudu zůstává stejný směr. Velikost proudu se přitom může měnit."],
    [2,"Který z uvedených zdrojů dodává při vybíjení do rezistoru stejnosměrný proud?","baterie",["běžná síťová zásuvka","střídavý generátor bez usměrňovače","výstup transformátoru napájeného střídavým napětím"],"Póly baterie při vybíjení nemění polaritu, takže proud rezistorem teče jedním směrem."],

    [3, "Jaký proud prochází rezistorem 10 Ω při napětí 5 V?", "0,5 A", ["2 A", "50 A", "5 A"], "I = U : R = 0,5 A."],
    [3, "Jaké napětí je na rezistoru 3 Ω při proudu 4 A?", "12 V", ["7 V", "1,33 V", "0,75 V"], "U = R · I = 12 V."],

    [4,"Jaký celkový odpor mají rezistory 2 Ω, 3 Ω a 5 Ω v sérii?","10 Ω",["3,3 Ω","1 Ω","30 Ω"],"Při sériovém spojení rezistorů se jejich odpory sčítají: 2 Ω + 3 Ω + 5 Ω = 10 Ω."],
    [4,"Čistě odporové topné těleso odebírá při efektivním napětí 230 V proud o efektivní hodnotě 0,5 A. Jaký má příkon?","115 W",["460 W","230,5 W","57,5 W"],"Při čistě odporové zátěži je příkon P = U · I = 230 · 0,5 = 115 W."],

    [5,"Jaký celkový odpor mají dva rezistory 4 Ω zapojené paralelně?","2 Ω",["8 Ω","4 Ω","1 Ω"],"Oba rezistory jsou pod stejným napětím a celkový proud je dvojnásobný oproti jednomu rezistoru. Odpor je tedy 4 Ω / 2 = 2 Ω."],
    [5, "Kolik zaplatíš za 2 kWh při ceně 6 Kč za kWh?", "12 Kč", ["3 Kč", "8 Kč", "120 Kč"], "2 · 6 = 12 Kč."],
  ],

  "fyz-teplo-a-teplota": [
    [1,"Která veličina se měří v kelvinech?","teplota",["teplo","výkon","objem"],"Teplota se v soustavě SI může vyjadřovat v kelvinech. Teplo je naopak přenesená energie, kterou měříme v joulech."],
    [1,"Která z nabízených teplot je typická pro běžnou domácí mrazničku?","−18 °C",["0 °C","4 °C","−80 °C"],"Běžným nastavením domácí mrazničky je zhruba −18 °C. Teplota kolem 4 °C odpovídá spíše chladicí části lednice."],

    [2,"Který z uvedených čistých kovů má při pokojové teplotě nejvyšší tepelnou vodivost?","stříbro",["železo","hliník","olovo"],"Z nabízených kovů má nejvyšší tepelnou vodivost stříbro. Porovnáváme materiály při stejné teplotě."],
    [2,"Co je tepelný vodič?","látka, která dobře vede teplo",["látka, která teplo nevede","látka, která teplo vyrábí","látka, která teplo odráží"],"Tepelným vodičem se rozumí materiál s vysokou tepelnou vodivostí, například měď. Tepelný izolant přenos tepla naopak omezuje."],

    [3,"Teplota vzrostla z 300 K na 320 K. O kolik kelvinů se zvýšila?","20 K",["−20 K","320 K","580 K"],"Změna je 320 − 300 = 20 K. Teplotní rozdíl 20 K má stejnou velikost jako rozdíl 20 °C."],
    [3,"Kolik kelvinů odpovídá 100 °C po zaokrouhlení na celé kelviny?","373 K",["273 K","100 K","473 K"],"K číselné hodnotě ve stupních Celsia přičteme 273,15. Dostaneme 373,15 K, po zaokrouhlení 373 K."],

    [4,"Horkou vodu necháme v zakrytém hrnku v chladnější místnosti. Proč její teplota postupně klesá?","voda předává teplo chladnějšímu okolí",["voda sama vytváří chlad","voda přijímá teplo ze studenějšího vzduchu","voda se přemění na jinou chemickou látku"],"Teplo se samovolně přenáší z teplejšího tělesa na chladnější, například z vody do hrnku a dále do vzduchu."],
    [4,"Proč při zahřátí stoupá hladina kapaliny v úzké trubičce běžného kapalinového teploměru?","kapalina se objemově roztahuje více než skleněná nádobka",["kapalina při zahřátí tuhne","kapalina pohlcuje všechen okolní vzduch","sklo se při zahřívání vždy smršťuje"],"Při zahřátí se zvětší objem kapaliny více než vnitřní objem nádobky. Přebytečný objem se projeví vzestupem hladiny v trubičce."],

    [5,"Kolik tepla je třeba na ohřátí 3 kg vody o 10 °C (c = 4 200 J/(kg·°C))?","126 000 J",["12 600 J","42 000 J","126 J"],"Platí Q = mcΔT. Pro 3 kg vody a ohřev o 10 °C vychází 3 × 4 200 × 10 = 126 000 J."],
    [5,"Jak přesně převedeš číselnou hodnotu teploty ze stupňů Celsia na kelviny?","přičtu 273,15",["odečtu 273,15","vynásobím 273,15","vydělím 273,15"],"Číselné hodnoty se liší o 273,15. Například 0 °C odpovídá přesně 273,15 K. Hodnotu 273 používáme jen při zaokrouhlování."],
  ],
} };
