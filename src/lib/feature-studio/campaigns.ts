import type { StoryCampaign, StoryChapter } from "./types";

const chapter = (
  id: string,
  title: string,
  place: string,
  scene: string,
  speaker: string,
  dialogue: string[],
  puzzle: StoryChapter["puzzle"],
  choices: StoryChapter["choices"],
  hotspots: StoryChapter["hotspots"] = [],
): StoryChapter => ({ id, title, place, scene, speaker, dialogue, puzzle, choices, hotspots });

export const STORY_CAMPAIGNS: StoryCampaign[] = [
  {
    id: "neris",
    title: "Zahrada pod dvěma měsíci",
    subtitle: "Na planetě Neris rozhodne pozorování a přesný výpočet o tom, zda se osada probudí do dalšího dne.",
    subject: "Přírodopis · matematika",
    tone: "Průzkum planety",
    color: "#d8a45b",
    chapters: [
      chapter("prilet", "Tichý přistávací modul", "Údolí Neris", "planet", "Mira, pilotka", ["Vnější senzor hlásí ledovou mlhu. Zásobník vody má 18 litrů a posádka tři členy.", "„Než otevřeme dveře, potřebujeme vědět, kolik vody udržíme pro příští tři dny.“"], { id: "water", prompt: "Každý člen potřebuje 2 litry vody za den. Kolik litrů je potřeba pro tři lidi na tři dny?", options: ["12 litrů", "18 litrů", "24 litrů"], correct: 1, hint: "Vynásob počet lidí, denní potřebu a počet dní.", explanation: "3 lidé × 2 l za den × 3 dny = 18 l. Zásoba právě vystačí.", success: "Výpočet sedí. Mira nastaví přívod vody na úsporný režim." }, [
        { id: "scan", title: "Nejdřív prozkoumat terén", text: "Pošleš malý průzkumný robot ke světlému kameni. Získáš vzorek a bezpečnější cestu.", effect: { items: ["Minerální střep"], flags: { trust: "opatrnost", foundWater: true } } },
        { id: "beacon", title: "Zapnout nouzový maják", text: "Zvolíš rychlé spojení s orbitální lodí, i když maják spotřebuje část energie.", effect: { items: ["Záznam majáku"], flags: { trust: "otevřenost", beacon: true } } },
      ], [{ id: "stone", label: "Jiskřivý kámen", detail: "Na povrchu jsou krystaly ledu. Vzorek může později potvrdit, odkud se bere voda.", item: "Ledový vzorek" }]),
      chapter("sklenik", "Skleník v mlze", "Polní laboratoř", "greenhouse", "Tavi, botanik", ["Průhledné stěny se zamlžily. Tavi ukazuje na vlhkou půdu a listy, které se stáčejí ke světlu.", "„Rostliny vodu využijí, ale nezmizí beze stopy. Kterou stopu máme nejprve ověřit?“"], { id: "plant", prompt: "Proč rostlina na světle uvolňuje vodní páru?", options: ["Transpirace — voda se odpařuje hlavně průduchy v listech", "Fotosyntéza mění všechnu vodu přímo na kyslík", "Kořeny vytvářejí vodu z minerálů"], correct: 0, hint: "Zaměř se na průduchy a výměnu plynů v listech.", explanation: "Transpirace je ztráta vody ve formě páry, zejména průduchy. Fotosyntéza vodu využívá, ale nevysvětluje odpařování.", success: "Tavi upraví měření podle transpirace a objeví netěsnost u severní stěny." }, [
        { id: "repair", title: "Opravit stěnu a šetřit sazenice", text: "Zachráníš mladé rostliny, ale na přesnější analýzu zůstane méně času.", effect: { flags: { garden: "zachranena", trust: "pece" } } },
        { id: "sample", title: "Změřit vodu před opravou", text: "Získáš přesnější vzorek mlhy; část sazenic však bude třeba znovu vysadit.", effect: { items: ["Kondenzát"], flags: { garden: "zmerena" } } },
      ], [{ id: "leaf", label: "List s kapkou", detail: "Na spodní straně listu jsou viditelné průduchy; výměna plynů souvisí i se ztrátou vody." }]),
      chapter("signal", "Signál z kráteru", "Hřeben nad osadou", "ridge", "Mira", ["Z kráteru se vrací pravidelný rádiový pulz. Na mapě se rýsují dvě cesty: kratší přes nestabilní svah a delší po vrstevnici.", "„Na palubním výpočtu záleží. Rozhodneme se podle něj, ne podle dojmu.“"], { id: "slope", prompt: "Výškový rozdíl je 120 m a vodorovná vzdálenost 500 m. Jaký je přibližný sklon v procentech?", options: ["12 %", "24 %", "42 %"], correct: 1, hint: "Sklon v procentech = výškový rozdíl ÷ vodorovná vzdálenost × 100.", explanation: "120 ÷ 500 × 100 = 24 %. Svah je strmý; bezpečnější je cesta po vrstevnici.", success: "Mira odkloní modul od svahu a pulz se zesílí." }, [
        { id: "share", title: "Odeslat úplný záznam", text: "Sdílíš měření i nejistoty se zbytkem posádky. Získají důvěru a společně najdou zdroj signálu.", requiresFlag: { key: "beacon", value: true }, effect: { flags: { finale: "shared" } }, ending: "osada" },
        { id: "protect", title: "Nejdřív zabezpečit zahradu", text: "Udržíš osadu soběstačnou. Signál zůstane nerozluštěný, ale nikdo neriskuje zásoby.", effect: { flags: { finale: "garden" } }, ending: "zahrada" },
        { id: "investigate", title: "Sledovat pulz k jeho zdroji", text: "Vydáš se za signálem s robotem a minerálním vzorkem.", requiresFlag: { key: "foundWater", value: true }, effect: { flags: { finale: "source" } }, ending: "signal" },
      ]),
    ],
    endings: {
      osada: { title: "Zpráva pro další osadníky", text: "Záznam putuje na orbitální loď. Osada zůstane otevřená pro další průzkumníky a její zahrada se stane prvním společným experimentem." },
      zahrada: { title: "Zelené údolí", text: "Posádka volí pomalejší, jistou cestu. Vlhkost v zahradě se vrací k normálu a Neris přestává být jen místem nouzového přistání." },
      signal: { title: "Odpověď z ledu", text: "Robot nalezne pod kráterem vodní led a starý opakovač. Signál nebyl voláním o pomoc, ale automatickou sondou, která měřila stejnou planetu jako vy." },
    },
  },
  {
    id: "archiv",
    title: "Dopis, který nikdo neposlal",
    subtitle: "V městském archivu se několik stop liší o jediný den. Rozluštíš je bez toho, abys zaměnil důkaz za domněnku?",
    subject: "Dějepis · čtení s porozuměním",
    tone: "Historická detektivka",
    color: "#c9b8ff",
    chapters: [
      chapter("katalog", "Prach v kartotéce", "Archivní sál", "archive", "Ema, archivářka", ["Na stole leží dopis bez obálky, lístek z knihovny a inventární kniha. Příběh je smyšlený; prameny uvnitř příběhu je třeba porovnat.", "„Nejdřív seřaď data. Záznam sám o sobě ještě neříká, kdo dopis napsal.“"], { id: "order", prompt: "Lístek se do knihovny vrátil 3. května. Zápis vznikl 1. května a dopis je z 2. května. Seřaď události od nejstarší po nejnovější.", options: ["Zápis → dopis → vrácení", "Dopis → zápis → vrácení", "Vrácení → dopis → zápis"], correct: 0, hint: "Porovnej pouze uvedená data a řaď od nejstaršího.", explanation: "1. května zápis, 2. května dopis, 3. května vrácení. Časová posloupnost omezuje možné vysvětlení.", success: "Ema označí pořadí jako jisté, autorství ale zatím nechá otevřené." }, [
        { id: "scan", title: "Přepsat přesný text", text: "Zaznamenáš interpunkci i nejistá slova; později lze text znovu ověřit.", effect: { items: ["Přepis dopisu"], flags: { method: "opatrne" } } },
        { id: "guess", title: "Přiřadit známé jméno", text: "Jméno připomíná slavného spisovatele, ale zatím chybí důkaz.", effect: { flags: { method: "rychly-tip" } } },
      ], [{ id: "stamp", label: "Knihovní razítko", detail: "Razítko potvrzuje datum vrácení knihy, nikoli autora dopisu.", item: "Otisk razítka" }]),
      chapter("ink", "Tři odstíny inkoustu", "Restaurátorská dílna", "workshop", "Ema", ["Restaurátor ukazuje, že část dopisu psal někdo jiným inkoustem. Rozdíl je pozorování, ne ještě vysvětlení.", "„Který závěr lze z dostupných stop vyvodit bezpečně?“"], { id: "evidence", prompt: "Část dopisu je napsaná jiným inkoustem než zbytek. Co z toho můžeme vyvodit?", options: ["Dopis určitě napsaly dvě osoby", "Části mohly vzniknout v různou dobu; autora je nutné ověřit dalšími stopami", "Pozdější část je automaticky padělek"], correct: 1, hint: "Odděl to, co vidíš, od toho, co bys teprve musel/a dokázat.", explanation: "Rozdílný inkoust může ukazovat na jinou dobu nebo materiál. Sám o sobě neprokazuje počet autorů ani padělek.", success: "Restaurátor zapíše pozorování bez předčasného závěru." }, [
        { id: "compare", title: "Porovnat rukopis s katalogem", text: "Najdeš podobné tvary písmen, ale označíš shodu jako vodítko, ne jistotu.", effect: { flags: { handwriting: "podobnost" }, items: ["Srovnávací tabulka"] } },
        { id: "preserve", title: "Zajistit oba útržky", text: "Nejdřív zachováš materiál v bezpečí. Přesné porovnání může počkat.", effect: { flags: { handwriting: "zachovano" } } },
      ], [{ id: "fiber", label: "Papírové vlákno", detail: "Vlákna se podobají dvěma listům ze stejné knihy, což pomáhá určit původ papíru.", item: "Vzorek papíru" }]),
      chapter("conclusion", "Zpráva pro čtenáře", "Studovna", "archive", "Ema", ["Ve složce zůstává dopis, přepis i poznámky. Návštěvníci se ptají, zda šlo o tajnou zprávu.", "„Který závěr zveřejníme a jak označíme to, co zatím nevíme?“"], { id: "conclusion", prompt: "Který popisek u dopisu odlišuje to, co víme jistě, od toho, co teprve musíme ověřit?", options: ["Tajný dopis slavného autora — jistota", "Dopis nalezený v archivu; autorství není doloženo", "Padělek, protože inkoust není stejný"], correct: 1, hint: "Zpráva má být přesná i tehdy, když odpověď ještě neznáme.", explanation: "Popisek uvádí ověřitelný nález a přiznává nejistotu autorství.", success: "Ema zveřejní popisek, který čtenářům nic neslibuje nad rámec důkazů." }, [
        { id: "open", title: "Zveřejnit otevřený případ", text: "Archiv přidá seznam pramenů a prosbu o další ověřitelnou stopu.", effect: { flags: { finale: "open" } }, ending: "badatel" },
        { id: "close", title: "Uzavřít katalogový záznam", text: "Případ zůstane uložený jako neurčený dopis; zachování pramenů dostane přednost před senzací.", effect: { flags: { finale: "quiet" } }, ending: "archiv" },
        { id: "exhibit", title: "Vystavit postup bádání", text: "Návštěvníci uvidí, jak se porovnávají prameny a jak se zapisují nejistoty.", requiresFlag: { key: "method", value: "opatrne" }, effect: { flags: { finale: "method" } }, ending: "expozice" },
      ]),
    ],
    endings: {
      badatel: { title: "Případ zůstává otevřený", text: "Další badatelé dostanou přesný přepis a katalog stop. Odpověď se zatím nenašla — a právě to je poctivý výsledek." },
      archiv: { title: "Dopis v bezpečí", text: "Dopis se vrací do klimatizovaného depozitáře. Jeho původ není potvrzený, ale prameny přežijí pro další výzkum." },
      expozice: { title: "Jak vzniká historický závěr", text: "Z návštěvníků se stávají čtenáři pramenů. Výstava ukazuje pozorování, hypotézy i chybějící důkazy." },
    },
  },
  {
    id: "osada",
    title: "Zvon nad mlýnskou strání",
    subtitle: "Středověká osada potřebuje vodu, řemesla i dohodu. Každé rozhodnutí mění život obyvatel.",
    subject: "Matematika · dějepis · občanská výchova",
    tone: "Správa osady",
    color: "#d89a62",
    chapters: [
      chapter("rozdeleni", "Pytle na tržišti", "Tržiště u studny", "village", "Anna, mlynářka", ["Po dešti dorazilo do vsi 24 pytlů obilí. Mlynářka navrhuje rozdělit zásoby mezi tři domácnosti stejně.", "„Nejdřív spočítej, co je spravedlivý díl. Potom se můžeme domluvit na práci.“"], { id: "grain", prompt: "Tři domácnosti si rozdělí 24 pytlů obilí rovným dílem. Kolik pytlů dostane každá z nich?", options: ["6 pytlů", "8 pytlů", "9 pytlů"], correct: 1, hint: "Vyděl celkový počet pytlů počtem domácností.", explanation: "24 ÷ 3 = 8 pytlů na domácnost.", success: "Anna zapíše stejný základní díl pro všechny tři rodiny." }, [
        { id: "share", title: "Rozdělit zásobu rovnoměrně", text: "Každá domácnost dostane stejný díl a sousedé se dohodnou na společné opravě hráze.", effect: { flags: { trust: "spravedlnost", levee: true }, items: ["Dohoda o hrázi"] } },
        { id: "reserve", title: "Odložit část pro mlýn", text: "Mlynářka uchová zrno na osivo. Vysvětlíš důvod a požádáš ostatní o souhlas.", effect: { flags: { trust: "vysvetleni", seed: true } } },
      ], [{ id: "ledger", label: "Dřevěná účetní hůlka", detail: "Zářezy připomínají evidenci zásob; nejde o přesný účet všech středověkých vsí.", item: "Zápis zásob" }]),
      chapter("bridge", "Most přes potok", "Mlýnská stráň", "river", "Petr, tesař", ["Voda strhla lávku. Tesař navrhuje nízký dřevěný most a sousedé nabízejí rozdílný počet hodin práce.", "„Srovnáme-li příspěvky, musí být jasné, kdo a kdy pomůže.“"], { id: "labor", prompt: "Jeden soused nabízí 4 hodiny práce, druhý 3 hodiny a třetí 5 hodin. Kolik hodin práce nabízejí dohromady?", options: ["10 hodin", "12 hodin", "15 hodin"], correct: 1, hint: "Příspěvky se sčítají.", explanation: "4 + 3 + 5 = 12 hodin. Dohoda může rozdělit práci podle možností lidí.", success: "Petr rozdělí úkoly podle zkušenosti a zaznamená dohodnuté hodiny." }, [
        { id: "plan", title: "Zapsat dobrovolné směny", text: "Rozpis práce bude veřejný a každý může navrhnout změnu.", effect: { flags: { bridge: "spolecne" }, items: ["Rozpis směn"] } },
        { id: "ask", title: "Počkat na radu starších", text: "Dohodu odložíš, aby se mohli vyjádřit všichni, kterých se týká.", effect: { flags: { bridge: "rada" } } },
      ], [{ id: "beam", label: "Dubový trám", detail: "Tesař zkoumá směr vláken a stav dřeva před stavbou.", item: "Vzor trámu" }]),
      chapter("bell", "Zvon a poslední rozhodnutí", "Věž nad osadou", "village", "Anna", ["Zvon svolává sousedy. Je třeba vybrat, co bude osada chránit jako první: mlýn, zásobu osiva, nebo přístup k potoku.", "„Žádná volba není bez následků. Co dokáže osada udržet společně?“"], { id: "watercourse", prompt: "Za hodinu přiteče potokem 10 jednotek vody. Mlýn z nich spotřebuje 6. Kolik jednotek vody zbude pro ostatní?", options: ["2", "4", "6"], correct: 1, hint: "Od přítoku odečti potřebu mlýna.", explanation: "10 − 6 = 4 jednotky vody za hodinu. Zbytek lze rozdělit podle dohody a pravidel.", success: "Osada ví, kolik vody je možné rozdělit po započtení mlýna." }, [
        { id: "commons", title: "Vyhlásit společná pravidla", text: "Sousedé společně zapíší pravidla pro vodu, osivo i údržbu.", requiresFlag: { key: "trust", value: "spravedlnost" }, effect: { flags: { finale: "commons" } }, ending: "spolek" },
        { id: "mill", title: "Opravit nejdřív mlýn", text: "Zajistíš mletí obilí a vyjednáš, že další práce připadne mostu.", effect: { flags: { finale: "mill" } }, ending: "mlyn" },
        { id: "seed", title: "Ochraňovat osivo pro jaro", text: "Vyhradíš část zásob na další setbu a dohodneš společné hlídání skladu.", requiresFlag: { key: "seed", value: true }, effect: { flags: { finale: "seed" } }, ending: "osivo" },
      ]),
    ],
    endings: {
      spolek: { title: "Zvon pro společnou práci", text: "Osada sepíše pravidla, která lze společně měnit. Věžní zvon svolává lidi k poradě, ne k příkazu." },
      mlyn: { title: "Mlýn znovu mele", text: "Opravený mlýn pomáhá sousedům zpracovat úrodu. Most ještě potřebuje další práci, která je veřejně naplánovaná." },
      osivo: { title: "Jaro má svůj začátek", text: "Osivo je chráněno pro další setbu. Osada si zároveň připomene, že společná zásoba potřebuje průhlednou dohodu." },
    },
  },
  {
    id: "reaktor",
    title: "Světla v podzemním závodě",
    subtitle: "V opuštěném technologickém areálu se rozsvěcí nouzové panely. Oprava vyžaduje měření, ne odhad.",
    subject: "Fyzika · elektrotechnika",
    tone: "Technologická výprava",
    color: "#7fd0d8",
    chapters: [
      chapter("power", "Rozvodna bez proudu", "Hala rozvodny", "workshop", "Niko, technik", ["Záložní baterie ukazuje 12 voltů. Před vstupem do serverovny je potřeba ověřit, jaký proud protéká rezistorem 6 ohmů.", "„Nikdy nesaháme do zařízení bez odpojení a měření. Začneme výpočtem.“"], { id: "ohm", prompt: "Na rezistoru s odporem 6 Ω je napětí 12 V. Jaký proud jím protéká? Použij Ohmův zákon I = U / R.", options: ["0,5 A", "2 A", "72 A"], correct: 1, hint: "Proud získáš dělením napětí odporem.", explanation: "I = 12 V ÷ 6 Ω = 2 A.", success: "Niko nastaví pojistku na ověřený rozsah a nechá obvod odpojený." }, [
        { id: "inspect", title: "Zkontrolovat pojistkový panel", text: "Nejdřív prohlédneš izolaci a označení; teprve potom se rozhodne o výměně.", effect: { items: ["Schéma pojistek"], flags: { safety: true } } },
        { id: "log", title: "Načíst starý protokol", text: "Najdeš servisní záznam, ale některé hodnoty budou vyžadovat nové ověření.", effect: { items: ["Protokol směny"], flags: { record: true } } },
      ], [{ id: "label", label: "Výstražná značka", detail: "Značka připomíná, že zařízení se před prací odpojuje a ověřuje měřidlem.", item: "Bezpečnostní štítek" }]),
      chapter("cooling", "Teplo v chladicím okruhu", "Strojovna", "reactor", "Niko", ["Teplota výměníku stoupá. Na měřidle je 18 °C na vstupu a 27 °C na výstupu.", "„Změřme změnu teploty a potom najdeme příčinu průtoku.“"], { id: "delta", prompt: "Voda má na vstupu do výměníku 18 °C a na výstupu 27 °C. O kolik stupňů se ohřála?", options: ["7 °C", "9 °C", "45 °C"], correct: 1, hint: "Rozdíl = výstupní teplota − vstupní teplota.", explanation: "27 °C − 18 °C = 9 °C.", success: "Niko zaznamená teplotní rozdíl a vypne přetížené čerpadlo." }, [
        { id: "repair", title: "Vyčistit filtr po odpojení", text: "Po uzamčení napájení vyčistíš filtr a obnovíš bezpečný průtok.", effect: { flags: { cooling: "opravena" }, items: ["Čistý filtr"] } },
        { id: "inspect", title: "Prohlédnout ventil", text: "Nejdřív zkontroluješ ventil a nezapneš okruh, dokud nebude jasná příčina.", effect: { flags: { cooling: "prověřena" } } },
      ], [{ id: "gauge", label: "Manometr", detail: "Tlakoměr může ukázat změnu průtoku, ale neříká sám o sobě, proč k ní došlo.", item: "Měřicí poznámka" }]),
      chapter("memory", "Databáze pod podlahou", "Sál strojového archivu", "archive", "Niko", ["Starý počítač nabízí tři soubory. Jeden obsahuje výkres, druhý deník a třetí automatické hlášení.", "„Nedůvěřuj jediné stopě. Který soubor porovnáme s měřením?“"], { id: "crosscheck", prompt: "Který postup nejlépe ověří příčinu výpadku?", options: ["Porovnat datovaný servisní záznam s novým měřením", "Přijmout první automatické hlášení bez kontroly", "Vymazat protokol, aby panel přestal hlásit chybu"], correct: 0, hint: "Důvěryhodnější závěr vzniká porovnáním nezávislých stop.", explanation: "Porovnání servisního záznamu a nového měření pomáhá ověřit, zda se podmínky nezměnily.", success: "Niko uloží měření i použitý postup pro další směnu." }, [
        { id: "restore", title: "Obnovit archiv do režimu pouze pro čtení", text: "Zachováš původní data a zpřístupníš je dalším technikům.", requiresFlag: { key: "record", value: true }, effect: { flags: { finale: "archive" } }, ending: "archiv" },
        { id: "restart", title: "Spustit jen ověřené okruhy", text: "Areál se probudí postupně; neznámé systémy zůstanou odpojené.", requiresFlag: { key: "safety", value: true }, effect: { flags: { finale: "safe" } }, ending: "svetla" },
        { id: "transmit", title: "Odeslat protokol správci", text: "O bezpečném restartu rozhodne další směna, která dostane celý záznam.", effect: { flags: { finale: "shared" } }, ending: "predani" },
      ]),
    ],
    endings: {
      archiv: { title: "Paměť zůstává", text: "Protokoly zůstávají čitelné a označené jako historické záznamy. Další opravy tak mohou vycházet z měření místo domněnek." },
      svetla: { title: "Světla se vracejí po okruzích", text: "Ověřené části areálu se rozsvítí. Neznámý reaktor zůstává bezpečně odpojený, dokud jej někdo znovu neprozkoumá." },
      predani: { title: "Předání další směně", text: "Získané údaje putují technikům, kteří mohou pokračovat v opravě s úplným záznamem rozhodnutí." },
    },
  },
  {
    id: "vrstvy",
    title: "Město pod pískem",
    subtitle: "Na archeologickém nalezišti rozhoduje pořadí vrstev, přesné popisky a šetrné zacházení s nálezy.",
    subject: "Dějepis · přírodopis · geologie",
    tone: "Archeologický průzkum",
    color: "#d8a45b",
    chapters: [
      chapter("grid", "Mřížka na výkopu", "Severní sektor", "dig", "Lea, vedoucí výzkumu", ["V písku se objevuje keramický okraj. Vedoucí nejdřív rozdělí prostor na čtverce a zapíše hloubku.", "„Bez polohy a vrstvy ztrácí nález část svého příběhu.“"], { id: "scale", prompt: "Jeden centimetr na plánu odpovídá 2 m ve skutečnosti. Jak dlouhý je ve skutečnosti úsek, který na plánu měří 3,5 cm?", options: ["5 m", "7 m", "70 m"], correct: 1, hint: "Vynásob délku na plánu hodnotou měřítka.", explanation: "3,5 cm × 2 m/cm = 7 m.", success: "Lea vyznačí správnou oblast a nález zůstane v kontextu." }, [
        { id: "label", title: "Označit místo nálezu", text: "Zapíšeš souřadnice, hloubku i stav vrstvy před vyzvednutím střepu.", effect: { flags: { record: "uplny" }, items: ["Plánek sektoru"] } },
        { id: "photo", title: "Pořídit fotografii v měřítku", text: "Přidáš měřítko a severku, aby bylo možné snímek později správně číst.", effect: { flags: { record: "obrazovy" }, items: ["Fotografie vrstvy"] } },
      ], [{ id: "flint", label: "Pazourkový úlomek", detail: "Úlomek je zatím jen předmět k popisu; jeho původ bude třeba ověřit v kontextu vrstvy.", item: "Popsaný úlomek" }]),
      chapter("strata", "Vrstvy u staré zdi", "Řez výkopem", "dig", "Lea", ["Řez ukazuje tmavou půdu pod světlejším nánosem. Vedle leží střep a drobný kovový předmět.", "„Která vrstva je obvykle starší, pokud nebyla narušena?“"], { id: "strata", prompt: "V neporušeném souvrství platí princip superpozice. Která vrstva bývá starší?", options: ["Ta níže", "Ta výše", "Bez dalších údajů je vždy novější ta tmavá"], correct: 0, hint: "Předpoklad platí pro neporušené vrstvy, ne pro každý výkop.", explanation: "V neporušeném souvrství bývají spodní vrstvy starší než vrstvy nad nimi. Narušení může pořadí změnit.", success: "Lea označí řez jako neporušený pouze v části, kde to dokládají pozorování." }, [
        { id: "sample", title: "Odebrat vzorek z obou vrstev", text: "Vzorky dostanou oddělené štítky, aby se jejich původ nezaměnil.", effect: { flags: { layers: "oddeleny" }, items: ["Dva vzorky půdy"] } },
        { id: "protect", title: "Zakryt nález do konzultace", text: "Nález zůstane na místě, dokud tým nezkontroluje možné narušení.", effect: { flags: { layers: "chraneny" } } },
      ], [{ id: "wall", label: "Otisk zdi", detail: "Konstrukce zdi může pomoci určit, zda vrstva vznikla před stavbou, nebo po ní.", item: "Otisk konstrukce" }]),
      chapter("lab", "Laboratoř nálezů", "Pracovní stan", "workshop", "Lea", ["Laboratorní stůl je připravený. Zpráva má obsahovat to, co lze ověřit, a zvlášť otázky, které zůstávají otevřené.", "„Nález není hotový příběh. Co odešleme do katalogu?“"], { id: "context", prompt: "Který záznam o nálezu nejvíc pomůže dalším badatelům?", options: ["Předmět bez souřadnic, ale s odhadem autora", "Poloha, vrstva, stav, fotografie a oddělené hypotézy", "Příběh o tom, komu předmět patřil"], correct: 1, hint: "Katalog má umožnit nález znovu ověřit.", explanation: "Poloha, vrstva a dokumentace umožňují další odborné zkoumání; odhady se zaznamenávají odděleně.", success: "Lea uloží popis, fotografii a otevřené otázky do katalogu." }, [
        { id: "publish", title: "Zveřejnit katalogový záznam", text: "Tým zpřístupní ověřené údaje a označí předběžné interpretace.", requiresFlag: { key: "record", value: "uplny" }, effect: { flags: { finale: "open" } }, ending: "katalog" },
        { id: "preserve", title: "Uložit nález do depozitáře", text: "Nejprve zajistíš stabilní podmínky a další zkoumání ponecháš laboratoři.", effect: { flags: { finale: "safe" } }, ending: "depozitar" },
        { id: "compare", title: "Porovnat vzorky s mapou", text: "Vrátíš se k místu nálezu a porovnáš údaje bez přidávání nepodloženého příběhu.", requiresFlag: { key: "layers", value: "oddeleny" }, effect: { flags: { finale: "compare" } }, ending: "vyzkum" },
      ]),
    ],
    endings: {
      katalog: { title: "Nález s otevřeným záznamem", text: "Záznam je přístupný dalším badatelům. Přesně popisuje nález a neuzavírá otázky, na které zatím chybí odpověď." },
      depozitar: { title: "Bezpečné uložení", text: "Předmět je uložen spolu s popisem místa. Tým se k němu může vrátit, aniž by ztratil souvislost s výkopem." },
      vyzkum: { title: "Mapa souvislostí", text: "Oddělené vzorky umožní porovnat vrstvy. Další závěry budou záviset na analýze, která teprve přijde." },
    },
  },
  {
    id: "anomálie",
    title: "Puls pod observatoří",
    subtitle: "Vědecká anomálie se neopravuje odhadem. Tým musí vyloučit chybu měření a zveřejnit nejistotu.",
    subject: "Fyzika · matematika · vědecká metoda",
    tone: "Vědecká záhada",
    color: "#9dc7ee",
    chapters: [
      chapter("pulse", "Tři stejná měření", "Observatoř na hřebeni", "observatory", "Sam, fyzik", ["Detektor zaznamenal pulz třikrát. Jeho síla je 4, 5 a 6 jednotek; v místnosti se mění teplota.", "„Než vyslovíme hypotézu, spočítáme průměr a ověříme přístroj.“"], { id: "mean", prompt: "Jaký je aritmetický průměr hodnot 4, 5 a 6?", options: ["4", "5", "6"], correct: 1, hint: "Sečti hodnoty a vyděl je jejich počtem.", explanation: "(4 + 5 + 6) ÷ 3 = 5.", success: "Tým zaznamená průměr i jednotlivé hodnoty, ne jen jedno číslo." }, [
        { id: "calibrate", title: "Zkontrolovat kalibraci", text: "Změříš známý referenční signál před dalším pozorováním.", effect: { items: ["Kalibrační list"], flags: { control: true } } },
        { id: "repeat", title: "Opakovat měření v jiné místnosti", text: "Porovnáš výsledek s druhým senzorem, aniž bys měnil/a nastavení prvního.", effect: { flags: { repeat: true }, items: ["Druhá série"] } },
      ], [{ id: "dial", label: "Referenční stupnice", detail: "Stupnice se před měřením kontroluje proti známému signálu.", item: "Referenční odečet" }]),
      chapter("noise", "Šum ve stěně", "Podzemní chodba", "cave", "Sam", ["Druhý senzor zachytil pulz jen tehdy, když běží větrák. Tým hledá zdroj rušení.", "„Které měření nám pomůže nejlépe oddělit signál od šumu?“"], { id: "noise", prompt: "Jak nejlépe ověříš, jestli měření ruší větrák?", options: ["Změřit pozadí se zapnutým i vypnutým větrákem", "Zvýšit citlivost senzoru, dokud se neobjeví silnější pulz", "Vybrat pouze největší naměřenou hodnotu"], correct: 0, hint: "Změň jednu podmínku a porovnej výsledek.", explanation: "Porovnání se zapnutým a vypnutým větrákem kontroluje, zda pulz souvisí s rušením.", success: "Sam označí větrák jako možný zdroj šumu, nikoli jako jistou příčinu." }, [
        { id: "isolate", title: "Oddělit kabel senzoru", text: "Zajistíš bezpečný test a necháš ostatní parametry stejné.", effect: { flags: { noise: "izolovan" }, items: ["Poznámka o kabelu"] } },
        { id: "log", title: "Zapsat všechny podmínky", text: "Do deníku doplníš teplotu, větrák i čas měření.", effect: { flags: { noise: "zaznamenan" } } },
      ], [{ id: "coil", label: "Cívka pod podlahou", detail: "Cívka může vytvářet elektromagnetické pole; její vliv je potřeba změřit.", item: "Mapa kabelů" }]),
      chapter("publish", "Zpráva do vědecké sítě", "Řídicí místnost", "observatory", "Sam", ["Po další kontrole zůstává několik vysvětlení. Redakce se ptá, zda tým zveřejní závěr jako objev.", "„Vědecká zpráva má ukázat data, metodu i nejistotu.“"], { id: "report", prompt: "Detektor několikrát zachytil stejný signál. Zatím nevíme, odkud přichází. Co můžeme napsat do zprávy?", options: ["Potvrdili jsme nový zdroj energie", "Zaznamenali jsme opakovaný signál; původ zatím není určen", "Senzor ukázal přesně to, co jsme očekávali"], correct: 1, hint: "Napiš, co bylo pozorováno, a nepřidávej nepotvrzený původ.", explanation: "Přesná zpráva odděluje pozorování od vysvětlení a připouští neznámý původ.", success: "Sam zveřejní postup a data s označením nejistoty." }, [
        { id: "publish", title: "Sdílet data a otevřenou otázku", text: "Další týmy mohou nezávisle zopakovat měření.", effect: { flags: { finale: "open" } }, ending: "open" },
        { id: "monitor", title: "Pokračovat v pozorování", text: "Tým nic nevyhlašuje a přidá další sérii s kontrolním přístrojem.", requiresFlag: { key: "control", value: true }, effect: { flags: { finale: "monitor" } }, ending: "monitor" },
        { id: "repair", title: "Opravit možné rušení", text: "Po odpojení rušivého zdroje zopakuješ stejný protokol.", requiresFlag: { key: "noise", value: "izolovan" }, effect: { flags: { finale: "repair" } }, ending: "repair" },
      ]),
    ],
    endings: {
      open: { title: "Signál zůstává záhadou", text: "Data jsou dostupná k nezávislé kontrole. Tým zatím neví, co pulz způsobuje — a další měření může odpověď změnit." },
      monitor: { title: "Další noc pozorování", text: "Observatoř pokračuje v měření s kalibrovaným senzorem. Přesnější odpověď přijde až s dalšími daty." },
      repair: { title: "Rušení bylo jen část příběhu", text: "Oprava kabeláže změnila část odečtů. Zbylý signál ale zůstává nevysvětlený, proto tým zveřejní obě série." },
    },
  },
];

export function findCampaign(id: string | null | undefined) {
  return STORY_CAMPAIGNS.find((campaign) => campaign.id === id) ?? STORY_CAMPAIGNS[0];
}
