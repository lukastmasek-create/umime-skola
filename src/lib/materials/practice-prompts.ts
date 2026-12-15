// Tabulky nejsou samy o sobě zadání. Z názvů sloupců tvoříme krátké pokyny,
// které dávají smysl i bez neviditelné šipky mezi dvěma buňkami.
const text: Record<string, (item: string) => string> = {
  "Česky": (x) => `Jak se česky řekne ${x}?`,
  "Anglicky": (x) => `Jak se anglicky řekne ${x}?`,
  "Německy": (x) => `Jak se německy řekne ${x}?`,
  "Rusky": (x) => `Jak se rusky řekne ${x}?`,
  "Francouzsky": (x) => `Jak se francouzsky řekne ${x}?`,
  "Význam": (x) => `Co znamená ${x}?`,
  "Co to je": (x) => `Co znamená ${x}?`,
  "Popis": (x) => `Co je ${x}?`,
  "Dílo": (x) => `Které dílo patří k autorovi či autorce ${x}?`,
  "Slavná díla": (x) => `Která díla složil ${x}?`,
  "Příklad": (x) => `Která možnost je příkladem pro ${x}?`,
  "Otázka": (x) => `Jak se ptáme na pád označený ${x}?`,
  "Znaky": (x) => `Co je typické pro ${x}?`,
  "Velikost": (x) => `Jakou velikost má úhel označený jako ${x}?`,
  "Co vyjadřuje": (x) => `Co vyjadřují ${x}?`,
  "Co znamená": (x) => `Jaké nebezpečí označuje výstražný symbol ${x}?`,
  "K čemu slouží": (x) => `Co v knize patří k části označené ${x}?`,
  "Schéma": (x) => `Které schéma má rým označený jako ${x}?`,
  "Množné": (x) => `Jaké je množné číslo slova ${x}?`,
  "Nepřímá řeč": (x) => `Který tvar nahradí ${x} při posunu času v nepřímé řeči?`,
  "Zajímavost": (x) => `Která zajímavost platí pro oblast ${x}?`,
  "Značka": (x) => `Jak se ve fyzice značí ${x}?`,
  "Znaménko": (x) => `Jaké znaménko píšeme na konci věty typu ${x}?`,
  "Slova": (x) => `Která vyjmenovaná slova píšeme po ${x}?`,
  "Vzory": (x) => `Které vzory patří do skupiny ${x}?`,
  "Spojky": (x) => `Které spojky patří k větnému poměru ${x}?`,
  "Přísudek": (x) => `Jakou koncovku má příčestí v přísudku, když má podmět rod a číslo ${x}?`,
  "Co dělá": (x) => `Co je cílem textu typu ${x}?`,
  "Plný tvar": (x) => `Jaký je plný tvar slovesa „to be“ se zájmenem ${x}?`,
  "Použití": (x) => `Kdy použiješ ${x}?`,
  "Minulý": (x) => `Jaký je minulý tvar slovesa ${x}?`,
  "2. stupeň": (x) => `Jaký je druhý stupeň přídavného jména ${x}?`,
  "Věta": (x) => `Která věta je příkladem podmínkové věty typu ${x}?`,
  "Určitý": (x) => `Které spojení ukazuje určitý člen pro rod ${x}?`,
  "Čte se jako": (x) => `Jak se čte ruské písmeno ${x}?`,
  "Pád": (x) => `Který pád se používá ve spojení ${x}?`,
  "Dokonavý": (x) => `Které sloveso je dokonavým protějškem slovesa ${x}?`,
  "Opakovaně / tam a zpět": (x) => `Kterým slovesem vyjádříš opakovaný pohyb nebo cestu tam a zpět jako protějšek slovesa ${x}?`,
  "Výsledek": (x) => `Kolik je ${x}?`,
  "Zkratka": (x) => `Jaká je značka jednotky ${x}?`,
  "Strany": (x) => `Která možnost správně popisuje strany útvaru ${x}?`,
  "Je dělitelné, když…": (x) => `Podle čeho poznáš, že je číslo dělitelné číslem ${x}?`,
  "Objem": (x) => `Který vzorec použiješ pro objem tělesa ${x}?`,
  "Kdy": (x) => `Kdy se slaví ${x}?`,
  "Co je typické": (x) => `Co je typické pro období ${x}?`,
  "Úloha": (x) => `Co měla ve středověké společnosti na starosti skupina ${x}?`,
  "Měsíce": (x) => `Které měsíce patří k ročnímu období ${x}?`,
  "Poloha": (x) => `Ve které části Česka leží pohoří ${x}?`,
  "Krajské město": (x) => `Které město je sídlem kraje označeného jako ${x}?`,
  "Hlavní město": (x) => `Jaké je hlavní město země ${x}?`,
  "Výhoda": (x) => `Jakou výhodu má způsob dopravy označený ${x}?`,
  "Úkol": (x) => `Jakou úlohu má v rostlině ${x}?`,
  "Rostliny": (x) => `Co se děje s rostlinami v ročním období ${x}?`,
  "Orgán": (x) => `Který orgán používáme pro smysl zvaný ${x}?`,
  "Orgány": (x) => `Které části těla patří do soustavy označené jako ${x}?`,
  "Funkce": (x) => `Jakou úlohu má v buňce ${x}?`,
  "Listy / jehlice": (x) => `Má strom ${x} listy, nebo jehlice?`,
  "Děj": (x) => `Jak se nazývá změna skupenství ${x}?`,
  "Obnovitelný?": (x) => `Patří ${x} mezi obnovitelné zdroje energie?`,
  "Princip": (x) => `Jak funguje oddělování látek metodou ${x}?`,
  "Prvek": (x) => `Který prvek má značku ${x}?`,
  "Podíl": (x) => `Kolik procent vzduchu přibližně tvoří ${x}?`,
  "Kde ji najdeš": (x) => `Kde se běžně používá ${x}?`,
  "Kde je": (x) => `Které potraviny jsou zdrojem živin ze skupiny ${x}?`,
  "Hustota (g/cm³)": (x) => `Jakou hustotu v g/cm³ má látka ${x}?`,
  "Kdo se volí": (x) => `Kdo se volí ve volbách označených jako ${x}?`,
  "Zkratka / sídlo": (x) => `Která zkratka a sídlo patří k organizaci ${x}?`,
  "Služba": (x) => `K čemu slouží tísňové číslo ${x}?`,
  "Dob": (x) => `Na kolik dob zní nota označená jako ${x}?`,
  "Nástroje": (x) => `Které nástroje patří do skupiny ${x}?`,
  "Výška": (x) => `Jak zní pěvecký hlas označený jako ${x}?`,
  "Posuvky": (x) => `Jaké posuvky má stupnice ${x} v předznamenání?`,
  "Stupňů": (x) => `Kolik stupňů zahrnuje interval ${x}?`,
  "Trvání": (x) => `Jak dlouho zní nota označená jako ${x}?`,
  "Příčestí": (x) => `Jaké je minulé příčestí slovesa ${x}?`,
  "Druh souboru": (x) => `Jaký typ souboru označuje přípona ${x}?`,
  "Co tím vyjádříme": (x) => `Co může ve výtvarném díle vyjádřit ${x}?`,
  "Pomůcky": (x) => `Co používáš při výtvarné technice ${x}?`,
  "Proslavil se": (x) => `Čím se proslavil ${x}?`,
  "Jak se zpracuje": (x) => `Jak se při tvoření zpracovává ${x}?`,
  "Vyvolává": (x) => `Jaký dojem může vyvolat barva označená jako ${x}?`,
  "Takt": (x) => `V jakém taktu se tančí ${x}?`,
};

