import type { EdgeKind, PrereqEdge } from "./types";

// Ručně vybrané předpoklady mezi tématy výukových materiálů (src/lib/materials).
// Nejde o oficiální kurikulární mapu: je to návrh autorů projektu, který vychází z běžné
// posloupnosti učiva na základní škole (každé téma využívá pojmy z předchozího).
// Každá hrana má odůvodnění v `basis`. Hrany typu „chronologie“ jen řadí historická období
// za sebou (předchozí epocha je kontext pro další) a nejsou to předpoklady v pravém slova smyslu.
// Test graph.test.ts hlídá, že všechna témata existují, graf nemá cykly a každá hrana má odůvodnění.

const e = (from: string, to: string, basis: string, kind: EdgeKind = "pojmy"): PrereqEdge => ({ from, to, kind, basis, source: "curated" });
const chain = (subject: string, slugs: string[], basis: string, kind: EdgeKind = "pojmy"): PrereqEdge[] =>
  slugs.slice(1).map((s, i) => e(`${subject}/${slugs[i]}`, `${subject}/${s}`, basis, kind));

const m = "matematika";

export const CURATED_EDGES: PrereqEdge[] = [
  // Matematika: číslo -> operace -> zlomky -> procenta -> poměr -> algebra
  e(`${m}/cisla-do-100`, `${m}/scitani-odcitani`, "Sčítání a odčítání se provádí s čísly, jejichž zápis a řád je třeba znát."),
  e(`${m}/scitani-odcitani`, `${m}/nasobeni-deleni`, "Násobení je opakované sčítání, dělení je opačná operace."),
  e(`${m}/scitani-odcitani`, `${m}/pisemne-pocitani`, "Písemné algoritmy stojí na sčítání a odčítání po řádech."),
  e(`${m}/nasobeni-deleni`, `${m}/pisemne-pocitani`, "Písemné násobení a dělení využívá malou násobilku."),
  e(`${m}/nasobeni-deleni`, `${m}/delitelnost-nsd-nsn`, "Dělitelnost a násobky vycházejí z násobilky."),
  e(`${m}/nasobeni-deleni`, `${m}/zlomky-zaklad`, "Zlomek je podíl dvou čísel, krácení a rozšiřování je násobení a dělení."),
  e(`${m}/delitelnost-nsd-nsn`, `${m}/zlomky-zaklad`, "Krácení zlomků a společný jmenovatel využívají NSD a NSN."),
  e(`${m}/zlomky-zaklad`, `${m}/desetinna-cisla`, "Desetinné číslo je zlomek se jmenovatelem 10, 100, …"),
  e(`${m}/zlomky-zaklad`, `${m}/procenta-uvod`, "Procento je zlomek se jmenovatelem 100."),
  e(`${m}/desetinna-cisla`, `${m}/procenta-uvod`, "Výpočet procent se obvykle dělá s desetinným zápisem (25 % = 0,25)."),
  e(`${m}/procenta-uvod`, `${m}/procenta-pomer-umera`, "Poměr a úměra zobecňují porovnání dílu a celku z procent."),
  e(`${m}/zlomky-zaklad`, `${m}/cela-racionalni-cisla`, "Racionální čísla jsou čísla zapsatelná zlomkem, včetně záporných."),
  e(`${m}/cela-racionalni-cisla`, `${m}/vyrazy-rovnice`, "Úpravy výrazů a rovnic vyžadují počítání se zápornými a zlomkovými čísly."),
  e(`${m}/cela-racionalni-cisla`, `${m}/mocniny-odmocniny-pythagoras`, "Mocniny a odmocniny se počítají s celými i racionálními čísly."),
  e(`${m}/procenta-pomer-umera`, `${m}/funkce-soustavy`, "Přímá úměra je nejjednodušší lineární funkce."),
  e(`${m}/vyrazy-rovnice`, `${m}/funkce-soustavy`, "Soustavy rovnic i předpis funkce se upravují stejnými postupy jako rovnice."),
  e(`${m}/procenta-pomer-umera`, `${m}/statistika-pravdepodobnost`, "Relativní četnosti a pravděpodobnosti se vyjadřují zlomkem, poměrem a procenty."),
  e(`${m}/zlomky-zaklad`, `${m}/statistika-pravdepodobnost`, "Pravděpodobnost je zlomek příznivých a všech možností."),
  // Geometrie
  e(`${m}/geometricke-tvary`, `${m}/uhly-trojuhelniky`, "Úhly a trojúhelníky jsou rozšířením základních tvarů."),
  e(`${m}/geometricke-tvary`, `${m}/obvod-obsah-objem`, "Obvod a obsah se počítají u základních tvarů."),
  e(`${m}/jednotky-zaklad`, `${m}/obvod-obsah-objem`, "Výpočty obvodu, obsahu a objemu vyžadují převody jednotek délky."),
  e(`${m}/obvod-obsah-objem`, `${m}/telesa-objem-povrch`, "Objem a povrch těles navazují na obsah podstav."),
  e(`${m}/uhly-trojuhelniky`, `${m}/podobnost-goniometrie`, "Podobnost a goniometrické funkce pracují s úhly a pravoúhlým trojúhelníkem."),
  e(`${m}/mocniny-odmocniny-pythagoras`, `${m}/podobnost-goniometrie`, "Poměry stran a Pythagorova věta využívají odmocniny."),
  e(`${m}/mocniny-odmocniny-pythagoras`, `${m}/telesa-objem-povrch`, "Tělesové úhlopříčky a výšky jehlanů se počítají Pythagorovou větou."),
  // Přijímačky
  e(`${m}/procenta-pomer-umera`, `${m}/prijimacky-slovni-ulohy`, "Slovní úlohy o směsích a práci stojí na poměrech, procentech a úměře."),
  e(`${m}/vyrazy-rovnice`, `${m}/prijimacky-slovni-ulohy`, "Slovní úlohy se řeší sestavením rovnice."),
  e(`${m}/nasobeni-deleni`, `${m}/prijimacky-logika-rady`, "Číselné řady se řeší hledáním pravidla sčítání, násobení nebo dělení."),
  e(`${m}/zlomky-zaklad`, `${m}/prijimacky-strategie`, "Strategie testu předpokládá jistotu v základních typech úloh (zlomky, procenta)."),
  e(`${m}/nasobeni-deleni`, "informatika/dvojkova-soustava", "Převod do dvojkové soustavy je opakované dělení dvěma a součet mocnin dvojky."),
  e(`${m}/procenta-pomer-umera`, "zemepis/mapa-a-meritko", "Měřítko mapy je poměr vzdálenosti na mapě a ve skutečnosti."),

  // Fyzika
  e("fyzika/mereni-delka-cas-hmotnost", "fyzika/fyzikalni-veliciny", "Veličiny a jednotky zobecňují konkrétní měření délky, času a hmotnosti."),
  e(`${m}/jednotky-zaklad`, "fyzika/mereni-delka-cas-hmotnost", "Měření používá jednotky délky, času a hmotnosti i jejich převody."),
  e("fyzika/fyzikalni-veliciny", "fyzika/rovnomerny-pohyb", "Rychlost je odvozená veličina (dráha / čas)."),
  e(`${m}/desetinna-cisla`, "fyzika/rovnomerny-pohyb", "Výpočet rychlosti, dráhy a času pracuje s desetinnými čísly."),
  e("fyzika/rovnomerny-pohyb", "fyzika/sila-a-pohyb", "Popis působení síly na pohyb vychází z popisu pohybu."),
  e("fyzika/sila-a-pohyb", "fyzika/newtonovy-zakony", "Newtonovy zákony formalizují vztah síly a pohybu."),
  e("fyzika/sila-a-pohyb", "fyzika/gravitace-a-tiha", "Gravitace a tíha jsou konkrétní síly."),
  e("fyzika/gravitace-a-tiha", "fyzika/slunecni-soustava", "Pohyb planet vysvětluje gravitační přitažlivost Slunce."),
  e("fyzika/newtonovy-zakony", "fyzika/mechanicka-prace-vykon", "Práce je síla krát dráha."),
  e("fyzika/fyzikalni-veliciny", "fyzika/hustota-latek", "Hustota je odvozená veličina (hmotnost / objem)."),
  e("fyzika/hustota-latek", "fyzika/tlak-a-energie", "Vztlak se vysvětluje pomocí hustoty kapaliny."),
  e("fyzika/tlak-a-energie", "fyzika/hydraulika-a-pascal", "Pascalův zákon vychází z pojmu tlaku."),
  e("fyzika/bezpecnost-elektriny", "fyzika/elektricky-proud", "Bezpečné zacházení s elektřinou předchází práci s obvody."),
  e("fyzika/elektricky-proud", "fyzika/napeti-odpor-ohmuv-zakon", "Ohmův zákon propojuje proud, napětí a odpor v obvodu."),
  e(`${m}/vyrazy-rovnice`, "fyzika/napeti-odpor-ohmuv-zakon", "Ze vztahu U = R·I je potřeba umět vyjádřit libovolnou veličinu."),
  e("fyzika/sila-a-pohyb", "fyzika/jednoduche-stroje", "Páka a kladka mění velikost a směr působící síly."),

  // Chemie
  e("chemie/latky-a-smesi", "chemie/castice-a-stavba-latek", "Stavba látek z částic vysvětluje vlastnosti látek a směsí."),
  e("chemie/castice-a-stavba-latek", "chemie/atom-a-periodicka-tabulka", "Atom je základní stavební částice látek."),
  e("chemie/atom-a-periodicka-tabulka", "chemie/chemicke-reakce", "Reakce a rovnice se zapisují pomocí značek prvků."),
  e("chemie/chemicke-reakce", "chemie/kyseliny-zasady-soli", "Soli vznikají reakcemi kyselin a zásad."),
  e("chemie/kyseliny-zasady-soli", "chemie/ph-a-indikatory", "pH měří kyselost a zásaditost roztoků."),
  e("chemie/atom-a-periodicka-tabulka", "chemie/kovy-a-nekovy", "Vlastnosti kovů a nekovů plynou z postavení v periodické tabulce."),
  e("chemie/chemicke-reakce", "chemie/oxidace-a-koroze", "Hoření a koroze jsou typy chemických reakcí."),
  e("chemie/atom-a-periodicka-tabulka", "chemie/uhlik-a-slouceniny", "Uhlík je prvek s typickými vazbami vysvětlenými stavbou atomu."),
  e("chemie/uhlik-a-slouceniny", "chemie/organicke-latky", "Organické látky jsou sloučeniny uhlíku."),
  e("chemie/organicke-latky", "chemie/ropa-paliva-plasty", "Ropa a plasty jsou směsi a produkty organických látek."),
  e("chemie/latky-a-smesi", "chemie/roztoky-a-rozpustnost", "Roztok je typ směsi."),
  e(`${m}/procenta-uvod`, "chemie/roztoky-a-rozpustnost", "Koncentrace roztoků se vyjadřuje v procentech (hmotnostní zlomek)."),
  e("fyzika/hustota-latek", "chemie/vlastnosti-latek-hustota", "Hustota je fyzikální veličina použitá k popisu látek."),

  // Přírodopis
  e("prirodopis/casti-rostliny", "prirodopis/rostliny-zaklad", "Stavba a rozmnožování rostlin vychází ze znalosti jejích částí."),
  e("prirodopis/zvirata-kolem-nas", "prirodopis/zivocichove-obratlovci", "Systematiku živočichů předchází znalost běžných zvířat."),
  e("prirodopis/rostliny-zaklad", "prirodopis/ekosystemy", "Producenti (rostliny) jsou základem potravních řetězců."),
  e("prirodopis/zivocichove-obratlovci", "prirodopis/ekosystemy", "Konzumenti jsou články potravních řetězců."),
  e("prirodopis/zivocichove-bezobratli", "prirodopis/ekosystemy", "Bezobratlí jsou významnými konzumenty a rozkladači."),
  e("prirodopis/ekosystemy", "prirodopis/ekologie-a-ochrana-prirody", "Ochrana přírody vychází z poznání vztahů v ekosystémech."),
  e("prirodopis/rostliny-zaklad", "prirodopis/bunka-a-organismy", "Buňka vysvětluje stavbu organismů poznaných na úrovni orgánů."),
  e("prirodopis/bunka-a-organismy", "prirodopis/genetika-a-evoluce", "Dědičnost je uložena v buňkách (DNA)."),
  e("prirodopis/clovek-a-zdravi-zaklady", "prirodopis/clovek-soustavy", "Soustavy těla rozvíjejí základy o lidském těle."),
  e("prirodopis/clovek-soustavy", "prirodopis/zdravi-a-prvni-pomoc", "První pomoc předpokládá znalost funkce hlavních soustav."),
  e("prirodopis/bunka-a-organismy", "prirodopis/clovek-soustavy", "Tkáně a orgány lidského těla jsou tvořeny buňkami."),
  e("chemie/castice-a-stavba-latek", "prirodopis/bunka-a-organismy", "Chemické složení buňky (voda, bílkoviny, DNA) vychází ze stavby látek."),
  e("fyzika/slunecni-soustava", "zemepis/rocni-obdobi-a-pocasi", "Roční období vznikají oběhem Země kolem Slunce a sklonem osy."),

  // Zeměpis
  e("zemepis/svetove-strany-a-plan", "zemepis/mapa-a-meritko", "Čtení mapy vyžaduje orientaci podle světových stran."),
  e("zemepis/mapa-a-meritko", "zemepis/svetadily-a-oceany", "Světadíly se poznávají na mapě."),
  e("zemepis/svetadily-a-oceany", "zemepis/evropa-staty", "Evropa je jedním ze světadílů."),
  e("zemepis/svetadily-a-oceany", "zemepis/asie-a-afrika", "Asii a Afriku je třeba umět zařadit mezi světadíly."),
  e("zemepis/svetadily-a-oceany", "zemepis/amerika-a-australie", "Ameriku a Austrálii je třeba umět zařadit mezi světadíly."),
  e("zemepis/cesko-priroda", "zemepis/cesko-kraje-mesta", "Kraje a města se zasazují do přírodních poměrů."),
  e("zemepis/cesko-kraje-mesta", "zemepis/cesko-hospodarstvi", "Hospodářství se popisuje podle regionů."),
  e("zemepis/rocni-obdobi-a-pocasi", "zemepis/podnebi-a-pocasi", "Podnebí je dlouhodobý průměr počasí."),
  e("zemepis/podnebi-a-pocasi", "zemepis/polarni-oblasti-a-pouste", "Polární oblasti a pouště jsou krajní typy podnebí."),
  e("zemepis/reliefy-a-tvary-terenu", "zemepis/fyzicka-geografie", "Fyzická geografie zahrnuje utváření reliéfu."),
  e("zemepis/podnebi-a-pocasi", "zemepis/fyzicka-geografie", "Fyzická geografie zahrnuje podnebí."),

  // Čeština
  e("cestina/hlasky-a-pismena", "cestina/slabiky-deleni-slov", "Dělení na slabiky vychází z rozlišení hlásek."),
  e("cestina/tvrde-mekke", "cestina/vyjmenovana-slova", "Pravopis i/y po souhláskách vychází z rozlišení tvrdých a měkkých souhlásek."),
  e("cestina/vyjmenovana-slova", "cestina/pravopis-i-y", "Procvičování i/y využívá vyjmenovaná slova."),
  e("cestina/veta-a-interpunkce", "cestina/vetne-cleny", "Větné členy se určují v jednoduché větě."),
  e("cestina/vetne-cleny", "cestina/souveti", "Souvětí je spojení vět, které se rozebírají po větných členech."),
  e("cestina/slovni-druhy", "cestina/podstatna-jmena", "Jednotlivé slovní druhy se probírají po určení slovního druhu."),
  e("cestina/slovni-druhy", "cestina/slovesa", "Slovesa jsou jedním ze slovních druhů."),
  e("cestina/slovni-druhy", "cestina/pridavna-jmena-zajmena-cislovky", "Přídavná jména, zájmena a číslovky jsou slovní druhy."),
  e("cestina/slovni-druhy", "cestina/slovotvorba", "Slovotvorba je rozbor slov podle slovních druhů a stavby."),
  e("cestina/vetne-cleny", "cestina/pravopis-shoda-pristudku", "Shoda přísudku s podmětem vyžaduje určit větné členy."),
  e("cestina/podstatna-jmena", "cestina/pravopis-shoda-pristudku", "Rod, číslo a pád podstatných jmen určují koncovku přísudku."),

  // Angličtina
  e("anglictina/pozdravy-a-zaklady", "anglictina/to-be", "Sloveso to be se učí na základních větách."),
  e("anglictina/to-be", "anglictina/present-simple", "Pomocné i plnovýznamové sloveso to be předchází prostému času."),
  e("anglictina/present-simple", "anglictina/present-continuous", "Přítomný průběhový se odlišuje od prostého."),
  e("anglictina/present-simple", "anglictina/past-simple", "Minulý čas se tvoří podobně jako přítomný (tázání a zápor s pomocným slovesem)."),
  e("anglictina/past-simple", "anglictina/present-perfect", "Předpřítomný čas se učí v kontrastu s minulým."),
  e("anglictina/have-got-can", "anglictina/modalni-slovesa", "Modální slovesa rozšiřují can."),
  e("anglictina/present-simple", "anglictina/budoucnost", "Budoucí časy navazují na základní časy."),
  e("anglictina/budoucnost", "anglictina/podminkove-vety", "Podmínkové věty používají budoucí tvary."),
  e("anglictina/past-simple", "anglictina/trpny-rod", "Trpný rod používá příčestí a časy."),

  // Informatika
  e("informatika/bity-bajty-jednotky", "informatika/dvojkova-soustava", "Bit je číslice dvojkové soustavy."),
  e("informatika/pocitac-a-jeho-casti", "informatika/operacni-system-a-slozky", "Operační systém řídí součásti počítače."),
  e("informatika/blokove-programovani-roboti", "informatika/algoritmy", "Posloupnost příkazů je první zkušenost s algoritmem."),
  e("informatika/algoritmy", "informatika/programovani-zaklady", "Programy jsou algoritmy zapsané v jazyce."),
  e("informatika/programovani-zaklady", "informatika/promenne-a-datove-typy", "Proměnné a typy jsou základní stavební prvky programu."),
  e("informatika/logicke-operace", "informatika/cykly-a-podminky", "Podmínky se vyhodnocují logickými operacemi."),
  e("informatika/promenne-a-datove-typy", "informatika/cykly-a-podminky", "Podmínky a cykly pracují s proměnnými."),
  e("informatika/site-a-internet", "informatika/bezpecnost-na-internetu", "Bezpečnost online se vysvětluje na fungování sítě."),
  e("informatika/bezpecnost-na-internetu", "informatika/hesla-a-ochrana-dat", "Hesla jsou jedním z opatření bezpečnosti."),

  // Hudební výchova
  e("hudebka/zvuk-ton-rytmus", "hudebka/noty-a-notova-osnova", "Noty zapisují tóny a rytmus."),
  e("hudebka/zvuk-ton-rytmus", "hudebka/delky-not-a-pomlky", "Délky not zapisují rytmus."),
  e("hudebka/delky-not-a-pomlky", "hudebka/takt-a-taktovaci-carky", "Takt seskupuje délky not."),
  e("hudebka/noty-a-notova-osnova", "hudebka/houslovy-klic-predznamenani", "Klíč a předznamenání určují význam not na osnově."),
  e("hudebka/houslovy-klic-predznamenani", "hudebka/stupnice-a-akordy", "Stupnice a akordy se zapisují s předznamenáním."),

  // Dějepis: chronologie
  ...chain("dejepis", ["cas-a-kalendar", "pravek", "starovek-nejstarsi-civilizace", "starovek-recko-rim", "stredovek-velka-morava-premyslovci", "stredovek-karel-iv", "husite", "novovek-habsburkove", "narodni-obrozeni", "prumyslova-revoluce", "prvni-svetova-valka", "csr-1918-1938", "druha-svetova-valka", "republika-1945-1948", "studena-valka-komunismus", "sametova-revoluce-a-dnesek"], "Chronologická návaznost: předchozí období je kontext pro následující.", "chronologie"),
  e("dejepis/cyril-a-metodej", "dejepis/stredovek-velka-morava-premyslovci", "Misie věrozvěstů je součástí dějin Velké Moravy.", "chronologie"),
  e("dejepis/stredovek-karel-iv", "dejepis/renesance-humanismus", "Humanismus a renesance navazují na pozdní středověk.", "chronologie"),
  e("dejepis/renesance-humanismus", "dejepis/novovek-habsburkove", "Nástup Habsburků spadá do doby renesance.", "chronologie"),
  e("dejepis/rakousko-uhersko", "dejepis/prvni-svetova-valka", "První světová válka vznikla v prostředí Rakouska-Uherska.", "chronologie"),
  e("dejepis/narodni-obrozeni", "dejepis/rakousko-uhersko", "Obrozenecké hnutí probíhalo v habsburské monarchii.", "chronologie"),
  e("dejepis/cas-a-kalendar", "dejepis/rodina-a-svatky", "Svátky se řadí do kalendářního roku."),
];
