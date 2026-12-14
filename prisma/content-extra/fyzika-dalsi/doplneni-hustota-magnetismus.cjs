// Doplňky pro fyzika-dalsi.cjs: Hustota látek + Magnetismus.
module.exports = { extra: {
  "fyz-hustota-latek": [
    [1,"Co znamená, že stejnorodá látka má hustotu 2 g/cm³?","1 cm³ látky má hmotnost 2 g",["1 g látky má objem 4 cm³","každý vzorek má hmotnost 2 kg","1 cm³ látky má hmotnost 0,5 g"],"Hustota říká, jaká hmotnost připadá na jednotku objemu. U této látky tedy na každý 1 cm³ připadají 2 g."],
    [1,"Olej tvoří na vodě horní ze dvou oddělených vrstev. Která kapalina má větší hustotu?","voda",["olej","obě stejnou","nelze určit"],"Ve dvojici nemísitelných kapalin v klidu je hustší kapalina dole. V tomto případě je to voda."],
    [1,"Která jednotka je v soustavě SI základní jednotkou hmotnosti?","kilogram",["metr","newton","litr"],"Hmotnost měříme v kilogramech se značkou kg. Newton je jednotkou síly a litr jednotkou objemu."],
    [1,"Která jednotka objemu v SI je odvozena přímo z metru jako jeho třetí mocnina?","metr krychlový",["litr","centimetr","kilogram"],"Základní jednotkou délky je metr. Pro objem získáme násobením tří délek odvozenou jednotku m³."],

    [2, "Jaká je hustota hliníku přibližně?", "2 700 kg/m³", ["7 800 kg/m³", "1 000 kg/m³", "13 600 kg/m³"], "hliník – 2,7 g/cm³."],
    [2, "Která látka má hustotu přibližně 1 000 kg/m³?", "voda", ["železo", "vzduch", "rtuť"], "voda – 1 000 kg/m³."],
    [2,"Jaký objem má 1 kg vody při hustotě 1 000 kg/m³?","1 dm³",["1 m³","10 dm³","100 cm³"],"Objem vypočítáme jako 1 kg / (1 000 kg/m³) = 0,001 m³. To je 1 dm³ neboli 1 litr."],

    [3, "Jakou hmotnost má 5 dm³ železa (ρ = 7,8 kg/dm³)?", "39 kg", ["7,8 kg", "1,56 kg", "3,9 kg"], "m = ρ · V = 39 kg."],

    [4, "Těleso o hmotnosti 600 g má objem 200 cm³. Jaká je jeho hustota?", "3 g/cm³", ["0,33 g/cm³", "1,2 g/cm³", "300 g/cm³"], "600 : 200 = 3."],
    [4, "Jaký objem má 810 g hliníku (ρ = 2,7 g/cm³)?", "300 cm³", ["2 187 cm³", "810 cm³", "30 cm³"], "V = m : ρ = 300 cm³."],
    [4,"Proč při stlačování stejného množství plynu za stálé teploty roste jeho hustota?","stejná hmotnost plynu zabírá menší objem",["plyn je nestlačitelný","při stlačení přibývá částic","plyn nemá objem"],"Při stlačení klesá objem a hmotnost zůstává stejná. Podíl hmotnosti a objemu proto roste."],

    [5,"Jakou hmotnost má 0,5 m³ vody o hustotě 1 000 kg/m³?","500 kg",["50 kg","5 000 kg","0,5 kg"],"Hmotnost je 0,5 m³ × 1 000 kg/m³ = 500 kg."],
    [5,"Těleso bez podpěry plave částečně vynořené v klidné vodě o hustotě 1 000 kg/m³. Co platí pro jeho průměrnou hustotu? Zanedbej povrchové napětí.","je menší než 1 000 kg/m³",["je větší než 1 000 kg/m³","je přesně 1 000 kg/m³","nezáleží na hustotě"],"Vztlaková síla vyrovná tíhovou už při ponoření části tělesa. Celé těleso má tedy menší průměrnou hustotu než voda."],
    [5, "Jaká je hustota rtuti přibližně?", "13 600 kg/m³", ["1 000 kg/m³", "7 800 kg/m³", "2 700 kg/m³"], "rtuť – 13,6 g/cm³."],
    [5,"Proč může ocelová loď s dutým trupem plavat na hladině, přestože je ocel hustší než voda?","průměrná hustota lodi včetně vzduchu uvnitř je menší než hustota vody",["železo ve vodě řídne","voda loď nadnáší jen silou motoru","lodě jsou z plastu"],"Rozhoduje celková hmotnost a objem lodi včetně dutých prostor. Loď tak může vytlačit dost vody k vyrovnání tíhové síly ještě před úplným ponořením."],
    [5, "Jaký objem má 2 kg oleje o hustotě 900 kg/m³?", "přibližně 2,2 dm³", ["přibližně 1,8 dm³", "přesně 2 dm³", "přibližně 22 dm³"], "V = 2 : 900 m³ ≈ 2,22 dm³."],
  ],

  "fyz-magnetismus": [
    [1,"Který z uvedených kovů běžný magnet za pokojové teploty přitahuje jen velmi slabě?","hliník",["železo","nikl","kobalt"],"Hliník je paramagnetický a běžný magnet ho přitahuje jen velmi slabě. Ostatní tři kovy jsou feromagnetické."],
    [1,"Jakou silou působí blízký magnet na obyčejnou železnou kancelářskou sponku?","přitažlivou",["odpudivou","žádnou magnetickou silou","jen elektrickou silou"],"Železo je feromagnetické, takže ho magnet znatelně přitahuje."],
    [1,"Kterému pólu magnetu odpovídá mezinárodní značka S?","jižní",["severní","střední","spodní"],"Písmeno S odkazuje na anglické south, tedy jih. Severní pól má značku N podle anglického north."],
    [1,"Ve které dvojici předmětů se běžně využívají trvalé magnety?","v dynamickém reproduktoru a v těsnění dveří lednice",["v dřevěné vařečce a ve sklenici","v papírovém ubrousku a v porcelánovém talíři","v bavlněném ručníku a v plastové lžíci"],"Běžný dynamický reproduktor má trvalý magnet. V těsnění dveří lednice pomáhá magnetický pásek držet dveře zavřené."],

    [2,"Tyčový magnet se uprostřed napříč rozlomí a oba díly zůstanou zmagnetované. Co tím vznikne?","vzniknou dva magnety, každý se dvěma póly",["vznikne magnet jen s jedním pólem","magnetismus zmizí","póly se obrátí"],"Na nových koncích se objeví opačné póly. Oba menší magnety proto mají severní i jižní pól."],
    [2,"Proč může běžný magnet přitahovat železnou sponku i přes tenký list papíru?","papír magnetické pole téměř neovlivní",["papír zesiluje magnetismus","papír je feromagnetický","magnet papír přitahuje"],"Obyčejný papír není feromagnetický. Vliv magnetu na sponku se proto i přes tenký papír projeví."],
    [2,"Který z uvedených kovů je při pokojové teplotě feromagnetický?","kobalt",["měď","hliník","zlato"],"Kobalt se stejně jako železo a nikl řadí mezi feromagnetické kovy. Hliník je naproti tomu jen slabě paramagnetický."],

    [3,"Které zařízení mění pohybovou energii na elektrickou pomocí elektromagnetické indukce?","generátor",["rezistor","pojistka","žárovka"],"V generátoru se pohybem mění magnetický tok procházející závity cívky. Tím vzniká napětí."],
    [3,"Proč se v určitém místě může magnetický sever lišit od zeměpisného severu i bez rušení kompasu?","vodorovná složka zemského magnetického pole nemusí mířit k zeměpisnému pólu",["směr k zeměpisnému severu je určen teplotou vzduchu","kompas vždy míří k rovníku","magnetická střelka ukazuje přímo ke Slunci"],"Zeměpisný sever určuje osa otáčení Země, zatímco kompas reaguje na místní magnetické pole. Úhel mezi oběma směry se nazývá magnetická deklinace."],

    [4,"Na kterých dvou veličinách v ideálním modelu závisí velikost magnetického pole uvnitř dlouhé cívky bez jádra při její stálé délce?","na velikosti proudu a počtu závitů",["na barvě izolace a směru pohledu","na barvě drátu a okolním osvětlení","jen na teplotě a průměru baterie"],"Za daných podmínek je pole úměrné součinu proudu a počtu závitů."],
    [4,"Proč se do cívky zvedacího elektromagnetu používá jádro z měkkého železa?","zmagnetuje se a zesílí pole cívky",["funguje jako zdroj proudu bez napájení","přeruší proud ve vinutí","zabrání vzniku magnetického pole"],"V poli cívky se měkké železo snadno zmagnetuje. Zesílí tak výsledné magnetické pole."],
    [4,"Proč může zvedací elektromagnet s jádrem z měkkého železa po přerušení proudu uvolnit břemeno?","pole vinutí zanikne a zbytkové zmagnetování může být příliš slabé",["jádro se vždy roztaví","po přerušení proudu se hmotnost břemene zdvojnásobí","pole vinutí se automaticky obrátí a začne odpuzovat železo"],"Po zániku proudu zmizí pole vinutí. V měkkém železe může zbýt slabé zmagnetování, ale jeho síla už nemusí stačit k udržení nákladu."],

    [5,"Jak zemská magnetosféra omezuje působení slunečního větru na Zemi?","odklání mnoho elektricky nabitých částic",["odráží všechno viditelné světlo","mění všechny částice slunečního větru na kyslík","přitahuje všechen sluneční vítr k rovníku"],"Magnetické síly zakřivují dráhy pohybujících se nabitých částic. Magnetosféra proto odklání značnou část slunečního větru, ale není neprostupná."],
    [5,"Co se stane s feromagnetickou látkou po zahřátí nad její Curieovu teplotu?","přejde do paramagnetického stavu",["musí se začít tavit","zcela přestane reagovat na jakékoli magnetické pole","vytvoří jediný izolovaný magnetický pól"],"Tepelný pohyb naruší uspořádání magnetických momentů. Látka ztratí feromagnetické uspořádání, nikoli veškerou schopnost reagovat na magnetické pole."],
    [5,"Proč se může směr magnetického kompasu v letadle lišit od směru, který by ukázal mimo letadlo na témže místě?","místní pole ovlivňují některé kovové části a elektrické přístroje letadla",["ve výšce magnetická pole vůbec nepůsobí","střelka se ve vzduchu nemůže otáčet","zeměpisný sever závisí na rychlosti letadla"],"Některé kovové části a proudy v elektrických rozvodech letadla ovlivňují místní magnetické pole. Této odchylce se říká deviace."],
    [5,"Který popis nejlépe vystihuje reakci diamagnetické látky na vnější magnetické pole?","magnetizuje se slabě proti vnějšímu poli",["magnetizuje se slabě ve směru vnějšího pole","trvale si zachovává silné zmagnetování","nemůže na pole nijak reagovat"],"Diamagnetická látka se slabě magnetizuje proti směru vnějšího pole. V nehomogenním poli je proto vytlačována do oblasti slabšího pole."],
    [5,"Proč se u některých starších ocelových magnetů při skladování propojují opačné póly kouskem měkkého železa?","aby se omezila ztráta zmagnetování",["aby se ocel změnila na izolant","aby oba póly získaly stejnou polaritu","aby vznikl trvalý elektrický proud bez zdroje"],"Měkké železo pomáhá uzavřít magnetický obvod a omezit zeslabení magnetu jeho vlastním odmagnetovacím polem."],
  ],
} };
