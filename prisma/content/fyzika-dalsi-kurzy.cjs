module.exports = {
  subject: "FYZIKA",
  courses: [
    { slug: "fyz-elektricky-obvod", title: "Elektrický obvod", desc: "Napětí, proud, odpor a jednoduché elektrické obvody.", section: "Elektřina", grade: 8, qs: [
      [1,"Jaká je jednotka elektrického proudu?","ampér",["volt","ohm","watt"],"Elektrický proud měříme v ampérech."],
      [1,"Jaká je jednotka napětí?","volt",["ampér","ohm","joule"],"Napětí měříme ve voltech."],
      [2,"Za jakých podmínek bude žárovkou v jednoduchém obvodu s baterií procházet ustálený proud?","baterie má nenulové napětí a obvod je uzavřený",["stačí rozpojený obvod s nabitou baterií","stačí samotná žárovka bez zdroje","stačí uzavřený obvod s úplně vybitou baterií o nulovém napětí"],"Baterie musí udržovat napětí a přes žárovku musí vést uzavřená vodivá cesta mezi oběma póly."],
      [2,"Který materiál je dobrý vodič?","měď",["guma","sklo","plast"],"Měď vede elektrický proud velmi dobře."],
      [3,"Jaká je jednotka odporu?","ohm",["volt","ampér","watt"],"Elektrický odpor měříme v ohmech."],
      [3,"Co se stane s proudem v rezistoru, když při stejném nenulovém napětí vzroste jeho odpor?","zmenší se",["zvětší se","nezmění se","změní směr"],"I = U / R. Při stejném napětí se s rostoucím odporem proud zmenšuje."],
      [4,"Jak je ve schématu zapojen ampérmetr, který měří proud procházející žárovkou?","sériově se žárovkou",["paralelně k žárovce","do jiné samostatné větve","mimo obvod"],"Oběma prvky má procházet stejný proud, proto jsou ve schématu za sebou v jediné větvi."],
      [4,"Kde ve schématu najdeš voltmetr, kterým se měří napětí na žárovce?","paralelně k žárovce",["v sérii se žárovkou","v jiné rozpojené větvi","mimo obvod"],"Voltmetr porovnává potenciály na obou koncích žárovky. Proto je připojen paralelně k ní."],
      [5,"Při stálém stejnosměrném napětí 12 V a proudu 2 A odebírá spotřebič energii po dobu 10 s. Jaký má příkon a kolik energie odebere?","24 W a 240 J",["24 W a 24 J","6 W a 60 J","14 W a 140 J"],"P = U · I = 12 · 2 = 24 W. Za 10 s odebere E = P · t = 24 · 10 = 240 J."],
      [5,"Proč se používá pojistka?","chrání obvod před velkým proudem",["zvyšuje napětí","vyrábí energii","mění proud na světlo"],"Pojistka obvod při nadproudu přeruší."],
    ] },
    { slug: "fyz-teplo-a-teplota", title: "Teplo a teplota", desc: "Teplota, přenos tepla, skupenské změny a tepelná roztažnost.", section: "Energie", grade: 7, qs: [
      [1,"Čím měříme teplotu?","teploměrem",["barometrem","voltmetrem","siloměrem"],"Teploměr měří teplotu."],
      [1,"Jaká je jednotka teploty v soustavě SI?","kelvin",["stupeň Celsia","joule","watt"],"Základní jednotkou teploty je kelvin."],
      [2,"Kam proudí teplo samovolně?","z teplejšího tělesa na chladnější",["z chladnějšího na teplejší","nikam","jen ve vakuu"],"Teplo se přenáší z vyšší teploty na nižší."],
      [2,"Který způsob přenosu tepla probíhá ve vakuu?","záření",["proudění","vedení","var"],"Tepelné záření nepotřebuje látkové prostředí."],
      [3,"Při jaké teplotě tuhne voda za běžného tlaku?","0 °C",["-100 °C","50 °C","100 °C"],"Voda tuhne při 0 °C."],
      [3,"Při jaké teplotě vře voda za běžného tlaku?","100 °C",["0 °C","50 °C","212 °C"],"Voda vře při 100 °C."],
      [4,"Co se obvykle stane s kovem při zahřátí?","roztáhne se",["vždy se smrští","zmizí","ztratí hmotnost na polovinu"],"Částice se více rozkmitají a kov se roztáhne."],
      [4,"Co je skupenské teplo?","energie potřebná ke změně skupenství",["teplota vzduchu","rychlost částic","hmotnost vody"],"Při změně skupenství se dodává nebo odebírá energie."],
      [5,"Proč mají domy izolaci?","omezuje přenos tepla",["zvyšuje spotřebu","vyrábí elektřinu","ochlazuje jen střechu"],"Izolace snižuje tepelné ztráty."],
      [5,"Který materiál je dobrý tepelný izolant?","polystyren",["měď","hliník","železo"],"Polystyren obsahuje vzduch a špatně vede teplo."],
    ] },
  ],
};
