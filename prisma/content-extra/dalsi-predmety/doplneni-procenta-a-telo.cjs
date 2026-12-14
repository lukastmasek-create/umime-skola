// Doplňky pro dalsi-predmety.cjs: Procenta v praxi + Lidské tělo.
module.exports = { extra: {
  "mat-procenta-v-praxi": [
    [1, "Kolik je 20 % z 50?", "10", ["20", "5", "25"], "50 · 0,20 = 10."],
    [1, "Kolik je 100 % ze 74?", "74", ["7,4", "37", "0,74"], "100 % je celek."],

    [2, "Jaká je sleva 30 % z 900 Kč?", "270 Kč", ["630 Kč", "300 Kč", "27 Kč"], "900 · 0,30 = 270."],
    [2, "Kolik je 10 % z 1 250 Kč?", "125 Kč", ["12,50 Kč", "250 Kč", "1 150 Kč"], "1 250 : 10 = 125."],
    [2, "Jaká je sleva 5 % z 600 Kč?", "30 Kč", ["60 Kč", "120 Kč", "3 Kč"], "600 · 0,05 = 30."],

    [3, "Jaká je konečná cena po slevě 30 % ze 700 Kč?", "490 Kč", ["210 Kč", "510 Kč", "670 Kč"], "700 − 210 = 490."],
    [3, "Kolik stojí zboží za 250 Kč po slevě 40 %?", "150 Kč", ["100 Kč", "210 Kč", "190 Kč"], "250 − 100 = 150."],
    [3, "Jaká je cena po slevě 15 % z 2 000 Kč?", "1 700 Kč", ["1 850 Kč", "1 500 Kč", "1 970 Kč"], "2 000 − 300 = 1 700."],

    [4, "Kolik stojí výrobek za 350 Kč po zdražení o 20 %?", "420 Kč", ["370 Kč", "280 Kč", "700 Kč"], "350 · 1,20 = 420."],
    [4, "O kolik korun vzroste cena 640 Kč při zdražení o 25 %?", "160 Kč", ["64 Kč", "480 Kč", "250 Kč"], "640 · 0,25 = 160."],
    [4, "Kolik je 12,5 % z 800 Kč?", "100 Kč", ["125 Kč", "80 Kč", "160 Kč"], "800 : 8 = 100."],

    [5,"Cena 1 200 Kč se sníží o 25 % a zlevněné zboží pak zdraží o 20 %. Kolik nyní stojí?","1 080 Kč",["1 200 Kč","1 020 Kč","1 140 Kč"],"Po slevě stojí zboží 1 200 · 0,75 = 900 Kč. Dvacet procent počítáme z 900 Kč, takže zaplatíme 900 + 180 = 1 080 Kč."],
    [5, "Kolik procent je 45 ze 180?", "25 %", ["40 %", "20 %", "45 %"], "45 : 180 = 0,25."],
    [5,"Po slevě 60 Kč zbývá zaplatit 340 Kč. Prodavač tipuje, že sleva je větší než 17 %, protože 60 Kč je více než 17 % ze 340 Kč. Kolik procent původní ceny sleva ve skutečnosti činí?","15 %",["17,65 %","20 %","85 %"],"Původní cena je 340 + 60 = 400 Kč. Slevu porovnáme s cenou před slevou: 60 : 400 · 100 = 15 %. Základem není 340 Kč."],
  ],

  "prir-lidske-telo": [
    [1, "Který orgán tráví potravu pomocí žaludečních šťáv?", "žaludek", ["játra", "plíce", "ledviny"], "žaludek – trávení."],
    [1, "Kolik kostí má dospělý člověk?", "206", ["106", "306", "150"], "dospělý – 206 kostí."],

    [2, "Která soustava rozvádí krev po těle?", "oběhová", ["dýchací", "trávicí", "nervová"], "oběhová – srdce a cévy."],
    [2, "Jaký orgán tvoří největší plochu povrchu těla?", "kůže", ["játra", "plice", "svaly"], "kůže – ochranný obal."],
    [2, "Která soustava umožňuje pohyb těla?", "svalová", ["vylučovací", "trávicí", "nervová"], "svaly + kosti."],

    [3, "Jak se nazývá nejdelší kost v lidském těle?", "stehenní kost", ["pažní kost", "lýtková kost", "obratel"], "femur – stehenní kost."],
    [3, "Který orgán produkuje inzulin?", "slinivka břišní", ["játra", "ledviny", "žaludek"], "slinivka – inzulin."],
    [3, "Kolik komor má lidské srdce?", "čtyři", ["dvě", "tři", "šest"], "2 síně a 2 komory."],

    [4, "Proč je důležité jíst vlákninu?", "podporuje trávení a pohyb střev", ["dodává tělu bílkoviny", "zvyšuje obsah cukru v krvi", "nahrazuje vitamín C"], "vláknina – peristaltika."],
    [4, "Jak se nazývá pohyblivé spojení dvou kostí?", "kloub", ["chrupavka", "šlacha", "vaz"], "kloub – např. koleno."],
    [4, "Proč se při infekci zvyšuje tělesná teplota?", "je to obranná reakce imunity", ["tělo ztrácí vodu", "kosti rostou", "srdce bije pomaleji"], "horečka – obrana."],

    [5, "Jak se nazývá výměna plynů mezi krví a tkáněmi?", "vnitřní dýchání", ["vnější dýchání", "okysličení plic", "vdechování nosem"], "vnitřní dýchání ve tkáních."],
    [5, "Co je homeostáza?", "stálé vnitřní prostředí organismu", ["zvýšená teplota", "růst kostí", "přenos nervových vzruchů"], "homeostáza – rovnováha."],
    [5, "Proč je mozek citlivý na nedostatek kyslíku?", "spotřebovává hodně kyslíku a nemá zásobu", ["neobsahuje žádné cévy", "je chráněn lebkou", "pracuje jen ve spánku"], "mozek – vysoká spotřeba O₂."],
  ],
} };
