// Hudební výchova pro 6.–9. třídu, další kurzy (doplnění na 10). Řádek otázky: [obtížnost 1-5, otázka, správná, [3 špatné], vysvětlení]
module.exports = {
  subject: "HUDEBKA",
  courses: [
    {
      slug: "hud-lidova-hudba",
      title: "Lidová hudba a písně",
      desc: "Lidové písně, tance a jejich význam v české kultuře.",
      section: "Hudba v životě",
      grade: 6,
      qs: [
        [1,"Co je lidová píseň?","Píseň vzniklá mezi lidem a předávaná ústně",["Píseň složená pro operu","Píseň z rozhlasu","Chorál v kostele"],"Lidové písně se předávají po generace."],
        [1,"Který z těchto párových tanců vznikl v Čechách v 19. století a má svižné dvoudobé metrum?","Polka",["Valčík","Tango","Menuet"],"Polka je český párový tanec. Počet párů na parketu není pevně stanoven."],
        [2,"Jak se jmenuje mužský lidový tanec ze Slovácka s improvizovanými skoky?","Verbuňk",["Kankán","Mazurka","Čardáš"],"Slovácký verbuňk tančí muži a chlapci. Kroky a skoky si každý tanečník do značné míry volí sám."],
        [2,"U kterého nástroje typického pro moravskou lidovou hudbu hráč přímo udeří do strun dvěma paličkami?","Cimbál",["Harfa","Klavír","Varhany"],"Cimbalista drží v každé ruce jednu paličku. Na klavíru rozeznívají struny kladívka ovládaná klávesami."],
        [2,"Která skupina uvádí několik běžných námětů českých a moravských lidových písní z venkovského života?","práce na poli, láska a proměny přírody",["řízení letového provozu, rakety a družice","internet, hesla a počítačové sítě","nabíjení telefonů, aplikace a displeje"],"Při práci, námluvách a slavnostech vznikaly písně o tom, čím lidé žili. Nemají přitom jediné společné téma."],
        [3,"Co znamená výraz „zpěv a tanec v kroji“?","Lidové vystoupení v tradičním oděvu",["Opera v kostýmech","Balet na ledě","Sborový zpěv v kostele"],"Kroj je tradiční lidový oděv."],
        [3,"Jaké metrum a tempo jsou obvyklé pro polku?","dvoudobé, rychlé",["třídobé, pomalé","čtyřdobé, pomalé","bez pravidelných dob"],"Polku lze obvykle počítat raz–dva, raz–dva. Běžně se zapisuje ve dvoučtvrťovém taktu."],
        [3,"Který skladatel se věnoval sběru lidových písní na Moravě?","Leoš Janáček",["Antonín Dvořák","Bedřich Smetana","Josef Suk"],"Janáček zapisoval moravské lidové písně."],
        [3,"Kdo složil hudbu k písni „Kde domov můj“?","František Škroup",["Bedřich Smetana","Antonín Dvořák","Leoš Janáček"],"K písni Kde domov můj napsal hudbu František Škroup a text Josef Kajetán Tyl. Nejde tedy o anonymní lidovou píseň."],
        [4,"Do které skupiny patří tradiční dudy?","Dechový nástroj s měchem",["Smyčcový nástroj","Bicí nástroj","Klávesový nástroj"],"Vzduch proudí z vaku do píšťal. Hráč tak může nechat znít melodii i stálý doprovodný tón."],
        [4,"Který z těchto souborů tradičně doprovází na Slovácku lidové tance hrou na cimbál, housle a basu?","Cimbálová muzika",["Symfonický orchestr","Jazzový kvartet","Dechový kvintet"],"Cimbálová muzika má název podle cimbálu, na který hráč hraje paličkami. Vedle něj se uplatňují smyčcové nástroje."],
        [4,"Co je zpěvník?","sbírka písní s texty, často i s notami nebo akordy",["Nástroj na doprovod","Druh tance","Taneční kroky"],"Zpěvník pomáhá vybavit si slova písně. Některé zpěvníky obsahují také zápis melodie nebo doprovodu."],
        [4,"Jak se říká vyprávěcí lidové písni s dramatickým příběhem, který často končí tragicky?","Balada",["Hymnus","Árie","Kantáta"],"Pro baladu je typické napětí a často i smutný konec. Ne každá píseň s příběhem je baladou."],
        [5,"Čím se často liší tradiční lidová píseň od písně se známým skladatelem?","u lidové písně často neznáme původního autora a známe více verzí",["každá lidová píseň je elektronická","píseň složená známým autorem nemá text","každá lidová píseň musí být v latině"],"Lidová píseň se šíří mezi zpěváky. Text a melodie se mohou postupně měnit, i když původní píseň kdysi někdo vytvořil."],
        [5,"Co je slovácký verbuňk?","lidový tanec mužů a chlapců z jihovýchodní Moravy",["Druh opery","Zpěv v chrámu","Typ piana"],"Při verbuňku tanečníci obměňují kroky, výskoky a další taneční prvky. Nejde o tanec v páru."]
      ]
    },
    {
      slug: "hud-jazz-rock-pop",
      title: "Jazz, rock a pop",
      desc: "Populární hudební styly 20. století a jejich znaky.",
      section: "Hudební styly",
      grade: 8,
      qs: [
        [1,"Který styl vznikl v New Orleans na přelomu 19. a 20. století?","Jazz",["Opera","Gregoriánský chorál","Baroko"],"Na vzniku jazzu se v New Orleans podíleli především afroameričtí hudebníci. Propojovali různé hudební tradice a improvizaci."],
        [1,"Pro který styl jsou typické elektrické kytary a bicí souprava?","Rock",["Gregoriánský chorál","Madrigal","Menuet"],"Pro rockovou kapelu je obvyklé spojení zesílených kytar, baskytary a bicích."],
        [1,"Jak se říká žánru populární hudby zaměřenému často na chytlavé písně pro široké publikum?","Pop",["Opera","Oratorium","Symfonie"],"V popových písních bývá snadno zapamatovatelný refrén. Samotná délka skladby ale o žánru nerozhoduje."],
        [2,"Co je to improvizace v jazzu?","Spontánní hra během skladby",["Přesně zapsaná část","Hra bez rytmu","Opakování první věty"],"Jazzoví hudebníci improvizují sóla."],
        [2,"Který z popisů vystihuje synkopu?","zdůraznění obvykle nepřízvučné části taktu",["Zrychlení tempa","Hra nahlas","Zvýšení výšky tónu"],"Při synkopě může tón začít na slabé části doby a přeznít přes silnou. Takt se tím nemění."],
        [2,"Který nástroj je typický pro jazz a hraje se dechem?","Saxofon",["Harfa","Cimbál","Varhany"],"Saxofon je dechový nástroj vynalezený Adolphem Saxem."],
        [3,"Který styl vznikl v afroamerických komunitách na jihu USA a často využívá dvanáctitaktové schéma?","Blues",["Polka","Madrigal","Barokní fuga"],"K blues patří osobní výpověď, typické ohýbání tónů a často také pravidelná stavba o dvanácti taktech."],
        [3,"Kdo je znám jako „král rock and rollu“?","Elvis Presley",["Frank Sinatra","Louis Armstrong","Glenn Miller"],"Elvis Presley popularizoval rock and roll v 50. letech."],
        [3,"Ke kterému proudu patřily v USA v 60. letech mnohé společensky kritické písně zpívané s akustickou kytarou?","Folk a protestní píseň",["Opera","Dixieland","Barokní hudba"],"Folk má starší kořeny. Při jeho oživení v 60. letech 20. století řada zpěváků komentovala společenské dění."],
        [3,"Který z těchto nástrojů v rocku běžně využívá snímače, zesilovač a zvukové efekty?","Elektrická kytara",["Lesní roh","Cembalo","Kontrabas"],"Snímače elektrické kytary převádějí kmitání strun na signál, který lze zesílit a upravit."],
        [4,"Který styl jazzu byl ve 30. letech 20. století oblíbenou taneční hudbou velkých kapel?","Swing",["Tango","Rumba","Polonéza"],"Swingové orchestry zvané big bandy hrály taneční skladby s výrazným rytmem."],
        [4,"Kterému městu na jihu USA se často říká kolébka raného jazzu?","New Orleans",["Paříž","Vídeň","Praha"],"V New Orleans se na přelomu 19. a 20. století prolínaly tradice, které pomohly jazzu vzniknout."],
        [4,"Podle čeho lze při poslechu porovnat dva hudební styly?","podle rytmu, nástrojového obsazení a způsobu zpěvu",["podle ceny vstupenky","podle barvy obalu nahrávky","podle velikosti písma na plakátu"],"Rytmus, barva zvuku nástrojů a způsob zpěvu se dají při poslechu rozlišit. Údaje z plakátu tyto znaky neurčují."],
        [5,"Jak zní obvyklý anglický výraz zkrácený na DJ?","Disc jockey",["Dance junior","Digital jazz","Duo jamming"],"DJ vybírá a přehrává nahrávky, často je také mezi sebou plynule propojuje."],
        [5,"Kterou zkratkou se souhrnně označují styly elektronické taneční hudby jako house a techno?","EDM",["R&B","OST","BPM"],"EDM je zkratka slov electronic dance music. Označuje skupinu stylů, nikoli jediný z nich."]
      ]
    },
    {
      slug: "hud-opera-muzikal",
      title: "Opera, opereta a muzikál",
      desc: "Divadelní hudební žánry a jejich hlavní díla.",
      section: "Dějiny hudby",
      grade: 7,
      qs: [
        [1,"Který z popisů nejlépe vystihuje operu?","divadelní dílo, jehož příběh vyjadřují především zpěv a hudba",["tanec bez hudby","činohra bez zpěvu","němý film pro děti"],"V opeře pěvci představují jednotlivé postavy a velkou část děje nesou zpívané party s doprovodem."],
        [1,"Jak se v opeře nazývá melodicky uzavřené pěvecké sólo, v němž postava často vyjadřuje své pocity?","Árie",["Kantáta","Fuga","Motet"],"V árii může postava zazpívat o své radosti nebo smutku. Příkladem je zpěv Rusalky k měsíčku."],
        [2,"Kterou z těchto oper složil Bedřich Smetana na libreto Karla Sabiny?","Prodaná nevěsta",["Rusalka","Její pastorkyňa","Carmen"],"V komické opeře Prodaná nevěsta vypráví Smetana a Sabina příběh Mařenky a Jeníka."],
        [2,"Ve které Dvořákově opeře touží vodní víla stát se člověkem?","Rusalka",["Prodaná nevěsta","Libuše","Otello"],"V pohádkové opeře Rusalka hledá vodní víla pomoc u Ježibaby, aby mohla být s princem."],
        [2,"Který skladatel složil operu „Její pastorkyňa“?","Leoš Janáček",["Bedřich Smetana","Antonín Dvořák","Josef Suk"],"Janáček zhudebnil drama Gabriely Preissové o Jenůfě a Kostelničce."],
        [3,"Který z uvedených hudebně divadelních žánrů se rozvinul v 19. století a často střídá mluvené dialogy s veselými písněmi a tanci?","Opereta",["Oratorium","Kantáta","Cantus firmus"],"Opereta bývá lehčího rázu. Mezi její známé příklady patří Netopýr od Johanna Strausse mladšího."],
        [3,"Který skladatel složil operetu „Netopýr“?","Johann Strauss mladší",["Wolfgang Amadeus Mozart","Giuseppe Verdi","Richard Wagner"],"Netopýr je vídeňská opereta Johanna Strausse mladšího. Její taneční čísla zahrnují i valčík."],
        [3,"Který popis nejlépe vystihuje muzikál?","divadelní žánr, ve kterém příběh vyprávějí písně, herectví a často i tanec",["Hudba bez textu","Opera o zvířatech","Sbor bez doprovodu"],"Muzikál může vedle písní využít také mluvené dialogy. Některé muzikály jsou celé zpívané."],
        [3,"Který muzikál je inspirovaný románem Victora Huga?","Les Misérables",["Hamilton","Cats","Chicago"],"Les Misérables vychází z románu Bídníci."],
        [4,"Co je libreto?","Text opery nebo muzikálu",["Partitura","Dirigentská hůl","Program koncertu"],"Libreto obsahuje slova a dramatickou stavbu díla, zatímco partitura zachycuje notové party."],
        [4,"Jak se nazývá závěrečné hudební číslo dějství, do kterého se často zapojí více postav i sbor?","Finále",["Předehra","Coda","Preludium"],"Finále uzavírá dějství nebo celé dílo. Více hlasů může společně zpívat i jinde než ve finále."],
        [4,"Kdo složil hudbu k opeře Carmen?","Georges Bizet",["Giuseppe Verdi","Gioachino Rossini","Petr Iljič Čajkovskij"],"Francouzský skladatel Georges Bizet zhudebnil příběh Carmen a dona Josého."],
        [5,"Který italský skladatel je autorem oper „Aida“ a „La traviata“?","Giuseppe Verdi",["Richard Strauss","Claude Debussy","Franz Liszt"],"Verdi napsal obě opery. Aida se odehrává ve starověkém Egyptě, La traviata v Paříži a jejím okolí."],
        [5,"Co znamená italské označení opera buffa?","Komická opera",["Oratorium","Requiem","Symfonická báseň"],"Slovo buffa odkazuje na komický ráz díla. Nejde o označení pro všechny italské opery."]
      ]
    },
    {
      slug: "hud-skladatele-cesti",
      title: "Čeští skladatelé",
      desc: "Smetana, Dvořák, Janáček a další čeští hudební skladatelé.",
      section: "Dějiny hudby",
      grade: 9,
      qs: [
        [1,"Který skladatel složil cyklus symfonických básní „Má vlast“?","Bedřich Smetana",["Antonín Dvořák","Leoš Janáček","Josef Suk"],"Bedřich Smetana spojil v Mé vlasti šest symfonických básní s náměty z české historie a přírody."],
        [1,"Která část Smetanovy Mé vlasti zachycuje cestu řeky od dvou pramenů až k soutoku s Labem?","Vltava",["Šárka","Tábor","Blaník"],"Vltava je druhá symfonická báseň z cyklu Má vlast. Zazní po Vyšehradu a před Šárkou."],
        [2,"Jaký podtitul má Dvořákova devátá symfonie e moll?","Z Nového světa (Novosvětská)",["Z Čech","Z Moravy","Z Vídně"],"Dvořák ji složil v USA, proto dostala podtitul Z Nového světa. Říká se jí také Novosvětská."],
        [2,"Jak se jmenuje Dvořákův soubor šestnácti tanců vydaný ve dvou řadách?","Slovanské tance",["Lašské tance","Valašské rozmarné","Tance bez hranic"],"Slovanské tance napsal Dvořák pro čtyřruční klavír a zpracoval je také pro orchestr."],
        [2,"Který skladatel pocházel z Hukvald a složil Lašské tance?","Leoš Janáček",["Bedřich Smetana","Antonín Dvořák","Vítězslav Novák"],"Leoš Janáček se narodil v Hukvaldech na severovýchodě Moravy. V Lašských tancích se inspiroval místní lidovou hudbou."],
        [3,"Ve které Smetanově komické opeře rozhoduje o svatbě Mařenky a Jeníka i smlouva s dohazovačem Kecalem?","Prodaná nevěsta",["Rusalka","Libuše","Jenůfa"],"Jde o Prodanou nevěstu. Také Libuši napsal Smetana, je to ale slavnostní opera s jiným příběhem."],
        [3,"Který český skladatel napsal operu „Jenůfa“?","Leoš Janáček",["Antonín Dvořák","Bedřich Smetana","Josef Suk"],"Jenůfa je Janáčkova opera (jiný název Její pastorkyňa)."],
        [3,"Který skladatel se roku 1901 stal ředitelem Pražské konzervatoře?","Antonín Dvořák",["Bedřich Smetana","Leoš Janáček","Josef Suk"],"Antonín Dvořák vedl pražskou školu v letech 1901–1904. Dříve řídil také konzervatoř v New Yorku."],
        [3,"Jak se jmenuje první Smetanův smyčcový kvartet, ve kterém zachytil vlastní životní zkušenosti?","Z mého života",["Z Nového světa","Lašské tance","Má vlast"],"V kvartetu Z mého života se objeví i vysoký tón prvních houslí, připomínající potíže se sluchem."],
        [4,"Který skladatel složil „Requiem“ a byl z Nelahozevsi?","Antonín Dvořák",["Bedřich Smetana","Leoš Janáček","Bohuslav Martinů"],"Dvořák se narodil v Nelahozevsi."],
        [4,"Kdo složil hudbu k Rusalce na libreto Jaroslava Kvapila?","Antonín Dvořák",["Bedřich Smetana","Leoš Janáček","Josef Suk"],"Kvapil vytvořil slova příběhu o vodní víle a Dvořák k nim napsal hudbu."],
        [5,"Jak se jmenuje Janáčkova opera podle Ostrovského dramatu Bouře?","Káťa Kabanová",["Rusalka","Libuše","Ostrov"],"Janáček pojmenoval operu Káťa Kabanová podle její hlavní postavy."],
        [5,"Který český skladatel je autorem duchovního díla Stabat mater, op. 58?","Antonín Dvořák",["Bedřich Smetana","Leoš Janáček","Josef Suk"],"Antonín Dvořák zhudebnil latinský text o žalu Marie pod křížem pro sólisty, sbor a orchestr."]
      ]
    },
    {
      slug: "hud-hudebni-formy",
      title: "Hudební formy: sonáta, rondo a variace",
      desc: "Jak je skladba stavěna: sonáta, rondo, variace a fuga.",
      section: "Hudební teorie",
      grade: 9,
      qs: [
        [2,"Co je to forma skladby?","Způsob, jak jsou části skladby uspořádány",["Počet nástrojů","Tempo skladby","Hlasitost"],"Forma určuje stavbu skladby."],
        [2,"Co je to rondo?","Forma, kde se hlavní téma opakuje mezi epizodami",["Forma bez opakování","Krátká píseň bez textu","Druh tance"],"Rondo má refrén a epizody."],
        [2,"Co se v hudební formě rozumí variací na téma?","obměna hudebního tématu",["Nová melodie bez tématu","Přechod mezi tóny","Typ rytmu"],"Skladatel může změnit například rytmus nebo doprovod a přitom ponechat výchozí téma rozpoznatelné."],
        [3,"Jaké jsou tři hlavní oddíly klasické sonátové formy?","expozice, provedení a repríza",["expozice, předehra a mezihra","provedení, předehra a expozice","refrén, sloka a refrén"],"Expozice představí tematický materiál, provedení jej rozvíjí a repríza se k němu vrací."],
        [3,"Která forma se často uplatňuje v první rychlé větě klasické symfonie?","Sonátová forma",["Rondo","Fuga","Menuet"],"V sonátové formě po představení témat obvykle následuje provedení a repríza."],
        [3,"Co je to fuga?","Polyfonní skladba, kde se téma opakuje v různých hlasech",["Tanec v 3/4","Zpěv bez textu","Opera"],"Fuga se rozvíjí imitací."],
        [3,"Co je to menuet?","Tanec ve tříčtvrťovém taktu",["Pochod ve 4/4","Rychlý tanec v 6/8","Pomalá hymnická píseň"],"Menuet je tanec v 3/4."],
        [4,"Ve které formě se často v expozici objeví dvě tematické oblasti, které se po provedení vrátí v repríze?","Sonátová forma",["Variace","Rondo","Árie"],"Sonátovou formu neurčuje pouhý počet témat. Důležité je jejich představení, rozvíjení a návrat."],
        [4,"Co se v hudbě označuje jako kontrapunkt?","způsob spojování samostatných melodických hlasů",["Jeden tón bez doprovodu","Akord z jednoho nástroje","Rytmický doprovod"],"V kontrapunktu se jednotlivé hlasy melodicky rozvíjejí a zároveň spolu vytvářejí promyšlený souzvuk."],
        [4,"Jak se v běžném rozlišení liší homofonní a polyfonní sazba?","v homofonii často převládá melodie s doprovodem, v polyfonii několik samostatných melodických hlasů",["homofonie je vždy tišší","polyfonie je vždy bez rytmu","polyfonie je určena výhradně pro sbor"],"Píseň s doprovodem akordů je příkladem homofonie. Ve fuze naopak sledujeme několik samostatně vedených hlasů."],
        [4,"Kolik dob má takt 3/4?","3",["2","4","6"],"3/4 znamená tři čtvrťové doby."],
        [5,"Jak se obvykle nazývá živá část symfonie, která může nahradit tradiční menuet?","Scherzo",["Adagio","Largo","Lento"],"Scherzo mívá rychlé tempo a hravý či výrazně rytmický charakter. Zbylé výrazy označují pomalá tempa."],
        [5,"Který z uvedených skladatelů napsal cyklus Umění fugy?","Johann Sebastian Bach",["Johann Strauss","Antonín Dvořák","Claude Debussy"],"Johann Sebastian Bach v tomto díle ukázal, jak lze jedno téma zpracovat mnoha kontrapunktickými způsoby."]
      ]
    }
  ]
};
