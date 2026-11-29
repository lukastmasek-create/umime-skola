// Všechny texty detektivních případů (česky), kromě textů samotných případů, které jsou v datech.
import type { AccuseMessages, LinkMessages, PlacementMessages, Technique } from "./logic";
import type { Pillar } from "./types";

export const T = {
  metaTitle: "Detektivní případy",
  metaDescription: "Pokusná hra: tři malé záhady ze školy. Prohlížej místa, vyslýchej svědky, hledej rozpory a podlož obvinění důkazy.",
  title: "Školní detektiv",
  lead:
    "Ve škole se něco ztratilo nebo rozbilo a ty zjišťuješ, kdo za to může. Prohlédni místa, vyslechni svědky, srovnej jejich slova se záznamy a na tabuli propoj, co k sobě patří. Obvinit smíš jen s důkazy v ruce.",
  loading: "Otevírám kancelář…",
  errorTitle: "Detektivní kancelář se nepodařila otevřít",
  errorBody: "Něco se pokazilo. Tvůj postup zůstal uložený, zkus to znovu.",
  errorRetry: "Zkusit znovu",

  listTitle: "Vyber případ",
  difficulty: ["", "Snadný", "Střední", "Těžší"],
  start: "Začít vyšetřování",
  resume: "Pokračovat",
  back: "Zpět na seznam",
  solved: "Vyřešeno",
  notSolved: "Zatím nevyřešeno",
  stars: (n: number) => `${n} z 3 hvězd`,
  resetProgress: "Smazat postup v tomto případu",
  resetConfirm: "Opravdu smazat postup v tomto případu?",
  storageNote: "Postup se ukládá jen v tomto prohlížeči.",
  noStorage: "Prohlížeč neumožňuje ukládání, postup se zachová jen do zavření stránky.",

  tabs: { places: "Místa", witnesses: "Svědkové", timeline: "Časová osa", board: "Tabule", accuse: "Obvinění" },
  tabsLabel: "Části vyšetřování",
  summaryFound: (e: number, s: number) => `Nalezeno ${e} důkazů, na časové ose ${s} záznamů.`,

  places: {
    pick: "Kam se půjdeš podívat?",
    inspect: "Prohlédnout",
    inspected: "Prohlédnuto",
    foundEvidence: "Nový důkaz",
    nothing: "Nic zvláštního.",
    evidenceBox: "Sebrané důkazy",
    noEvidence: "Zatím žádné důkazy.",
    crimeScene: "místo činu",
  },
  witnesses: {
    pick: "S kým si promluvíš?",
    talk: "Mluvit",
    back: "Zpátky k otázkám",
    askNext: "Na co se zeptáš dál?",
    showEvidence: "Ukázat důkaz",
    newStatements: "Nové na časové ose",
    newEvidence: "Svědek ti předal důkaz",
    suspectTag: "podezřelý",
    witnessTag: "svědek",
  },
  timeline: {
    title: "Časová osa",
    lead: "Seřazeno podle času. Ověřené záznamy (kamery, čtečky, podpisy) mají v sobě pevné datum, tvrzení svědků jsou jen jejich slova.",
    crimeWindow: "Doba, kdy k činu muselo dojít",
    verified: "záznam",
    claimed: "tvrzení",
    empty: "Zatím nemáš žádné výpovědi. Promluv se svědky a prohlédni místa.",
    checkButton: "Kde se časy nesedí?",
    checkHint: "Najde výpovědi, které se nemohou obě zakládat na pravdě.",
    noConflicts: "Zatím žádné rozpory. Možná ještě chybí výpověď nebo záznam.",
    lie: (who: string, from: string, to: string, min: number) =>
      `${who}: v čase ${from} až ${to} je u něj tvrzení, které vyvrací ověřený záznam. Překrývají se ${min} min.`,
    dispute: (who: string, min: number) =>
      `${who}: dvě tvrzení si odporují (${min} min se překrývají). Jeden ze svědků se mýlí, nebo nemluví pravdu.`,
    where: "kde",
  },
  board: {
    title: "Důkazní tabule",
    lead:
      "Přetáhni důkaz na podezřelého nebo na oporu obvinění (prostředek, příležitost, motiv). Bez myši použij nabídku Umístit na. Spojit můžeš dvě věci provázkem: odporují si, nebo se potvrzují.",
    empty: "Tabule je prázdná. Nejdřív najdi důkazy a výpovědi.",
    pool: "Nezařazené podklady",
    place: "Umístit na",
    noPlace: "Nikam (zpět do hromádky)",
    link: "Propojit",
    linkTo: "Spojit s tímto",
    linkingFrom: (title: string) => `Vybral jsi: ${title}. Teď vyber, s čím to propojit.`,
    cancelLink: "Zrušit propojení",
    kindAsk: "Jak spolu souvisejí?",
    contradicts: "Odporují si",
    supports: "Potvrzují se",
    links: "Provázky",
    noLinks: "Zatím žádné provázky.",
    removeLink: "Odebrat provázek",
    check: "Zkontrolovat tabuli",
    checkResult: "Co si o tabuli myslí detektivní rádce",
    suspectSlot: "Podezřelý",
    pillarSlot: "Opora obvinění",
    drop: "Sem přetáhni",
    allGood: "Zatím nic nesedí špatně. Tak pokračuj.",
    placementTitle: "Umístění",
    linkTitle: "Provázky",
    nothingToCheck: "Není co kontrolovat, tabule je prázdná.",
    cardEvidence: "důkaz",
    cardStatement: "výpověď",
    ok: "Sedí",
    notOk: "Nesedí",
  },
  accuse: {
    title: "Obvinění",
    lead: "Vyber, kdo to podle tebe udělal, jaký měl důvod a které důkazy to prokazují. Bez aspoň jednoho důkazu obvinění nepodáš.",
    whoLabel: "Kdo to udělal?",
    accident: "Nikdo, byla to náhoda",
    motiveLabel: "Proč to udělal?",
    evidenceLabel: "Důkazy, o které se obvinění opírá",
    noEvidence: "Nemáš žádné důkazy. Prohlédni nejdřív místa.",
    submit: "Podat obvinění",
    needEvidence: "Vyber aspoň jeden důkaz.",
    needSuspect: "Vyber, koho obviňuješ.",
    needMotive: "Vyber důvod.",
    again: "Zkusit jiné obvinění",
    resultTitle: "Výsledek",
    grades: {
      A: { title: "Případ uzavřen", text: "Správný viník, důkazy na všech třech oporách a správný motiv. Přesně takhle se to dělá." },
      B: { title: "Správně, ale s mezerami", text: "Viník sedí, jenže obvinění se nedrží celé na důkazech. U soudu by si obhájce našel slabé místo." },
      C: { title: "Trefa, ne důkaz", text: "Uhodl jsi správně, ale tvé důkazy to neprokazují. Dobrý detektiv nehádá, dokazuje." },
      D: { title: "Chybné obvinění", text: "Obviněný je nevinný, nebo za to nikdo nemůže. Přečti si, co ho zbavuje, a zkus to znovu." },
    },
    pillarsTitle: "Opory obvinění",
    pillarProven: "doloženo důkazem",
    pillarMissing: "chybí",
    motiveCorrect: "Motiv sedí.",
    motiveWrong: "Motiv nesedí.",
    issuesTitle: "Chyby v úvaze a tipy",
    mistake: "Chyba",
    tip: "Tip",
    explainTitle: "Jak to bylo doopravdy",
    whyNot: "Proč to nebyl on",
  },
  pillars: {
    means: { name: "Prostředek", desc: "Jak to mohl udělat?" },
    opportunity: { name: "Příležitost", desc: "Kdy a kde na to měl čas?" },
    motive: { name: "Motiv", desc: "Proč to udělal?" },
  } satisfies Record<Pillar, { name: string; desc: string }>,

  techniques: {
    deduction: {
      name: "Dedukce",
      text: "Z faktů, které platí, odvodíš závěr, který z nich nutně plyne. Příležitost, prostředek a motiv musí platit všechny tři: když jedno chybí, závěr nedrží.",
    },
    elimination: {
      name: "Vylučování",
      text: "Postupně škrtáš ty, u nichž to nejde, až zbyde jediná možnost. Funguje jen tehdy, když opravdu ověříš každého, ne jen toho, kdo se ti zdá nejpodezřelejší.",
    },
    contradiction: {
      name: "Hledání rozporu",
      text: "Dvě věci, které se nemohou obě stát, prozradí, že jedna je nepravda. Člověk nemůže být ve stejnou chvíli na dvou místech. Když ověřený záznam odporuje slovům, věř záznamu.",
    },
    confirmation: {
      name: "Konfirmační zkreslení",
      text: "Máme sklon všímat si jen toho, co potvrzuje to, čemu už věříme, a ostatní nechat stranou. Detektiv musí hledat i důkazy, které jeho tipu odporují, a vzít je vážně.",
    },
  } satisfies Record<Technique, { name: string; text: string }>,
  techniqueTitle: "Techniky úvahy",
} as const;

