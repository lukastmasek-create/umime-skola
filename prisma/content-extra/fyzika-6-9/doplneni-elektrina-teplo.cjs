// Doplňky pro fyzika-6-9: elektřina a teplo.
module.exports = { extra: {
  // ---------------- Elektrický proud a obvody ----------------
  "fyz-elektrina": [
    [1,"Jak se jmenuje přístroj určený k přímému měření elektrického odporu?","ohmmetr",["voltmetr","ampérmetr","teploměr"],"Ohmmetr udává odpor v ohmech. Název spojuje označení jednotky ohm a část slova označující měřicí přístroj."],
    [4,"Rezistory 2 Ω a 2 Ω jsou zapojeny paralelně. Jaký je celkový odpor?","1 Ω",["4 Ω","2 Ω","0,5 Ω"],"Dva stejné rezistory zapojené paralelně mají dohromady poloviční odpor oproti jednomu z nich. Polovina ze 2 Ω je 1 Ω."],
    [5,"Dvě lampy mají fungovat nezávisle a každá má dostávat plné napětí zdroje. Proč by se pro ně nehodila jedna společná sériová větev?","při rozpojení jedné lampy zhasnou obě a při svícení se napětí dělí",["obě dostávají plné napětí, ale proud teče jen jednou","obě by vždy svítily i po rozpojení větve","lampy by byly na sobě nezávislé, ale proud by byl nulový"],"V jediné větvi přeruší rozpojení jednoho spínače proud oběma lampami. Navíc se napětí mezi svítící lampy rozdělí."],
    [5, "Žárovka má příkon 60 W a je zapnutá 5 hodin denně. Kolik kWh spotřebuje za 30 dní?", "9 kWh", ["18 kWh", "3 kWh", "30 kWh"], "0,06 kW × 5 h × 30 = 9 kWh."],
    [5,"Jaký proud teče rezistorem 20 Ω připojeným na 10 V?","0,5 A",["2 A","200 A","0,05 A"],"Napětí dělíme odporem, tedy 10 V / 20 Ω = 0,5 A."],
    [5,"Proč musí ochrana před nadproudem zohledňovat nejen velikost proudu, ale i dobu jeho průchodu vodičem?","při stejném proudu se za delší čas uvolní více tepla",["proud sám vždy klesne v okamžiku přetížení","odpor každého kovu je po jedné sekundě nulový","uvolněné teplo na době průchodu proudu nezávisí"],"Tepelná energie uvolněná ve vodiči o stálém odporu je při stálém proudu I² · R · t. Dlouhý nadproud proto může vodič přehřát."],
  ],

  // ---------------- Teplo a skupenství látek ----------------
  "fyz-teplo-skupenstvi": [
    [1, "Jak se nazývá změna plynu přímo na pevnou látku?", "desublimace", ["sublimace", "kondenzace", "tuhnutí"], "Desublimace, např. jinovatka."],
    [4,"Kolik tepla přijme voda o hmotnosti 2 kg, když se ohřeje o 20 °C? Počítej s c = 4 200 J/(kg·K).","168 000 J",["84 000 J","8 400 J","42 000 J"],"Násobíme hmotnost, měrnou tepelnou kapacitu a změnu teploty: 2 × 4 200 × 20 = 168 000 J."],
    [5,"Voda a beton o stejné hmotnosti přijmou za pokojové teploty stejné množství tepla. Proč vzroste teplota vody méně?","voda má větší měrnou tepelnou kapacitu než beton",["voda má menší měrnou tepelnou kapacitu","voda vůbec nemůže přijímat teplo","teplota vody se při ohřevu nikdy nezmění"],"Čím větší má látka měrnou tepelnou kapacitu, tím více energie potřebujeme k ohřátí stejné hmotnosti o jeden stupeň."],
    [5,"Kolik tepla odevzdá 0,5 kg vody, když se ochladí z 80 °C na 20 °C? (c = 4 200 J/(kg·K))","126 000 J",["42 000 J","252 000 J","6 300 J"],"Teplota klesne o 80 − 20 = 60 °C. Odevzdané teplo má velikost 0,5 × 4 200 × 60 = 126 000 J."],
    [5,"Čím vysvětlíme stálou teplotu směsi čisté vody a tajícího ledu při rovnovážném tání za stálého tlaku?","teplo se spotřebovává na změnu skupenství, ne na ohřev",["led teplo nevede","voda se vypařuje","teplo uniká do okolí beze zbytku"],"Přijatá energie při tání mění uspořádání částic. Neslouží ke zvýšení teploty rovnovážné směsi ledu a vody."],
    [5,"Vařič ohřeje 1 kg vody o 50 °C za 5 minut. Jaký průměrný výkon přitom předal přímo vodě? Počítej s c = 4 200 J/(kg·K).","700 W",["4 200 W","210 W","1 400 W"],"Voda přijala 1 × 4 200 × 50 = 210 000 J za 300 s. Výkon předaný vodě je 700 W. Elektrický příkon vařiče může být kvůli ztrátám vyšší."],
  ],
} };
