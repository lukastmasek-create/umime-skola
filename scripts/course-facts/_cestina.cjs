// Čeština: ověřená jazyková data pro banky kurzů.
// Soubor začíná podtržítkem, generátor ho nenačítá jako banku kurzů.
"use strict";

// ---------- vyjmenovaná slova ----------
const VYJM = {
  B: ["být", "bydlet", "byt", "příbytek", "obyvatel", "bylina", "kobyla", "býk", "bystrý", "bílý", "bít", "nabít", "dobýt", "aby", "kdyby"],
  L: ["lysý", "lýtko", "lýko", "lyže", "pelyněk", "plynout", "plytký", "slyšet", "mlýn", "blýskat se", "polykat", "vzlykat", "lísat se", "lýčený"],
  M: ["my", "mýt", "mýtit", "zamykat", "smýkat", "dmýchat", "chmýří", "hmyz", "mýval", "myš", "hlemýžď", "mýto", "mýdlový", "myslit", "přemýšlet"],
  P: ["pýcha", "pytel", "pysk", "netopýr", "pykat", "kopýtko", "klopýtat", "třpytit se", "pyl", "pylník", "pyžamo", "pytel", "pýřit se"],
  S: ["syn", "sytý", "sýr", "sýkora", "sysel", "sýček", "usychat", "sýpka", "syrový", "sýrový", "sylaba"],
  V: ["vydra", "výr", "výt", "vysoký", "výt", "zvyk", "žvýkat", "výheň", "povyk", "vyza", "výskat"],
  Z: ["zvyk", "zvykat", "žvýkat", "vzlykat", "jazyk", "jazylka", "kukla", "puzzle"],
};

// pravopisné dvojice: [slovo s mezerou, správné písmeno, vysvětlení]
const PRAVOPIS = [
  ["b_dlet", "y", "bydlet – vyjmenované slovo po B"],
  ["ob_vatel", "y", "obyvatel – vyjmenované slovo po B"],
  ["b_strý", "y", "bystrý – vyjmenované slovo po B"],
  ["kob_la", "y", "kobyla – vyjmenované slovo po B"],
  ["b_k", "ý", "býk – vyjmenované slovo po B"],
  ["ml_n", "ý", "mlýn – vyjmenované slovo po M"],
  ["l_tko", "ý", "lýtko – vyjmenované slovo po L"],
  ["l_že", "y", "lyže – vyjmenované slovo po L"],
  ["sl_šet", "y", "slyšet – vyjmenované slovo po L"],
  ["hlem_žď", "ý", "hlemýžď – vyjmenované slovo po M"],
  ["chm_ří", "ý", "chmýří – vyjmenované slovo po M"],
  ["netop_r", "ý", "netopýr – vyjmenované slovo po P"],
  ["p_chu", "ý", "pýcha – vyjmenované slovo po P"],
  ["klop_tat", "ý", "klopýtat – vyjmenované slovo po P"],
  ["s_r", "ý", "sýr – vyjmenované slovo po S"],
  ["s_kora", "ý", "sýkora – vyjmenované slovo po S"],
  ["s_sl", "y", "sysel – vyjmenované slovo po S"],
  ["v_dra", "y", "vydra – vyjmenované slovo po V"],
  ["v_soký", "y", "vysoký – vyjmenované slovo po V"],
  ["zv_k", "y", "zvyk – vyjmenované slovo po Z"],
  ["jaz_k", "y", "jazyk – vyjmenované slovo po Z"],
  ["p_ka", "y", "pykat – vyjmenované slovo po P"],
  ["třp_tit se", "y", "třpytit se – vyjmenované slovo po P"],
  ["p_žamo", "y", "pyžamo – vyjmenované slovo po P"],
  ["s_rový", "y", "syrový – vyjmenované slovo po S"],
  ["v_r", "ý", "výr – vyjmenované slovo po V"],
  ["v_t", "ý", "výt – vyjmenované slovo po V"],
  ["pov_k", "y", "povyk – vyjmenované slovo po V"],
  ["b_tevní", "y", "byt – odvozené slovo od byt"],
  ["b_střit", "y", "bystřit – odvozené od bystrý"],
  ["l_čený", "ý", "lýčený – odvozené od lýko"],
  ["plynout", "y", "plynout – vyjmenované slovo po L"],
  ["pl_tký", "y", "plytký – vyjmenované slovo po L"],
  ["m_dlo", "ý", "mýdlo – odvozené od mýt"],
  ["sm_kat", "ý", "smýkat – vyjmenované slovo po M"],
  ["p_ry", "y", "pýry – odvozené od pyr"],
  ["s_rob", "y", "syrob – odvozené od syrový"],
  ["s_tit", "y", "sytit – odvozené od sytý"],
  ["v_jít", "y", "vyjít – odvozené od jít"],
  ["zv_kat", "ý", "žvýkat – vyjmenované slovo po Z"],
  ["jaz_kový", "y", "jazykový – odvozené od jazyk"],
  ["ozv_kat se", "ý", "ozývat se – vyjmenované slovo po Z"],
  ["m_tit", "ý", "mýtit – vyjmenované slovo po M"],
  ["dm_chat", "ý", "dmýchat – vyjmenované slovo po M"],
  ["m_val", "ý", "mýval – vyjmenované slovo po M"],
  ["zam_kat", "y", "zamykat – vyjmenované slovo po M"],
  ["us_chat", "y", "usychat – vyjmenované slovo po S"],
  ["s_pka", "ý", "sýpka – vyjmenované slovo po S"],
  ["s_ček", "ý", "sýček – vyjmenované slovo po S"],
  ["s_tý", "y", "sytý – vyjmenované slovo po S"],
  ["jaz_lka", "y", "jazylka – vyjmenované slovo po Z"],
  ["kukl_", "y", "kukly – vyjmenované slovo po Z"],
  ["zl_tý", "ý", "zlý – ne vyjmenované slovo"],
  ["l_pa", "í", "lípa – ne vyjmenované slovo"],
];

