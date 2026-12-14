import { buildRoom, type RoomKit } from "./kit";

// Hvězdárna (vesmír a přírodověda). Kód ke dveřím: 8145. U dalekohledu musí sedět oba údaje z poznámek 2 a 3.
// Oběžné doby a prstence: https://science.nasa.gov/solar-system/orbits-and-keplers-laws/
// https://science.nasa.gov/resource/ring-king/ a https://science.nasa.gov/jupiter/jupiter-facts/
export const OBSERVATORY_KIT: RoomKit = {
  id: "observatory",
  theme: { wall: "#27305e", floor: "#434a7d", accent: "#ffd24d", title: "Hvězdárna" },
  intro:
    "V archivu hvězdárny se pomíchaly štítky. Než se zatáhne, zjisti, který patří ke snímku Jupiteru. Začni u hvězdné mapy nebo u stolu s planetami.",
  winMessage: "Kupole se otevřela. Snímek Jupiteru je v bezpečí a za dveřmi čeká další úkol.",
  notes: [
    "První číslice: kolik planet má Sluneční soustava? Počítej na glóbu.",
    "Druhá číslice: Jupiter má slabé prstence, Saturn výrazné. Kolik z těchto dvou planet má slabé prstence?",
    "Třetí číslice: Jupiter oběhne Slunce asi za 12 pozemských let. Kolik z této čtveřice to stihne dřív: Merkur, Venuše, Země, Mars?",
    "Čtvrtá číslice: na které pozici od Slunce je cíl našeho pozorování, Jupiter?",
  ],
  things: {
    key: { name: "Klíč od skříňky", symbol: "🗝", description: "Malý stříbrný klíč s hvězdičkou." },
    partB: { name: "Magnet", symbol: "🧲", description: "Silný podkovovitý magnet." },
    partC: { name: "Dlouhá tyč", symbol: "📏", description: "Kovová tyč s očkem na konci." },
    tool: { name: "Magnetická tyč", symbol: "🧲", description: "Tyč s magnetem na konci. Dosáhne na vysokou polici." },
    card: { name: "Přístupová karta", symbol: "🪪", description: "Karta, která zapne velký dalekohled." },
  },
  recipeMessage: "Magnet jsi přidělal/a na tyč. Máš pomůcku, která dosáhne na vysokou polici!",
  places: {
    a: { label: "Hvězdná mapa", icon: "🗺️" },
    b: { label: "Skříňka s čočkami", icon: "🔭" },
    c: { label: "Stůl s planetami", icon: "🪐" },
    d: { label: "Vysoká police", icon: "📦" },
    e: { label: "Velký dalekohled", icon: "🔭" },
    door: { label: "Dveře kupole", icon: "🚪" },
    examine: { label: "Glóbus oblohy", icon: "🌌", message: "Od Slunce: Merkur, Venuše, Země, Mars, Jupiter, Saturn, Uran, Neptun. Čím větší dráha, tím delší rok." },
  },
  lockedB: "Skříňka je zamčená. Potřebuješ klíč. Vyber ho v inventáři a klikni na skříňku.",
  lockedD: "Na vysoké polici je něco užitečného, ale nedosáhneš tam. Potřebuješ něco dlouhého s magnetem.",
  lockedE: "Dalekohled chce přístupovou kartu. Vyber ji v inventáři a klikni na dalekohled.",
  lockedDoor: "Kupole je zamčená. Nejdřív musíš vyřešit úlohu s dalekohledem.",
  useMessage: "Magnetickou tyčí jsi z vysoké police přitáhl/a přístupovou kartu a lísteček s poznámkou.",
  a: {
    title: "Hvězdná mapa",
    prompt: "Na mapě je zakroužkovaná planeta s popiskem: „Nejmenší planeta Sluneční soustavy a ta, která je nejblíž ke Slunci.“ Jak se jmenuje?",
    answers: ["merkur"],
    placeholder: "planeta",
    hints: ["Je menší než Země a velmi rychle obíhá Slunce.", "Její jméno začíná na M a je podle římského posla bohů.", "Je to Merkur."],
    rewardMessage: "Pod mapou je klíč od skříňky a první poznámka.",
  },
  b: {
    title: "Skříňka s čočkami",
    prompt: "Štítky na snímcích se odlepily. Ke každé planetě přiřaď znak, který ji odliší od ostatních.",
    pairs: [
      ["Mars", "Rudá planeta"],
      ["Jupiter", "Největší planeta"],
      ["Saturn", "Nejvýraznější prstence"],
      ["Venuše", "Nejžhavější planeta"],
    ],
    hints: ["Mars je rudý, protože jeho povrch obsahuje rez.", "Největší planeta je plynný obr Jupiter.", "Jupiter má také prstence. Nejvýraznější má Saturn. Venuše je nejžhavější."],
    rewardMessage: "Prstence mají všechny čtyři obří planety. Ty Jupiterovy jsou slabé. Ve skříňce je magnet a poznámka.",
  },
  c: {
    title: "Stůl s planetami",
    prompt: "Karty ukazují, za jak dlouho planeta oběhne Slunce v pozemských dnech nebo letech. Seřaď odhady od nejkratší doby po nejdelší.",
    items: ["Merkur · 88 dní", "Venuše · 225 dní", "Země · 1 rok", "Mars · 687 dní", "Jupiter · 12 let"],
    hints: ["Pozor na jednotky. Jeden pozemský rok má asi 365 dní.", "Země patří mezi 225 a 687 dní. Dvanáct let je víc než 687 dní.", "Pořadí: Merkur, Venuše, Země, Mars, Jupiter."],
    rewardMessage: "Čím dál od Slunce planeta obíhá, tím déle trvá její rok. Pod kartami je tyč a poznámka.",
  },
  e: {
    title: "Velký dalekohled",
    prompt: "Který štítek patří Jupiteru? Musí sedět prstence i doba oběhu v pozemských letech. Porovnej poznámky 2 a 3.",
    options: ["Výrazné · 12 let", "Slabé · 12 let", "Slabé · 30 let", "Výrazné · 30 let"],
    correct: 1,
    evidenceIds: ["note2", "note3"],
    hints: ["Ověř oba údaje. Každý zvlášť nechá dva možné štítky.", "Poznámka 2: Jupiterovy prstence jsou slabé. Který z těch dvou oběhů byl na stole?", "Slabé prstence a asi 12 let. To je Jupiter."],
    rewardMessage: "Jupiter: slabé prstence, oběh asi 12 let. Výrazné prstence a téměř 30 let patří Saturnu. Zadej kód.",
  },
  door: {
    title: "Dveře kupole",
    prompt: "Na dveřích svítí čtyřmístný kód. Přečti si všechny čtyři poznámky ve svém inventáři a odvoď z nich číslice.",
    answers: ["8145"],
    placeholder: "čtyři číslice",
    hints: ["Čti poznámky podle čísel, ne podle toho, kdy je najdeš.", "Planet je osm. Z dvojice má slabé prstence jen Jupiter.", "Čtyři planety oběhnou Slunce dřív než Jupiter. Jupiter je pátý. Kód: 8145."],
    rewardMessage: "Zámek cvakl a kupole se otevřela!",
  },
};

export const OBSERVATORY_ROOM = buildRoom(OBSERVATORY_KIT);
