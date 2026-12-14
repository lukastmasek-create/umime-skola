// Čeština – doplněné mezery na základní škole. Řádek otázky: [obtížnost 1-5, otázka, správná, [3 špatné], vysvětlení]
//
// Pravopisné otázky se skládají ze seznamů slov. Špatné možnosti vznikají záměnou ú/ů, vynecháním
// diakritiky a zápisem „ou“, takže správná je vždycky jediná.
const spelling = (rows) =>
  rows.map(([d, clue, word, why]) => {
    const sym = word.includes("ú") ? "ú" : "ů";
    const other = sym === "ú" ? "ů" : "ú";
    return [
      d,
      `Jak se správně píše slovo, které znamená: ${clue}?`,
      word,
      [word.replace(sym, other), word.replace(sym, "u"), word.replace(sym, "ou")],
      why,
    ];
  });

// Otázky na předpony: správné slovo i špatné možnosti jsou skutečná slova s jinou předponou.
const prefixQuestions = (prompts, right, others, prefix, why) =>
  right.map((word, i) => {
    const wrong = others.slice(i, i + 3);
    return [3, prompts[i % prompts.length], word, wrong.length === 3 ? wrong : others.slice(0, 3), `${why} (${word})`.replace("{p}", prefix)];
  });

const VZ = ["vzlétnout", "vzbudit", "vzpomenout", "vzdálenost", "vzduch"];
const S = ["sundat", "sbírat", "spojit", "svázat", "sjet"];
const Z = ["zmenšit", "zlepšit", "zrušit", "zničit", "zhasnout"];