const quote = (s: string) => `„${s.trim()}“`;
const tense = new Set(["sein (být)", "spielen (hrát)", "können", "sich waschen", "читать (I.)", "хотеть", "être", "aller (jít)", "parler (mluvit)", "aller"]);

export function tableQuestion(topic: string, head: string[], rows: string[][], row: string[]): string | null {
  const [key, answer] = row;
  const item = quote(key);
  const title = head[1];
  if (topic === "cela-racionalni-cisla" && key === "sčítání") {
    if (answer.startsWith("stejná znaménka:")) return "Jak sečteš dvě čísla se stejným znaménkem?";
    if (answer.startsWith("různá znaménka:")) return "Jak sečteš dvě čísla s různými znaménky?";
  }
  // Reject arbitrary or ambiguous pairings instead of inventing a meaning.
  if (rows.some((other) => other[0] === key && other[1] !== answer)) return null;
  if (head[0] === "1–5" && title === "6–10") {
    const number = ({ six: 6, sept: 7, huit: 8, neuf: 9, dix: 10 } as Record<string, number>)[answer];
    return number ? `Jak se francouzsky řekne číslo ${number}?` : null;
  }
  if (head[0] === "Dny" && title === "Měsíce (výběr)") return null;
  if (title === "Otázka" && head[0] !== "Pád") {
    if (head[0] === "Druh") return `Jakou otázkou se ptáme na číslovky typu ${item}?`;
    if (head[0] === "Větný člen") return `Jakou otázkou najdeš větný člen ${item}?`;
    if (head[0] === "Vedlejší věta") return `Jak se ptáme na vedlejší větu typu ${item}?`;
  }
  if (title === "Příklad" && topic === "trpny-rod") return `Která anglická věta má trpný rod v čase ${item}?`;
  if (title === "Příklad" && topic === "prijimacky-logika-rady") return `Která číselná řada je příkladem typu ${item}?`;
  if (title === "Znaky" && topic === "podnebi-a-pocasi") return `Co je typické pro podnebný pás označený jako ${item}?`;
  if (title === "Znaky" && head[0] === "Žánr") return `Čím se vyznačuje žánr ${item}?`;
  if (title === "Znaky" && head[0] === "Období") return `Co je typické pro období ${item} ve výtvarném umění?`;
  if (title === "Schéma" && head[0] === "Typ") return `Které schéma znázorňuje chemickou reakci typu ${item}?`;
  if (title === "Značka" && head[0] === "Kov") return `Jakou chemickou značku má kov ${item}?`;
  if (title === "K čemu slouží" && rows.some((r) => r[0] === "procesor (CPU)")) return `Co dělá v počítači součástka označená jako ${item}?`;
  if (title === "Velikost" && head[0] === "Jednotka") return `Jakou velikost nebo hodnotu má jednotka ${item}?`;
  if (title === "Co znamená" && head[0] === "Pojem") return `Co znamená ${item} v počítačové síti?`;
  if (title === "mužský" && topic === "passiv-und-relativsaetze") return `Které německé vztažné zájmeno použiješ v mužském rodě v pádu ${item}?`;
  if (title === "Tvar" && head[0] === "Pád" && topic === "prilagatelnye") return `Jaký tvar má ruské přídavné jméno „новая“ v pádu označeném jako ${item}?`;
  if (title === "Období" && key === "20. století") return "Které hudební směry se rozvíjely ve 20. století?";
  if (title === "Období") return `Kdy se v hudbě rozvíjel směr ${item}?`;
  if (title === "Příklad (u-čit-el-ka)") return `Která možnost ukazuje část slova označenou jako ${item}?`;
  if (title === "Tvar" && head[0] === "Rod") return `Jaký tvar má v němčině záporný člen u podstatného jména z kategorie ${item}?`;
  if (title === "Tvar" && head[0] === "Osoba") return `Který německý přivlastňovací tvar odpovídá osobě ${item}?`;
  if (title === "mužský") return `Jaké německé členy má mužský rod v pádu ${item}?`;
  if (title === "du") return `Jaký tvar má sloveso ${item} se zájmenem „du“?`;
  if (title === "m.") return `Jak se rusky řekne ${item}, když přivlastňujeme podstatnému jménu mužského rodu?`;
  if (title === "Präteritum") return `Jaký je tvar slovesa ${item} v préteritu?`;
  if (title === "читать") return `Jaký je minulý tvar slovesa „читать“ se zájmenem ${item}?`;
  if (tense.has(title)) return `Jaký je tvar slovesa ${quote(title)} se zájmenem ${item}?`;
  if (title === "Pravidlo" && head[0] === "Operace") return key === "odčítání"
    ? "Jak můžeš odčítání nahradit sčítáním?"
    : "Jak určíš znaménko výsledku při násobení a dělení?";
  if (Object.hasOwn(text, title)) return text[title](item);
  return `Který údaj ze sloupce ${quote(title)} patří k ${item}?`;
}
