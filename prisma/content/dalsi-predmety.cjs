// Další kurzy napříč předměty. Každý kurz má vlastní předmět a otázky.
const course = (slug, title, desc, subject, section, grade, qs) => ({ slug, title, desc, section, grade, subject, qs });
const q = (difficulty, prompt, correct, wrong, explanation) => [difficulty, prompt, correct, wrong, explanation];

module.exports = {
  subject: "CESTINA",
  courses: [
    course("cj-c-tenari-a-knihy", "Čtenáři a knihy", "Práce s krátkým textem, hlavní myšlenka a informace v textu.", "CESTINA", "Čtenářská gramotnost", 5, [
      q(1, "Co je hlavní myšlenka textu?", "nejdůležitější sdělení", ["nejdelší věta", "jméno autora", "poslední slovo"], "Hlavní myšlenka shrnuje, co chce text říct."),
      q(1, "Jak se nazývá tvůrce textu?", "autor", ["čtenář","knihovník","postava"], "Autor text napsal. Postava naopak vystupuje v jeho příběhu."),
      q(2, "Co je odstavec?", "část textu s jedním tematickým celkem", ["jedno písmeno", "název knihy", "znaménko"], "Odstavec sdružuje věty k jednomu tématu."),
      q(3, "Co znamená vyhledat informaci v textu?", "najít odpověď přímo v textu", ["vymyslet si odpověď", "přepsat nadpis", "spočítat písmena"], "Informaci ověřujeme v přečteném textu."),
      q(4, "Která věta zachycuje přesně Tomášova slova jako přímou řeč?", "Tomáš řekl: „Vrátím se zítra.“", ["Tomáš řekl, že se vrátí zítra.","Tomáš slíbil návrat na zítřek.","Podle Tomáše se zítra uvidíme."], "Přímá řeč zachovává doslovné vyjádření mluvčího. Zde ji poznáš podle uvozovek a slovesa v první osobě."),
    ]),
    course("lit-basne-a-rymy", "Báseň a rým", "Základní pojmy poezie, verš, sloka a rým.", "LITERATURA", "Poezie", 6, [
      q(1, "Jak se nazývá jeden řádek básně?", "verš", ["kapitola", "odstavec", "děj"], "Verš je jeden řádek básně."),
      q(1, "Co je sloka v básni?", "skupina veršů", ["jeden rým","jméno básníka","nadpis celé básně"], "Sloka je oddíl básně, který obvykle tvoří několik veršů. Od další sloky ho často odděluje mezera."),
      q(2, "Co je rým?", "zvuková shoda na konci veršů", ["hlavní postava", "druh prózy", "název básně"], "Rým spojuje verše podobným zakončením."),
      q(3, "Jak nazýváme rým se schématem ABAB?", "střídavý", ["sdružený","obkročný","bez rýmu"], "Stejná písmena označují rýmující se konce: první verš se rýmuje se třetím a druhý se čtvrtým."),
      q(4, "„Prázdný dům, vítr v tmavých síních, na stole dopis bez adresy.“ Co v ukázce nejvíc přispívá k tísnivé náladě?", "obrazy prázdnoty a tmy", ["číslo stránky v knize","celkový počet básní ve sbírce","jméno nakladatele"], "Slova „prázdný“ a „tmavých“ spolu s větrem v opuštěném domě navozují pocit osamění a neklidu."),
    ]),
    course("nj-kazdodenni-komunikace", "Němčina v každodenním životě", "Pozdravy, nakupování, čas a jednoduché věty v němčině.", "NEMCINA", "Konverzace", 6, [
      q(1, "Co znamená Guten Morgen?", "Dobré ráno", ["Dobrou noc", "Na shledanou", "Děkuji"], "Guten Morgen používáme ráno."),
      q(1, "Jak se německy řekne děkuji?", "Danke", ["Bitte", "Hallo", "Tschüss"], "Danke znamená děkuji."),
      q(2, "Doplň správný tvar slovesa sein: „Ich … zwölf Jahre alt.“", "bin", ["bist","ist","sind"], "Zájmeno ich vyžaduje tvar bin. Celá věta „Ich bin zwölf Jahre alt“ znamená „Je mi dvanáct let“."),
      q(2, "Co znamená Wie viel kostet das?", "Kolik to stojí?", ["Kde bydlíš?", "Kolik je hodin?", "Jak se jmenuješ?"], "Tato věta se ptá na cenu."),
      q(3, "Který určitý člen patří ke slovu Haus v 1. pádě jednotného čísla?", "das", ["der","die","den"], "Haus je středního rodu. V prvním pádě jednotného čísla má tvar das Haus."),
    ]),
    course("rj-cestovani", "Ruština: cestování", "Základní ruská slovíčka pro cestu, město a dopravu.", "RUSTINA", "Slovní zásoba", 7, [
      q(1, "Co označuje ruské slovo „город“ na mapě?", "město", ["vesnici","školu","letiště"], "„Город“ znamená město. Například „большой город“ je velké město."),
      q(1, "Jak se rusky řekne vlak?", "поезд", ["самолёт", "автобус", "корабль"], "Поезд znamená vlak."),
      q(2, "Co znamená Где находится вокзал?", "Kde je nádraží?", ["Kdy jede vlak?", "Kolik stojí lístek?", "Kde je hotel?"], "Вокзал je nádraží."),
      q(3, "Kterým ruským slovem označíš u vlakové pokladny jízdenku?", "билет", ["паспорт","карта","сумка"], "Билет může označovat různé druhy lístků. U vlakové pokladny se rozumí jízdenka."),
      q(4, "Jak přeložíš ruský pokyn ke směru „направо“ při cestě městem?", "doprava", ["doleva","rovně","zpět"], "Направо znamená směrem vpravo. Opačný směr vyjadřuje налево."),
    ]),
    course("mat-procenta-v-praxi", "Procenta v praxi", "Výpočty s procenty, slevami a zdražením.", "MATEMATIKA", "Procenta", 7, [
      q(1, "Kolik je 10 % ze 100?", "10", ["1", "50", "100"], "Deset procent ze sta je deset."),
      q(1, "Kolik je 50 % z 80?", "40", ["20", "30", "60"], "Polovina z 80 je 40."),
      q(2, "Kolik korun je sleva 20 % z 500 Kč?", "100 Kč", ["20 Kč", "80 Kč", "400 Kč"], "500 · 0,20 = 100 Kč."),
      q(3, "Kolik stojí věc za 500 Kč po slevě 20 %?", "400 Kč", ["300 Kč", "480 Kč", "600 Kč"], "Po slevě zůstává 80 % ceny: 500 · 0,8 = 400."),
      q(4, "Kolik je 25 % jako desetinné číslo?", "0,25", ["2,5", "25", "0,025"], "Procenta dělíme stem: 25 % = 0,25."),
    ]),
    course("zem-voda-na-zemi", "Voda na Zemi", "Oceány, řeky, jezera, koloběh vody a význam vody.", "ZEMEPIS", "Hydrosféra", 6, [
      q(1, "Který oceán je největší?", "Tichý oceán", ["Atlantský oceán", "Indický oceán", "Severní ledový oceán"], "Tichý oceán má největší rozlohu."),
      q(1, "Co je řeka?", "vodní tok", ["hora", "poušť", "město"], "Řeka je přirozený vodní tok."),
      q(2, "Co je pramen podzemní vody?", "místo, kde podzemní voda přirozeně vyvěrá na povrch", ["místo, kde se řeka vlévá do moře","nejhlubší část jezera","vodopád na řece"], "V prameni se podzemní voda dostává na povrch. Některé prameny jsou počátkem potoka či řeky."),
      q(3, "Jak se nazývá přeměna kapalné vody na vodní páru z hladiny rybníka?", "výpar", ["srážky","mrznutí","tání"], "Při výparu uniká voda z hladiny v podobě páry. Při tání se naopak pevný led mění na kapalnou vodu."),
      q(4, "Proč je voda pro člověka nezbytná při přenosu mnoha látek v těle?", "rozpouští mnoho látek a pomáhá je přenášet", ["nemůže v ní být žádná jiná látka","zcela nahrazuje krevní buňky","zůstává v těle stále na jednom místě"], "Voda je součástí krve. Rozpuštěné látky se s ní dostávají do různých částí těla."),
    ]),
    course("prir-lidske-telo", "Lidské tělo", "Orgány, orgánové soustavy a péče o zdraví.", "PRIRODOPIS", "Člověk", 8, [
      q(1, "Který orgán pumpuje krev?", "srdce", ["plíce", "žaludek", "mozek"], "Srdce pohání krevní oběh."),
      q(1, "Kde v těle se mezi krví a vdechnutým vzduchem vyměňuje kyslík a oxid uhličitý?", "v plicích", ["v játrech","v žaludku","v kostech"], "V plicních sklípcích přestupuje kyslík ze vzduchu do krve a oxid uhličitý opačným směrem. Mezi krví a tkáněmi probíhá jiná výměna."),
      q(2, "Která soustava řídí tělo pomocí nervových vzruchů?", "nervová", ["trávicí", "dýchací", "kosterní"], "Nervová soustava přijímá a zpracovává informace."),
      q(3, "K čemu slouží tenké střevo?", "ke vstřebávání živin", ["k pumpování krve","k tvorbě moči","k výměně plynů mezi vzduchem a krví"], "Přes stěnu tenkého střeva se vstřebává většina živin z natrávené potravy."),
      q(4, "Co pomáhá udržovat zdravé kosti?", "pohyb a dostatek vápníku", ["nedostatek spánku", "kouření", "dlouhé sezení"], "Kosti potřebují pohyb, vápník a vitamin D."),
    ]),
    course("obc-financni-gramotnost", "Finanční gramotnost", "Rozpočet, příjmy, výdaje, spoření a bezpečné placení.", "OBCANKA", "Hospodářství", 8, [
      q(1, "Co představuje příjem domácnosti v měsíčním rozpočtu?", "peníze, které domácnost získá", ["nákup potravin","uhrazené nájemné","zaplacená pokuta"], "Příjmem domácnosti je například vyplacená mzda. Zaplacená pokuta je naopak výdajem."),
      q(1, "Co je výdaj?", "peníze, které utratíme", ["mzda", "úspora", "dárek, který dostaneme"], "Výdaj snižuje peníze, které máme k dispozici."),
      q(2, "K čemu slouží rozpočet domácnosti?", "k plánování příjmů a výdajů", ["k měření teploty","k nahrazení bankovního účtu","k předpovědi počasí"], "Rozpočet porovnává očekávané příjmy s výdaji. Pomůže předem zjistit, zda budou příjmy stačit."),
      q(3, "Co znamená spořit?", "odkládat peníze na později", ["utratit vše hned", "půjčit si bez smlouvy", "ztratit účet"], "Spoření vytváří finanční rezervu."),
      q(4, "Jak chránit platební kartu?", "nesdělovat PIN a údaje cizím lidem", ["psát PIN na kartu", "posílat PIN do chatu", "nechat kartu bez dozoru"], "PIN a citlivé údaje musí zůstat tajné."),
    ]),
    course("hudba-nastroje-a-zvuk", "Nástroje a zvuk", "Hudební nástroje, vlastnosti zvuku a základní hudební pojmy.", "HUDEBKA", "Hudební nauka", 5, [
      q(1, "Který nástroj patří mezi smyčcové?", "housle", ["flétna", "buben", "trubka"], "Housle vydávají zvuk pomocí smyčce a strun."),
      q(1, "Která vlastnost pravidelného kmitání nejvíc ovlivňuje výšku jednoduchého tónu?", "frekvence kmitání", ["délka přestávky v koncertu","počet zahraných tónů","doba trvání skladby"], "Frekvence udává počet kmitů za sekundu. Čím je větší, tím vyšší tón obvykle slyšíme."),
      q(2, "Který nástroj patří mezi dechové?", "flétna", ["klavír", "kytara", "triangl"], "Flétna zní díky proudění vzduchu."),
      q(3, "Stejnou píseň zahraje druhá kapela rychleji. Kterou vlastnost hudby nazýváme tempem?", "rychlost hry", ["hlasitost hry","barvu zvuku","výšku tónu"], "Tempo říká, jak rychle po sobě následují jednotlivé doby. Zrychlení písně je změna tempa."),
      q(4, "V zápisu se mění značka p na f, tempo zůstává stejné. Jak má zaznít úsek označený forte?", "silně", ["slabě","pomalu","rychle"], "Piano znamená slabě, forte silně. Mění se síla zvuku, nikoli rychlost skladby."),
    ]),
    course("fr-jidlo-a-rodina", "Francouzština: jídlo a rodina", "Základní slovní zásoba pro rodinu, jídlo a jednoduché věty.", "FRANCOUZSTINA", "Slovní zásoba", 7, [
      q(1, "Co znamená bonjour?", "dobrý den", ["děkuji", "na shledanou", "prosím"], "Bonjour je běžný pozdrav."),
      q(1, "Jak se francouzsky řekne „matka“?", "mère", ["père","frère","sœur"], "Mère je matka, père otec, frère bratr a sœur sestra."),
      q(2, "Co znamená pain?", "chléb", ["sýr", "mléko", "jablko"], "Pain je francouzsky chléb."),
      q(3, "Doplň tvar slovesa être ve větě „Je … étudiant.“", "suis", ["es","est","sommes"], "K zájmenu je patří u slovesa être tvar suis. „Je suis étudiant“ znamená „Jsem student“."),
      q(4, "Jak se řekne děkuji?", "merci", ["salut", "pardon", "soir"], "Merci znamená děkuji."),
    ]),
    course("es-mesto-a-smer", "Španělština: město a směry", "Slovní zásoba pro orientaci ve městě a cestování.", "SPANELSTINA", "Konverzace", 7, [
      q(1, "Co znamená calle?", "ulice", ["náměstí", "škola", "obchod"], "Calle znamená ulice."),
      q(1, "Jak španělsky doplníš pokyn „Gire …“ tak, aby znamenal „Odbočte doleva“?", "a la izquierda", ["a la derecha","hacia el centro","hacia el museo"], "„A la izquierda“ znamená doleva. Celý pokyn je „Gire a la izquierda.“"),
      q(2, "Co znamená ¿Dónde está el hotel?", "Kde je hotel?", ["Kolik stojí hotel?", "Kdy hotel otevírá?", "Jaký je hotel?"], "Dónde está se používá pro otázku Kde je."),
      q(3, "Jak ve španělštině řekneš výslovně „vlakové nádraží“?", "estación de tren", ["estación de autobuses","aeropuerto","parada de tranvía"], "Estación znamená stanice či nádraží. Spojení de tren upřesňuje, že jde o vlakové nádraží."),
      q(4, "Co v pokynu „Gira a la derecha“ znamená část „a la derecha“?", "doprava", ["doleva","rovně","daleko"], "Při odbočování znamená a la derecha doprava. Opačný směr je a la izquierda."),
    ]),
  ],
};