module.exports = {
  subject: "CESTINA",
  courses: [
    {
      slug: "cj-u-krouzek",
      title: "Pravopis ú a ů",
      desc: "Kdy psát ú a kdy ů: na začátku slova, uvnitř slova a po předponách.",
      section: "Pravopis",
      grade: 3,
      qs: [
        ...spelling([
          [1, "den týdne po pondělí", "úterý", "Na začátku slova píšeme ú, nikdy ů."],
          [1, "práce, kterou dostaneme od učitele na doma", "úkol", "Na začátku slova píšeme ú."],
          [1, "výraz tváře, když se usmíváme", "úsměv", "Na začátku slova píšeme ú."],
          [1, "druhý měsíc v roce", "únor", "Na začátku slova píšeme ú."],
          [1, "zvíře, na kterém jezdí jezdec", "kůň", "Uvnitř slova píšeme ů."],
          [1, "budova, ve které bydlíme", "dům", "Uvnitř slova píšeme ů."],
          [1, "nábytek, u kterého jíme nebo píšeme", "stůl", "Uvnitř slova píšeme ů."],
          [2, "plody, které farmář sklidí z pole", "úroda", "Na začátku slova píšeme ú."],
          [2, "opak slova široký", "úzký", "Na začátku slova píšeme ú."],
          [2, "instituce, kde vyřídíme například občanský průkaz", "úřad", "Na začátku slova píšeme ú."],
          [2, "květina s trny, kterou dáváme jako dárek", "růže", "Uvnitř slova píšeme ů."],
          [2, "vnější vrstva těla, která pokrývá člověka", "kůže", "Uvnitř slova píšeme ů."],
          [2, "bílé koření, kterým solíme jídlo", "sůl", "Na konci slova píšeme ů."],
          [2, "příbor, kterým krájíme", "nůž", "Na konci slova píšeme ů."],
          [2, "směr, kam jdeme po škole", "domů", "Na konci slova píšeme ů."],
          [3, "nížina mezi dvěma kopci nebo horami", "údolí", "Na začátku slova píšeme ú."],
          [3, "když se nám něco podaří", "úspěch", "Na začátku slova píšeme ú."],
          [3, "poranění, například při pádu", "úraz", "Na začátku slova píšeme ú."],
          [3, "fáze Měsíce, kdy vidíme celý kruh", "úplněk", "Na začátku slova píšeme ú."],
          [3, "skála vyčnívající z moře", "útes", "Na začátku slova píšeme ú."],
          [3, "vrchní vrstva země, ve které rostou rostliny", "půda", "Uvnitř slova píšeme ů."],
          [3, "neodejít, být dál na místě (sloveso)", "zůstat", "Uvnitř slova píšeme ů."],
          [4, "opak slova úspěch", "neúspěch", "Po předponě ne- píšeme ú: neúspěch."],
          [4, "útvar se třemi stranami a třemi vrcholy", "trojúhelník", "Po předponě troj- píšeme ú: trojúhelník."],
          [4, "útvar se čtyřmi stranami a čtyřmi vrcholy", "čtyřúhelník", "Po předponě čtyř- píšeme ú: čtyřúhelník."],
          [5, "takový, který nemá žádný účel", "bezúčelný", "Po předponě bez- píšeme ú: bezúčelný."],
        ]),
        [2,"Potřebuješ napsat dlouhé u hned na začátku domácího českého slova. Které písmeno zvolíš?","ú",["ů","u","ou"],"Na začátku slova píšeme dlouhé u s čárkou, například úterý. Samotné u označuje krátký zvuk."],
        [3,"Kde stojí písmeno ů ve dvojici „dům, domů“? Dodrž pořadí slov.","uvnitř → na konci",["na začátku → uvnitř","na konci → uvnitř","uvnitř → na začátku"],"Ve slově dům je ů mezi d a m. Slovo domů písmenem ů končí."],
        [4,"Proč ve slově trojúhelník píšeme ú s čárkou, ačkoli není na úplném začátku slova?","Začíná jím druhá část složeniny.",["Před h píšeme vždy ú.","Po j se píše vždy ú.","Dlouhé u uprostřed každého českého slova má čárku."],"Druhá část složeniny začíná na ú, jako ve slově úhel. Proto v ní zůstane ú i po části troj-."],
        [5,"Doplň mezery v uvedeném pořadí: ne_plný (něco mu chybí) / ne_spěch (opak zdaru) / v_ně (příjemný pach) / m_ka (jemně namleté obilí)","ú → ú → ů → ou",["ů → ou → ú → ú","ů → ú → ú → ou","ú → ou → ů → ú"],"„neúplný“: za předponou ne- zůstává na začátku základového slova ú. „neúspěch“: za předponou ne- zůstává na začátku základového slova ú. „vůně“: uvnitř tohoto slova píšeme dlouhé u s kroužkem. „mouka“: píšeme dvojhlásku ou, tedy dvě písmena."],
        [5,"Doplň mezery v uvedeném pořadí: tv_j (patří tobě) / pěti_helník (útvar s pěti stranami) / kr_ta (velký domácí pták) / p_sa (polibek)","ů → ú → ů → u",["ú → ou → ú → ú","ú → ú → ů → ú","ů → ou → ú → u"],"„tvůj“: uvnitř tohoto slova píšeme dlouhé u s kroužkem. „pětiúhelník“: druhá část složeniny začíná na ú, a proto zůstává čárka. „krůta“: uvnitř tohoto slova píšeme dlouhé u s kroužkem. „pusa“: je tu krátké u bez čárky i kroužku."],
      ],
    },
    {
      slug: "cj-predpony-s-z-vz",
      title: "Předpony s-, z-, vz- a předložky s, z",
      desc: "Rozlišení předpon s-, z-, vz- a předložek s, se, z, ze.",
      section: "Pravopis",
      grade: 5,
      qs: [
        [1,"Doplň běžnou předložku a urči pád výrazu za ní: „Maminka vyšla _ domu.“","z + 2. pád",["s + 2. pád","s + 7. pád","z + 7. pád"],"Správně: „Maminka vyšla z domu.“ Ptáme se „Odkud?“ Za předložkou z nebo ze je tu 2. pád."],
        [1,"Doplň běžnou předložku a urči pád výrazu za ní: „Šel jsem na procházku _ kamarádem.“","s + 7. pád",["z + 7. pád","z + 2. pád","s + 2. pád"],"Správně: „Šel jsem na procházku s kamarádem.“ Ptáme se „S kým?“ Podstatné jméno nebo zájmeno stojí v 7. pádě."],
        [1,"Doplň běžnou předložku a urči pád výrazu za ní: „Vracíme se _ školy.“","ze + 2. pád",["se + 2. pád","se + 7. pád","ze + 7. pád"],"Správně: „Vracíme se ze školy.“ Ptáme se „Odkud?“ Za předložkou z nebo ze je tu 2. pád."],
        [1,"Doplň běžnou předložku a urči pád výrazu za ní: „Hraju si _ sestrou.“","se + 7. pád",["ze + 7. pád","ze + 2. pád","se + 2. pád"],"Správně: „Hraju si se sestrou.“ Ptáme se „S kým?“ Podstatné jméno nebo zájmeno stojí v 7. pádě."],
        [1,"Doplň běžnou předložku a urči pád výrazu za ní: „Přijel _ Prahy.“","z + 2. pád",["s + 2. pád","s + 7. pád","z + 7. pád"],"Správně: „Přijel z Prahy.“ Ptáme se „Odkud?“ Za předložkou z nebo ze je tu 2. pád."],
        [2,"Doplň běžnou předložku a urči pád výrazu za ní: „Půjdeš _ mnou do kina?“","se + 7. pád",["ze + 7. pád","ze + 2. pád","se + 2. pád"],"Správně: „Půjdeš se mnou do kina?“ Ptáme se „S kým?“ Podstatné jméno nebo zájmeno stojí v 7. pádě."],
        [2,"Doplň běžnou předložku a urči pád výrazu za ní: „List spadl _ stromu.“","ze + 2. pád",["se + 2. pád","se + 7. pád","ze + 7. pád"],"Správně: „List spadl ze stromu.“ Ptáme se „Odkud?“ Za předložkou z nebo ze je tu 2. pád."],
        [2,"Doplň běžnou předložku a urči pád výrazu za ní: „Přinesl jsem jablka _ zahrady.“","ze + 2. pád",["se + 2. pád","se + 7. pád","ze + 7. pád"],"Správně: „Přinesl jsem jablka ze zahrady.“ Ptáme se „Odkud?“ Za předložkou z nebo ze je tu 2. pád."],
        [2,"Doplň běžnou předložku a urči pád výrazu za ní: „Večeřím _ rodiči.“","s + 7. pád",["z + 7. pád","z + 2. pád","s + 2. pád"],"Správně: „Večeřím s rodiči.“ Ptáme se „S kým?“ Podstatné jméno nebo zájmeno stojí v 7. pádě."],
        [2,"Doplň běžnou předložku a urči pád výrazu za ní: „Vyšel _ lesa.“","z + 2. pád",["s + 2. pád","s + 7. pád","z + 7. pád"],"Správně: „Vyšel z lesa.“ Ptáme se „Odkud?“ Za předložkou z nebo ze je tu 2. pád."],
        [2,"Doplň běžnou předložku a urči pád výrazu za ní: „Čeká nás sraz _ Zuzanou.“","se + 7. pád",["ze + 7. pád","ze + 2. pád","se + 2. pád"],"Správně: „Čeká nás sraz se Zuzanou.“ Ptáme se „S kým?“ Podstatné jméno nebo zájmeno stojí v 7. pádě."],
        [2,"Doplň běžnou předložku a urči pád výrazu za ní: „Kdo půjde _ tebou?“","s + 7. pád",["z + 7. pád","z + 2. pád","s + 2. pád"],"Správně: „Kdo půjde s tebou?“ Ptáme se „S kým?“ Podstatné jméno nebo zájmeno stojí v 7. pádě."],
        [3,"Co označuje předložka s ve větě „Jdu s kamarádem.“?","doprovod druhé osoby",["místo odchodu","cíl cesty","důvod cesty"],"Kamarád jde také. Ptáme se „S kým jdu?“"],
        [3,"Co označuje předložka z ve větě „Vyšel z domu.“?","výchozí místo",["doprovod druhé osoby","cíl cesty","způsob pohybu"],"Dům je místo, odkud dotyčný vyšel. Předložka z tu stojí s druhým pádem."],
        [4,"Jak v běžné češtině doplníš obě předložky? „Jdu _ sestrou. Vracím se _ zahrady.“","se → ze",["s → ze","se → z","s → z"],"Před stejnou souhláskou tu k předložce přidáme e: se sestrou, ze zahrady."],
        ...prefixQuestions(
          ["Které z těchto slov se píše s předponou vz-?", "Které slovo začíná předponou vz-?", "Vyber slovo, které se píše s vz-.", "Které slovo patří mezi slova s předponou vz-?", "Které z těchto sloves nebo podstatných jmen se píše s vz-?"],
          VZ,
          ["sundat", "zmenšit", "spojit", "zrušit", "svázat", "zlepšit", "sjet", "zničit"],
          "vz-",
          "Správně se píše s předponou vz-",
        ),
        ...prefixQuestions(
          ["Které z těchto slov se píše s předponou s-?", "Které slovo začíná předponou s-?", "Vyber slovo, které se píše s s- na začátku.", "Které slovo patří mezi slova s předponou s-?", "Které z těchto sloves se píše s předponou s-?"],
          S,
          ["vzlétnout", "zmenšit", "vzbudit", "zrušit", "vzpomenout", "zlepšit", "vzdálenost", "zničit"],
          "s-",
          "Správně se píše s předponou s-",
        ),
        ...prefixQuestions(
          ["Které z těchto slov se píše s předponou z-?", "Které slovo začíná předponou z-?", "Vyber slovo, které se píše se z- na začátku.", "Které slovo patří mezi slova s předponou z-?", "Které z těchto sloves se píše s předponou z-?"],
          Z,
          ["vzlétnout", "sundat", "vzbudit", "sbírat", "vzpomenout", "spojit", "vzdálenost", "svázat"],
          "z-",
          "Správně se píše s předponou z-",
        ),
      ],
    },
  ],
};