// ---------- pády ----------
const PADY = [
  ["1. pád", "kdo, co"],
  ["2. pád", "koho, čeho"],
  ["3. pád", "komu, čemu"],
  ["4. pád", "koho, co"],
  ["5. pád", "oslovení"],
  ["6. pád", "o kom, o čem"],
  ["7. pád", "s kým, s čím"],
];

const PADY_VETY = [
  ["Vidím školu", "4. pád", "vidím koho/co"],
  ["Dal jsem to kamarádovi", "3. pád", "dal komu"],
  ["bez cukru", "2. pád", "bez koho/čeho"],
  ["Houby rostou v lese", "6. pád", "v kom/v čem"],
  ["Krájím chléb nožem", "7. pád", "čím"],
  ["Petře, pojď sem", "5. pád", "oslovení"],
  ["Maminka vaří oběd", "1. pád", "kdo/co"],
  ["Auto stojí za domem", "7. pád", "za kým/za čím"],
  ["Půjčil jsem knihu sestře", "3. pád", "komu"],
  ["Bojím se bouřky", "2. pád", "koho/čeho"],
  ["Mluvili jsme o výletě", "6. pád", "o kom/o čem"],
  ["To je můj bratr", "1. pád", "kdo"],
];

// ---------- vzory ----------
const VZORY = [
  ["pán", "mužský rod – životný", "-a/-ovi"],
  ["hrad", "mužský rod – neživotný", "-u/-ě"],
  ["muž", "mužský rod – životný", "-e/-ovi"],
  ["stroj", "mužský rod – neživotný", "-e/-i"],
  ["předseda", "mužský rod – životný", "-y/-ovi"],
  ["soudce", "mužský rod – životný", "-e/-ovi"],
  ["žena", "ženský rod", "-y/-ě"],
  ["růže", "ženský rod", "-e/-i"],
  ["píseň", "ženský rod", "-ě/-i"],
  ["kost", "ženský rod", "-i/-i"],
  ["město", "střední rod", "-a/-ě"],
  ["moře", "střední rod", "-e/-i"],
  ["kuře", "střední rod", "-ete/-eti"],
  ["stavení", "střední rod", "-í/-í"],
];

