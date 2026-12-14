module.exports = {
  subject: "FYZIKA",
  courses: [
    { slug: "fyz-elektricky-obvod", title: "Elektrický obvod", desc: "Napětí, proud, odpor a jednoduché elektrické obvody.", section: "Elektřina", grade: 8, qs: [
      [1,"Jaká je jednotka elektrického proudu?","ampér",["volt","ohm","watt"],"Elektrický proud měříme v ampérech."],
      [1,"Jaká je jednotka napětí?","volt",["ampér","ohm","joule"],"Napětí měříme ve voltech."],
      [2,"Za jakých podmínek bude žárovkou v jednoduchém obvodu s baterií procházet ustálený proud?","baterie má nenulové napětí a obvod je uzavřený",["stačí rozpojený obvod s nabitou baterií","stačí samotná žárovka bez zdroje","stačí uzavřený obvod s úplně vybitou baterií o nulovém napětí"],"Baterie musí udržovat napětí a přes žárovku musí vést uzavřená vodivá cesta mezi oběma póly."],
      [2,"Který z uvedených materiálů je za běžných podmínek dobrým vodičem elektrického proudu?","měď",["suchá pryž","běžné okenní sklo","běžný izolační plast"],"V mědi se mohou pohybovat volné elektrony. Suchá pryž, okenní sklo a izolační plast jsou za běžných podmínek naopak špatnými vodiči."],
      [3,"Jaká je jednotka odporu?","ohm",["volt","ampér","watt"],"Elektrický odpor měříme v ohmech."],
      [3,"Co se stane s proudem v rezistoru, když při stejném nenulovém napětí vzroste jeho odpor?","zmenší se",["zvětší se","nezmění se","změní směr"],"I = U / R. Při stejném napětí se s rostoucím odporem proud zmenšuje."],
      [4,"Jak je ve schématu zapojen ampérmetr, který měří proud procházející žárovkou?","sériově se žárovkou",["paralelně k žárovce","do jiné samostatné větve","mimo obvod"],"Oběma prvky má procházet stejný proud, proto jsou ve schématu za sebou v jediné větvi."],
      [4,"Kde ve schématu najdeš voltmetr, kterým se měří napětí na žárovce?","paralelně k žárovce",["v sérii se žárovkou","v jiné rozpojené větvi","mimo obvod"],"Voltmetr porovnává potenciály na obou koncích žárovky. Proto je připojen paralelně k ní."],
      [5,"Při stálém stejnosměrném napětí 12 V a proudu 2 A odebírá spotřebič energii po dobu 10 s. Jaký má příkon a kolik energie odebere?","24 W a 240 J",["24 W a 24 J","6 W a 60 J","14 W a 140 J"],"P = U · I = 12 · 2 = 24 W. Za 10 s odebere E = P · t = 24 · 10 = 240 J."],
      [5,"Proč se používá pojistka?","chrání obvod před velkým proudem",["zvyšuje napětí","vyrábí energii","mění proud na světlo"],"Pojistka obvod při nadproudu přeruší."],
    ] },
    { slug: "fyz-teplo-a-teplota", title: "Teplo a teplota", desc: "Teplota, přenos tepla, skupenské změny a tepelná roztažnost.", section: "Energie", grade: 7, qs: [
      [1,"Čím měříme teplotu?","teploměrem",["barometrem","voltmetrem","siloměrem"],"Teploměr měří teplotu."],
      [1,"Jaká je základní jednotka termodynamické teploty v soustavě SI?","kelvin",["stupeň Celsia","joule","watt"],"Kelvin je základní jednotkou termodynamické teploty. Stupeň Celsia je také jednotkou SI, není však základní jednotkou."],
      [2,"Kam proudí teplo samovolně?","z teplejšího tělesa na chladnější",["z chladnějšího na teplejší","nikam","jen ve vakuu"],"Teplo se přenáší z vyšší teploty na nižší."],
      [2,"Který způsob přenosu tepla probíhá ve vakuu?","záření",["proudění","vedení","var"],"Tepelné záření nepotřebuje látkové prostředí."],
      [3,"Jaká je přibližná teplota tuhnutí čisté vody při normálním atmosférickém tlaku?","0 °C",["-100 °C","50 °C","100 °C"],"Za normálního tlaku je teplota tuhnutí čisté vody zhruba 0 °C. U slané vody je nižší."],
      [3,"Při jaké teplotě přibližně vře čistá voda za normálního atmosférického tlaku?","100 °C",["0 °C","50 °C","212 °C"],"Při normálním tlaku je teplota varu čisté vody blízká 100 °C. Ve stupních Fahrenheita by šlo o přibližně 212 °F."],
      [4,"Co se obvykle stane s volně uloženou kovovou tyčí při mírném zahřátí?","prodlouží se",["vždy se zkrátí","ztratí polovinu své hmotnosti","délka zůstane za všech okolností stejná"],"Při zahřátí se v běžném kovu zvětší průměrné vzdálenosti mezi částicemi, a tak se tyč prodlouží."],
      [4,"Co označuje skupenské teplo při přeměně látky za stálého tlaku a teploty?","energii, kterou látka přijme nebo odevzdá při změně skupenství",["teplotu okolního vzduchu","rychlost jedné částice","hmotnost veškeré vody"],"Při tání látka skupenské teplo přijímá. Při opačném ději, tuhnutí, ho odevzdává."],
      [5,"Proč se mezi stěny vytápěného domu přidává vrstva tepelné izolace?","omezuje přenos tepla na chladnější stranu",["při rozdílu teplot urychluje vedení tepla","sama aktivně vytápí dům","mění veškeré teplo v elektřinu"],"Při stejné vnitřní a venkovní teplotě jako před zateplením projde zateplenou stěnou za stejný čas méně tepla."],
      [5,"Který z těchto materiálů se díky malým dutinkám se vzduchem hodí pro omezení tepelných ztrát stěnou?","pěnový polystyren",["měď","hliník","železo"],"Vzduch uzavřený v malých dutinkách vede teplo špatně a jen omezeně proudí. Pěnový polystyren proto dobře izoluje."],
    ] },
  ],
};
