import type { Mystery } from "../types";

const t = (h: number, m = 0) => h * 60 + m;

/** Případ 1: Zmizelý pohár Stříbrné sovy. */
export const POHAR: Mystery = {
  id: "pohar",
  title: "Zmizelý pohár Stříbrné sovy",
  tagline: "Hodinu před slavností zeje vitrína prázdná.",
  difficulty: 1,
  intro:
    "Ve dvě hodiny se ve škole U Lipové aleje předává pohár Stříbrné sovy, cena za vědomostní soutěž. Ve čtvrt na dvanáct ho školník při obchůzce viděl na místě. Ve 13:10 je vitrína v hale prázdná a zámek se tváří, jako by se nic nestalo. Do slavnosti zbývá necelá hodina. Najdi pohár a zjisti, kdo ho odnesl.",
  crime: { placeId: "hala", from: t(11, 45), to: t(13, 10), what: "pohár zmizel z vitríny" },
  suspects: [
    { id: "bara", name: "Bára Horáková", role: "žákyně 8. B, moderátorka slavnosti", about: "Organizuje celý program a ráda všechno zvládne sama." },
    { id: "ondra", name: "Ondřej Pech", role: "žák 9. A, loňský vítěz", about: "Rád vyhrává a minulý týden to dal najevo nahlas." },
    { id: "kozak", name: "pan Kozák", role: "školník", about: "Zná každé dveře ve škole a nosí svazek klíčů." },
    { id: "svobodova", name: "paní Svobodová", role: "učitelka dějepisu, hlavní pořadatelka", about: "Má na starosti diplomy a pozvánky." },
  ],
  places: [
    {
      id: "hala",
      name: "Vstupní hala",
      intro: "Vysoká místnost s vrátnicí, žebříkem na stěně a skleněnou vitrínou s poháry.",
      spots: [
        { id: "vitrina", label: "Prázdná vitrína", note: "Na polici zůstal světlý kruh od soklu poháru. Skla jsou celá, žádné střepy, žádné otisky prstů." },
        { id: "zamek", label: "Zámek vitríny", note: "Zámek si pečlivě prohlédneš lupou.", evidenceId: "e_zamek" },
        { id: "sesit", label: "Sešit klíčů na vrátnici", note: "Tlustý sešit s čárkovanými řádky, ve kterém se podepisují ti, kdo si půjčují záložní klíče.", evidenceId: "e_sesit" },
      ],
    },
    {
      id: "dilna",
      name: "Školní dílna",
      intro: "Voní po dřevě, oleji a lepidle. Na stěně visí kladívka seřazená podle velikosti.",
      spots: [
        { id: "ctecka", label: "Čtečka karet u dveří", note: "Čtečka si pamatuje, kdo kdy vstoupil.", evidenceId: "e_ctecka" },
        { id: "stul", label: "Pracovní stůl", note: "Pod lampou leží hadřík, na stole stříbrný prach.", evidenceId: "e_prach" },
        { id: "kos", label: "Koš na papíry", note: "Mezi třískami leží zmuchlaný papír.", evidenceId: "e_stitek" },
      ],
    },
    {
      id: "knihovna",
      name: "Školní knihovna",
      intro: "Útulná místnost s křesly. Vzadu stojí tiskárna a nástěnka s vzkazy.",
      spots: [
        { id: "vypujcka", label: "Výpůjční karta u pultu", note: "Zapisuje se tu každý návrat knihy včetně času.", evidenceId: "e_vypujcka" },
        { id: "tiskarna", label: "Tiskárna", note: "Tiskárna vede seznam úloh s časy.", evidenceId: "e_tiskarna" },
        { id: "nastenka", label: "Nástěnka s vzkazy", note: "Mezi plakáty visí útržek papíru.", evidenceId: "e_poznamka" },
      ],
    },
    {
      id: "telocvicna",
      name: "Tělocvična",
      intro: "Zvuk míčů se odráží od stěn. U dveří visí tabule s protokoly.",
      spots: [
        { id: "protokol", label: "Tabule s protokoly", note: "Pod magnetem visí podepsaný list.", evidenceId: "e_zapis" },
        { id: "mice", label: "Koš s míči", note: "Nic zvláštního, jen míče a jedna ztracená rukavice." },
      ],
    },
  ],
  evidence: [
    {
      id: "e_zamek",
      title: "Nepoškozený zámek vitríny",
      text: "Zámek je celý, bez škrábanců. Vitrínu někdo odemkl klíčem. Dovnitř se nedá dostat bez klíče, takže kdo žádný klíč neměl, nemohl pohár vzít.",
      clears: ["ondra"],
    },
    {
      id: "e_sesit",
      title: "Sešit klíčů: záložní klíč vydán ve 12:05",
      text: "Poslední řádek: „12:05, záložní klíč od vitríny, Horáková B., vrátit do 13:00.“ Nikdo ho nevrátil. Pod čarou stojí, že hlavní klíč nosí stále pan Kozák a druhý má zástupkyně, paní Svobodová.",
      proves: [
        { suspect: "bara", pillar: "means" },
        { suspect: "kozak", pillar: "means" },
        { suspect: "svobodova", pillar: "means" },
      ],
      statements: ["s_bara_key"],
    },
    {
      id: "e_ctecka",
      title: "Záznam čtečky v dílně",
      text: "Čtečka zapsala: „12:20 vstup, čip Horáková B.; 12:45 odchod.“ Jiný čip se v tu dobu u dílny nepoužil.",
      proves: [{ suspect: "bara", pillar: "opportunity" }],
      statements: ["s_bara_door"],
    },
    {
      id: "e_prach",
      title: "Hadřík a stříbrný prach v dílně",
      text: "Na hadříku zbyla leštěnka na kovy a na stole je jemný stříbrný prach. Uprostřed prachu je čistý kruh jako od něčeho kulatého, co tu stálo. Pohár tu tedy byl.",
    },
    {
      id: "e_stitek",
      title: "Dodací list z gravírování s chybou",
      text: "Zmuchlaný papír od gravéra. Na štítku stojí „Šebestiánová“ místo správného „Šebestová“. Dole je poznámka: „Objednala B. H.“ Štítek se musí vyrobit znovu.",
      proves: [{ suspect: "bara", pillar: "motive" }],
    },
    {
      id: "e_vypujcka",
      title: "Výpůjční karta: Ondřej v knihovně",
      text: "Ondřej vrátil knihu o sopkách v 12:10 a podle dalšího zápisu odešel v 12:50. Mezitím si tu četl.",
      statements: ["s_ondra_rec"],
    },
    {
      id: "e_tiskarna",
      title: "Seznam úloh tiskárny",
      text: "Paní Svobodová tiskla diplomy od 12:15 do 12:40. Úlohy za sebou naskočily bez přerušení.",
      statements: ["s_svob_print"],
    },
    {
      id: "e_poznamka",
      title: "Útržek: „Příští rok ho vyhraju zpátky!“",
      text: "Útržek papíru s podpisem „O.“ Je napsaný naštvaným písmem. Chvástá se, že se pro pohár příští rok vrátí.",
      proves: [{ suspect: "ondra", pillar: "motive" }],
    },
    {
      id: "e_zapis",
      title: "Zápis o výměně světel v tělocvičně",
      text: "„Výměna zářivek v tělocvičně, 11:45 až 13:15, provedl p. Kozák.“ Podepsal trenér, který u toho celou dobu držel žebřík.",
      clears: ["kozak"],
      statements: ["s_kozak_rec"],
    },
  ],
  statements: [
    { id: "s_bara_claim", suspectId: "bara", placeId: "telocvicna", from: t(11, 50), to: t(13), text: "Celou dobu jsem byla v tělocvičně a zkoušela jsem proslov.", verified: false, source: "Bára" },
    { id: "s_bara_key", suspectId: "bara", placeId: "hala", from: t(12, 5), to: t(12, 10), text: "Podepsala se na záložní klíč od vitríny.", verified: true, source: "Sešit klíčů" },
    { id: "s_bara_door", suspectId: "bara", placeId: "dilna", from: t(12, 20), to: t(12, 45), text: "Čipem otevřela dílnu a zůstala tam 25 minut.", verified: true, source: "Čtečka karet" },
    { id: "s_ondra_saw", suspectId: "bara", placeId: "hala", from: t(12, 5), to: t(12, 15), text: "Stála v hale u vitríny a něco otáčela v ruce.", verified: false, source: "Ondřej" },
    { id: "s_ondra_claim", suspectId: "ondra", placeId: "knihovna", from: t(12), to: t(13), text: "Byl jsem celou hodinu v knihovně a četl jsem si.", verified: false, source: "Ondřej" },
    { id: "s_ondra_rec", suspectId: "ondra", placeId: "knihovna", from: t(12, 10), to: t(12, 50), text: "Vrátil knihu a zůstal v knihovně.", verified: true, source: "Výpůjční karta" },
    { id: "s_kozak_claim", suspectId: "kozak", placeId: "telocvicna", from: t(12), to: t(13, 15), text: "Vyměňoval jsem světla v tělocvičně.", verified: false, source: "pan Kozák" },
    { id: "s_kozak_rec", suspectId: "kozak", placeId: "telocvicna", from: t(11, 45), to: t(13, 15), text: "Celou dobu u výměny světel s trenérem.", verified: true, source: "Podepsaný zápis" },
    { id: "s_svob_claim", suspectId: "svobodova", placeId: "knihovna", from: t(12), to: t(13), text: "Chystala jsem v knihovně diplomy.", verified: false, source: "paní Svobodová" },
    { id: "s_svob_print", suspectId: "svobodova", placeId: "knihovna", from: t(12, 15), to: t(12, 40), text: "U tiskárny tiskla diplomy.", verified: true, source: "Seznam úloh tiskárny" },
  ],
  witnesses: [
    {
      id: "w_bara",
      name: "Bára Horáková",
      role: "moderátorka slavnosti",
      suspectId: "bara",
      intro: "Drží v ruce popsaný papír a poprvé se ti nedívá do očí.",
      nodes: {
        start: {
          say: "Ahoj. Jestli hledáš pohár, o tom nic nevím. Za hodinu mám mluvit před celou školou a už teď se mi třesou kolena.",
          choices: [
            { text: "Kde jsi byla mezi dvanáctou a jednou?", next: "alibi", reveals: ["s_bara_claim"] },
            { text: "Kdo má klíč od vitríny?", next: "klic" },
            { text: "Ukázat sešit klíčů", next: "konfront1", requires: "e_sesit" },
            { text: "Ukázat dodací list z gravírování", next: "konfront2", requires: "e_stitek" },
          ],
        },
        alibi: { say: "V tělocvičně. Zkoušela jsem proslov, pořád dokola. Poslouchal mě jen odraz v zrcadle.", choices: [] },
        klic: { say: "Záložní se vydává na vrátnici a zapisuje se do sešitu. Já ho nikdy nepotřebovala, mně stačí mluvit.", choices: [] },
        konfront1: {
          say: "No jo, klíč jsem si vzala. Jen kvůli kontrole, jestli je vitrína utřená. Pohár jsem tam nechala. Ale už se mě na nic neptej, prosím.",
          choices: [],
        },
        konfront2: { say: "To je jenom papír. Nic neznamená. A pověz mi, proč ho vůbec hledáš v koši?", choices: [] },
      },
    },
    {
      id: "w_ondra",
      name: "Ondřej Pech",
      role: "loňský vítěz",
      suspectId: "ondra",
      intro: "Opírá se o zeď a houpá se na patách.",
      nodes: {
        start: {
          say: "Pohár zmizel? Loni jsem ho měl doma na polici celý týden. Teď prý patří jiné třídě. Co si mám myslet?",
          choices: [
            { text: "Kde jsi byl dopoledne?", next: "alibi", reveals: ["s_ondra_claim"] },
            { text: "Neviděl jsi někoho u vitríny?", next: "saw", reveals: ["s_ondra_saw"] },
            { text: "Ukázat útržek z nástěnky", next: "poznamka", requires: "e_poznamka" },
          ],
        },
        alibi: { say: "V knihovně. Vracel jsem knihu o sopkách a pak jsem si četl. Paní Svobodová tam byla taky.", choices: [] },
        saw: {
          say: "Prošel jsem halou někdy po dvanácté. Bára stála u vitríny a něco v ruce otáčela. Myslel jsem, že chystá výzdobu.",
          choices: [],
        },
        poznamka: {
          say: "Tohle jsem napsal po soutěži, když jsem byl naštvaný. Chtěl jsem příští rok vyhrát znovu, fér a poctivě. Pohár bych neschoval, to bych si vlastně vzal sám.",
          choices: [],
        },
      },
    },
    {
      id: "w_kozak",
      name: "pan Kozák",
      role: "školník",
      suspectId: "kozak",
      intro: "Má kapsu plnou šroubků a na krku svazek klíčů, který cinká při každém kroku.",
      nodes: {
        start: {
          say: "Dobrý den. Když se něco ztratí, hledá se školník. Zeptejte se, ať máme klid.",
          choices: [
            { text: "Kdy jsi pohár viděl naposledy?", next: "last" },
            { text: "Kde jsi byl potom?", next: "alibi", reveals: ["s_kozak_claim"] },
            { text: "Kdo má klíč od vitríny?", next: "klic" },
          ],
        },
        last: { say: "Ve tři čtvrtě na dvanáct, při obchůzce. Stál na místě, vyleštěný jako zrcadlo. Zamkl jsem a šel do tělocvičny.", choices: [] },
        alibi: { say: "Celé odpoledne jsem vyměňoval světla v tělocvičně. Trenér mi držel žebřík, tak by to mohl potvrdit.", choices: [] },
        klic: { say: "Hlavní nosím na krku já. Záložní visí na vrátnici a půjčuje se jen proti podpisu. Tomu se říká pořádek.", choices: [] },
      },
    },
    {
      id: "w_svobodova",
      name: "paní Svobodová",
      role: "hlavní pořadatelka",
      suspectId: "svobodova",
      intro: "Žongluje s hromádkou diplomů a spěchá, ale kvůli tobě se zastaví.",
      nodes: {
        start: {
          say: "Připravovali jsme to celé týdny. Řekni, že pohár najdeš, prosím.",
          choices: [
            { text: "Kde jste byla?", next: "alibi", reveals: ["s_svob_claim"] },
            { text: "Myslíte, že to někdo udělal schválně?", next: "hypo" },
          ],
        },
        alibi: { say: "V knihovně, tiskla jsem diplomy. Ondřej tam seděl vedle u okna.", choices: [] },
        hypo: {
          say: "Nechci nikoho napadat. Ondřej byl po soutěži dost rozmrzelý, ale to ještě nic neznamená. Žádná věta bez důkazu nemá cenu.",
          choices: [],
        },
      },
    },
  ],
  motives: [
    { id: "m_oprava", text: "Chtěla nenápadně opravit chybu na štítku, než si jí kdokoli všimne." },
    { id: "m_zavist", text: "Chtěla pohár mít sama pro sebe." },
    { id: "m_zert", text: "Chtěla ostatním připravit žert." },
    { id: "m_pomsta", text: "Chtěla se pomstít vítězce." },
  ],
  solution: { culpritId: "bara", motiveId: "m_oprava" },
  wrong: {
    ondra:
      "Ondřej měl důvod být naštvaný, jenže zámek vitríny je nepoškozený a on nemá žádný klíč. Zlost sama nic neprokazuje a jeho knihovna je doložená kartou. Z toho, že měl motiv, ještě neplyne, že to udělal.",
    kozak:
      "Pan Kozák má klíč, ale zápis v tělocvičně, který podepsal trenér, pokrývá celou dobu, kdy pohár mohl zmizet. Kdo je ověřeně jinde, nemohl být u vitríny.",
    svobodova:
      "Paní Svobodová má záložní klíč a mohla by, jenže nemá žádný důvod a nic ji nespojuje s dílnou ani s pohárem. Tiskárna jí zabírá jen část doby, takže příležitost je jen teoretická. Kdo má jen prostředek a příležitost, ještě není viník.",
    accident:
      "Pohár nespadl ani se sám neztratil. Vitrína byla odemčená klíčem a v dílně se našel hadřík i prach z leštění. Něco takového se nestane náhodou.",
  },
  epilogue:
    "Bára objednala gravírování štítku a až při převzetí si všimla, že vítězka má špatně napsané příjmení. Do slavnosti zbývalo málo času a štítek objednávala ona sama, takže se styděla. Vzala záložní klíč, odnesla pohár do dílny, aby ho vyleštila a nechala přebrousit štítek, a nechtěla o tom nikomu říct. Nachytal ji až rozpor mezi jejím alibi a záznamem čtečky. Pohár se vrátil na místo, štítek opravili a slavnost proběhla s úsměvem. Chyby se dají napravit líp, když o nich člověk řekne dřív.",
};
