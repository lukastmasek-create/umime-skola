// Only course prompts, never learner-authored sets. Rewrite the instruction,
// not the text under assessment: CZECH exercises often contain intentional errors.
const tasks = new Map([
  ["Co nejlépe dokládá Filipův zájem o ledňáčka?", "Podle čeho poznáš, že Filipa ledňáček zaujal?"],
  ["Které shrnutí zachovává příčinu i následek?", "Která věta vystihuje, co Filipa zaujalo a co proto udělal?"],
  ["Proč Filip knihu vyhledal?", "Proč si Filip půjčil knihu o ptácích?"],
  ["Jakou značku chtěl Matěj původně sledovat?", "Kterou značku chtěl Matěj původně sledovat?"],
  ["Co použil k nalezení náhradní trasy?", "Co Matěj použil, aby našel jinou cestu?"],
  ["Co lze odvodit z Matějova rozhodnutí?", "Čemu dal Matěj přednost, když se rozhodoval, kudy půjde?"],
  ["Co dělala u obou květináčů stejně?", "Co dělala Nela s oběma květináči stejně?"],
  ["Co se mezi květináči lišilo?", "Co se u obou květináčů lišilo?"],
  ["Který další údaj je potřebný k porovnání růstu rostlin?", "Co bychom ještě potřebovali vědět, abychom mohli porovnat růst obou fazolí?"],
  ["Které tvrzení překračuje informace v ukázce?", "Co se z ukázky nedozvíš?"],
  ["Který den se výměna koná?", "Který den se koná výměna knih?"],
  ["Kde se akce uskuteční?", "Kde se budou vyměňovat knihy?"],
  ["Jak se čtenář může do výměny zapojit?", "Jak se můžeš zapojit do výměny knih?"],
  ["Co by bylo potřeba doplnit pro čtenáře s poškozenou knihou?", "Co v článku chybí, pokud chceš přinést poškozenou knihu?"],
  ["Jak Eliška obvykle komunikuje?", "Jak se Eliška obvykle dorozumívá s ostatními?"],
  ["V čem se zkušenosti liší?", "V čem se liší psaní dopisů od posílání zpráv telefonem?"],
  ["Na čem se postavy shodly?", "Na čem se Eliška s babičkou shodly?"],
  ["Jak sousedé vyřešili rozpor?", "Jak se sousedé nakonec dohodli?"],
  ["Která hlavní myšlenka je nejlépe doložena?", "Co nám příběh o hrušni ukazuje?"],
  ["Kterou informaci text neposkytuje?", "Co se o poškozeném atlasu z příběhu nedozvíš?"],
  ["Proč lze snímek využít na výstavě o minulosti města?", "Proč se Davidova fotografie hodí na výstavu o historii města?"],
  ["Na koho se David obrátil s žádostí o další informace?", "Na koho se David obrátil o pomoc?"],
  ["Které tvrzení je doložené přímo textem?", "Co se v příběhu o fotografii přímo píše?"],
  ["Jak skončil popsaný vývoj skóre?", "Jak se do konce ukázky změnilo skóre?"],
  ["Co trenér ocenil i při změně skóre?", "Co trenér na chování hráčů ocenil?"],
  ["Který závěr je nejlépe podložený?", "Co se z příběhu o turnaji můžeme naučit?"],
  ["Proč Marie zvolila první?", "Proč si Marie vybrala prvního průvodce?"],
  ["Jaké obecné pravidlo Mariina volba ilustruje?", "Co nám Mariin příklad napovídá o výběru knih?"],
  ["Co popsal jako první?", "Co Adam ve zprávě popsal jako první?"],
  ["Která úprava zprávu nejlépe doplní bez změny dosavadního významu?", "Jak má Adam zprávu doplnit, aby se nezměnil její smysl?"],
  ["Co si má připravit?", "Co si má Sára podle návodu připravit?"],
  ["Který tvar má narýsovat?", "Jaký tvar má Sára narýsovat?"],
  ["Co má udělat po narýsování čtverce?", "Co má Sára udělat, až narýsuje čtverec?"],
  ["Které slovo uvádí poslední krok?", "Kterým slovem začíná poslední pokyn v návodu?"],
  ["Proč záleží na pořadí postupu?", "Proč musí Sára dodržet pořadí kroků v návodu?"],
  ["Kterou vlastnost nejlépe dokládá její jednání?", "Jakou vlastnost projevila Hana tím, co udělala s taškou?"],
  ["Která příprava nejlépe odpovídá oznámení?", "Jak se podle oznámení připravíš na čtenářskou dílnu?"],
  ["Kterou informaci by bylo užitečné doplnit pro žáka, který neví, kam přijít?", "Co v oznámení chybí, aby všichni věděli, kam přijít?"],
  ["Co dělal na první schůzce?", "Co dělal Jakub na první schůzce?"],
  ["Jak se jeho názor změnil?", "Jak se změnil Jakubův názor na klub?"],
  ["Která událost je dějovým zlomem?", "Kdy se Jakubův názor na klub začal měnit?"],
  ["Které poselství je nejlépe podpořené dějem?", "Jaké ponaučení si můžeš vzít z Jakubova příběhu?"],
  ["Který doplněk by nejlépe podpořil doporučení opravit kohoutek?", "Co by čtenářům nejlépe ukázalo, proč se vyplatí opravit kapající kohoutek?"],
  ["Která dvojice ukazuje počáteční situaci a konečný výsledek v tomto pořadí?", "Jak příběh začíná a jak končí? Vyber správnou dvojici."],
  ["Které místo nebo prostředí se výslovně uvádí na začátku?", "Kde se odehrává začátek příběhu?"],
  ["Která okolnost vedla k dalšímu jednání postav?", "Jaký problém musely postavy vyřešit?"],
  ["Komu patří vypravěčské „já“ v tomto zápisu?", "Kdo napsal tento zápis do deníku?"],
  ["Která osnova řadí děj od začátku do konce?", "V jakém pořadí se události odehrály?"],
  ["Čím příběh končí? Vyber poslední bod osnovy.", "Co se stalo na konci příběhu?"],
  ["Co se stalo hned před koncem? Vyber druhý krok ze tří.", "Co se v příběhu stalo jako druhé?"],
  ["Co zpočátku působilo potíže?", "Co se na začátku příběhu nedařilo?"],
  ["Co je následek učení?", "Jaký výsledek mělo Karlovo učení?"],
  ["Co z toho poznáš o světle venku?", "Co podle věty víš o tom, jak je venku?"],
]);