// ---------- slovní druhy ----------
const SLOVNI_DRUHY = [
  ["podstatné jméno", "osoby, zvířata, věci a vlastnosti"],
  ["přídavné jméno", "vlastnosti podstatných jmen"],
  ["zájmeno", "zastupuje podstatné jméno"],
  ["číslovka", "počet nebo pořadí"],
  ["sloveso", "děj nebo stav"],
  ["příslovce", "způsob, místo nebo čas děje"],
  ["předložka", "vztah mezi slovy"],
  ["spojka", "spojuje věty nebo slova"],
  ["částice", "výraz postoje mluvčího"],
  ["citoslovce", "zvuky nebo pocity"],
];

const SLOVNI_DRUHY_PRIKLADY = [
  ["strom", "podstatné jméno"], ["rychlý", "přídavné jméno"],
  ["on", "zájmeno"], ["pět", "číslovka"], ["běží", "sloveso"],
  ["rychle", "příslovce"], ["pod", "předložka"], ["protože", "spojka"],
  ["ach", "citoslovce"], ["prý", "částice"], ["kniha", "podstatné jméno"],
  ["třetí", "číslovka"], ["my", "zájmeno"], ["krásně", "příslovce"],
  ["a", "spojka"], ["na", "předložka"], ["naštěstí", "částice"],
  ["hop", "citoslovce"], ["zelený", "přídavné jméno"], ["psát", "sloveso"],
];

module.exports = { VYJM, PRAVOPIS, PADY, PADY_VETY, VZORY, SLOVNI_DRUHY, SLOVNI_DRUHY_PRIKLADY };