export const pillarName = (p: Pillar) => T.pillars[p].name.toLowerCase();

export const linkMessages: LinkMessages = {
  contradictLie: (who, time, min) =>
    `Rozpor potvrzen. ${who} to tvrdí jinak, než ukazuje ověřený záznam (od ${time}, ${min} min). Záznam se nemýlí, a tak tvrzení neplatí.`,
  contradictDispute: (who, min) =>
    `Rozpor potvrzen. Ke stejnému času (${min} min) o ${who} dva svědkové říkají něco, co se nedá spojit. Jeden z nich se mýlí.`,
  noContradiction:
    "Tyhle dvě věci si neodporují. Rozpor vznikne, až když se o stejné osobě ve stejný čas tvrdí, že byla na dvou různých místech. Zkus je spojit jako potvrzení, nebo hledej jinde.",
  supportButConflict: "Tyhle dvě věci si naopak odporují, takže se nemohou potvrzovat. Zkus provázek označit jako rozpor.",
  supportNoCommon: "Netýkají se stejné osoby, takže se nemají o co opřít. Nespojuj věci jen proto, že leží vedle sebe.",
  supportOpposite: (who) => `Jeden důkaz ${who} usvědčuje a druhý ho zbavuje. Takové dva se nepotvrzují, ale vyvažují.`,
  supportOk: (who) => `Obě věci míří na stejnou osobu (${who}) a nijak si neodporují. Takové propojení dává smysl.`,
};

