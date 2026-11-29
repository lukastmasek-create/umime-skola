import type { Mystery } from "../types";

const t = (h: number, m = 0) => h * 60 + m;

/** Případ 3: Zmizelý Atlas nočního nebe. */
export const ATLAS: Mystery = {
  id: "atlas",
  title: "Zmizelý Atlas nočního nebe",
  tagline: "Vzácná kniha se nesmí půjčovat. Přesto zmizela.",
  difficulty: 3,
  intro:
    "V depozitáři školní knihovny stojí Atlas nočního nebe, stará kniha s ručně kolorovanými mapami souhvězdí. Smí se číst jen u pultu. V 14:00 ho paní knihovnice zkontrolovala a stál na polici. V 15:30 je police prázdná a v celé škole se šeptá, že to byl Vojta, který před rokem nevrátil tři knihy. Ale šeptání není důkaz. Najdi, kdo atlas odnesl a proč.",
  crime: { placeId: "knihovna", from: t(14), to: t(15, 30), what: "zmizel Atlas nočního nebe" },
  suspects: [
    { id: "vojta", name: "Vojta Marek", role: "žák 8. B", about: "Dřív zapomínal vracet knihy a dodnes se mu to připomíná." },
    { id: "hruba", name: "paní Hrubá", role: "knihovnice", about: "Zná polici po polici, ale nerada vydává vzácné svazky." },
    { id: "sova", name: "pan Sova", role: "učitel fyziky, vede astronomický kroužek", about: "Nadšený pozorovatel, který zvládne mluvit o hvězdách hodinu bez nadechnutí." },
    { id: "klara", name: "Klára Nováčková", role: "žákyně 9. A, asistentka kroužku", about: "Ráda kreslí hvězdné mapy a píše si do sešitu všechno, co ji napadne." },
  ],
  places: [
    {
      id: "knihovna",
      name: "Školní knihovna a depozitář",
      intro: "Hlavní místnost s křesly a za zamčenými dveřmi depozitář se vzácnými knihami.",
      spots: [
        { id: "police", label: "Prázdná police v depozitáři", note: "Mezi dvěma knihami zeje mezera. Na prachu je vidět obdélník, kde atlas stál." },
        { id: "ctecka", label: "Čtečka u depozitáře", note: "Čtečka zaznamenává každý vstup.", evidenceId: "e_ctecka" },
        { id: "klice", label: "Svazek klíčů u pultu", note: "Papírek s popisem klíčů.", evidenceId: "e_klice" },
        { id: "vydej", label: "Výpůjční terminál", note: "Pult eviduje každou vydanou knihu.", evidenceId: "e_vydej" },
        { id: "karta", label: "Karta čtenáře Vojty", note: "Starý záznam s několika upomínkami.", evidenceId: "e_historie" },
      ],
    },
    {
      id: "kabinet",
      name: "Kabinet fyziky",
      intro: "Hromada dalekohledů, drátů a plakátů. U okna kopírka a stůl pod skenerem.",
      spots: [
        { id: "kopirka", label: "Kopírka a skener", note: "Kopírka si pamatuje poslední úlohy.", evidenceId: "e_kopirka" },
        { id: "plakat", label: "Plakát na stole", note: "Rozdělaný plakát k výstavě Noční nebe.", evidenceId: "e_plakat" },
      ],
    },
    {
      id: "hvezdarna",
      name: "Střešní terasa s dalekohledem",
      intro: "Z terasy je vidět celé město. Za dne je tu klid a jen dalekohled míří k obloze.",
      spots: [
        { id: "listina", label: "Prezenční listina kroužku", note: "Papír s podpisy členů a časy.", evidenceId: "e_prezencka" },
        { id: "sesit", label: "Klářin sešit", note: "Sešit zapomenutý u dalekohledu.", evidenceId: "e_klara" },
      ],
    },
    {
      id: "ucebna",
      name: "Učebna informatiky",
      intro: "Řady počítačů a tiché cvakání klávesnic. U dveří papír s pravidly.",
      spots: [
        { id: "log", label: "Záznam přihlášení", note: "Učitel informatiky ti ukáže výpis.", evidenceId: "e_pc" },
      ],
    },
  ],
  evidence: [
    {
      id: "e_ctecka",
      title: "Čtečka depozitáře: vstup v 14:08",
      text: "Čtečka zapsala: „14:08 vstup, karta Sova J., 14:12 odchod.“ Dovnitř se dostane jen karta učitele nebo klíč knihovnice. Jiný vstup v odpoledni nebyl.",
      proves: [{ suspect: "sova", pillar: "opportunity" }],
      statements: ["s_sova_card"],
    },
    {
      id: "e_kopirka",
      title: "Kopírka: sken 18 stran v 14:40",
      text: "Kopírka v kabinetu fyziky zapsala sken 18 stran, 14:40 až 14:55. Na okraji skenu je vidět razítko školní knihovny a část mapy souhvězdí Orion. Atlas tedy ležel v kabinetu.",
      proves: [{ suspect: "sova", pillar: "means" }],
      statements: ["s_sova_copy"],
    },
    {
      id: "e_plakat",
      title: "Rozdělaný plakát k výstavě Noční nebe",
      text: "Plakát obsahuje mapu souhvězdí, která se do posledního čárku shoduje se stránkou atlasu. Výstava je v pondělí a pan Sova ji pořádá.",
      proves: [{ suspect: "sova", pillar: "motive" }],
    },
    {
      id: "e_prezencka",
      title: "Prezenční listina kroužku",
      text: "Klára se podepsala v 14:15, kroužek skončil v 15:30. Vedoucí kroužku se do listiny nepodepisuje, takže u pana Sovy žádný podpis není.",
      statements: ["s_klara_rec"],
    },
    {
      id: "e_klara",
      title: "Klářin sešit s poznámkou",
      text: "Na okraji Klářina sešitu: „Atlas bych chtěla mít doma! Ukradla bych ho, kdyby šlo. Ale to se přece nedělá.“ Je to vtip a okolo jsou nakreslená malá srdíčka.",
      proves: [{ suspect: "klara", pillar: "motive" }],
    },
    {
      id: "e_pc",
      title: "Přihlášení v učebně informatiky",
      text: "Výpis ze serveru: Vojta se přihlásil v 13:55 a odhlásil v 15:40. Mezitím psal text a ukládal ho po pěti minutách, takže je nepřetržitě vidět, že na počítači pracoval.",
      clears: ["vojta"],
      statements: ["s_vojta_log"],
    },
    {
      id: "e_klice",
      title: "Popis klíčů od depozitáře",
      text: "Depozitář odemyká klíč knihovnice nebo čtečka s oprávněním učitele. Paní Hrubá klíč nosí u sebe.",
      proves: [{ suspect: "hruba", pillar: "means" }],
    },
    {
      id: "e_vydej",
      title: "Výdej knihy v 14:20 u pultu",
      text: "Terminál: „14:20 výdej knihy čtenáři, obsluhovala Hrubá.“ Paní Hrubá seděla v tu chvíli u pultu a před sebou měla frontu dětí.",
      statements: ["s_hruba_pult"],
    },
    {
      id: "e_historie",
      title: "Stará čtenářská karta Vojty",
      text: "Na kartě jsou tři upomínky z minulého roku. Všechny knihy se nakonec vrátily a letos je karta čistá. Minulost ještě neříká, co se stalo dnes.",
    },
  ],
  statements: [
    { id: "s_sova_claim", suspectId: "sova", placeId: "hvezdarna", from: t(14), to: t(15, 30), text: "Celé odpoledne jsem byl na terase s dětmi.", verified: false, source: "pan Sova" },
    { id: "s_sova_card", suspectId: "sova", placeId: "knihovna", from: t(14, 8), to: t(14, 12), text: "Kartou otevřel depozitář a byl tam čtyři minuty.", verified: true, source: "Čtečka depozitáře" },
    { id: "s_sova_copy", suspectId: "sova", placeId: "kabinet", from: t(14, 40), to: t(14, 55), text: "V kabinetu skenoval 18 stran.", verified: true, source: "Kopírka" },
    { id: "s_hruba_saw", suspectId: "sova", placeId: "kabinet", from: t(14, 45), to: t(14, 55), text: "Viděla jsem ho vycházet z kabinetu s hromadou papírů.", verified: false, source: "paní Hrubá" },
    { id: "s_hruba_claim", suspectId: "hruba", placeId: "knihovna", from: t(14), to: t(15, 30), text: "Seděla jsem u pultu celé odpoledne.", verified: false, source: "paní Hrubá" },
    { id: "s_hruba_pult", suspectId: "hruba", placeId: "knihovna", from: t(14, 20), to: t(14, 25), text: "Vydávala knihu u pultu.", verified: true, source: "Výpůjční terminál" },
    { id: "s_vojta_claim", suspectId: "vojta", placeId: "ucebna", from: t(14), to: t(15, 30), text: "Psal jsem v učebně informatiky referát.", verified: false, source: "Vojta" },
    { id: "s_vojta_log", suspectId: "vojta", placeId: "ucebna", from: t(13, 55), to: t(15, 40), text: "Nepřetržitě na počítači.", verified: true, source: "Záznam přihlášení" },
    { id: "s_klara_claim", suspectId: "klara", placeId: "hvezdarna", from: t(14, 15), to: t(15, 30), text: "Byla jsem na terase s kroužkem.", verified: false, source: "Klára" },
    { id: "s_klara_rec", suspectId: "klara", placeId: "hvezdarna", from: t(14, 15), to: t(15, 30), text: "Na terase podle listiny.", verified: true, source: "Prezenční listina" },
  ],
  witnesses: [
    {
      id: "w_hruba",
      name: "paní Hrubá",
      role: "knihovnice",
      suspectId: "hruba",
      intro: "Opravuje obálku knížky lepicí páskou a každou minutu se dívá na hodinky.",
      nodes: {
        start: {
          say: "Atlas jsem ráda neměla nikdy v ruce déle než půl hodiny. A teď je pryč. Zeptej se, na co chceš.",
          choices: [
            { text: "Kde jste byla odpoledne?", next: "alibi", reveals: ["s_hruba_claim"] },
            { text: "Neviděla jste někoho u kabinetu fyziky?", next: "saw", reveals: ["s_hruba_saw"] },
            { text: "Myslíte, že to byl Vojta?", next: "vojta" },
          ],
        },
        alibi: { say: "U pultu. Vydávala jsem knihy, zapisovala vrácené a čekala, kdy se někdo přihlásí. Na pár minut jsem odběhla pro čaj.", choices: [] },
        saw: {
          say: "Kolem třičtvrtě na tři jsem šla do kabinetu pro kapesník a viděla jsem pana Sovu, jak vychází s hromadou papírů. Říkal něco o posteru.",
          choices: [],
        },
        vojta: { say: "Já nevím, ale říká se to. Nechci to opakovat bez důkazu. Spíš bych se podívala, kdo kdy odemykal depozitář.", choices: [] },
      },
    },
    {
      id: "w_vojta",
      name: "Vojta Marek",
      role: "žák 8. B",
      suspectId: "vojta",
      intro: "Má obočí ve výšce, jako by se ptal, kolikátý člověk se mu dnes už ptá.",
      nodes: {
        start: {
          say: "Já vím, že si všichni myslí, že to byl já. Jenže já se letos nepřihlásil k jediné půjčce a mám čistou kartu.",
          choices: [
            { text: "Kde jsi byl odpoledne?", next: "alibi", reveals: ["s_vojta_claim"] },
            { text: "Proč si to lidé myslí?", next: "povest" },
          ],
        },
        alibi: { say: "V učebně informatiky. Psal jsem referát do dějepisu a hlásil se pod svým jménem, takže to zůstalo v logu.", choices: [] },
        povest: { say: "Kdysi jsem nevrátil tři knihy. Nevrátil jsem je jen proto, že jsem je nechal v batohu. Po roce se to pořád připomíná.", choices: [] },
      },
    },
    {
      id: "w_klara",
      name: "Klára Nováčková",
      role: "asistentka kroužku",
      suspectId: "klara",
      intro: "Kreslí do sešitu hvězdy, ale pro tebe přeruší.",
      nodes: {
        start: {
          say: "Atlas je nejkrásnější kniha, jakou jsem viděla. Moc bych ho chtěla mít doma, ale ne takhle.",
          choices: [
            { text: "Kde jsi byla odpoledne?", next: "alibi", reveals: ["s_klara_claim"] },
            { text: "Přišel pan Sova na kroužek včas?", next: "sova" },
          ],
        },
        alibi: { say: "Na terase s dalekohledem od čtvrt na tři. Pak jsme malovali souhvězdí a čekali na pana učitele.", choices: [] },
        sova: {
          say: "Přišel až těsně před třetí hodinou, celý udýchaný. Říkal, že musel něco vyřídit. A hned nás zahrnul otázkami o Orionu.",
          choices: [],
        },
      },
    },
    {
      id: "w_sova",
      name: "pan Sova",
      role: "učitel fyziky",
      suspectId: "sova",
      intro: "Stojí u okna s kávou a z kapsy mu trčí složený papír.",
      nodes: {
        start: {
          say: "Takový nešťastný den. Kniha je pryč a výstava je v pondělí. Nevím, jak to zvládneme.",
          choices: [
            { text: "Kde jste byl odpoledne?", next: "alibi", reveals: ["s_sova_claim"] },
            { text: "K čemu se hodí atlas na výstavě?", next: "vystava" },
            { text: "Ukázat výpis kopírky", next: "kopirka", requires: "e_kopirka" },
          ],
        },
        alibi: { say: "Celé odpoledne jsem byl nahoře na terase s kroužkem. Můžete se zeptat dětí.", choices: [] },
        vystava: { say: "Mapa souhvězdí z atlasu je nejlepší, co jsem kdy viděl. Takovou kvalitu bych jinde nesehnal.", choices: [] },
        kopirka: { say: "No dobře. Jenom jsem chtěl udělat poster, nic jsem nechtěl rozbít. Dopsal bych to do výpůjčky, jen jsem na to nestihl... Atlas je v kabinetu v zásuvce, vezměte ho.", choices: [] },
      },
    },
  ],
  motives: [
    { id: "m_plakat", text: "Chtěl zkopírovat mapy na plakát k výstavě a bál se, že mu atlas nikdo nepůjčí." },
    { id: "m_sbirka", text: "Chtěl si vzácnou knihu nechat do sbírky." },
    { id: "m_prodej", text: "Chtěl ji prodat sběrateli." },
    { id: "m_pomsta", text: "Chtěl se pomstít knihovnici za odmítnutou půjčku." },
  ],
  solution: { culpritId: "sova", motiveId: "m_plakat" },
  wrong: {
    vojta:
      "Vojta je ověřeně v učebně informatiky celou dobu, kdy kniha mohla zmizet. Jeho hřích z minulého roku nic nedokazuje: tehdy šlo o zapomenuté knihy, dnes má čistou kartu. Pověst není důkaz a tohle je přesně ten případ, kdy konfirmační zkreslení vede k nespravedlivému obvinění.",
    hruba:
      "Paní Hrubá má klíč, ale nemá motiv a žádný záznam ji s knihou nespojuje. Seděla u pultu, což dokládají výdeje a děti ve frontě. Příležitost a prostředek jen tak dohromady viníka nedělají.",
    klara:
      "Klára napsala, že by ráda atlas měla, ale hned dodala, že se to nedělá. Je to vtip, ne plán. Na terase ji dokládá podpis, jen první čtvrthodinu nelze doložit, a hlavně nemá přístup do depozitáře.",
    accident:
      "Kniha nezůstala někde omylem. Čtečka zapsala vstup do depozitáře a kopírka sken stránek s razítkem knihovny. Atlas někdo vědomě odnesl, ne ztratil.",
  },
  epilogue:
    "Pan Sova měl za pár dní otevřít výstavu Noční nebe a chtěl na plakát mapu souhvězdí z atlasu. Kniha se nesmí půjčovat a on se bál, že mu to paní knihovnice neodsouhlasí. Kartou otevřel depozitář, odnesl atlas do kabinetu, naskenoval stránky a chtěl ho vrátit ještě před koncem kroužku. Tvrdil, že byl celé odpoledne na terase, jenže karta v čtečce a kopírka řekly něco jiného a záznamy se nemýlí. Atlas se vrátil, Vojta dostal omluvu a škola se dozvěděla, že pověst je špatný svědek. Pan Sova teď musí příště požádat o vzácný svazek dopředu a výstava dostane od knihovny kopie zdarma.",
};
