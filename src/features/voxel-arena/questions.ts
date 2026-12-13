import type { FACTS } from "@/features/zavod-promen/questions";

export const DODGE_FACTS: typeof FACTS = [
  { topic: "Les", prompt: "Který jehličnan u nás na podzim shazuje jehličí?", answer: "Modřín", wrong: ["Smrk", "Jedle"], explain: "Jehličí modřínu na podzim zežloutne a opadá. Na jaře vyroste nové." },
  { topic: "Les", prompt: "Z kterého stromu padají žaludy?", answer: "Z dubu", wrong: ["Z buku", "Z břízy"], explain: "Plodem dubu je žalud. Na buku rostou bukvice." },
  { topic: "Les", prompt: "Kdo si staví hráze z větví a bahna?", answer: "Bobr", wrong: ["Vydra", "Ježek"], explain: "Bobr hrází zvýší hladinu, aby měl vchod do obydlí pod vodou." },
  { topic: "Les", prompt: "Který živočich hledá kořist pomocí ozvěny?", answer: "Netopýr", wrong: ["Veverka", "Srnec"], explain: "Netopýr vysílá zvuky a podle jejich odrazu pozná polohu hmyzu." },
  { topic: "Poušť", prompt: "Co má velbloud uložené v hrbu?", answer: "Tuk", wrong: ["Vodu", "Vzduch"], explain: "Tuk v hrbu slouží jako zásoba energie, když není dost potravy." },
  { topic: "Poušť", prompt: "Co přesouvá písek v pouštních dunách?", answer: "Vítr", wrong: ["Měsíční svit", "Zemský magnetismus"], explain: "Vítr přenáší zrnka písku přes hřeben duny. Duna se tak pomalu posouvá." },
  { topic: "Doprava", prompt: "Co v autě měří rychloměr?", answer: "Okamžitou rychlost", wrong: ["Ujetou vzdálenost", "Spotřebu paliva"], explain: "Rychloměr ukazuje, jak rychle právě jedeš, obvykle v km/h." },
  { topic: "Doprava", prompt: "Jaký tvar má značka STOP?", answer: "Osmiúhelník", wrong: ["Kruh", "Trojúhelník"], explain: "Osm stran pomáhá poznat značku i podle obrysu." },
  { topic: "Řeka", prompt: "Jak se říká místu, kde řeka začíná?", answer: "Pramen", wrong: ["Ústí", "Soutok"], explain: "Řeka začíná u pramene. Soutok je místo, kde se vodní toky spojují." },
  { topic: "Řeka", prompt: "Čím získává kapr kyslík z vody?", answer: "Žábrami", wrong: ["Ploutvemi", "Šupinami"], explain: "Voda proudí přes žábry a rozpuštěný kyslík přechází do krve." },
  { topic: "Řeka", prompt: "Co pomáhá lodi překonat výškový rozdíl na řece?", answer: "Plavební komora", wrong: ["Kotva", "Maják"], explain: "Napouštěním nebo vypouštěním vody se v komoře mění výška hladiny i s lodí." },
  { topic: "Řeka", prompt: "Jak se nazývá velký oblouk řeky?", answer: "Meandr", wrong: ["Průliv", "Záliv"], explain: "V meandru voda obvykle vymílá vnější břeh a na vnitřním ukládá písek." },
  { topic: "Obloha", prompt: "Co ukazuje větrný rukáv na letišti?", answer: "Směr větru", wrong: ["Teplotu", "Nadmořskou výšku"], explain: "Vítr nafoukne rukáv a jeho úzký konec míří tam, kam vítr fouká." },
  { topic: "Obloha", prompt: "Která hvězda pomůže v noci najít sever?", answer: "Polárka", wrong: ["Slunce", "Sírius"], explain: "Na severní polokouli vidíme Polárku téměř přímo nad severním bodem obzoru." },
  { topic: "Obloha", prompt: "Proč při bouřce nejdřív vidíš blesk a pak slyšíš hrom?", answer: "Světlo je rychlejší", wrong: ["Zvuk je rychlejší", "Hrom vzniká až za minutu"], explain: "Světlo dorazí téměř okamžitě. Zvuk urazí kilometr asi za tři sekundy." },
  { topic: "Obloha", prompt: "Který přístroj měří tlak vzduchu?", answer: "Barometr", wrong: ["Teploměr", "Stopky"], explain: "Barometr měří atmosférický tlak. Jeho změny pomáhají předpovídat počasí." },
];
