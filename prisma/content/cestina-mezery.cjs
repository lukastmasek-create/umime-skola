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

// Reviewed question tuples by exact exported course and position.
module.exports.courses[0].qs[0] = [1,"Co chybí ve slově? _terý (den po pondělí)","ú",["u","o","ou"],"„úterý“: na začátku slova zapisujeme dlouhé u s čárkou."];
module.exports.courses[0].qs[1] = [1,"Co chybí ve slově? _kol (práce zadaná učitelem)","ú",["o","u","ou"],"„úkol“: na začátku slova zapisujeme dlouhé u s čárkou."];
module.exports.courses[0].qs[2] = [1,"Co chybí ve slově? _směv (radostný výraz tváře)","ú",["u","o","ů"],"„úsměv“: na začátku slova zapisujeme dlouhé u s čárkou."];
module.exports.courses[0].qs[3] = [1,"Co chybí ve slově? _nor (druhý měsíc v roce)","ú",["u","o","ů"],"„únor“: na začátku slova zapisujeme dlouhé u s čárkou."];
module.exports.courses[0].qs[4] = [1,"Co chybí ve slově? k_ň (zvíře, na kterém jezdíme)","ů",["ú","o","u"],"„kůň“: uvnitř tohoto slova píšeme dlouhé u s kroužkem."];
module.exports.courses[0].qs[5] = [1,"Co chybí ve slově? d_m (budova k bydlení)","ů",["u","o","ú"],"„dům“: uvnitř tohoto slova píšeme dlouhé u s kroužkem."];
module.exports.courses[0].qs[6] = [1,"Co chybí ve slově? st_l (kus nábytku se stolní deskou)","ů",["ou","u","ú"],"„stůl“: uvnitř tohoto slova píšeme dlouhé u s kroužkem."];
module.exports.courses[0].qs[7] = [2,"Doplň správný zápis. _roda (výsledek sklizně)","ú",["ou","u","o"],"„úroda“: na začátku slova zapisujeme dlouhé u s čárkou."];
module.exports.courses[0].qs[8] = [2,"Doplň správný zápis. _zký (opak širokého)","ú",["o","ů","u"],"„úzký“: na začátku slova zapisujeme dlouhé u s čárkou."];
module.exports.courses[0].qs[9] = [2,"Doplň správný zápis. _řad (instituce pro vyřízení průkazu)","ú",["ů","u","ou"],"„úřad“: na začátku slova zapisujeme dlouhé u s čárkou."];
module.exports.courses[0].qs[10] = [2,"Doplň správný zápis. r_že (květina se známou vůní)","ů",["u","ou","ú"],"„růže“: uvnitř tohoto slova píšeme dlouhé u s kroužkem."];
module.exports.courses[0].qs[11] = [2,"Doplň správný zápis. k_že (pokrývá tělo)","ů",["u","ú","ou"],"„kůže“: uvnitř tohoto slova píšeme dlouhé u s kroužkem."];
module.exports.courses[0].qs[12] = [2,"Doplň správný zápis. s_l (bílé krystalky na osolení jídla)","ů",["ú","o","u"],"„sůl“: uvnitř tohoto slova píšeme dlouhé u s kroužkem."];
module.exports.courses[0].qs[13] = [2,"Doplň správný zápis. n_ž (součást příboru ke krájení)","ů",["ú","ou","o"],"„nůž“: uvnitř tohoto slova píšeme dlouhé u s kroužkem."];
module.exports.courses[0].qs[14] = [2,"Doplň správný zápis. dom_ (kam se vracím po škole)","ů",["o","u","ou"],"„domů“: na konci tohoto slova píšeme dlouhé u s kroužkem."];
module.exports.courses[0].qs[15] = [3,"Doplň mezery v uvedeném pořadí: _dolí (prostor mezi kopci) / p_le (plocha pro obilí)","ú → o",["u → ú","u → o","ú → ú"],"„údolí“: na začátku slova zapisujeme dlouhé u s čárkou. „pole“: na označeném místě je samohláska o."];
module.exports.courses[0].qs[16] = [3,"Doplň mezery v uvedeném pořadí: _spěch (když se něco podaří) / tv_j (patří tobě)","ú → ů",["u → ou","u → ů","ú → ou"],"„úspěch“: na začátku slova zapisujeme dlouhé u s čárkou. „tvůj“: uvnitř tohoto slova píšeme dlouhé u s kroužkem."];
module.exports.courses[0].qs[17] = [3,"Doplň mezery v uvedeném pořadí: k_čka (domácí zvíře, které mňouká) / _raz (zranění)","o → ú",["u → o","u → ú","o → o"],"„kočka“: na označeném místě je samohláska o. „úraz“: na začátku slova zapisujeme dlouhé u s čárkou."];
module.exports.courses[0].qs[18] = [3,"Doplň mezery v uvedeném pořadí: _plněk (Měsíc vypadá jako celý kruh) / h_ba (hřib)","ú → ou",["o → u","o → ou","ú → u"],"„úplněk“: na začátku slova zapisujeme dlouhé u s čárkou. „houba“: píšeme dvojhlásku ou, tedy dvě písmena."];
module.exports.courses[0].qs[19] = [3,"Doplň mezery v uvedeném pořadí: _tes (strmá skála nad mořem) / h_ba (hřib)","ú → ou",["ou → ú","ou → ou","ú → ú"],"„útes“: na začátku slova zapisujeme dlouhé u s čárkou. „houba“: píšeme dvojhlásku ou, tedy dvě písmena."];
module.exports.courses[0].qs[20] = [3,"Doplň mezery v uvedeném pořadí: _čast (přítomnost na akci) / p_da (hlína na poli)","ú → ů",["o → u","o → ů","ú → u"],"„účast“: na začátku slova zapisujeme dlouhé u s čárkou. „půda“: uvnitř tohoto slova píšeme dlouhé u s kroužkem."];
module.exports.courses[0].qs[21] = [3,"Doplň mezery v uvedeném pořadí: _kol (práce zadaná učitelem) / z_stat (neodejít)","ú → ů",["ou → ú","ou → ů","ú → ú"],"„úkol“: na začátku slova zapisujeme dlouhé u s čárkou. „zůstat“: v této podobě píšeme ů, stejně jako ve slovech zůstane a zůstávám."];
module.exports.courses[0].qs[22] = [4,"Doplň mezery v uvedeném pořadí: _sta (část obličeje) / t_ň (hlubší místo v potoce) / ne_spěch (opak zdaru)","ú → ů → ú",["o → ú → o","o → ů → o","ú → ú → ú"],"„ústa“: na začátku slova zapisujeme dlouhé u s čárkou. „tůň“: uvnitř tohoto slova píšeme dlouhé u s kroužkem. „neúspěch“: za předponou ne- zůstává na začátku základového slova ú."];
module.exports.courses[0].qs[23] = [4,"Doplň mezery v uvedeném pořadí: troj_helník (útvar se třemi stranami) / k_pec (vyvýšenina) / sl_va (části věty)","ú → o → o",["o → ú → ou","o → o → o","ú → ú → ou"],"„trojúhelník“: druhá část složeniny začíná na ú, a proto zůstává čárka. „kopec“: na označeném místě je samohláska o. „slova“: na označeném místě je samohláska o."];
module.exports.courses[0].qs[24] = [4,"Doplň mezery v uvedeném pořadí: p_l (polovina) / čtyř_helník (útvar se čtyřmi stranami) / _klid (dávání věcí na místo)","ů → ú → ú",["ú → ů → ou","ú → ú → ou","ů → ů → ú"],"„půl“: uvnitř tohoto slova píšeme dlouhé u s kroužkem. „čtyřúhelník“: druhá část složeniny začíná na ú, a proto zůstává čárka. „úklid“: na začátku slova zapisujeme dlouhé u s čárkou."];
module.exports.courses[0].qs[25] = [5,"Doplň mezery v uvedeném pořadí: bez_čelný (bez cíle či smyslu) / k_že (pokrývá tělo) / čtyř_helník (útvar se čtyřmi stranami) / _klid (dávání věcí na místo)","ú → ů → ú → ú",["o → ú → u → ou","o → ů → ú → ou","ú → ú → u → ú"],"„bezúčelný“: za předponou bez- zůstává na začátku základového slova ú. „kůže“: uvnitř tohoto slova píšeme dlouhé u s kroužkem. „čtyřúhelník“: druhá část složeniny začíná na ú, a proto zůstává čárka. „úklid“: na začátku slova zapisujeme dlouhé u s čárkou."];
module.exports.courses[1].qs[15] = [3,"Doplň začátky slov ve stejném pořadí podle významu: _blížila (sestra se dostala blíž k lesu) / _létnout (od země vzhůru)","při → vz",["vz → při","vz → vz","při → při"],"„přiblížila“: chybí začátek při, tedy při + blížila. „vzlétnout“: chybí začátek vz, tedy vz + létnout."];
module.exports.courses[1].qs[16] = [3,"Doplň začátky slov ve stejném pořadí podle významu: _jet (na lyžích z kopce dolů) / _budit (spícího člověka)","s → vz",["vz → s","vz → vz","s → s"],"„sjet“: chybí začátek s, tedy s + jet. „vzbudit“: chybí začátek vz, tedy vz + budit."];
module.exports.courses[1].qs[17] = [3,"Doplň začátky slov ve stejném pořadí podle významu: _pravil (opravil rozbité boty) / _pomenout (si na jméno)","s → vz",["vz → s","vz → vz","s → s"],"„spravil“: Ve významu opravit píšeme spravit s počátečním s. „vzpomenout“: chybí začátek vz, tedy vz + pomenout."];
module.exports.courses[1].qs[18] = [3,"Doplň začátky slov ve stejném pořadí podle významu: _lepili (dva díly k sobě lepidlem) / _dálenost (délka mezi dvěma body)","s → vz",["vz → s","vz → vz","s → s"],"„slepili“: chybí začátek s, tedy s + lepili. „vzdálenost“: chybí začátek vz, tedy vz + dálenost."];
module.exports.courses[1].qs[19] = [3,"Doplň začátky slov ve stejném pořadí podle významu: _duch (dýcháme ho) / _rušit (odvolat plánovanou akci)","vz → z",["z → vz","z → z","vz → vz"],"„vzduch“: chybí začátek vz, tedy vz + duch. „zrušit“: chybí začátek z, tedy z + rušit."];
module.exports.courses[1].qs[20] = [3,"Doplň začátky slov ve stejném pořadí podle významu: _undat (dostat dolů ze skříně) / _šířit (udělat průchod širším)","s → roz",["roz → s","roz → roz","s → s"],"„sundat“: chybí začátek s, tedy s + undat. „rozšířit“: chybí začátek roz, tedy roz + šířit."];
module.exports.courses[1].qs[21] = [3,"Doplň začátky slov ve stejném pořadí podle významu: _kontrolovala (provedla kontrolu sešitu) / _bírat (houby do košíku)","z → s",["s → z","s → s","z → z"],"„zkontrolovala“: chybí začátek z, tedy z + kontrolovala. „sbírat“: chybí začátek s, tedy s + bírat."];
module.exports.courses[1].qs[22] = [3,"Doplň začátky slov ve stejném pořadí podle významu: _tyčit (zvednout vlajku vzhůru) / _pojit (dát dvě části dohromady)","vz → s",["s → vz","s → s","vz → vz"],"„vztyčit“: chybí začátek vz, tedy vz + tyčit. „spojit“: chybí začátek s, tedy s + pojit."];
module.exports.courses[1].qs[23] = [3,"Doplň začátky slov ve stejném pořadí podle významu: _vázat (listy do svazku) / _blednout (stát se bledým)","s → z",["z → s","z → z","s → s"],"„svázat“: chybí začátek s, tedy s + vázat. „zblednout“: chybí začátek z, tedy z + blednout."];
module.exports.courses[1].qs[24] = [3,"Doplň začátky slov ve stejném pořadí podle významu: _rušit (odvolat plánovanou akci) / _jet (na lyžích z kopce dolů)","z → s",["s → z","s → s","z → z"],"„zrušit“: chybí začátek z, tedy z + rušit. „sjet“: chybí začátek s, tedy s + jet."];
module.exports.courses[1].qs[25] = [3,"Doplň začátky slov ve stejném pořadí podle významu: _menšit (udělat menším) / _jet (na lyžích z kopce dolů)","z → s",["s → z","s → s","z → z"],"„zmenšit“: chybí začátek z, tedy z + menšit. „sjet“: chybí začátek s, tedy s + jet."];
module.exports.courses[1].qs[26] = [3,"Doplň začátky slov ve stejném pořadí podle významu: _růst (zvětšit se, o ceně) / _lepšit (učinit lepším)","vz → z",["z → vz","z → z","vz → vz"],"„vzrůst“: chybí začátek vz, tedy vz + růst. „zlepšit“: chybí začátek z, tedy z + lepšit."];
module.exports.courses[1].qs[27] = [3,"Doplň začátky slov ve stejném pořadí podle významu: _hlédl (podíval se dolů do rokle) / _rušit (odvolat plánovanou akci)","s → z",["z → s","z → z","s → s"],"„shlédl“: chybí začátek s, tedy s + hlédl. „zrušit“: chybí začátek z, tedy z + rušit."];
module.exports.courses[1].qs[28] = [3,"Doplň začátky slov ve stejném pořadí podle významu: _létnout (od země vzhůru) / _ničit (úplně poškodit)","vz → z",["z → vz","z → z","vz → vz"],"„vzlétnout“: chybí začátek vz, tedy vz + létnout. „zničit“: chybí začátek z, tedy z + ničit."];
module.exports.courses[1].qs[29] = [3,"Doplň začátky slov ve stejném pořadí podle významu: _šířila (zpráva se dostala po celém městě) / _hasnout (vypnout světlo)","roz → z",["z → roz","z → z","roz → roz"],"„rozšířila“: Význam rozšíření tu vyžaduje roz-, nikoli vz-. „zhasnout“: chybí začátek z, tedy z + hasnout."];