// Preserve the full excerpt. Reading questions belong before a long passage,
// so readers know what to look for as soon as the question opens.
function reading(prompt) {
  const match = /^(?:Přečti si ukázku: |Text: |Text říká: |Z deníku: )?(„.+?“) (?:Otázka: )?((?:K|Č|P|N|V|C|O|J|A|Z|S|D).+[?.])$/u.exec(prompt)
    ?? /^(1\. odstavec: .+?) (O čem je (?:první|druhý|třetí) odstavec\? Vyber jeho nadpis\.)$/u.exec(prompt)
    ?? /^(Jmenuji se .+?\.) ((?:Která |Které |Který |Kdo |Co |Čím ).+[?.])$/u.exec(prompt);
  if (!match) return prompt;
  const [, passage, task] = match;
  const question = tasks.get(task) ?? task
    .replace(/^O čem je (první|druhý|třetí) odstavec\? Vyber jeho nadpis\.$/, "Který nadpis se hodí pro $1 odstavec?")
    .replace(/^Která postava udělala toto: „(.+)“\?$/, (_, action) => {
      // The quoted verb agreed with a named character, not the pronoun „kdo“.
      const phrase = action
        .replace(/^našla /, "našel ")
        .replace("ho našel pod židlí", "našel pod židlí dílek skládačky")
        .replace("ji našla na polici", "našel knihu na polici")
        .replace("ji našla v botě", "našel rukavici v botě")
        .replace("požádala o jeho přivezení z jiné pobočky", "požádal o přivezení knihy z jiné pobočky")
        .replace("domluvil pro naši třídu", "domluvil pro třídu")
        .replace("připomněl, že máme s sebou míč", "připomněl ostatním, že mají s sebou míč")
        .replace("zavolal do pokladny, kde jsme si kupovali lístky", "zavolal do pokladny na hradě")
        .replace(/(^| )([\p{L}]+l)a(?= |,|$)/u, "$1$2");
      return `Kdo ${phrase}?`;
    });
  const excerpt = passage.startsWith("Jmenuji se ") ? `„${passage}“` : passage;
  return `${question}\n\n${excerpt}`;
}

