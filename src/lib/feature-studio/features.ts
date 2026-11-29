import type { FeatureId, FeatureMeta } from "./types";

export const FEATURE_LIST: FeatureMeta[] = [
  { id: "pribehy", title: "Příběhové výpravy", kicker: "Vědění mění děj", description: "Šest původních dobrodružství, ve kterých matematika, přírodověda i historie pomáhají postavám jednat.", area: "Herní studio", scene: "forest" },
  { id: "stroj-casu", title: "Stroj času", kicker: "Dějiny v souvislostech", description: "Prozkoumej časovou osu, porovnej každodenní život a odliš ověřená fakta od obrazové rekonstrukce.", area: "Dějepis", scene: "archive" },
  { id: "zapisnik", title: "Digitální zápisník", kicker: "Pracovní prostor žáka", description: "Soukromé sešity, složky, poznámky, náčrtky, kontrolní seznamy a export pro tisk.", area: "Studijní nástroje", scene: "paper", requiresAccount: true },
  { id: "raidy", title: "Kooperativní výpravy", kicker: "Společný cíl, férová pravidla", description: "Týmová výzva s otázkami ověřovanými na serveru. Bez bodů, nákupů i povinné každodenní účasti.", area: "Herní studio", scene: "forest", requiresAccount: true },
  { id: "tvurce-her", title: "Tvůrce her", kicker: "Vizuální editor bez kódu", description: "Navrhuj scény, mapy, postavy, dialogy a bezpečné události z předpřipravených bloků.", area: "Herní studio", scene: "workshop", requiresAccount: true },
  { id: "soustredeni", title: "Režim soustředění", kicker: "Klidný prostor pro učení", description: "Přesný časovač, vlastní cíle a šest atmosférických scén. Zvuk je vždy vypnutý, dokud jej sám nezapneš.", area: "Studijní nástroje", scene: "library", requiresAccount: true },
  { id: "zaznam-uceni", title: "Záznam učení", kicker: "Jen skutečně uložená data", description: "Přehled dostupných záznamů bez domýšlení neuložených odpovědí nebo průběhu.", area: "Studijní nástroje", scene: "night", requiresAccount: true },
  { id: "vzorce", title: "Interaktivní vzorce", kicker: "Veličiny, jednotky a výpočty", description: "Prohlížej vzorce, měň hodnoty a řeš rovnici podle jiné neznámé. Výpočet probíhá bez eval().", area: "Učební pomůcky", scene: "paper" },
  { id: "karty-uspechu", title: "Karty úspěchu", kicker: "Sdílej jen to, co chceš", description: "Dvanáct šablon a export PNG z ověřených statistik. Osobní údaje se do karty nepřidávají automaticky.", area: "Tvořivé nástroje", scene: "night", requiresAccount: true },
  { id: "rok-v-kostce", title: "Rok v kostce", kicker: "Ohlédnutí bez vymyšlených statistik", description: "Krátké scény sestavené pouze z dostupné historie učení. Neúplné údaje zůstávají přiznané.", area: "Studijní nástroje", scene: "night", requiresAccount: true },
  { id: "zalozky", title: "Učební záložky", kicker: "Osobní knihovna materiálů", description: "Vyhledávej existující kurzy, otázky a materiály, přidávej vlastní složky a poznámky.", area: "Studijní nástroje", scene: "library", requiresAccount: true },
  { id: "kalendar-uceni", title: "Studijní kalendář", kicker: "Přehled bez tlaku na série", description: "Kalendář a heatmapa vycházejí z doložené aktivity; chybějící data neznamenají neúspěch.", area: "Studijní nástroje", scene: "night", requiresAccount: true },
  { id: "cteci-rezim", title: "Čtecí režim", kicker: "Čitelný prostor pro materiály", description: "Uprav šířku sloupce, velikost písma, řádkování a kontrast. Změny jsou pouze vizuální preference.", area: "Učební pomůcky", scene: "paper" },
  { id: "diskuze-otazek", title: "Diskuze k otázkám", kicker: "Omezený testovací provoz", description: "Vlákna jsou zatím dostupná pouze přihlášeným učitelům a správcům kvůli ověření moderace.", area: "Komunita", scene: "archive", requiresAccount: true, staffOnly: true },
  { id: "hlaseni-otazek", title: "Kvalita otázek", kicker: "Návrh změny, nikdy automatická oprava", description: "Oznam chybu u existující otázky. Správce uvidí frontu, návrh i audit rozhodnutí.", area: "Komunita", scene: "archive", requiresAccount: true },
  { id: "tabule", title: "Vzdělávací tabule", kicker: "Soukromý nekonečný prostor", description: "Kreslení, tvary, poznámky, matematika, vrstvy, stránky a export. Sdílení v reálném čase není napojeno.", area: "Studijní nástroje", scene: "paper", requiresAccount: true },
  { id: "pracovni-listy", title: "Pracovní listy", kicker: "Z ověřených otázek", description: "Sestav A4 listy z publikovaných otázek; odpovědi zůstávají v oddělené učitelské verzi.", area: "Učitelské nástroje", scene: "paper", requiresAccount: true },
  { id: "kariera", title: "Průzkumník povolání", kicker: "Předměty vedou k dovednostem", description: "Propoj školní předměty s profesemi, ukázkovými projekty a ověřitelnými cestami vzdělávání v Česku.", area: "Objevování", scene: "forest" },
  { id: "vizualni-slovnik", title: "Vizuální slovník", kicker: "Pojmy na přehledných schématech", description: "Prohlížej popsané součásti a zkus je správně označit. Zaměřeno na terminologii, ne 3D průzkum.", area: "Objevování", scene: "workshop" },
  { id: "muzeum", title: "Virtuální muzeum", kicker: "Kurátorované výstavní sály", description: "Procházej tematické expozice, čti popisky a plň krátké úkoly vlastním tempem.", area: "Objevování", scene: "museum" },
  { id: "strom-znalosti", title: "Osobní strom znalostí", kicker: "Růst podle skutečného pokroku", description: "Větve vycházejí z dokončených lekcí a výsledků, které systém opravdu zaznamenal.", area: "Studijní nástroje", scene: "forest", requiresAccount: true },
];

export const FEATURE_BY_ID = Object.fromEntries(FEATURE_LIST.map((feature) => [feature.id, feature])) as Record<FeatureId, FeatureMeta>;
export const FEATURE_IDS = FEATURE_LIST.map((feature) => feature.id);

export const REMOTE_STATE_FEATURES = new Set<FeatureId>([
  "zapisnik", "tvurce-her", "soustredeni", "zalozky", "kalendar-uceni", "tabule", "strom-znalosti", "karty-uspechu", "rok-v-kostce", "zaznam-uceni",
]);

export const ANALYTICS_FEATURES = new Set<FeatureId>([
  "zaznam-uceni", "karty-uspechu", "rok-v-kostce", "kalendar-uceni", "strom-znalosti",
]);

export const SIGN_IN_REQUIRED: FeatureId[] = [
  "zapisnik", "raidy", "tvurce-her", "soustredeni", "zaznam-uceni", "karty-uspechu", "rok-v-kostce", "zalozky", "kalendar-uceni", "diskuze-otazek", "hlaseni-otazek", "tabule", "pracovni-listy", "strom-znalosti",
];

export function featurePath(id: FeatureId, locale = "cs") {
  return `/${locale}/${id}`;
}

export function isFeatureId(value: string): value is FeatureId {
  return (FEATURE_IDS as string[]).includes(value);
}