// popisy vyjmenovaných slov (pro doplňování písmen)
const VYJM_POPISY = {
  B: [
    ["b_t (existovat)", "existovat", "y"], ["b_dlet (mít domov)", "mít domov", "y"],
    ["b_t (dům k bydlení)", "dům k bydlení", "y"], ["ob_vatel (kdo v místě žije)", "kdo v místě žije", "y"],
    ["b_strý (rychlý v myšlení)", "rychlý v myšlení", "y"], ["kob_la (zvíře s hřívou)", "zvíře s hřívou", "y"],
    ["b_k (samec krávy)", "samec krávy", "ý"], ["b_lina (léčivá rostlina)", "léčivá rostlina", "y"],
    ["b_lý (barva sněhu)", "barva sněhu", "í"], ["nab_t (naplnit)", "naplnit", "í"],
    ["příb_tek (obydlí)", "obydlí", "y"], ["b_lo (stalo se)", "stalo se", "y"],
    ["b_tevní (o bytě)", "týkající se bytu", "y"], ["b_střit (zlepšovat vidění)", "zlepšovat vidění", "y"],
  ],
  L: [
    ["l_tko (část nohy)", "část nohy", "ý"], ["l_že (sportovní náčiní)", "sportovní náčiní", "y"],
    ["sl_šet (vnímat uchem)", "vnímat uchem", "y"], ["ml_n (melou v něm obilí)", "melou v něm obilí", "ý"],
    ["bl_skat se (zářit)", "zářit", "ý"], ["p_lit (produkovat pyl)", "produkovat pyl", "y"],
    ["vzl_kat (plakat)", "plakat", "y"], ["pol_kat (polykat)", "polykat", "y"],
    ["l_ko (pod kůrou stromu)", "pod kůrou stromu", "ý"], ["l_sat se (lichotit)", "lichotit", "í"],
    ["l_že (lyžařská potřeba)", "lyžařská potřeba", "y"], ["plynout (téct)", "téct", "y"],
    ["pl_tký (málo hluboký)", "málo hluboký", "y"], ["l_čený (z lýka)", "z lýka", "ý"],
  ],
  M: [
    ["m_t (umývat)", "umývat", "ý"], ["m_š (hlodavec)", "hlodavec", "y"],
    ["hm_z (drobní živočichové)", "drobní živočichové", "y"], ["chm_ří (jemná vlákna)", "jemná vlákna", "ý"],
    ["hlem_žď (plž se skořápkou)", "plž se skořápkou", "ý"], ["m_to (poplatek)", "poplatek", "ý"],
    ["zam_kat (zavírat na klíč)", "zavírat na klíč", "y"], ["přem_šlet (uvažovat)", "uvažovat", "ý"],
    ["m_val (medvídek v Austrálii)", "medvídek v Austrálii", "ý"], ["dm_chat (foukat)", "foukat", "ý"],
    ["m_tit (kácet les)", "kácet les", "ý"], ["sm_kat (táhnout po zemi)", "táhnout po zemi", "ý"],
    ["m_dlo (na mytí)", "na mytí", "ý"], ["m_slit (uvažovat)", "uvažovat", "y"],
  ],
  P: [
    ["p_chu (namyšlenost)", "namyšlenost", "ý"], ["p_tel (pytlovina)", "pytlovina", "y"],
    ["netop_r (létající savec)", "létající savec", "ý"], ["p_kat (trpět za vinu)", "trpět za vinu", "y"],
    ["klop_tat (ztrácet rovnováhu)", "ztrácet rovnováhu", "ý"], ["p_l (prášek v květech)", "prášek v květech", "y"],
    ["p_žamo (oděv na spaní)", "oděv na spaní", "y"], ["třp_tit se (lesknout se)", "lesknout se", "ý"],
    ["kop_tko (noha zvířete)", "noha zvířete", "ý"], ["p_sk (část úst)", "část úst", "y"],
    ["p_lník (část květu)", "část květu", "y"], ["p_cha (namyšlenost)", "namyšlenost", "ý"],
    ["p_ry (písek ze žuly)", "písek ze žuly", "y"], ["p_ká (trpí za vinu)", "trpí za vinu", "ý"],
  ],
  S: [
    ["s_n (mužský potomek)", "mužský potomek", "y"], ["s_r (mléčný výrobek)", "mléčný výrobek", "ý"],
    ["s_kora (pták)", "pták", "ý"], ["s_sel (polní hlodavec)", "polní hlodavec", "y"],
    ["s_rový (nevařený)", "nevařený", "y"], ["s_pka (sklad obilí)", "sklad obilí", "ý"],
    ["s_ček (pták)", "pták", "ý"], ["us_chat (ztrácet vlhkost)", "ztrácet vlhkost", "y"],
    ["s_tý (nehladový)", "nehladový", "y"], ["s_laba (slabika)", "slabika", "y"],
    ["s_tit (zasytit)", "zasytit", "y"], ["s_rový (o sýru)", "týkající se sýra", "ý"],
    ["s_rob (jídlo)", "jídlo", "y"], ["s_l (sval)", "sval", "y"],
  ],
  V: [
    ["v_dra (vodní šelma)", "vodní šelma", "y"], ["v_r (sova)", "sova", "ý"],
    ["v_t (vydávat zvuk)", "vydávat zvuk", "ý"], ["v_soký (velký na výšku)", "velký na výšku", "y"],
    ["zv_k (zvyk)", "zvyk", "y"], ["pov_k (hluk)", "hluk", "y"],
    ["žv_kat (kousat)", "kousat", "ý"], ["v_heň (oheň)", "oheň", "ý"],
    ["v_za (ryba)", "ryba", "y"], ["v_skat (jásat)", "jásat", "ý"],
    ["v_jít (odejít ven)", "odejít ven", "y"], ["v_tr (sově)", "patří sovovi", "ý"],
    ["v_sit (být vysoko)", "být vysoko", "y"], ["zv_kat (kousat)", "kousat", "ý"],
  ],
  Z: [
    ["zv_k (zvyk)", "zvyk", "y"], ["jaz_k (orgán v ústech)", "orgán v ústech", "y"],
    ["žv_kat (kousat)", "kousat", "ý"], ["vzl_kat (plakat)", "plakat", "y"],
    ["jaz_lka (kost v krku)", "kost v krku", "y"], ["zv_kat (kousat)", "kousat", "ý"],
    ["jaz_kový (o jazyku)", "týkající se jazyka", "y"], ["puzzl_ (skládačka)", "skládačka", "y"],
    ["kukl_ (panenka)", "panenka", "y"], ["zvykat (navykat)", "navykat", "y"],
    ["jaz_kověda (věda o jazyce)", "věda o jazyce", "y"], ["ozv_kat se (znít)", "znít", "ý"],
  ],
};

module.exports.VYJM_POPISY = VYJM_POPISY;