// Prompts in these families begin with a fixed instruction, followed by
// examples. Match the complete instruction, not fragments inside quotations.
const instructions = new Map([
  ["Přiřaď ve stejném pořadí:", "Vyber odpovědi podle čísel nápověd:"],
  ["Vyber ve stejném pořadí:", "Která dvojice se hodí k těmto nápovědám?"],
  ["Která dvojice odpovídá nápovědám v uvedeném pořadí?", "Vyber dvojici podle pořadí nápověd:"],
  ["Která trojice odpovídá nápovědám v uvedeném pořadí?", "Která trojice se hodí k těmto nápovědám?"],
  ["Vyber podle nápovědy:", "Koho nebo co hledáme? Nápověda:"],
  ["Přiřaď po řadě podle popisů:", "Najdi ke každé nápovědě správnou odpověď:"],
  ["Která trojice odpovídá pořadí popisů?", "Vyber trojici podle pořadí nápověd:"],
  ["Vyber odpovídající jméno nebo pojem:", "Poznáš, o koho nebo o co jde? Nápověda:"],
  ["Přiřaď v pořadí podle popisů:", "Vyber správné odpovědi podle čísel nápověd:"],
  ["Přiřaď popisy ve stejném pořadí:", "Vyber ke každé položce správné vysvětlení:"],
  ["Přiřaď pojmy v uvedeném pořadí:", "Jak se říká tomu, co popisují jednotlivé nápovědy?"],
  ["Přiřaď jména a pojmy z četby ve stejném pořadí:", "Kdo nebo co z četby se skrývá za každou nápovědou?"],
  ["Ke kterému jménu, názvu nebo pojmu patří popis?", "Kdo nebo co to je? Nápověda:"],
  ["Vyber slova ve stejném pořadí:", "Najdi ke každé nápovědě správné slovo:"],
  ["Vyber dvojici v pořadí:", "Poznáš obě odpovědi podle nápověd?"],
  ["Vyber po řadě:", "Co se hodí ke každé nápovědě? Postupuj podle čísel:"],
  ["Urči podle nápovědy z četby:", "Koho nebo co z četby poznáš podle nápovědy?"],
  ["Který pojem vystihuje ukázku nebo popis?", "Jak se tomu říká?"],
  ["Doplň názvy ve stejném pořadí:", "Vyber pro každý příklad správný název:"],
  ["Seřaď tři názvy podle vodítek:", "Které tři názvy doplníš podle pořadí nápověd?"],
  ["Které slovo patří k popisu?", "Které slovo hledáme? Nápověda:"],
  ["Přiřaď po řadě dva pojmy:", "Najdi dvě slova podle nápověd:"],
  ["Co patří k popisům?", "Co se hodí k první a co ke druhé nápovědě?"],
  ["Najdi tři pojmy v uvedeném pořadí:", "Která tři slova patří k těmto nápovědám?"],
  ["Vyber pojmy ve stejném pořadí:", "Vyber slova podle pořadí nápověd:"],
  ["Přiřaď po řadě názvy k popisům:", "Který název patří k první a který ke druhé nápovědě?"],
  ["Které tři názvy patří po řadě k popisům?", "Vyber tři názvy podle pořadí nápověd:"],
  ["Vyber správný pojem.", "Jak se tomu říká? Nápověda:"],
  ["Vyber správné jméno, místo nebo pojem:", "Koho nebo co máš poznat podle této nápovědy?"],
  ["Který pojem se hodí?", "Jak se tomu říká? Nápověda:"],
  ["Co popisujeme?", "Co poznáš podle nápovědy?"],
  ["Ke třem titulům doplň jména ve správném pořadí:", "Kdo napsal první, druhé a třetí dílo?"],

  ["Doplň správně napsaná slova v tomto pořadí:", "Vyber správně napsaná slova. Postupuj zleva doprava:"],
  ["Která písmena patří na prázdná místa v tomto pořadí?", "Která písmena doplníš zleva doprava?"],
  ["Přiřaď k zadáním nejvýstižnější pojmy v uvedeném pořadí:", "Urči u každého příkladu slohový útvar nebo styl:"],
  ["Který pojem nejlépe odpovídá tomuto zadání?", "O který slohový útvar nebo styl jde?"],
  ["Přiřaď výrazy k popisům ve stejném pořadí:", "Vyber ke každé nápovědě správné slovo:"],
  ["Který výraz z nabídky nejlépe odpovídá tomuto popisu?", "Které slovo hledáme? Nápověda:"],
  ["Doplň mezery v uvedeném pořadí:", "Doplň chybějící písmena zleva doprava:"],
  ["Urči druh vedlejší věty. Dodrž pořadí příkladů:", "Urči druh vedlejší věty v každém souvětí:"],
  ["Jaká písmena patří do závorek?", "Velké, nebo malé písmeno? Postupuj zleva doprava:"],
  ["Rozhodni o počátečních písmenech v závorkách zleva doprava:", "Kde napíšeš velké a kde malé písmeno? Postupuj zleva doprava:"],
  ["Urči postupně:", "Vyřeš postupně tyto úkoly se slovesy:"],
  ["Vyber v uvedeném pořadí:", "Vyber správnou odpověď pro každé sloveso:"],
  ["Vyber názvy v pořadí zadání:", "Jak označíš slova v jednotlivých příkladech?"],
  ["Přiřaď co nejpřesnější školní termíny k popisům v daném pořadí:", "Jakou podobu češtiny poznáš v každém příkladu?"],
  ["Který termín je ve školním členění nejpřesnější?", "O jakou podobu češtiny jde? Nápověda:"],
  ["Urči vzory podstatných jmen podle českého školního třídění. Zachovej pořadí:", "Podle kterých vzorů se skloňují tato podstatná jména?"],
  ["Doplň písmena v pořadí mezer:", "Která písmena v jednotlivých větách chybějí?"],
  ["Urči typ souvětí a poměr hlavních vět nebo druh vedlejší věty. Dodrž pořadí příkladů:", "U každého souvětí urči jeho typ a podle něj i poměr hlavních vět nebo druh vedlejší věty:"],
  ["Kolik čárek chybí v každém příkladu?", "Kolik čárek doplníš do jednotlivých vět?"],
  ["Doplň mezery v pořadí slov:", "Co doplníš do každého slova? Postupuj zleva doprava:"],
  ["Které označení a význam odpovídají slovu v závorce?", "Jaký slovní druh je v závorce a co v této větě vyjadřuje?"],
  ["Která trojice pojmů odpovídá ukázkám po řadě?", "Vyber správné názvy pro všechny tři příklady:"],
  ["Přiřaď pojmy po řadě:", "Vyber správné názvy pro oba příklady:"],
  ["Vyber odpovídající popisy ve stejném pořadí:", "Vyber ke každému příkladu správné vysvětlení:"],
  ["Změň první slovo v každém spojení na opačné. Dodrž pořadí:", "Nahraď první slovo v každém spojení slovem opačného významu:"],
  ["Který společný vzor mají tato dvě slova?", "Podle kterého vzoru se skloňují obě slova?"],
  ["Urči po řadě čísla slovních druhů slov v závorkách (školní pořadí 1 až 10):", "Urči slovní druh každého slova v závorkách. Použij čísla od 1 do 10:"],
  ["Urči po řadě čísla slovních druhů slov v závorkách (7 až 10):", "Urči slovní druh každého slova v závorkách. Použij čísla od 7 do 10:"],
  ["Urči nejvýstižnější pojmy v pořadí uvedených popisů:", "Vyber odpovědi podle pořadí nápověd z dějin češtiny:"],
  ["Který pojem z nabídky nejpřesněji odpovídá tomuto popisu?", "Co z dějin češtiny poznáš podle této nápovědy?"],
  ["Urči vzory ve stejném pořadí. Pomůže ti 2. pád:", "Podle kterých vzorů se tato slova skloňují? Pomůže ti 2. pád:"],
  ["Doplň tvary podstatných jmen v množném čísle ve stejném pořadí:", "Do každé věty doplň podstatné jméno v množném čísle:"],
  ["Doplň příčestí ve správných tvarech v pořadí vět:", "Do každé věty doplň správný tvar příčestí:"],
  ["Doplň začátky slov ve stejném pořadí podle významu:", "Jak začínají tato slova? Řiď se významem v závorce:"],
  ["Doplň přídavná jména v prvním pádě podle slova v závorce:", "Doplň přídavná jména ze závorek ve správném tvaru 1. pádu:"],
  ["Pojmenuj znaménka podle nápovědy v hranatých závorkách. Dodrž pořadí:", "Jak se jmenují tato znaménka? Napoví ti text v hranatých závorkách:"],
  ["Doplň chybějící znaménka ve stejném pořadí:", "Které znaménko doplníš do každé věty?"],
  ["Vyber název podle popisu:", "Jak se říká takovým slovům?"],
  ["Přiřaď po řadě správná spojení:", "Vyber pro každou situaci vhodné slovní spojení:"],
  ["Které obraty vystihují obě situace ve stejném pořadí?", "Který obrat vystihuje první situaci a který druhou?"],
  ["Vyber odpovídající trojici obratů ve stejném pořadí:", "Vyber pro každou ze tří situací vhodný obrat:"],
  ["Vyber pojem s vysvětlením podle ukázky:", "Vyber správný název i s vysvětlením:"],
  ["Vyber tvary v tomto pořadí:", "U každého slova vyber požadovaný tvar:"],
  ["Urči významový poměr hlavních vět. Dodrž pořadí příkladů:", "Jaký je v každém souvětí významový poměr mezi hlavními větami?"],
  ["Vyber odpovídající pojem:", "Jak se tomu říká?"],
  ["Který zápis doplní větu bez pravopisné chyby?", "Jak správně napíšeš neúplné slovo v této větě?"],
  ["Doplň slova v pořadí mezer:", "Jak správně napíšeš neúplná slova v jednotlivých větách?"],
  ["Urči po řadě významy slov v závorkách:", "Co v každé větě znamená slovo v závorce?"],
  ["Přiřaď po řadě:", "Vyber pro každý příklad správnou odpověď:"],
  ["Urči druhy zájmen v závorkách ve stejném pořadí:", "Urči druh každého zájmena v závorkách:"],
  ["Vyber ve stejném pořadí opaky prvních slov:", "Najdi opak prvního slova v každém spojení:"],
  ["Co se hodí k oběma příkladům ve stejném pořadí?", "Co se hodí k prvnímu příkladu a co ke druhému?"],
  ["Vyber odpovídající trojici ve stejném pořadí:", "Vyber odpovědi pro všechny tři příklady:"],
  ["Rozliš neohebné slovní druhy. Přiřaď je ke slovům v závorkách po řadě:", "Urči u každého slova v závorkách, o který neohebný slovní druh jde:"],
  ["Přiřaď pojmy po řadě. Všímej si významu i podoby slov:", "Jak tato slova pojmenuješ podle jejich významu nebo podoby?"],
  ["Zařaď slova v závorkách podle slovních druhů zleva doprava:", "Urči slovní druh slov v závorkách. Postupuj zleva doprava:"],
  ["Urči slovní druhy výrazů v závorkách podle kontextu v daném pořadí:", "Který slovní druh je v každé větě v závorce? Řiď se významem věty."],
  ["Vyber druh řeči nebo název označené části. Dodrž pořadí:", "U každého příkladu urči druh řeči nebo pojmenuj označenou část:"],
  ["Jakou úlohu mají části v závorkách?", "K čemu slouží vyznačené části slov?"],
  ["Pojmenuj větné členy v závorkách po řadě:", "Urči v každé větě větný člen v závorce:"],
  ["Urči po řadě druhy zájmen či číslovek v závorkách:", "Jakého druhu je každé zájmeno nebo číslovka v závorkách?"],
  ["Přiřaď k výrazům v závorkách postupně názvy větných členů:", "Které větné členy jsou v závorkách?"],
  ["Pojmenuj po řadě části slov v závorkách:", "Jak se jmenují části slov v závorkách?"],
  ["Urči postupně zvýrazněné větné členy v závorkách:", "Který větný člen je v každé větě v závorce?"],
  ["Zařaď písmena v uvedeném pořadí:", "Která písmena označují samohlásky a která souhlásky?"],
  ["Urči ve stejném pořadí hlavní funkce výrazů v závorkách:", "K čemu slouží každý z výrazů v závorkách?"],
  ["Zařaď postupně tři části slov označené závorkami:", "Jak se jmenují všechny tři vyznačené části slov?"],
  ["Vyber názvy obou skupin v pořadí:", "Jak se jmenuje první skupina a jak druhá?"],
  ["Urči postupně druhy přídavných jmen:", "Urči druh každého přídavného jména:"],
  ["Pojmenuj vyznačená znaménka. Dodrž pořadí:", "Jak se jmenují vyznačená znaménka?"],
  ["Kterým začátkem vznikne slovo s uvedeným významem?", "Co doplníš na začátek slova, aby mělo význam uvedený v závorce?"],
  ["Urči pojmy po řadě. Všímej si významů i skupin slov:", "Jak pojmenuješ jednotlivé skupiny slov podle jejich významu?"],
  ["Zařaď po řadě druhé slovo z každé dvojice:", "Urči, jakého druhu je druhé slovo v každé dvojici:"],
  ["Co vyjadřují druhá slova dvojic?", "Co vyjadřuje druhé slovo v každé dvojici?"],
  ["Urči po řadě, jak se oproti základnímu slovu změnil výraz za šipkou:", "Porovnej slova v každé dvojici. Jak se změnilo slovo za šipkou?"],
  ["Co postupně vyjadřují slova v závorkách?", "Co vyjadřuje každé slovo v závorce?"],
  ["Jakou úlohu mají postupně zájmena v závorkách?", "Jakou úlohu má každé zájmeno v závorkách?"],
  ["Rozliš neohebné slovní druhy. Jaký slovní druh má slovo v závorce?", "Ke kterému neohebnému slovnímu druhu patří slovo v závorce?"],
  ["Urči slovní druhy slov v závorkách po řadě:", "Ke kterým slovním druhům patří slova v závorkách?"],
  ["Přiřaď po řadě tři slovní druhy ke slovům v závorkách:", "Urči slovní druh u všech tří slov v závorkách:"],
  ["Zařaď slovo v závorce podle jeho slovního druhu:", "Ke kterému slovnímu druhu patří slovo v závorce?"],
  ["Vyber podle ukázky:", "Jak se tomu říká? Příklad:"],
  ["Najdi oba pojmy po řadě:", "Které názvy se hodí k prvnímu a druhému příkladu?"],
  ["Jak půjdou pojmy za sebou?", "Vyber správný název pro každý příklad:"],
  ["Vyber tři pojmy po řadě:", "Jak pojmenuješ tyto tři příklady?"],
  ["Urči postupně slovní druhy slov v závorkách:", "Urči slovní druh každého slova v závorkách:"],
  ["Která trojice uvádí slovní druhy slov v závorkách po řadě?", "Vyber slovní druhy všech tří slov v závorkách:"],
  ["Vyber slova v pořadí, v jakém patří do vět:", "Doplň do každé věty správně napsané slovo:"],
  ["Co označují slova po řadě?", "Co označuje každé z těchto slov?"],
  ["Urči postupně vzory přídavných jmen:", "Podle kterého vzoru se skloňuje každé z těchto přídavných jmen?"],
  ["Doplň po řadě ten, ta nebo to:", "Ke každému slovu doplň „ten“, „ta“ nebo „to“:"],
  ["Spočítej slabiky v každém slově zvlášť. Dodrž pořadí:", "Kolik slabik má každé z těchto slov?"],
  ["Které popisy v daném pořadí vystihují části vět v závorkách?", "Co vyjadřují části vět v závorkách?"],
]);

