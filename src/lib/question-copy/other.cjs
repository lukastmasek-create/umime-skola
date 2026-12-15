// Only rewrite known course exercises. In particular, keep the blanks, examples,
// order of clues and language of the expected answer; do not infer it from an option.
const languages = {
  aj: ["anglicky", "angličtiny", "anglický", "v angličtině"],
  nj: ["německy", "němčiny", "německý", "v němčině"],
  rj: ["rusky", "ruštiny", "ruský", "v ruštině"],
  fr: ["francouzsky", "francouzštiny", "francouzský", "ve francouzštině"],
  es: ["španělsky", "španělštiny", "španělský", "ve španělštině"],
};

// Different exercises for a single word can coexist in a course. Keep a distinct
// formulation for each source form; a foreign expression can be several words.
function vocabulary(prompt, [how, language, adjective, where]) {
  const match = prompt.match(/^([^„]+)„([^„“]+)“(.*)$/u);
  if (match) {
    const [, before, text, after] = match;
    if (before === "Jak se řekne " && after === "?" && text.endsWith("?")) return `Přelož otázku do ${language}: „${text}“`;
    const phrase = /^'[^']+'$/u.test(text) ? "‚" + text.slice(1, -1) + "‘" : "„" + text + "“";
    switch (before + "…" + after) {
      case "Jak se řekne …?": return `Jak řekneš ${how} ${phrase}?`;
      case "Přelož do cizího jazyka: …": return `Jak přeložíš ${phrase} do ${language}?`;
      case "Do cizího jazyka přelož: …": return `Vyber překlad do ${language}: ${phrase}.`;
      case "Který výraz je překladem …?": return `Jaký ${adjective} překlad zvolíš pro ${phrase}?`;
      case "Jak zní překlad …?": return `Jak zní ${phrase} ${how}?`;
      case "Jak se vyjádří … v cizím jazyce?": return `Jak se dá ${how} říct ${phrase}?`;
      case "Který výraz znamená …?": return `Který ${adjective} výraz znamená ${phrase}?`;
      case "Které slovo znamená …?": return `Co ${where} znamená totéž co ${phrase}?`;
      case "Vyber správný cizí výraz pro ….": return `Jaký ${adjective} výraz použiješ pro ${phrase}?`;
      case "Vyber překlad, který sedí: …": return `Která možnost je správným překladem ${phrase} do ${language}?`;
      case "Najdi překlad k ….": return `Najdi ${adjective} překlad pro ${phrase}.`;
      case "Které slovo odpovídá českému …?": return `Jak se dá ${phrase} přeložit do ${language}?`;
      case "Který výraz odpovídá českému …?": return `Který ${adjective} výraz má stejný význam jako ${phrase}?`;
      case "Správný překlad … je…": return `Jaký je správný překlad ${phrase} do ${language}?`;
      case "Přelož slovo ….": return `Přelož ${phrase} do ${language}.`;
      case "Vyber správný překlad slova ….": return `Vyber správný ${adjective} překlad: ${phrase}.`;
      case "Na kartičce je …. Který český výraz k ní patří?": return `Jak přeložíš ${phrase} do češtiny?`;
      case `Na kartičce je …. Jak totéž řekneš ${how}?`: return `Co napíšeš ${how} na druhou stranu kartičky s nápisem ${phrase}?`;
    }
  }
  // Old reverse vocabulary templates did not delimit the foreign word. Protect
  // already-quoted sentences and don't apply the reverse rules to free text.
  if (!prompt.includes("„")) {
    for (const [pattern, replacement] of toCzech) {
      if (pattern.test(prompt)) return prompt.replace(pattern, replacement);
    }
  }
  return prompt;
}

