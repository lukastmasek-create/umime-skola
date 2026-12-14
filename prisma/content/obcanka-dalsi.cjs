// Občanská výchova pro 6.–9. třídu, další kurzy (doplnění na 10). Řádek otázky: [obtížnost 1-5, otázka, správná, [3 špatné], vysvětlení]
module.exports = {
  subject: "OBCANKA",
  courses: [
    {
      slug: "obc-rodina-vztahy",
      title: "Rodina a mezilidské vztahy",
      desc: "Role v rodině, respekt, pomoc druhým a řešení konfliktů.",
      section: "Člověk a společnost",
      grade: 6,
      qs: [
        [1,"Kterou skupinu lidé tradičně označují jako základní buňku společnosti?","Rodina",["Stát","Obec","Škola"],"Rodina bývá jedním z prvních prostředí, kde se dítě učí vztahům a soužití s druhými."],
        [1,"Co znamená slovo respekt?","Uznání a úcta k druhému",["Strach z druhých","Lhostejnost","Soutěživost"],"Respekt znamená ohleduplnost a úctu."],
        [2,"Co obvykle pomáhá vyřešit běžnou neshodu v rodině nebo mezi přáteli?","rozhovor a vzájemné naslouchání",["křik a urážky","mlčení bez hledání řešení","ignorování problému"],"Každý může říct, co potřebuje, a vyslechnout druhého. Tak se snáze hledá dohoda."],
        [2,"Jak může dítě přispívat k chodu domácnosti podle svého věku a možností?","pomáhat s přiměřenými domácími pracemi",["nést samo všechny výdaje rodiny","rozhodovat o všech příjmech rodičů","přestat kvůli tomu chodit do školy"],"Při zapojení dítěte do péče o domácnost se bere ohled na jeho schopnosti a možnosti."],
        [2,"Co je to tolerance?","Přijímání odlišností druhých lidí",["Souhlas se vším","Lhostejnost k problémům","Stálé přesvědčování druhých"],"Tolerance znamená respektovat jiné názory."],
        [3,"Co je to empatie?","Schopnost vcítit se do pocitů druhého",["Schopnost zvítězit v hádce","Lhostejnost","Vynucování pravidel"],"Empatie pomáhá porozumět druhým."],
        [3,"Jak se správně chovat ke spolužákovi, který je v nouzi?","Nabídnout pomoc",["Vysmát se mu","Nechat ho být","Nahlásit ho učiteli za každou chybu"],"Solidarita a pomoc patří k dobrým vztahům."],
        [3,"Která situace je typickým příkladem šikany?","Skupina záměrně ponižuje spolužáka, který se proti přesile nemůže účinně bránit.",["Dva stejně silní spoluhráči se jednou neshodli na pravidlech.","Děti se se souhlasem všech střídají ve hře.","Spolužačky si dobrovolně pomáhají s úkolem."],"Pro šikanu je typické záměrné ubližování a nepoměr sil. Často se opakuje, ale pomoc je namístě už při prvním vážném incidentu."],
        [3,"Který postup pomůže dítěti bezpečně získat podporu při šikaně?","svěřit se důvěryhodnému dospělému, třeba učiteli nebo rodiči",["nikomu o tom neříkat","řešit vše o samotě s člověkem, který ubližuje","zveřejnit osobní údaje na internetu"],"Dítě na šikanu nemusí být samo. Může se obrátit na dospělého, kterému důvěřuje, nebo na odbornou linku pomoci."],
        [4,"Co patří k zdravému vztahu mezi dětmi a rodiči?","Vzájemná důvěra a komunikace",["Trvalé příkazy bez vysvětlení","Strach z trestu","Zákaz rozhovorů"],"Zdravý vztah stojí na důvěře."],
        [4,"Co je to rodinný rozpočet?","Plán příjmů a výdajů rodiny",["Seznam členů rodiny","Pravidla domácnosti","Rodokmen"],"Rozpočet pomáhá hospodařit."],
        [4,"Co je to asertivní chování?","Vyjádřit svůj názor slušně a respektovat druhé",["Křičet na druhé","Nic neříkat","Vždy ustoupit"],"Asertivně jednající člověk dokáže vyjádřit vlastní přání nebo odmítnutí a současně respektovat hranice ostatních."],
        [5,"Které právo má každé dítě podle Úmluvy o právech dítěte?","Právo na ochranu a vzdělání",["Právo řídit auto","Právo volit","Právo na hypotéku"],"Úmluva chrání děti před násilím v článku 19 a upravuje právo na vzdělání v článku 28."],
        [5,"Co je to vrstevnický tlak?","Tlak skupiny vrstevníků na chování jednotlivce",["Nátlak rodičů na školní výsledky","Soutěž v kroužku","Osobní rozhodnutí"],"Vrstevníci mohou ovlivnit chování."]
      ]
    },
    {
      slug: "obc-obec-samosprava",
      title: "Obec, kraj a samospráva",
      desc: "Jak fungují obce a kraje a kdo je řídí.",
      section: "Samospráva",
      grade: 7,
      qs: [
        [1,"Jaké postavení má každá obec v územní samosprávě České republiky?","Základní územní samosprávný celek",["Vyšší územní samosprávný celek","Organizační složka ministerstva","Církevní farnost"],"Obec je základním územním samosprávným celkem. Patří sem malé vesnice i města."],
        [1,"Který volený sbor podle Ústavy samostatně spravuje obec?","Zastupitelstvo obce",["Prezident","Vláda","Senát"],"Obec je samostatně spravována zastupitelstvem. Další úkoly plní například starosta, rada nebo obecní úřad."],
        [2,"Kdo v komunálních volbách přímo volí členy zastupitelstva obce?","Oprávnění voliči v dané obci",["Prezident republiky","Premiér","Ministerstvo vnitra"],"Zastupitele volí lidé, kteří splní podmínky volebního práva v dané obci. Mohou mezi ně patřit také občané jiných států EU."],
        [2,"Který orgán obce vyřizuje správní agendu a plní také úkoly uložené zastupitelstvem či radou?","Obecní úřad",["Soud","Policejní stanice","Velvyslanectví"],"Obecní úřad se podílí na správě obce a vykonává také zákonem svěřené úkoly státní správy."],
        [2,"Co je hlavní úkol obce?","Pečovat o potřeby svých občanů",["Vydávat zákony","Vést válku","Řídit zahraniční politiku"],"Obec zajišťuje služby pro občany."],
        [3,"Co je to kraj v České republice?","Vyšší územní samosprávný celek",["Obec s více domy","Církevní oblast","Jen zeměpisný pojem"],"Kraj je vyšší samosprávný celek."],
        [3,"Kdo podle zákona o krajích zastupuje navenek například Jihočeský kraj?","Hejtman",["Starosta","Primátor","Velvyslanec"],"Hejtmana volí krajské zastupitelstvo ze svých členů. Hlavní město Praha má zvláštní postavení a v jeho čele stojí primátor."],
        [3,"Co je to samospráva?","Vlastní správa věcí veřejných místní komunitou",["Vláda cizího státu","Správa jen státním úřadem","Vojenská organizace"],"Samospráva je vlastní řízení obce nebo kraje."],
        [3,"Který orgán schvaluje rozpočet obce?","Zastupitelstvo obce",["Senát","Ústavní soud","Vláda ČR"],"Rozpočet schvaluje zastupitelstvo."],
        [4,"Čím se při správě obce liší státní správa od místní samosprávy?","Státní správa vykonává úkoly státu, samospráva řeší vlastní záležitosti obce nebo kraje.",["Vždy jde o totéž.","Obecní samospráva rozhoduje o zahraniční politice státu.","Státní správa se týká jen škol."],"Obec řeší vlastní záležitosti v samostatné působnosti. Kromě toho může ze zákona vykonávat úkoly státní správy v přenesené působnosti."],
        [4,"Co je místní referendum?","Hlasování oprávněných osob o místní záležitosti v samostatné působnosti obce",["Volba prezidenta","Schůze parlamentu","Soudní jednání"],"V místním referendu rozhodují oprávněné osoby přímo o předložené otázce. Ne o každé místní věci lze podle zákona referendum uspořádat."],
        [4,"Jak se nazývá územní jednotka Prahy s vlastním zastupitelstvem, například Praha 6?","Městská část",["Park v centru","Dopravní uzel","Obchodní centrum"],"Hlavní město Praha se člení na městské části s vlastními orgány. Ne každé velké město musí mít městské části."],
        [5,"Kdo má právo podávat orgánům obce návrhy, připomínky a podněty podle § 16 zákona o obcích?","Občan obce, který dosáhl věku 18 let",["Pouze ministr vnitra","Výhradně členové vlády","Jen starostové sousedních obcí"],"Zákon o obcích v § 16 upravuje právo dospělých občanů obce podávat návrhy, připomínky a podněty. Vedle toho mohou mít podobná práva také další osoby."],
        [5,"Jak spolu podle zákona o obcích souvisejí pojmy obec a město?","Město je obec, která má právní postavení města.",["Město nikdy není obcí.","Město nemá zastupitelstvo.","Každá obec je automaticky městem."],"Podle § 3 zákona o obcích může obec získat postavení města. Nejde pouze o počet obyvatel a město nadále zůstává obcí."]
      ]
    },
    {
      slug: "obc-ustava-cr",
      title: "Ústava a Listina základních práv",
      desc: "Ústava České republiky, Listina práv a svobod a orgány státu.",
      section: "Stát a politika",
      grade: 8,
      qs: [
        [1,"Co je ústava?","základní zákon státu s nejvyšší právní silou",["Běžný zákon o daních","Vyhláška města","Učebnice dějepisu"],"Ústava upravuje základy státu. V Česku mají ústavní právní sílu i další předpisy ústavního pořádku."],
        [1,"Jak se jmenuje dokument, který zaručuje základní práva a svobody v ČR?","Listina základních práv a svobod",["Občanský zákoník","Živnostenský zákon","Zákoník práce"],"Listina je součástí ústavního pořádku."],
        [2,"Kolik komor má Parlament České republiky?","Dvě",["Jednu","Tři","Čtyři"],"Parlament tvoří Poslanecká sněmovna a Senát."],
        [2,"Jak se jmenují dvě komory Parlamentu ČR?","Poslanecká sněmovna a Senát",["Rada a Komise","Vláda a Soud","Krajská a obecní rada"],"Obě komory tvoří Parlament."],
        [2,"Kdo je hlavou státu v ČR?","Prezident republiky",["Premiér","Předseda Senátu","Hejtman"],"Prezident reprezentuje stát."],
        [3,"Který soud v Česku může zrušit zákon pro rozpor s ústavním pořádkem?","Ústavní soud",["Nejvyšší soud","Městský soud","Ministerstvo spravedlnosti"],"Podle článku 87 Ústavy má tuto pravomoc Ústavní soud. Může zrušit i jednotlivá ustanovení zákona."],
        [3,"Která skupina uvádí výhradně příklady těch, kdo mohou Poslanecké sněmovně podat návrh zákona?","poslanec, Senát a vláda",["prezident, starosta a soudce","jen prezident a jeho kancelář","obecní policie a krajský soud"],"Článek 41 jmenuje poslance, skupinu poslanců, Senát, vládu a zastupitelstvo vyššího územního samosprávného celku."],
        [3,"Co zaručuje svoboda projevu?","Právo vyjadřovat své názory",["povinnost mlčet","zákaz kritiky vlády","právo vlastnit byt"],"Svoboda projevu umožňuje sdělovat názory například slovy nebo písmem. Není neomezená."],
        [3,"Co je to rovnost před zákonem?","Nikdo nesmí být ve srovnatelné situaci svévolně zvýhodněn.",["Všichni mají stejný plat","Všichni musí mít stejný názor","Všichni jsou úředníci"],"Lidé mají stejnou důstojnost a práva. To neznamená, že každý musí mít stejné názory nebo příjmy."],
        [4,"Kolik let je funkční období poslance Poslanecké sněmovny?","4 roky",["2 roky","6 let","5 let"],"Volební období je čtyřleté."],
        [4,"Jak dlouho je funkční období senátora?","6 let",["4 roky","2 roky","10 let"],"Senátoři jsou voleni na šest let."],
        [4,"Jak je volen prezident republiky?","Přímou volbou občany",["Poslanci","Vládou","Soudci"],"Od roku 2013 volí prezidenta občané přímo."],
        [5,"Který předpis přijala Česká národní rada 16. prosince 1992 a účinnosti nabyl 1. ledna 1993?","Ústava České republiky",["Zákon o státní moci","Kodex občanského práva","Charta obcí"],"Ústava České republiky byla přijata v prosinci 1992. Její účinnost začala v den vzniku samostatné České republiky."],
        [5,"Co znamená zásada dělby moci?","Oddělení zákonodárné, výkonné a soudní moci",["Sloučení moci v jedné osobě","Moc pouze v rukou prezidenta","Moc pouze v rukou soudů"],"Trojí dělba moci brání zneužití."]
      ]
    },
    {
      slug: "obc-media-informace",
      title: "Média a ověřování informací",
      desc: "Typy médií, dezinformace a jak si ověřit zprávu.",
      section: "Svět kolem nás",
      grade: 9,
      qs: [
        [1,"Co jsou média?","Prostředky, které šíří informace veřejnosti",["Jen televize","Jen kniha","Jen rozhlas"],"Média zahrnují tisk, rozhlas, televizi a internet."],
        [1,"Co je typickým znakem dezinformace?","Je šířena se záměrem klamat nepravdivým nebo zavádějícím obsahem.",["Vznikne vždy jen neúmyslným omylem.","Vždy uvádí ověřená fakta v úplném kontextu.","Jde o libovolný osobní názor."],"U dezinformace je podstatný záměr klamat. Omylem sdílená nepřesnost není sama o sobě důkazem takového záměru."],
        [2,"Která dvojice v Česku zajišťuje podle zvláštních zákonů veřejnou službu v televizním a rozhlasovém vysílání?","Česká televize a Český rozhlas",["Seznam.cz a Google","Facebook a Instagram","Komerční stanice"],"Česká televize a Český rozhlas jsou veřejnoprávní instituce zřízené zákonem. Nejsou to redakce přímo spravované vládou."],
        [2,"Co je to zpravodajství?","Předávání aktuálních zpráv",["Umělecký film","Reklama","Hudební klip"],"Zpravodajství informuje o dění."],
        [2,"Jaký je typický cíl obchodní reklamy?","Podpořit prodej výrobku nebo využití služby",["Nezávisle zkontrolovat závěry výzkumu","Vyhlásit výsledek voleb","Oznámit změnu jednacího řádu"],"Reklama má podpořit nabídku nebo prodej. Nemusí jít vždy o placené místo v cizím médiu, firma může svou nabídku propagovat i sama."],
        [3,"Jak ověřit zprávu z internetu?","Porovnat ji s více nezávislými zdroji",["Věřit prvnímu článku","Sdílet ji hned","Ověřit jen podle titulku"],"Více zdrojů snižuje riziko omylu."],
        [3,"Co je to „fake news“?","Falešné zprávy vydávané za pravdivé",["Vtipné video","Vědecký článek","Oficiální vyhláška"],"Fake news jsou záměrně klamavé."],
        [3,"Která dvojice údajů u článku pomůže ověřit, kdo ho napsal a kdy vyšel?","Autor a datum publikace",["Barva pozadí","Počet obrázků","Velikost písma"],"Autor a datum pomáhají ověřit kontext."],
        [3,"Co je to algoritmus na sociálních sítích?","Pravidla, která určují, co uživatel uvidí",["Typ počítačové hry","Právní předpis","Druh reklamy na billboardu"],"Algoritmus řadí obsah podle zájmů."],
        [4,"Co se v mediální výchově myslí informační bublinou?","Prostředí, v němž člověk dostává převážně informace blízké svým dosavadním názorům",["Druh mýdlové bubliny","Výzkumný projekt","Reklamní kampaň"],"V bublině se k člověku dostává málo odlišných pohledů. Přispívat k ní může vlastní výběr zdrojů i doporučování obsahu."],
        [4,"Co znamená pojem mediální gramotnost?","Schopnost kriticky vyhodnocovat zprávy",["Umění psát romány","Ovládání kamery","Znalost jazyků"],"Mediální gramotnost chrání před manipulací."],
        [4,"Co je to svoboda tisku?","Právo médií informovat bez cenzury",["Povinnost psát pochvalně","Zákaz kritiky","Zákaz internetu"],"Svoboda tisku je součástí svobody projevu."],
        [5,"Jaký je úkol redakce v procesu ověřování?","Kontrolovat fakta před zveřejněním",["Psát reklamy","Vydávat knihy","Stavět web"],"Redakce má před publikací ověřit důležitá tvrzení a případné chyby opravit. Ověření není zárukou neomylnosti."],
        [5,"Který nástroj pomáhá ověřit původ obrázku?","Zpětné vyhledávání obrázků",["Kalkulačka","Mapa","Diář"],"Zpětné vyhledávání může odhalit dřívější výskyty obrázku a jejich kontext. Samo ještě nedokazuje původ ani pravost."]
      ]
    },
    {
      slug: "obc-spotrebitel-trh",
      title: "Spotřebitel a trh",
      desc: "Práva spotřebitele, reklamace, nabídka a poptávka.",
      section: "Ekonomika",
      grade: 9,
      qs: [
        [1,"Kdo v této situaci jedná jako spotřebitel?","člověk, který si v obchodě koupí batoh pro svůj volný čas",["továrna nakupující suroviny","obchodní společnost nakupující zásoby","obec pořizující vybavení radnice"],"Spotřebitel je člověk, který s podnikatelem jedná mimo vlastní podnikání či samostatný výkon povolání. Může kupovat i dárek pro druhého."],
        [1,"Co je to trh?","Místo, kde se setkává nabídka a poptávka",["Obchodní zákon","Druh peněz","Typ banky"],"Trh je místo směny zboží."],
        [2,"Co je to reklamace?","uplatnění práva z vadného plnění u prodejce",["Nákup zboží v akci","Vrácení daní","Rozhodnutí soudu"],"Při reklamaci vytkneme vadu a uplatníme odpovídající právo. Může jít například o opravu nebo výměnu, za určitých podmínek i o slevu či odstoupení od smlouvy."],
        [2,"Člověk koupí jako spotřebitel nový batoh v obchodě. Jak dlouhá je obvyklá zákonná doba od převzetí, během níž se může projevit vada, za kterou prodejce odpovídá?","24 měsíců",["6 měsíců","1 měsíc","10 let"],"U nové věci jde zpravidla o dva roky, tedy 24 měsíců. Tato zákonná odpovědnost není stejná jako dobrovolná záruka za jakost."],
        [2,"Co vyjadřuje nabízené množství při určité ceně na trhu?","kolik kusů zboží jsou prodejci za danou cenu ochotni a schopni prodat",["Počet kupujících","Cena nájmu","Výdaje státu"],"Nabídka vyjadřuje vztah mezi cenou a množstvím, které mohou a chtějí prodejci nabízet."],
        [3,"Co v ekonomii vyjadřuje poptávané množství při dané ceně?","kolik zboží jsou kupující za tuto cenu ochotni a schopni koupit",["Počet prodejců","Zisk firmy","Daň z příjmu"],"Samotné přání nestačí. Poptávka vystihuje vztah mezi cenou a množstvím, které kupující chtějí a mohou koupit."],
        [3,"V jednoduchém tržním modelu je na prodej pevný počet kusů. Jak se obvykle změní rovnovážná cena, když se při každé ceně zvýší zájem kupujících?","Cena vzroste",["Cena klesne","Cena zůstane stejná","Trh zanikne"],"Při pevném nabízeném množství a vzestupu poptávky se rovnováha posune k vyšší ceně."],
        [3,"Na co se vztahuje obvyklá třicetidenní lhůta po uplatnění spotřebitelské reklamace bot, pokud není dohodnuta delší doba?","na vyřízení reklamace včetně odstranění vady a informování spotřebitele",["Doba dodání zboží","Čas placení daní","Lhůta pro soud"],"Třicet dnů se počítá od uplatnění reklamace. Tato lhůta neříká, za jak dlouho po převzetí se může vada projevit."],
        [3,"Co je to inflace?","Trvalý růst cenové hladiny",["Pokles cen","Stabilní cena","Růst mezd bez cen"],"Inflace snižuje kupní sílu."],
        [4,"Spotřebitel si na českém e-shopu koupí běžné tričko bez úprav na míru a dostane řádné poučení. Jak dlouhá je obvyklá lhůta k odstoupení bez udání důvodu po převzetí zboží?","14 dnů",["2 dny","3 měsíce","právo na odstoupení vůbec nemá"],"U běžného nákupu zboží na dálku činí lhůta zpravidla 14 dnů. U některých výrobků, například upravených podle přání kupujícího, platí výjimka."],
        [4,"Co je to kupní smlouva?","Smlouva o prodeji zboží za peníze",["Smlouva o nájmu bytu","Úvěrová smlouva","Pracovní smlouva"],"Kupní smlouva řeší prodej zboží."],
        [4,"Která okolnost sama o sobě ukazuje, že dodané zboží neodpovídá smlouvě?","Výrobek nemá dohodnutou vlastnost.",["Kupující využil výprodej.","Kupující získal obecnou slevu.","Výrobek pochází ze zahraničí."],"Za vadu se považuje například chybějící vlastnost, kterou si strany dohodly. Samotná sleva není vadou."],
        [5,"Který příklad odpovídá spotřebitelskému úvěrování?","banka poskytne člověku úvěr na vybavení jeho vlastní domácnosti",["Dar od státu","Pojištění auta","Daňová sleva"],"Spotřebitelský úvěr je financování poskytnuté spotřebiteli. Může mít podobu peněžité zápůjčky, úvěru či odložené platby. Náklady určuje smlouva a zákon."],
        [5,"Která instituce běžně kontroluje dodržování povinností v prodejnách obuvi v Česku, například při přijímání reklamací?","Česká obchodní inspekce",["Česká národní banka","Ministerstvo zahraničí","Nejvyšší kontrolní úřad"],"Dohled nad prodejem obuvi v této oblasti vykonává Česká obchodní inspekce. Česká národní banka má naopak pravomoci na finančním trhu."]
      ]
    }
  ]
};