const readingCourses = new Set(["cj-cteni-porozumeni", "cjp-cteni-s-porozumenim", "cj-c-tenari-a-knihy"]);

function revisePrompt(prompt, slug) {
  if (readingCourses.has(slug)) return reading(prompt);
  if (prompt.startsWith("Správné čárky: vyber správný zápis. Původní slova bez čárek: ")) {
    return prompt.replace("Správné čárky: vyber správný zápis. Původní slova bez čárek: ", "Ve které možnosti jsou čárky napsané správně? ");
  }
  if (slug === "cjp-autori-a-dila") {
    if (prompt.startsWith("Které dílo napsal autor: ")) return prompt.replace("napsal autor: ", "napsal ");
    if (prompt.startsWith("Které dílo napsala autorka: ")) return prompt.replace("napsala autorka: ", "napsala ");
  }
  if (slug.startsWith("lit-")) {
    const direct = prompt
      .replace(/^Vyber podle nápovědy: autor (.+)\.$/, "Kdo je autorem $1?")
      .replace(/^Co odpovídá popisu „(.+)“\?$/, "Koho nebo co poznáš podle této nápovědy? „$1“")
      .replace(/^Co se skrývá pod nápovědou „(.+)“\?$/, "Poznáš, o koho nebo o co jde? „$1“")
      .replace(/^Které vysvětlení vystihuje heslo „(.+)“\?$/, "Co se hodí k nadpisu „$1“?")
      .replace(/^Které vodítko odpovídá heslu „(.+)“\?$/, "Která nápověda tě dovede k odpovědi „$1“?")
      .replace(/^Který popis patří na kartu „(.+)“\?$/, "Na kartě čteš „$1“. Co patří na druhou stranu?")
      .replace(/^Který popis patří k heslu „(.+)“\?$/, "Co doplníš na kartičku s nadpisem „$1“?")
      .replace(/^Co platí pro heslo „(.+)“\?$/, "Na kartičce je napsáno „$1“. Která věta k ní patří?")
      .replace(/^Které z těchto vodítek nejlépe vystihuje heslo „(.+)“\?$/, "Která nápověda se nejlépe hodí k odpovědi „$1“?")
      .replace(/^Který pojem odpovídá popisu „(.+)“\?$/, "Co poznáš podle této nápovědy? „$1“")
      .replace(/^Karty mají nadpisy (.+)\. Které dva popisy k nim patří v tomto pořadí\?$/, "Co patří na první a co na druhou kartu? Nadpisy jsou $1.");
    if (direct !== prompt) return direct;
  }
  if (slug === "cj-p-prislovi" || slug === "cj-prirovnani-prislovi") {
    if (prompt.startsWith("Co nejlépe odpovídá popisu „")) {
      return prompt.replace(/^Co nejlépe odpovídá popisu „(.+)“\?$/, "Které rčení nebo přísloví vyjadřuje tuto myšlenku? „$1“");
    }
  }

  const prefix = /^(.{1,110}?\. (?:Dodrž pořadí příkladů|Dodrž pořadí|Zachovej pořadí|Pomůže ti 2\. pád|Přiřaď je ke slovům v závorkách po řadě|Všímej si významu i podoby slov|Všímej si významů i skupin slov|Jaký slovní druh má slovo v závorce)[:?]|[^:?.!]{1,125}[?:.]) /.exec(prompt)?.[1];
  const instruction = instructions.get(prefix);
  if (!instruction) return prompt;
  let examples = prompt.slice(prefix.length + 1)
    .replace(/^(?:Čti zleva:|Dodrž pořadí[:.]|Odpověz v uvedeném pořadí:) /, "");
  if (prefix === "Urči postupně:" || prefix === "Vyber v uvedeném pořadí:") {
    examples = examples.replaceAll("rod (rozliš i podobu trpného)", "slovesný rod (u trpného urči i jeho podobu)");
  }
  if (slug === "cj-tvrde-mekke") {
    examples = examples.replace(". U souhlásky urči, do které skupiny patří.", ". U každé souhlásky urči, zda je tvrdá, měkká, nebo obojetná.");
  }
  // A slash here separates examples, not words within a single example.
  if (examples.includes(" / ")) {
    examples = examples.split(" / ").map((part, i) => `${i + 1}. ${part}`).join("  ");
  }
  return `${instruction} ${examples}`;
}

function polishCzech(row, slug) {
  if (!/^(?:cjp?|lit)-/.test(slug) || typeof row.prompt !== "string") return row;
  const prompt = revisePrompt(row.prompt, slug);
  return prompt === row.prompt ? row : { ...row, prompt };
}

module.exports = { polishCzech };

