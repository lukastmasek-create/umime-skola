const course = (slug, title, desc, subject, section, grade, qs) => ({ slug, title, desc, section, grade, subject, qs });
const q = (d, p, c, w, e) => [d, p, c, w, e];

module.exports = {
  subject: "CESTINA",
  courses: [
    course("cj-vyjmenovana-slova", "Vyjmenovaná slova v praxi", "Procvičení i/y po obojetných souhláskách.", "CESTINA", "Pravopis", 5, [
      q(1, "Co patří do věty „Chtěl bych … učitelem“?", "být", ["bít","byt","bit"], "Být označuje stav nebo existenci. Bít znamená například udeřit."),
      q(1, "Které sloveso ze skupiny vyjmenovaných slov po b znamená existovat?", "být", ["bít","běžet","bavit"], "Být s ý znamená existovat. Bít s í vyjadřuje třeba úder."),
      q(2, "Vyber tvar pro větu „Po obědě byl Petr už úplně …“:", "sytý", ["sitý","sytí","sítý"], "Slovo sytý má v kořeni y po s. Pro jednoho chlapce použijeme koncovku -ý."),
      q(3, "Které slovo patří do věty „V trávě se schovala malá …“?", "myš", ["miš","mýš","míš"], "Myš je vyjmenované slovo po m. Píšeme krátké y, dlouhé ý se do slova nehodí."),
      q(4, "Které vysvětlení správně zdůvodňuje obě y ve slově „vysoký“ ve spojení „vysoký strom“?", "Vysoký je vyjmenované slovo po v a koncovka odpovídá vzoru mladý.", ["Na začátku je předpona vy- a koncovka odpovídá vzoru jarní.","Obě y jsou v kořeni vyjmenovaného slova.","Obě y patří ke koncovce přídavného jména."], "Vysoký má y v kořeni jako vyjmenované slovo. Dlouhé ý je v koncovce podle vzoru mladý."),
    ]),
    course("lit-roman-a-povidka", "Román a povídka", "Rozdíly mezi základními prozaickými žánry.", "LITERATURA", "Próza", 7, [
      q(1,"Co je próza?","text psaný ve větách a odstavcích",["pouze báseň","hudební skladba","divadelní kulisa"],"Próza není vázaná verši."),
      q(1,"Co je povídka?","kratší prozaický útvar",["dlouhá encyklopedie","báseň","slovník"],"Povídka bývá kratší a má omezený počet postav."),
      q(2,"Co je román?","rozsáhlé prozaické dílo",["jedna věta","krátká hádanka","píseň"],"Román má obvykle delší děj a více postav."),
      q(3, "Jak nazýváme hlas, který čtenáři přímo zprostředkovává děj románu?", "vypravěč", ["nakladatel","překladatel","ilustrátor"], "Vypravěč líčí děj. Není nutně totožný s autorem, který knihu vytvořil."),
      q(4, "V úvodu se seznámíme se školou a žáky. Pak zmizí třídní kronika a žáci začnou pátrat. Co tvoří zápletku?", "zmizení kroniky, které spustí pátrání", ["jméno školy","popis školní budovy","seznam žáků ve třídě"], "Zápletka přináší problém, který posune děj. Tím je tady zmizení kroniky, ne pouhé představení prostředí."),
    ]),
    course("aj-sport-a-volny-cas", "English: Sport and free time", "Slovní zásoba a věty o sportu a volném čase.", "ANGLICTINA", "Slovní zásoba", 6, [
      q(1,"What does swimming mean?","plavání",["běh","lyžování","tanec"],"Swimming znamená plavání."),
      q(1, "Doplň přítomný čas prostý: „I … football on Sundays.“", "play", ["plays","playing","played"], "Po podmětu I je v přítomném prostém čase základní tvar play. Koncovku -s má například tvar he plays."),
      q(2,"What is a team?","tým",["stadion","trenér","výhra"],"Team znamená tým."),
      q(3,"Choose the correct sentence.","She likes playing tennis.",["She like playing tennis.","She likes play tennis.","She liking tennis."],"Ve 3. osobě jednotného čísla má like koncovku -s."),
      q(4, "Jak přeložíš sloveso „win“ ve větě „I hope we win the match“?", "vyhrát", ["prohrát","trénovat","odpočívat"], "Win the match znamená vyhrát zápas. Opačný význam má lose the match."),
    ]),
    course("nj-rodina-a-domov", "Němčina: rodina a domov", "Slovní zásoba pro rodinu, pokoje a bydlení.", "NEMCINA", "Slovní zásoba", 5, [
      q(1,"Co znamená die Mutter?","matka",["otec","sestra","bratr"],"Die Mutter znamená matka."),
      q(1,"Jak se německy řekne dům?","das Haus",["die Schule","der Tisch","das Buch"],"Das Haus je dům."),
      q(2, "Doplň význam „To je můj otec“: „Das ist … Vater.“", "mein", ["meine","meinen","meiner"], "Vater je mužského rodu. Po ist zde stojí první pád, proto použijeme mein Vater."),
      q(3,"Co znamená das Schlafzimmer?","ložnice",["kuchyně","koupelna","obývací pokoj"],"Schlafzimmer je ložnice."),
      q(4, "Jak se německy zeptáš kamaráda „Kde bydlíš?“", "Wo wohnst du?", ["Wie heißt du?","Was machst du?","Woher kommst du?"], "Wo se ptá na místo a wohnst je druhá osoba jednotného čísla slovesa wohnen."),
    ]),
    course("rj-rodina-a-skola", "Ruština: rodina a škola", "Základní slovní zásoba pro rodinu a školní prostředí.", "RUSTINA", "Slovní zásoba", 5, [
      q(1, "Co česky znamená ruské slovo „школа“ ve větě „Это школа.“?", "škola", ["rodina","kniha","město"], "„школа“ znamená „škola“. Celá věta zní česky „To je škola.“"),
      q(1,"Jak se rusky řekne matka?","мать",["отец","брат","сестра"],"Мать znamená matka."),
      q(2,"Co znamená учитель?","učitel",["žák","ředitelna","sešit"],"Учитель je učitel."),
      q(3,"Jak se rusky řekne kniha?","книга",["ручка","доска","тетрадь"],"Книга znamená kniha."),
      q(4,"Co znamená моя семья?","moje rodina",["moje škola","můj dům","můj kamarád"],"Моя семья znamená moje rodina."),
    ]),
    course("mat-rovnice", "Základní rovnice", "Jednoduché lineární rovnice a ověřování výsledků.", "MATEMATIKA", "Algebra", 7, [
      q(1,"Kolik je x v rovnici x + 3 = 8?","5",["3","8","11"],"Od obou stran odečteme 3."),
      q(1,"Kolik je x v rovnici x - 4 = 6?","10",["2","4","24"],"K oběma stranám přičteme 4."),
      q(2,"Kolik je x v rovnici 2x = 14?","7",["6","12","28"],"Obě strany vydělíme dvěma."),
      q(3,"Kolik je x v rovnici 3x + 1 = 10?","3",["2","9","11"],"Nejprve odečteme 1 a potom vydělíme 3."),
      q(4, "Někdo tvrdí, že řešením rovnice 3(x − 2) = 2x + 1 je x = 7. Jak vyjde zkouška dosazením do obou stran?", "Vlevo 15, vpravo 15. Řešení platí.", ["Vlevo 19, vpravo 15. Řešení neplatí.","Vlevo 15, vpravo 16. Řešení neplatí.","Vlevo 21, vpravo 21. Řešení platí."], "Dosadíme 7 na obě strany původní rovnice. Levá strana je 3 · (7 − 2) = 15. Pravá strana je 2 · 7 + 1 = 15. Obě hodnoty jsou stejné, takže 7 je řešením."),
    ]),
    course("dej-prvni-svetova-valka", "První světová válka", "Příčiny, průběh a důsledky první světové války.", "DEJEPIS", "20. století", 9, [
      q(1, "Do kterého roku patří začátek první světové války?", "1914", ["1918","1939","1945"], "První světová válka začala v roce 1914. Rok 1918 označuje její konec."),
      q(1, "Který rok se běžně uvádí jako konec první světové války?", "1918", ["1914","1919","1945"], "Boje na západní frontě skončily příměřím roku 1918. Mírová smlouva s Německem následovala až roku 1919."),
      q(2, "Která událost bezprostředně předcházela červencové krizi vedoucí k první světové válce?", "atentát v Sarajevu", ["vznik Československa","podepsání versailleské smlouvy","vstup Spojených států do války"], "Atentát v Sarajevu spustil diplomatickou krizi. Válka však měla i hlubší politické příčiny."),
      q(3,"Který vynález byl ve válce významný?","tank",["parní lokomotiva z 18. století","tiskárna","kompas"],"Tanky se staly novou zbraní průmyslové války."),
      q(4, "Která změna politické mapy českých zemí souvisela s koncem první světové války?", "rozpad Rakouska-Uherska a vznik Československa", ["vznik Rakouska-Uherska a zánik Československa","připojení českých zemí k Itálii","rozdělení Československa na Česko a Slovensko"], "Rozpad habsburské monarchie na konci války provázel vznik nových států včetně Československa."),
    ]),
    course("zem-obyvatelstvo-sveta", "Obyvatelstvo světa", "Počet obyvatel, hustota zalidnění, migrace a sídla.", "ZEMEPIS", "Obyvatelstvo", 8, [
      q(1,"Co je hustota zalidnění?","počet obyvatel na jednotku plochy",["počet měst v zemi","rozloha oceánu","počet řek"],"Hustota vyjadřuje, kolik lidí žije na určité ploše."),
      q(1, "Co znamená migrace v zeměpisu obyvatelstva?", "stěhování obyvatel", ["změna věkové skladby","růst počtu obyvatel díky narozeným dětem","zjišťování počtu obyvatel"], "Migrací se myslí stěhování, při kterém lidé mění bydliště. Může probíhat i v rámci jednoho státu."),
      q(2,"Kde bývá hustota zalidnění vysoká?","v úrodných nížinách",["v ledových pouštích","na vysokých vrcholech","uprostřed oceánu"],"Lidé se často soustřeďují v úrodných a dobře dostupných oblastech."),
      q(3, "Co tvoří městskou aglomeraci?", "město s navazujícími a propojenými sídly", ["jen historické městské centrum","libovolné obce se stejnou rozlohou","skupina měst oddělených oceánem"], "Aglomerace zahrnuje i okolní sídla propojená s jádrem například zástavbou a dojížděním."),
      q(4, "Rodina se přestěhovala, protože rodič našel práci v bezpečnějším městě. Které dva důvody migrace tu působily společně?", "zaměstnání a bezpečí", ["vzdělání a počasí","turistika a studium","bydlení u příbuzných a podnebí"], "Člověk se může stěhovat z několika důvodů současně. Příběh uvádí nové zaměstnání a bezpečnější prostředí."),
    ]),
    course("prir-ekosystemy", "Ekosystémy", "Potravní řetězce, producenti, konzumenti a rovnováha v přírodě.", "PRIRODOPIS", "Ekologie", 7, [
      q(1,"Co je ekosystém?","organismy a jejich neživé prostředí",["jen jeden živočich","pouze les","druh horniny"],"Ekosystém tvoří živé organismy i prostředí."),
      q(1, "Který z uvedených organismů má v potravním řetězci úlohu producenta?", "zelená rostlina", ["liška","zajíc","žížala"], "Zelená rostlina vytváří při fotosyntéze organické látky. Živočichové je naopak přijímají potravou."),
      q(2, "Jakou úlohu má zajíc, který se živí trávou?", "konzumenta", ["producenta","opylovače trávy","rozkladače opadaných listů"], "Zajíc získává organické látky tím, že požírá rostliny. V tomto řetězci je prvním konzumentem."),
      q(3, "Co ukazuje jednoduchý potravní řetězec?", "kdo je pro koho potravou a kudy se přenáší energie", ["kde každý druh přezimuje","jak daleko putují zvířata","na kterém místě nejvíce prší"], "V řetězci list → housenka → sýkora se energie z listu dostává přes housenku k ptákovi."),
      q(4, "Na lesní půdě postupně mizí odumřelé listí. Jak k tomu přispívají houby v roli rozkladačů?", "rozkládají odumřelou organickou hmotu", ["zastavují koloběh živin","vyrábějí cukry fotosyntézou","mění listy na živé rostliny"], "Rozkladači zpracovávají odumřelé zbytky. Živiny se tím vracejí do prostředí a mohou být znovu využity."),
    ]),
    course("obc-lidska-prava", "Lidská práva", "Základní práva, svobody, rovnost a odpovědnost.", "OBCANKA", "Člověk a společnost", 8, [
      q(1,"Co jsou lidská práva?","základní práva každého člověka",["výhody jen pro vládu","pravidla sportu","druhy daní"],"Lidská práva náleží všem lidem bez rozdílu."),
      q(1, "Co vystihuje rovnost lidí v právech?", "Ve srovnatelných případech nesmí úřad nikoho svévolně zvýhodnit.", ["Zákony platí jen pro dospělé.","Všichni smějí ignorovat zákon.","Úřad musí vždy rozhodnout stejně i při zcela jiných okolnostech."], "Rovnost chrání před svévolným rozdílným zacházením. Neznamená třeba, že děti a dospělí musejí mít stejné povinnosti."),
      q(2, "Která svoboda chrání možnost vyjádřit názor?", "svoboda projevu", ["svoboda pohybu","právo vlastnit majetek","právo na vzdělání"], "Vyjádřit názor slovem nebo písmem je součástí svobody projevu podle čl. 17 Listiny."),
      q(3, "Dva zájemci splnili stejné podmínky pro přijetí na místo účetního. Jednoho odmítli pouze kvůli etnickému původu. Jak tento důvod posoudíme?", "jde o diskriminaci", ["jde o prověření odbornosti","jde o výběr podle dosažené kvalifikace","jde o kontrolu předchozí praxe"], "Původ nesouvisí s výkonem uvedené práce. Odmítnutí právě z tohoto důvodu je příkladem přímé diskriminace."),
      q(4, "Proč při výkonu vlastních svobod musíme respektovat také práva druhých?", "I ostatní lidé mají práva, která zákon chrání.", ["Práva platí jen ve škole.","Všechny svobody lze kdykoli bez důvodu zrušit.","Povinnosti se vztahují pouze na úřady."], "Například vlastní svoboda projevu neznamená neomezené právo zasahovat do soukromí jiných lidí."),
    ]),
    course("hudba-noty-a-rytmus", "Noty a rytmus", "Základní notová osnova, délky not a rytmické hodnoty.", "HUDEBKA", "Hudební nauka", 4, [
      q(1,"Kolik linek má notová osnova?","pět",["čtyři","šest","deset"],"Notová osnova má pět linek."),
      q(1, "Co v zápisu při stejném tempu určuje, jak dlouho má tón znít vůči ostatním tónům?", "rytmická hodnota noty", ["barva noty","název skladatele","výška pódia"], "Rytmická hodnota udává poměr délek. Například půlová nota trvá dvakrát tak dlouho jako čtvrťová."),
      q(2,"Kolik dob trvá celá nota v běžném 4/4 taktu?","čtyři",["jednu","dvě","tři"],"Celá nota vyplní čtyřdobý takt."),
      q(3,"Co je takt?","pravidelně se opakující skupina dob",["druh nástroje","text písně","pauza mezi koncerty"],"Takt organizuje rytmus skladby."),
      q(4, "Ve svém partu máš pomlku, zatímco druhý hlas zpívá dál. Co máš udělat?", "po zapsanou dobu mlčet a dál počítat doby", ["přestat počítat a začít znovu od první doby","zrychlit, aby druhý hlas dohnal můj","opakovat poslední tón přes celou pomlku"], "Pomlka trvá přesně určenou dobu. Mlčí hlas, v jehož partu je zapsaná, ostatní mohou hrát nebo zpívat dál."),
    ]),
    course("fr-pozdravy-a-predstaveni", "Francouzština: pozdravy a představení", "Jednoduché fráze pro pozdrav a představení.", "FRANCOUZSTINA", "Konverzace", 6, [
      q(1,"Co znamená salut?","ahoj",["děkuji","promiňte","dobrou noc"],"Salut je neformální pozdrav."),
      q(1, "Jak se francouzsky zeptáš kamaráda „Jak se jmenuješ?“", "Comment tu t’appelles ?", ["Où habites-tu ?","Quel âge as-tu ?","Ça va ?"], "Sloveso s’appeler znamená jmenovat se. Tvar tu t’appelles odpovídá českému „jmenuješ se“."),
      q(2,"Co znamená je m’appelle Anna?","jmenuji se Anna",["bydlím v Anně","mám Annu","vidím Annu"],"Je m’appelle uvádí jméno."),
      q(3, "Jak muž při prvním setkání francouzsky řekne „Těší mě“?", "Enchanté !", ["Pardon !","Bonsoir !","Au revoir !"], "Při představování se používá Enchanté ! Muž píše enchanté, žena enchantée."),
      q(4,"Co znamená au revoir?","na shledanou",["dobré ráno","prosím","ano"],"Au revoir je rozloučení."),
    ]),
    course("es-rodina-a-domov", "Španělština: rodina a domov", "Základní slovní zásoba o rodině a bydlení.", "SPANELSTINA", "Slovní zásoba", 6, [
      q(1,"Co znamená madre?","matka",["otec","sestra","bratr"],"Madre znamená matka."),
      q(1,"Jak se španělsky řekne dům?","casa",["escuela","calle","mesa"],"Casa znamená dům."),
      q(2,"Co znamená mi hermano?","můj bratr",["moje sestra","můj otec","moje matka"],"Hermano znamená bratr."),
      q(3, "Které španělské slovo znamená „pokoj“ ve smyslu místnosti v bytě?", "habitación", ["cocina","puerta","jardín"], "Habitación je pokoj. Označuje místnost, nikoli klid nebo mír."),
      q(4,"Co znamená Vivo en Praga?","Bydlím v Praze.",["Jedu do Prahy.","Vidím Prahu.","Pracuji v Praze."],"Vivo en znamená bydlím v."),
    ]),
  ],
};
