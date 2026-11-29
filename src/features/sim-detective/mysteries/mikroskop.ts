import type { Mystery } from "../types";

const t = (h: number, m = 0) => h * 60 + m;

/** Případ 2: Rozbitý mikroskop v kabinetu přírodopisu. */
export const MIKROSKOP: Mystery = {
  id: "mikroskop",
  title: "Prasklý šroub na mikroskopu",
  tagline: "Kdo si o velké přestávce zahrál na vědce a pak zmizel?",
  difficulty: 2,
  intro:
    "Kabinet přírodopisu se po deváté hodině zamyká. Ve 9:30 byl mikroskop v pořádku a pan Šimek zavřel dveře na západku. V 9:55 našla paní učitelka Dvořáková jemný šroub ostření ulomený a pod ním škrábanec na stole. Nikdo nebyl zraněn, ale mikroskop je k ničemu a odpoledne se podle něj mělo měřit. Kdo tam byl a proč o tom mlčí?",
  crime: { placeId: "kabinet", from: t(9, 30), to: t(9, 55), what: "se rozbil šroub mikroskopu" },
  suspects: [
    { id: "ema", name: "Ema Kratochvílová", role: "žákyně 7. A, pomocnice při pokusech", about: "Pečlivá a ráda pomáhá, ale nesnáší, když se jí někdo plete do práce." },
    { id: "jonas", name: "Jonáš Rybka", role: "žák 7. A, nadšenec do pokusů", about: "Pořád něco zkoumá a občas to zkoumá dřív, než se zeptá." },
    { id: "dvorakova", name: "paní Dvořáková", role: "učitelka přírodopisu", about: "Mikroskop je její pýcha, ale ráda by ho vyměnila za modernější." },
    { id: "simek", name: "pan Šimek", role: "školní uklízeč", about: "Každé ráno vynáší tři kýble a pozná podle bot, kdo byl kde." },
  ],
  places: [
    {
      id: "kabinet",
      name: "Kabinet přírodopisu",
      intro: "Skříně s preparáty, lupy a modely buněk. Mikroskop stojí na samostatném stolku u okna.",
      spots: [
        { id: "mikroskop", label: "Rozbitý mikroskop", note: "Šroub ostření je ulomený u závitu. Vypadá to, že ho někdo moc silně točil, než se zasekl." },
        { id: "zamek", label: "Zámek dveří", note: "Pod zámkem leží plastový proužek.", evidenceId: "e_karta" },
        { id: "uklid", label: "Úklidový list na dveřích", note: "List s podpisy a časy úklidu.", evidenceId: "e_uklid" },
        { id: "podlaha", label: "Podlaha u stolku", note: "Na linoleu je stopa trávy a písku.", evidenceId: "e_trava" },
      ],
    },
    {
      id: "chodba",
      name: "Hlavní chodba",
      intro: "Dlouhá chodba se skříňkami a lavicemi. Nad schodištěm visí kamera.",
      spots: [
        { id: "kamera", label: "Záznam kamery nad schody", note: "Pan školník ti umožní prohlédnout si krátký výpis.", evidenceId: "e_kamera" },
        { id: "lavice", label: "Lavice u třídy 7. A", note: "Pod lavicí leží sešit.", evidenceId: "e_projekt" },
        { id: "klice", label: "Rozpis klíčů na nástěnce", note: "Papír s kolonkami pro každý kabinet.", evidenceId: "e_klice" },
      ],
    },
    {
      id: "jidelna",
      name: "Školní jídelna",
      intro: "Cinkají tácy, voní kakao a rohlíky.",
      spots: [
        { id: "dozor", label: "Rozpis dozoru u okénka", note: "Podepsaný list dozoru.", evidenceId: "e_dozor" },
        { id: "stoly", label: "Dlouhé stoly", note: "Nic zvláštního, jen drobky a rozlité mléko." },
      ],
    },
    {
      id: "hriste",
      name: "Školní hřiště",
      intro: "Trávník s brankami a pískoviště. Je tu větrno a o přestávce hlučno.",
      spots: [
        { id: "branka", label: "Branka s lavičkou", note: "Pod lavičkou leží zapomenutá rukavice. Nikdo se k ní nehlásí." },
      ],
    },
  ],
  evidence: [
    {
      id: "e_karta",
      title: "Odřená plastová karta ze čtenářského průkazu",
      text: "U zámku leží ohnutá karta s nápisem „Čtenář: J. Rybka“. Jazýček zámku dobře nedovírá a plastovou kartou se dá odsunout. Kdo to ví, dostane se dovnitř i bez klíče.",
      proves: [{ suspect: "jonas", pillar: "means" }],
    },
    {
      id: "e_uklid",
      title: "Úklidový list: kabinet hotov v 9:30",
      text: "„Kabinet přírodopisu uklizen, 9:15 až 9:30, zamčeno na západku. Šimek.“ Písmo je pečlivé a čas zapsaný přesně.",
      statements: ["s_simek_rec"],
    },
    {
      id: "e_trava",
      title: "Stopa trávy a písku na podlaze",
      text: "Zrnka písku jsou suchá a dávno rozdrcená, nejde o čerstvou stopu z přestávky. Tráva i písek se dostanou do školy na botách každé dítě, které o přestávce chodí ven.",
    },
    {
      id: "e_kamera",
      title: "Kamera: Jonáš na chodbě v 9:41",
      text: "Záznam z kamery nad schody: 9:40 až 9:44, Jonáš v mikině jde po chodbě směrem ke kabinetu přírodopisu, bez míče. V 9:44 mizí z obrazu.",
      proves: [{ suspect: "jonas", pillar: "opportunity" }],
      statements: ["s_jonas_cam"],
    },
    {
      id: "e_projekt",
      title: "Sešit s projektem „Život v kapce vody“",
      text: "Na poslední stránce je nákres nálevníků a poznámka „Odevzdat v pondělí. Musím si prohlédnout tu vodu z rybníka pod mikroskopem, jinak nic nenakreslím.“ Datum je dnešní.",
      proves: [{ suspect: "jonas", pillar: "motive" }],
    },
    {
      id: "e_klice",
      title: "Rozpis klíčů od kabinetu",
      text: "Klíč od kabinetu přírodopisu má paní Dvořáková a univerzální klíč pan Šimek. Dalším se klíč nevydává.",
      proves: [
        { suspect: "dvorakova", pillar: "means" },
        { suspect: "simek", pillar: "means" },
      ],
    },
    {
      id: "e_dozor",
      title: "Podepsaný dozor v jídelně",
      text: "„Ema K. pomáhala s rozdáváním mléka u okénka, 9:30 až 9:55.“ Podpis kuchařky u každého řádku.",
      clears: ["ema"],
      statements: ["s_ema_rec"],
    },
    {
      id: "e_rozpocet",
      title: "Dopis o vyřazení mikroskopu",
      text: "Paní Dvořáková dostala dopis od vedení, že starý mikroskop bude příští měsíc stejně vyřazen a nahrazen novým. Rozbít ho před tím nebylo třeba, nic by tím nezískala.",
    },
  ],
  statements: [
    { id: "s_jonas_claim", suspectId: "jonas", placeId: "hriste", from: t(9, 30), to: t(9, 55), text: "Celou přestávku jsem hrál fotbal na hřišti.", verified: false, source: "Jonáš" },
    { id: "s_jonas_cam", suspectId: "jonas", placeId: "chodba", from: t(9, 40), to: t(9, 44), text: "Šel po chodbě směrem ke kabinetu.", verified: true, source: "Kamera na chodbě" },
    { id: "s_simek_saw", suspectId: "jonas", placeId: "hriste", from: t(9, 35), to: t(9, 50), text: "Viděl jsem ho venku s míčem.", verified: false, source: "pan Šimek" },
    { id: "s_ema_saw", suspectId: "jonas", placeId: "chodba", from: t(9, 42), to: t(9, 48), text: "Šel kolem jídelny po chodbě.", verified: false, source: "Ema" },
    { id: "s_ema_claim", suspectId: "ema", placeId: "jidelna", from: t(9, 30), to: t(9, 55), text: "Pomáhala jsem rozdávat mléko.", verified: false, source: "Ema" },
    { id: "s_ema_rec", suspectId: "ema", placeId: "jidelna", from: t(9, 30), to: t(9, 55), text: "Celou dobu u okénka v jídelně.", verified: true, source: "Podepsaný dozor" },
    { id: "s_dv_claim", suspectId: "dvorakova", placeId: "chodba", from: t(9, 30), to: t(9, 55), text: "Měla jsem dozor na chodbě.", verified: false, source: "paní Dvořáková" },
    { id: "s_simek_claim", suspectId: "simek", placeId: "chodba", from: t(9, 30), to: t(9, 55), text: "Myl jsem podlahu na chodbě u jídelny.", verified: false, source: "pan Šimek" },
    { id: "s_simek_rec", suspectId: "simek", placeId: "kabinet", from: t(9, 15), to: t(9, 30), text: "Uklízel kabinet a zamkl ho.", verified: true, source: "Úklidový list" },
  ],
  witnesses: [
    {
      id: "w_jonas",
      name: "Jonáš Rybka",
      role: "žák 7. A",
      suspectId: "jonas",
      intro: "Sedí na parapetu a nervózně si vykrucuje popruh batohu.",
      nodes: {
        start: {
          say: "Mikroskop? Slyšel jsem. Já s tím nemám nic společného, o velké přestávce se hraje fotbal.",
          choices: [
            { text: "Kde jsi byl o velké přestávce?", next: "alibi", reveals: ["s_jonas_claim"] },
            { text: "Co děláš o víkendu?", next: "projekt" },
            { text: "Ukázat záznam z kamery", next: "kamera", requires: "e_kamera" },
            { text: "Ukázat kartu od zámku", next: "karta", requires: "e_karta" },
          ],
        },
        alibi: { say: "Na hřišti. Celou dobu. Hráli jsme na dva góly a já chytal. Zeptejte se kohokoli.", choices: [] },
        projekt: { say: "Dělám projekt o životě v kapce vody. V pondělí ho mám odevzdat a ještě nemám nic nakreslené.", choices: [] },
        kamera: {
          say: "To... jsem si zašel pro vodu na chodbu. Jenom na chvíli. Do kabinetu jsem nešel, to přísahám.",
          choices: [],
        },
        karta: {
          say: "Tu jsem asi ztratil někde na chodbě. Taková karta se ztratí snadno, ne?",
          choices: [],
        },
      },
    },
    {
      id: "w_ema",
      name: "Ema Kratochvílová",
      role: "žákyně 7. A",
      suspectId: "ema",
      intro: "Rovná si pásky v pouzdře a vypadá, že odpoví přesně.",
      nodes: {
        start: {
          say: "Já jsem o přestávkách dozor v jídelně. Nic jsem neviděla, mám plné ruce kelímků.",
          choices: [
            { text: "Kde jsi byla?", next: "alibi", reveals: ["s_ema_claim"] },
            { text: "Viděla jsi někoho na chodbě?", next: "saw", reveals: ["s_ema_saw"] },
          ],
        },
        alibi: { say: "V jídelně u okénka, od půl desáté do pěti minut před desátou. Můžete se podívat na rozpis.", choices: [] },
        saw: {
          say: "Když jsem šla odnést tác, prošel kolem Jonáš. Mířil někam k pravému křídlu, kde je kabinet přírodopisu. Tak za deset deset, možná.",
          choices: [],
        },
      },
    },
    {
      id: "w_dvorakova",
      name: "paní Dvořáková",
      role: "učitelka přírodopisu",
      suspectId: "dvorakova",
      intro: "Drží rozbitý šroub v kapesníku a má unavené oči.",
      nodes: {
        start: {
          say: "Ten mikroskop mám patnáct let. Je mi spíš smutno než zlobím se. Co potřebuješ vědět?",
          choices: [
            { text: "Kde jste byla o přestávce?", next: "alibi", reveals: ["s_dv_claim"] },
            { text: "Proč byl mikroskop tak důležitý?", next: "dulezity" },
            { text: "Požádat o dopis o vyřazení mikroskopu", next: "dopis", gives: ["e_rozpocet"] },
          ],
        },
        alibi: { say: "Měla jsem dozor na chodbě. Chodily tam děti, kdo má dozor, ten se neposadí.", choices: [] },
        dulezity: { say: "Byl dobrý a spolehlivý. Děti si na něm poprvé prohlédly cibulovou buňku. Nahradit se dá, ale není to totéž.", choices: [] },
        dopis: {
          say: "Tady je. Stejně se měl příští měsíc vyřadit. Kdybych chtěla mikroskop dostat z cesty, stačilo počkat.",
          choices: [],
        },
      },
    },
    {
      id: "w_simek",
      name: "pan Šimek",
      role: "školní uklízeč",
      suspectId: "simek",
      intro: "Opírá se o násadu mopu a mluví tiše a klidně.",
      nodes: {
        start: {
          say: "To je ale nešťastná věc. Kabinet jsem uklidil a zamkl, to vám řeknu.",
          choices: [
            { text: "Kde jste byl po půl desáté?", next: "alibi", reveals: ["s_simek_claim"] },
            { text: "Neviděl jste Jonáše?", next: "saw", reveals: ["s_simek_saw"] },
            { text: "Kdo má klíč od kabinetu?", next: "klic" },
          ],
        },
        alibi: { say: "Myl jsem podlahu na chodbě u jídelny. Kdo chce ven, musí překročit mokré místo, tak si toho všimnu.", choices: [] },
        saw: { say: "Jonáše jsem viděl venku s míčem. Takový živý kluk, ten se na hřišti ztratit nedá. Tak mezi půl a deseti.", choices: [] },
        klic: { say: "Paní Dvořáková a já, to je všechno. Děti ho nemají a nikdy nemají mít.", choices: [] },
      },
    },
  ],
  motives: [
    { id: "m_zvedavost", text: "Chtěl si prohlédnout vzorek vody pro svůj projekt, mikroskop mu při zaostřování praskl a bál se to přiznat." },
    { id: "m_zlost", text: "Zlobil se na učitelku a chtěl jí něco zkazit." },
    { id: "m_sazka", text: "Vsadil se s kamarády, že se do kabinetu dostane." },
    { id: "m_pisemka", text: "Chtěl zabránit odpolednímu měření." },
  ],
  solution: { culpritId: "jonas", motiveId: "m_zvedavost" },
  wrong: {
    ema: "Ema je zbavená podezření: podepsaný dozor v jídelně pokrývá celou dobu, kdy mikroskop mohl praskat. Svědek, který je ověřeně jinde, nemůže být v kabinetu.",
    dvorakova:
      "Paní Dvořáková má klíč a nebylo by těžké se tam dostat, jenže nic dalšího ji nespojuje s činem. Mikroskop se měl stejně vyřadit, takže neměla žádný důvod ho rozbít. Mít klíč a být podezřelý je ještě daleko od důkazu.",
    simek:
      "Pan Šimek má univerzální klíč, ale kabinet zamkl už v 9:30 a nic nenasvědčuje tomu, že by se vrátil. Uklízeč, který svou práci dobře odvede, není důvodem k obvinění. Jeho tvrzení, že viděl Jonáše venku, navíc odporuje kameře.",
    accident:
      "Šroub nepraskl sám od sebe: na zámku leží ohnutá karta a kamera zachytila někoho, kdo šel ke kabinetu. Nešlo o nehodu při úklidu, někdo se do kabinetu dostal.",
  },
  epilogue:
    "Jonáš měl v pondělí odevzdat projekt a chtěl si prohlédnout vodu z rybníka. Zámek kabinetu znal, protože jazýček nedovírá, a plastovou kartou ho odsunul. Při zaostřování ale šroub otočil příliš silně a ulomil ho. Polekal se, vrátil se na hřiště a tvrdil, že tam byl celou dobu. Svědkové si pletli časy, ale kamera nelhala. Nakonec se Jonáš přiznal paní učitelce a ta mu místo trestu půjčila starší lupu. Mikroskop dostane brzy nástupce a opravený šroub si nechá do vitríny.",
};
