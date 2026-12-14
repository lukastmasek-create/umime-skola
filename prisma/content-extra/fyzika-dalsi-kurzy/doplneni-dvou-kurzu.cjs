// Doplňky pro fyzika-dalsi-kurzy.cjs: elektrický obvod + teplo a teplota.
module.exports = { extra: {
  "fyz-elektricky-obvod": [
    [1,"Jaké je jmenovité napětí běžné jednofázové zásuvky v Česku?","230 V",["12 V","110 V","400 V"],"Jmenovitá efektivní hodnota je 230 V. Skutečné napětí může mírně kolísat."],
    [1, "Který přístroj měří elektrický proud?", "ampérmetr", ["voltmetr", "teploměr", "ohmmetr"], "ampérmetr – proud."],

    [2, "Co je stejnosměrný proud?", "proud, který nemění směr", ["proud, který mění směr 50krát za sekundu", "proud bez napětí", "proud jen v izolantu"], "stejnosměrný – jeden směr."],
    [2,"Který z uvedených zdrojů dodává při vybíjení do rezistoru stejnosměrný proud?","baterie",["běžná síťová zásuvka","střídavý generátor bez usměrňovače","výstup transformátoru napájeného střídavým napětím"],"Póly baterie při vybíjení nemění polaritu, takže proud rezistorem teče jedním směrem."],

    [3, "Jaký proud prochází rezistorem 10 Ω při napětí 5 V?", "0,5 A", ["2 A", "50 A", "5 A"], "I = U : R = 0,5 A."],
    [3, "Jaké napětí je na rezistoru 3 Ω při proudu 4 A?", "12 V", ["7 V", "1,33 V", "0,75 V"], "U = R · I = 12 V."],

    [4, "Jaký celkový odpor mají rezistory 2 Ω, 3 Ω a 5 Ω v sérii?", "10 Ω", ["3,3 Ω", "1 Ω", "30 Ω"], "v sérii se odpory sčítají."],
    [4,"Čistě odporové topné těleso odebírá při efektivním napětí 230 V proud o efektivní hodnotě 0,5 A. Jaký má příkon?","115 W",["460 W","230,5 W","57,5 W"],"Při čistě odporové zátěži je příkon P = U · I = 230 · 0,5 = 115 W."],

    [5,"Jaký celkový odpor mají dva rezistory 4 Ω zapojené paralelně?","2 Ω",["8 Ω","4 Ω","1 Ω"],"Oba rezistory jsou pod stejným napětím a celkový proud je dvojnásobný oproti jednomu rezistoru. Odpor je tedy 4 Ω / 2 = 2 Ω."],
    [5, "Kolik zaplatíš za 2 kWh při ceně 6 Kč za kWh?", "12 Kč", ["3 Kč", "8 Kč", "120 Kč"], "2 · 6 = 12 Kč."],
  ],

  "fyz-teplo-a-teplota": [
    [1, "Která veličina se měří v kelvinech?", "teplota", ["teplo", "výkon", "objem"], "kelvin – jednotka teploty."],
    [1, "Jaká je přibližná teplota mrazničky?", "−18 °C", ["0 °C", "4 °C", "−80 °C"], "mraznička – kolem −18 °C."],

    [2, "Který kov vede teplo nejlépe?", "stříbro", ["železo", "hliník", "olovo"], "stříbro – nejlepší vodič tepla."],
    [2, "Co je tepelný vodič?", "látka, která dobře vede teplo", ["látka, která teplo nevede", "látka, která teplo vyrábí", "látka, která teplo odráží"], "vodič vs. izolant."],

    [3, "O kolik kelvinů vzroste teplota z 300 K na 320 K?", "20 K", ["20 °C ve stupních Celsia", "320 K", "580 K"], "rozdíl je 20 K."],
    [3, "Jaká je teplota 100 °C v kelvinech?", "373 K", ["273 K", "100 K", "473 K"], "100 + 273 = 373 K."],

    [4, "Proč se horká voda v hrnku ochladí?", "předává teplo okolnímu vzduchu", ["sama vytváří chlad", "ztrácí hmotnost", "mění se v jinou látku"], "teplo přechází do okolí."],
    [4, "Proč stoupá rtuť v teploměru při zahřátí?", "kapalina se teplem roztahuje", ["rtuť mrzne", "rtuť pohlcuje vzduch", "sklo se smršťuje"], "teplotní roztažnost."],

    [5, "Kolik tepla je třeba na ohřátí 3 kg vody o 10 °C (c = 4 200 J/(kg·°C))?", "126 000 J", ["12 600 J", "42 000 J", "126 J"], "Q = m · c · Δt."],
    [5, "Jaký je vztah mezi stupni Celsia a kelviny?", "K = °C + 273", ["K = °C − 273", "K = °C · 273", "K = °C : 273"], "posun o 273."],
  ],
} };