const toCzech = [
  [/^Přelož do češtiny: ([^"„“]+)$/u, "Přelož do češtiny: „$1“."],
  [/^Přelož výraz ([^"„“]+)\.$/u, "Jak se dá „$1“ přeložit do češtiny?"],
  [/^Vyber správný překlad výrazu ([^"„“]+)\.$/u, "Který český překlad výrazu „$1“ je správný?"],
  [/^Jaký je český význam výrazu ([^"„“]+)\?$/u, "Co v češtině znamená „$1“?"],
  [/^Co znamená "([^"]+\?)"\??$/u, "Přelož otázku do češtiny: „$1“"],
  [/^Co znamená "([^"]+)"\?$/u, "Co v češtině znamená výraz „$1“?"],
  [/^Co znamená '([^']+)'\?$/u, "Jak rozumíš výrazu „$1“?"],
  [/^Co znamená anglické slovo "([^"]+)"\?$/u, "Co znamená anglické slovo „$1“?"],
  [/^Co znamená ([\p{L}-]+)\?$/u, "Jaký je český význam slova „$1“?"],
  [/^Co znamená ((?:der|die|das|sich) [a-zA-ZäöüÄÖÜß -]+)\?$/u, "Co česky znamená výraz „$1“?"],
  [/^Co znamená ([А-Яа-яЁё ,—-]+)\?$/u, "Co znamená ruský výraz „$1“?"],
  [/^Do češtiny přelož: (.+)$/u, "Jak přeložíš do češtiny „$1“?"],
  [/^Jak zní český překlad (.+)\?$/u, "Jak zní „$1“ česky?"],
  [/^Jaký český výraz odpovídá (.+)\?$/u, "Jaký český výraz znamená totéž co „$1“?"],
  [/^Vyber správný český výraz pro (.+)\.$/u, "Jak česky řekneš „$1“?"],
  [/^Co znamená (.+) v češtině\?$/u, "Co znamená „$1“ v češtině?"],
  [/^Najdi český ekvivalent: (.+)$/u, "Vyber český překlad: „$1“."],
  [/^Najdi překlad k (.+)\.$/u, "Najdi český překlad pro „$1“."],
  [/^Správný překlad (.+) je…$/u, "Jaký je správný český překlad „$1“?"],
  [/^Vyber překlad, který sedí: (.+)$/u, "Který český překlad pro „$1“ je správný?"],
  [/^Který český výraz je překladem (.+)\?$/u, "Který český výraz má stejný význam jako „$1“?"],
  [/^Přelož slovo (.+)\.$/u, "Přelož „$1“ do češtiny."],
  [/^Vyber správný překlad slova (.+)\.$/u, "Vyber správný překlad do češtiny: „$1“."],
  [/^Jaký je český význam slova (.+)\?$/u, "Jak se česky řekne „$1“?"],
];

// The same singular template was used for one blank and several numbered tasks.
// Keep the original numbered sentences and their hints intact.
const gapTasks = new Map([
  ["Doplň běžný tvar podle typu podmínkové věty v závorce", "Doplň sloveso podle typu podmínkové věty"],
  ["Doplň modální sloveso podle zamýšleného významu", "Doplň modální sloveso podle nápovědy v závorce"],
  ["Doplň trpný rod v uvedeném čase", "Doplň chybějící část trpného rodu v zadaném čase"],
  ["Doplň výraz odpovídající významu v závorce", "Doplň výraz podle nápovědy v závorce"],
  ["Doplň běžný výraz podle uvedeného významu", "Doplň výraz podle významu v závorce"],
  ["Doplň vhodný tvar podle vazby a významu", "Doplň správný tvar slovesa ze závorky"],
  ["Doplň tvar odpovídající významu přání nebo lítosti", "Doplň větu tak, aby vyjadřovala přání nebo lítost"],
  ["Doplň chybějící slovo podle údaje v závorce", "Doplň chybějící slovo podle nápovědy v závorce"],
  ["Doplň zájmeno nebo přítomný tvar be podle závorky", "Podle nápovědy doplň zájmeno nebo přítomný tvar slovesa be"],
  ["Doplň vazbu be going to s přítomným tvarem be", "Doplň, co chybí ve vazbě be going to. Použij přítomný čas"],
  ["Doplň vazbu there is / there are v přítomnosti podle zadání", "Doplň správný tvar vazby there is nebo there are v přítomném čase"],
  ["Doplň nepřímou řeč s posunem času podle původního anglického tvaru", "Převeď sloveso v závorce do nepřímé řeči. Nezapomeň na posun času"],
  ["Doplň přítomný čas prostý (present simple)", "Doplň sloveso v přítomném čase prostém (present simple)"],
  ["Doplň přítomný čas průběhový (present continuous)", "Doplň sloveso v přítomném čase průběhovém (present continuous)"],
  ["Doplň minulý čas průběhový (past continuous)", "Doplň sloveso v minulém čase průběhovém (past continuous)"],
]);

function foreign(prompt, language) {
  const task = prompt.match(/^(.+?)( ve stejném pořadí)?\. ((?:1\. )?„.+)$/u);
  if (task) {
    const instruction = gapTasks.get(task[1]);
    if (instruction) {
      const action = task[2] ? instruction
        .replace(/^Doplň větu tak, aby vyjadřovala /u, "Doplň postupně věty tak, aby vyjadřovaly ")
        .replace(/^Doplň (?!postupně )/u, "Do každé věty doplň ")
        .replace(/^Doplň, co chybí/u, "V každé větě doplň, co chybí")
        .replace(/^Podle nápovědy doplň /u, "Podle nápovědy doplň do každé věty ")
        .replace(/^Převeď sloveso v závorce /u, "Převeď postupně slovesa v závorkách ")
        : instruction;
      return `${action}. ${task[3]}`;
    }
  }
  return vocabulary(prompt, language)
    .replace(/Kterému anglickému slovu odpovídá tento popis\?$/u, "O jaký jev jde? Vyber jeho anglický název.")
    .replace(/^Přečti (německy|rusky) čísla ve stejném pořadí: (.+)\.$/u, "Jak řekneš $1 tato čísla? Dodrž pořadí: $2.")
    .replace(/^Přečti (německy|rusky) obě čísla v uvedeném pořadí: (.+)\.$/u, "Jak se $1 čtou tato dvě čísla? Zachovej pořadí: $2.")
    .replace(/^Přečti dvojici a zapiš ji číslicemi: (.+)\.$/u, "Zapiš obě čísla pomocí číslic ve stejném pořadí: $1.")
    .replace(/^Který popis patří k francouzskému výrazu „(.+)“\?$/u, "Co ve francouzském průvodci označuje „$1“?")
    .replace(/^Který popis patří v průvodci k heslu „(.+)“\?$/u, "Co se v průvodci dočteš pod nadpisem „$1“?")
    .replace(/^Na kartičce je (francouzsky|španělsky) „(.+)“\. Ke kterému heslu popisek patří\?$/u, "Na kartičce je $1 napsáno: „$2“. O čem je řeč?")
    .replace(/^Přiřaď k heslu „(.+)“ správný (francouzský|španělský) popisek\.$/u, "Který $2 text vystihuje „$1“?")
    .replace(/^Množné číslo od ([a-z]+) je…$/u, "Jaký tvar má slovo „$1“ v množném čísle?")
    .replace(/^Množné číslo „([^“]+)“ je…$/u, "Jak zní „$1“ v množném čísle?")
    .replace(/^Zkrácený tvar ([a-zA-Z ]+) je…$/u, "Jak zkrátíš „$1“?")
    .replace(/^Zápor od ([a-zA-Z ]+) je…$/u, "Převeď do záporu: „$1“.")
    .replace(/^Druhý stupeň od ([a-z]+) je…$/u, "Jaký je druhý stupeň přídavného jména „$1“?")
    .replace(/^Číslo ([0-9]+) francouzsky je…$/u, "Jak řekneš francouzsky číslo $1?")
    .replace(/^„([^“]+)“ znamená…$/u, "Co znamená „$1“ česky?")
    .replace(/^„([^“]+)“ je…$/u, "Jak se česky řekne „$1“?")
    .replace(/^Pomocné sloveso „haber“ pro „([^“]+)“ je…$/u, "Jaký tvar slovesa „haber“ patří k zájmenu „$1“?")
    .replace(/^Příčestí slovesa „([^“]+)“ je…$/u, "Jak se tvoří příčestí slovesa „$1“?")
    .replace(/^Ve slovníčku máš (?:dvojici|tři položky): (.+)\. Který řádek uvádí významy (\S+) ve stejném pořadí\?$/u, "Jak se to řekne $2? Dodrž pořadí: $1.")
    .replace(/^Přelož (?:obě|všechny tři) položky do (\S+) ve stejném pořadí: /u, "Vyber překlady do $1 v uvedeném pořadí: ")
    .replace(/^Které heslo doplníš do rejstříku podle nápovědy „(.+)“\?$/u, "Který název se hodí k této nápovědě? „$1“")
    .replace(/^Doplň anglický tvar podle zadání\. „/u, "Podle nápovědy v závorce doplň větu: „")
    .replace(/^Doplň francouzský výraz podle zadání\. „/u, "Doplň, co chybí. Pomůže ti nápověda v závorce: „");
}

// Let the actual clue do the work instead of asking pupils to match a "pojem"
// to a "popis". Use direct questions only where the grammatical number is clear.
function clue(text) {
  if (/^(?:hlavní město|nejvyšší hora|nejdelší řeka) /u.test(text)) return `Jaký název nese ${text}?`;
  if (text.startsWith("místo, kde ")) return text.replace(/^místo, kde /u, "Jak se říká místu, kde ") + "?";
  if (/^(?:město|řeka|moře|hora|pohoří|poušť|oceán|stát|jezero|ostrov|světadíl|poloostrov|kontinent|měřidlo|věda|země|nejvyšší vrchol|hudební nástroj|píseň|opera|skladatel|nástroj|průliv|průplav|vládce|panovník|král|královna|autor|autorka|kníže|mořeplavec|císař|velitel)(?= |,)/u.test(text)) {
    return `Jak se jmenuje ${text}?`;
  }
  if (/^(?:stavba|událost|soubor|oblast|přístroj|pomůcka|společenství|skupina|dohoda|dokument|slavnost|svátek|jezdectví|látka|vrstva|značka|vlastnost|jednotka|odvětví|část|proces|organizace|jev|podnebný pás|soustava|souhrn|čára|hnutí|místo|instituce|povolání|osoba|člověk|pravidlo|období dějin)(?= |,)/u.test(text)) {
    return `Jak se nazývá ${text}?`;
  }
  if (/^(?:jarní svátky|zimní svátky|vodopády|ostrovy|svátky|hory|oslavy|lidé)(?= |,)/u.test(text)) return `Jak se nazývají ${text}?`;
  return `Vyber správnou odpověď podle nápovědy: „${text}“.`;
}

const orderedTasks = new Map([
  ["Přiřaď názvy ve stejném pořadí:", "Vyber dvojici názvů podle nápověd. Dodrž pořadí:"],
  ["Vyber hesla ve stejném pořadí:", "Která trojice odpovídá nápovědám v uvedeném pořadí?"],
  ["Přiřaď hesla v tomto pořadí:", "Vyber dvojici odpovědí v pořadí nápověd:"],
  ["Která řada názvů odpovídá popisům?", "Které tři názvy patří k nápovědám? Dodrž pořadí:"],
  ["Přiřaď odpovědi ve stejném pořadí:", "Vyber dvojici, která odpovídá oběma nápovědám v uvedeném pořadí:"],
  ["Vyber odpovědi ve stejném pořadí:", "Která dvojice odpovědí je ve správném pořadí?"],
  ["Která řada pojmů odpovídá popisům?", "Vyber trojici odpovědí ve stejném pořadí jako nápovědy:"],
  ["Vyber dvě hesla ve stejném pořadí:", "Co patří k první a co ke druhé nápovědě?"],
  ["Co patří k sobě? Dodrž pořadí:", "Co hledáme? Vyber tři odpovědi v pořadí nápověd:"],
  ["Přiřaď pojmy v tomto pořadí:", "Která dvojice odpovídá nápovědám v uvedeném pořadí?"],
  ["Najdi dvojici podle pořadí popisů:", "Najdi dvojici podle pořadí nápověd:"],
  ["Najdi trojici podle pořadí popisů:", "Najdi trojici podle pořadí nápověd:"],
]);

const individualTasks = new Map([
  ["Co se stalo včera, je…", "Jak se nazývá to, co se stalo včera?"],
  ["Co se děje právě teď, je…", "Jak se nazývá to, co se děje právě teď?"],
  ["Co se stane zítra, je…", "Jak se nazývá to, co se stane zítra?"],
  ["Co znamená pojem místo atentátu 1914?", "Ve kterém městě došlo roku 1914 k atentátu na následníka rakousko-uherského trůnu?"],
  ["Co si představit pod pojmem místo atentátu 1914?", "Jak se jmenuje město, kde byl roku 1914 spáchán atentát na Františka Ferdinanda d’Este?"],
  ["Vyber správný popis pojmu místo atentátu 1914.", "Vyber město, ve kterém byl roku 1914 zavražděn František Ferdinand d’Este."],
  ["Čeho se týká pojem místo atentátu 1914?", "Kde přišel v roce 1914 o život následník rakousko-uherského trůnu?"],
  ["Napoleon zemřel na ostrově:", "Jak se jmenuje ostrov, na kterém zemřel Napoleon?"],
  ["Bitva, v níž zahynul Ludvík Jagellonský, byla:", "Kde se odehrála bitva, v níž zahynul Ludvík Jagellonský?"],
  ["Prvním prezidentem Československa byl:", "Kdo byl prvním prezidentem Československa?"],
  ["Nejstarší pravěké nalezené stopy člověka na našem území jsou z doby:", "Ze kterého období pocházejí nejstarší stopy člověka nalezené na našem území?"],
  ["Zkratka GPS znamená:", "Která anglická slova se skrývají za zkratkou GPS?"],
  ["Měřítko 1 : 50 000 znamená, že 2 cm na mapě odpovídají:", "Mapa má měřítko 1 : 50 000. Jaké vzdálenosti ve skutečnosti odpovídají 2 cm na mapě?"],
]);

function humanities(prompt) {
  if (individualTasks.has(prompt)) return individualTasks.get(prompt);
  const pos = prompt.indexOf(" 1. ");
  if (pos > 0) {
    const instruction = orderedTasks.get(prompt.slice(0, pos));
    if (instruction) return instruction + prompt.slice(pos).replace(/([^.])\.\.$/u, "$1.");
  }

  const model = prompt.match(/^(Vzor|Příklad|V atlasu je uvedeno): (.+?) – (.+)\. (?:Co patří k (?:popisu|heslu)|Který název patří k heslu) „(.+)“\?$/u);
  if (model) {
    const [, label, word, hint, next] = model;
    const example = label === "V atlasu je uvedeno" ? "Z atlasu" : label;
    return `${example}: „${hint}“ → ${word.endsWith(".") ? word : word + "."} Co doplníš k další nápovědě? „${next}“`;
  }
  const music = prompt.match(/^Rozliš dva pojmy\. „(.+)“ označuje toto: (.+)\. Který další pojem patří k popisu „(.+)“\?$/u);
  if (music) return `Příklad: „${music[2]}“ → ${music[1]}. Jaká odpověď patří k další nápovědě? „${music[3]}“`;

  const hint = prompt.match(/^(?:Které heslo vystihuje popis|Co odpovídá popisu|Který pojem vystihuje tento popis:|Které jméno nebo heslo vystihuje popis) „(.+)“\?$/u);
  if (hint) return clue(hint[1]);
  return prompt
    .replace(/^Co znamená pojem (\d.+)\?$/u, "Která událost patří na časové ose k údaji „$1“?")
    .replace(/^Vyber správný popis pojmu (\d.+)\.$/u, "Vyber událost k zápisu „$1“ na časové ose.")
    .replace(/^Co si představit pod pojmem (\d.+)\?$/u, "V učebnici je u události uvedeno „$1“. O kterou událost jde?")
    .replace(/^Čeho se týká pojem (\d.+)\?$/u, "Kterou událost si spojíš s údajem „$1“?")
    .replace(/^K čemu se vztahuje pojem (\d.+)\?$/u, "Kam na časové ose patří „$1“? Vyber správnou událost.")
    .replace(/^Který výraz odpovídá popisu „(.+)“\?$/u, "Co patří k této nápovědě? „$1“")
    .replace(/^Jaký pojem se skrývá za popisem „(.+)“\?$/u, "Na kartičce je nápověda „$1“. Co patří na druhou stranu?")
    .replace(/^Který pojem popisuje: (.+)\?$/u, "Vyber, co se hodí k nápovědě „$1“.")
    .replace(/^Vyber správný popis pojmu (.+)\.$/u, "Která možnost se hodí k nadpisu „$1“?")
    .replace(/^Co si představit pod pojmem (.+)\?$/u, "Jak rozumíš zápisu „$1“?")
    .replace(/^Čeho se týká pojem (.+)\?$/u, "Co patří na kartičku s nadpisem „$1“?")
    .replace(/^K čemu se vztahuje pojem (.+)\?$/u, "K čemu se vztahuje „$1“?")
    .replace(/^Co znamená pojem '([^']+)'\?$/u, "Které vysvětlení vystihuje „$1“?")
    .replace(/^Co znamená pojem ([^„“'0-9]+) (v .+)\?$/u, "Co znamená „$1“ $2?")
    .replace(/^Co znamená pojem ([^„“'0-9]+)\?$/u, "Co znamená „$1“?")
    .replace(/^Na kartě čteš „(.+)“\. Který nadpis vybereš\?$/u, "Vyber nadpis pro kartičku s textem „$1“.")
    .replace(/^Co znamená „(.+)“\? Vyber správný popis\.$/u, "Která z možností vysvětluje, co znamená „$1“?")
    .replace(/^Kam na časové ose zařadíš heslo „(.+)“\?$/u, "Kam na časové ose patří událost „$1“?")
    .replace(/^Které heslo z rejstříku otevřeš, když hledáš událost z roku (\d+)\?$/u, "Která událost patří na časové ose k roku $1?")
    .replace(/^Co napíšeš na kartičku „(.+)“ jako vysvětlení\?$/u, "Jak vysvětlíš, co znamená „$1“?")
    .replace(/^Na výstavě čteš „(.+)“\. Jaký nadpis k textu patří\?$/u, "Doplň chybějící nadpis na výstavě. Pod ním stojí: „$1“.")
    .replace(/^Na štítku stojí „(.+)“\. Co to znamená\?$/u, "Co se dozvíš na výstavě pod nadpisem „$1“?")
    .replace(/^Který popis patří k názvu „(.+)“\?$/u, "Co se skrývá pod názvem „$1“?")
    .replace(/^Která nápověda ti pomůže uhodnout heslo „(.+)“\?$/u, "Odpověď je „$1“. Která nápověda k ní vede?")
    .replace(/^Co patří k heslu „(.+)“\?$/u, "Která informace platí pro „$1“?")
    .replace(/^Co nejlépe popisuje výraz „(.+)“\?$/u, "Která možnost nejlépe vysvětluje, co znamená „$1“?")
    .replace(/^Jak vysvětlíš heslo „(.+)“\?$/u, "Jak vysvětlíš spolužákovi, co znamená „$1“?")
    .replace(/^Přečti si vysvětlení „(.+)“\. Které heslo hledáš\?$/u, "Která odpověď se hodí k nápovědě „$1“?")
    .replace(/^Co označíš v seznamu podle této nápovědy: „(.+)“\?$/u, "Vyber ze seznamu, co odpovídá nápovědě „$1“.")
    .replace(/^Který popis patří k pojmu „(.+)“\?$/u, "Které vysvětlení se hodí k výrazu „$1“?")
    .replace(/^Který popis patří k údaji „(.+)“\?$/u, "Co označuje údaj „$1“?")
    .replace(/^Který popis vystihuje výraz „(.+)“\?$/u, "Která možnost vysvětluje „$1“?")
    .replace(/^Který popis patří k heslu „(.+)“\?$/u, "Co se dozvíš ve slovníku u výrazu „$1“?")
    .replace(/^Které heslo patří k popisu „(.+)“\?$/u, "Doplň odpověď podle nápovědy: „$1“.")
    .replace(/^O jaké heslo jde v popisu „(.+)“\?$/u, "O čem je řeč? „$1“")
    .replace(/^Který text vystihuje heslo „(.+)“\?$/u, "Který text se hodí pod nadpis „$1“?")
    .replace(/^Co doplníš na kartičku „(.+)“ jako vysvětlení\?$/u, "Vyber vysvětlení pro kartičku s nápisem „$1“.")
    .replace(/^Čteš heslo „(.+)“\. Co to znamená\?$/u, "Jak rozumíš výrazu „$1“?")
    .replace(/^Hlavní město nese název „(.+)“\. O kterou zemi jde\?$/u, "Název hlavního města je „$1“. O který stát jde?")
    .replace(/^Hlavní města: (.+)\. Které státy k nim patří ve stejném pořadí\?$/u, "Které státy mají tato hlavní města? Dodrž pořadí: $1.")
    .replace(/^Zkontroluj zápis „(.+)“\. Která oprava uvede oba roky na pravou míru\? Zachovej pořadí událostí\.$/u, "Oprav oba letopočty a zachovej pořadí událostí: „$1“.");
}

function polishOther(row, slug) {
  const subject = slug?.split("-")[0];
  const language = Object.hasOwn(languages, subject) ? languages[subject] : null;
  if (!language && !/^(?:hudba|hud|obc|zem|dej)$/u.test(subject)) return row;
  const prompt = language ? foreign(row.prompt, language) : humanities(row.prompt);
  let explanation = row.explanation;
  if (language && explanation) {
    explanation = explanation
      .replace(/^„([^„“]+)“ se (anglicky|rusky|německy|španělsky|francouzsky) řekne ([^„“]+)\.$/u, "„$1“ se $2 řekne „$3“.")
      .replace(/^([^„“]+) znamená ([^„“]+)\.$/u, (s, a, b) => row.options?.includes(b) ? `„${a}“ znamená „${b}“.` : s)
      .replace(/^„'([^']+)'“ se /u, "„$1“ se ")
      .replace(/^Správné dvojice: (.+[.!?]“)\.$/u, "Správné dvojice: $1");
  }
  return prompt === row.prompt && explanation === row.explanation ? row : { ...row, prompt, explanation };
}

module.exports = { polishOther };