export const placementMessages: PlacementMessages = {
  suspectOk: (who) => `Patří k osobě ${who}.`,
  suspectClears: (who) => `Tenhle důkaz zbavuje podezření osobu ${who}. Takové věci taky patří na tabuli, protože vylučují.`,
  suspectNo: (who) => `K osobě ${who} tohle nepatří.`,
  pillarOk: (p) => `Opravdu něco dokazuje o opoře: ${p}.`,
  pillarNo: (p) => `O opoře ${p} tohle nic nedokazuje.`,
};

const list = (s: string) => s || "nikoho";

export const accuseMessages: AccuseMessages = {
  confirmation: (who, titles) =>
    `Obvinil jsi osobu ${who}, ačkoli jsi našel důkaz, který ji zbavuje: ${titles}. Tohle je konfirmační zkreslení: všiml sis jen toho, co se k tvému tipu hodí.`,
  confirmationSelected: (titles) => `Mezi důkazy, o které se opíráš, jsou věci, které obviněnému naopak svědčí: ${titles}.`,
  eliminationWrong: (names) => `Kdybys vyloučil ostatní (${list(names)}), zbyl by ti někdo jiný. Vylučování funguje jen, když projdeš všechny.`,
  eliminationTip: (names) => `Vylučování by ti pomohlo: ještě sis nepotvrdil, že nejsou vinni ${list(names)}.`,
  contradictionOther: (who) => `U osoby ${who} jsi rozpor našel, ale ostatní tři opory jsou na tom hůř. Rozpor sám ještě neříká, kdo to udělal.`,
  contradictionNone: (who) => `U osoby ${who} nikde nesedí rozpor mezi slovy a záznamem. Žádný lhář, žádná nepravda.`,
  contradictionUnused: (who) =>
    `Našel jsi rozpor u osoby ${who}, ale důkaz, který ho potvrzuje, jsi do obvinění nevzal. Nejsilnější opora zůstala nevyužitá.`,
  deductionMissing: {
    means: "Chybí prostředek. Bez toho, jak to mohl udělat, zůstává obvinění jen dohadem.",
    opportunity: "Chybí příležitost. To, že měl důvod, ještě neznamená, že tam byl.",
    motive: "Chybí motiv. Kdo neví, proč to udělal, ten ještě nezná celý příběh.",
  },
  deductionWrong: "Z toho, že někdo mohl, neplyne, že to udělal.",
  motiveWrong: "Zvolený motiv nesedí na důkazy. Hádání důvodů bez opory je spekulace.",
  accident: "Obvinění z náhody neobstojí: nalezené věci ukazují na záměrné jednání, ne na nehodu. Při dedukci se nesmí přeskočit stopy.",
  noMotive: "Chybí motiv: vyber, proč to podle tebe udělal.",
  strayEvidence: (titles) => `Do obvinění jsi vzal i důkazy, které s obviněným nesouvisejí nebo ho zbavují: ${titles}. Nahodilé důkazy obvinění oslabují.`,
};
