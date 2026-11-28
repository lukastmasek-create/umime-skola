// Doplňky pro fyzika-6-9: elektřina a teplo.
module.exports = { extra: {
  // ---------------- Elektrický proud a obvody ----------------
  "fyz-elektrina": [
    [1, "Jak se nazývá přístroj na měření elektrického odporu?", "ohmetr", ["voltmetr", "ampérmetr", "teploměr"], "Odpor měří ohmetr."],
    [4, "Rezistory 2 Ω a 2 Ω jsou zapojeny paralelně. Jaký je celkový odpor?", "1 Ω", ["4 Ω", "2 Ω", "0,5 Ω"], "Dva stejné paralelně = polovina."],
    [5, "Proč se v domácnosti nepoužívá sériové zapojení spotřebičů?", "vypnutí jednoho by přerušilo proud všem a odpor by byl velký", ["bylo by příliš levné", "nešlo by měřit napětí", "spotřebiče by měly nulový odpor"], "Paralelně má každý plné napětí sítě."],
    [5, "Žárovka má příkon 60 W a je zapnutá 5 hodin denně. Kolik kWh spotřebuje za 30 dní?", "9 kWh", ["18 kWh", "3 kWh", "30 kWh"], "0,06 kW × 5 h × 30 = 9 kWh."],
    [5, "Jaký proud teče rezistorem 20 Ω připojeným na 10 V?", "0,5 A", ["2 A", "200 A", "0,05 A"], "I = U : R = 10 : 20."],
    [5, "Proč má pojistka nižší mezní proud než vodiče v obvodu?", "aby se přerušila dřív, než se vodiče přehřejí", ["aby se zvětšil odpor obvodu", "aby zvýšila napětí", "aby se proud nezahříval"], "Pojistka je slabší článek obvodu."],
  ],

  // ---------------- Teplo a skupenství látek ----------------
  "fyz-teplo-skupenstvi": [
    [1, "Jak se nazývá změna plynu přímo na pevnou látku?", "desublimace", ["sublimace", "kondenzace", "tuhnutí"], "Desublimace, např. jinovatka."],
    [4, "Jaké teplo přijme 2 kg vody, když se ohřeje o 20 °C? (c = 4 200 J/(kg·K))", "168 000 J", ["84 000 J", "8 400 J", "42 000 J"], "Q = m·c·Δt = 2 × 4 200 × 20."],
    [5, "Proč se v horkém dni cítíme lépe u moře než na rozpálené dlažbě?", "voda má velkou tepelnou kapacitu a pomalu se zahřívá", ["voda vede teplo lépe než dlažba", "vzduch nad vodou má vyšší teplotu", "dlažba teplo nevydává"], "Voda akumuluje teplo."],
    [5, "Kolik tepla odevzdá 0,5 kg vody, když se ochladí z 80 °C na 20 °C? (c = 4 200 J/(kg·K))", "126 000 J", ["42 000 J", "252 000 J", "6 300 J"], "Q = 0,5 × 4 200 × 60."],
    [5, "Proč se při tání ledu teplota směsi nemění, i když dodáváme teplo?", "teplo se spotřebovává na změnu skupenství, ne na ohřev", ["led teplo nevede", "voda se vypařuje", "teplo uniká do okolí beze zbytku"], "Skupenské teplo tání."],
    [5, "Jaký výkon má vařič, který ohřeje 1 kg vody o 50 °C za 5 minut? (c = 4 200 J/(kg·K))", "700 W", ["4 200 W", "210 W", "1 400 W"], "Q = 210 000 J; P = Q : t = 210 000 : 300 = 700 W."],
  ],
} };
