// Ověřená slovíčka a gramatika pro anglické kurzy, které nejde vytěžit ze
// slovní zásoby kurzu (gramatika, protiklady, množné číslo…).
// Formát: [zadání, správná odpověď, [tři špatné], obtížnost 1–5, vysvětlení]
module.exports = {};

const OPPOSITES = [
  ["big", "small", ["tall", "long", "old"]],
  ["hot", "cold", ["warm", "wet", "dry"]],
  ["new", "old", ["young", "big", "short"]],
  ["fast", "slow", ["quick", "long", "weak"]],
  ["happy", "sad", ["glad", "cheerful", "tired"]],
  ["tall", "short", ["small", "thin", "low"]],
  ["heavy", "light", ["thin", "soft", "empty"]],
  ["clean", "dirty", ["messy", "wet", "old"]],
  ["young", "old", ["new", "small", "big"]],
  ["good", "bad", ["nice", "fine", "great"]],
  ["easy", "difficult", ["simple", "quick", "slow"]],
  ["expensive", "cheap", ["rich", "poor", "free"]],
  ["early", "late", ["fast", "slow", "soon"]],
  ["open", "closed", ["free", "wide", "full"]],
  ["day", "night", ["morning", "evening", "noon"]],
  ["summer", "winter", ["spring", "autumn", "fall"]],
  ["dark", "light", ["black", "brown", "grey"]],
  ["strong", "weak", ["tall", "thin", "hard"]],
  ["wet", "dry", ["damp", "cold", "warm"]],
  ["full", "empty", ["wide", "open", "big"]],
  ["long", "short", ["tall", "wide", "narrow"]],
  ["wide", "narrow", ["long", "short", "deep"]],
  ["deep", "shallow", ["high", "low", "wide"]],
  ["loud", "quiet", ["noisy", "soft", "slow"]],
  ["begin", "end", ["start", "open", "stop"]],
  ["buy", "sell", ["pay", "give", "take"]],
  ["come", "go", ["run", "walk", "stay"]],
  ["remember", "forget", ["know", "think", "learn"]],
  ["laugh", "cry", ["smile", "shout", "talk"]],
  ["push", "pull", ["carry", "lift", "hold"]],
  ["above", "below", ["behind", "near", "between"]],
  ["inside", "outside", ["behind", "under", "above"]],
  ["before", "after", ["during", "between", "until"]],
  ["always", "never", ["often", "sometimes", "usually"]],
  ["rich", "poor", ["weak", "small", "young"]],
  ["safe", "dangerous", ["easy", "quiet", "clean"]],
  ["free", "busy", ["lazy", "tired", "quick"]],
  ["polite", "rude", ["kind", "nice", "quiet"]],
  ["healthy", "ill", ["strong", "tired", "thin"]],
  ["same", "different", ["similar", "equal", "other"]],
];

const PLURALS = [
  ["cat", "cats", ["cates", "caties", "cat"]],
  ["dog", "dogs", ["doges", "dogs'", "dog"]],
  ["book", "books", ["bookes", "bookies", "book"]],
  ["box", "boxes", ["boxs", "boxies", "boxen"]],
  ["bus", "buses", ["buss", "busies", "bus"]],
  ["watch", "watches", ["watchs", "watchies", "watch"]],
  ["baby", "babies", ["babys", "babyes", "baby"]],
  ["city", "cities", ["citys", "cityes", "city"]],
  ["man", "men", ["mans", "mens", "man"]],
  ["woman", "women", ["womans", "womens", "woman"]],
  ["child", "children", ["childs", "childes", "childer"]],
  ["foot", "feet", ["foots", "footes", "feets"]],
  ["tooth", "teeth", ["tooths", "toothes", "tooths"]],
  ["mouse", "mice", ["mouses", "mices", "mouse"]],
  ["fish", "fish", ["fishes", "fishs", "fishies"]],
  ["sheep", "sheep", ["sheeps", "sheepes", "sheepies"]],
  ["knife", "knives", ["knifes", "knifes'", "knife"]],
  ["leaf", "leaves", ["leafs", "leafes", "leave"]],
  ["box", "boxes", ["boxs", "box", "boxi"]],
  ["class", "classes", ["classs", "classies", "classe"]],
  ["dish", "dishes", ["dishs", "dishies", "dishe"]],
  ["church", "churches", ["churchs", "churchies", "churche"]],
  ["potato", "potatoes", ["potatos", "potatoies", "potato"]],
  ["tomato", "tomatoes", ["tomatos", "tomatoies", "tomato"]],
  ["photo", "photos", ["photoes", "photoies", "photo"]],
  ["piano", "pianos", ["pianoes", "pianoies", "piano"]],
  ["person", "people", ["persons", "peoples", "person"]],
  ["eye", "eyes", ["eyies", "eyies'", "eye"]],
  ["boy", "boys", ["boies", "boyes", "boy"]],
  ["toy", "toys", ["toies", "toyes", "toye"]],
  ["day", "days", ["daies", "dayes", "day"]],
  ["house", "houses", ["houss", "housees", "housing"]],
  ["friend", "friends", ["friendes", "friends'", "friendies"]],
  ["apple", "apples", ["applees", "applies", "apple"]],
  ["car", "cars", ["cares", "carries", "car"]],
  ["tree", "trees", ["treees", "treies", "tree"]],
  ["flower", "flowers", ["floweres", "flowery", "flower"]],
  ["chair", "chairs", ["chaires", "chairies", "chair"]],
  ["table", "tables", ["tablees", "tablies", "tabel"]],
  ["window", "windows", ["windowes", "windowies", "windowe"]],
];

// členy: a/an/the
const ARTICLES = [
  ["I have ... dog.", "a", ["an", "the", "some"]],
  ["She eats ... apple.", "an", ["a", "the", "some"]],
  ["This is ... egg.", "an", ["a", "the", "any"]],
  ["He is ... teacher.", "a", ["an", "the", "some"]],
  ["I need ... umbrella.", "an", ["a", "the", "some"]],
  ["Look at ... sun!", "the", ["a", "an", "some"]],
  ["She is ... honest girl.", "an", ["a", "the", "some"]],
  ["We have ... big house.", "a", ["an", "the", "some"]],
  ["... moon is bright tonight.", "The", ["A", "An", "Some"]],
  ["I saw ... elephant in the zoo.", "an", ["a", "the", "some"]],
  ["He plays ... guitar very well.", "the", ["a", "an", "some"]],
  ["My father is ... doctor.", "a", ["an", "the", "some"]],
  ["There is ... orange on the table.", "an", ["a", "the", "some"]],
  ["We go to school by ... bus.", "the", ["a", "an", "some"]],
  ["She has got ... small cat.", "a", ["an", "the", "some"]],
  ["It is ... old car.", "an", ["a", "the", "some"]],
  ["I like ... music.", "the", ["a", "an", "some"]],
  ["He is ... best pupil in our class.", "the", ["a", "an", "some"]],
  ["Can you see ... bird in the tree?", "a", ["an", "the", "some"]],
  ["... Earth goes around the Sun.", "The", ["A", "An", "Some"]],
];

// stupňování přídavných jmen
const ADJ = [
  ["big", "bigger", "the biggest"],
  ["small", "smaller", "the smallest"],
  ["tall", "taller", "the tallest"],
  ["fast", "faster", "the fastest"],
  ["old", "older", "the oldest"],
  ["young", "younger", "the youngest"],
  ["long", "longer", "the longest"],
  ["short", "shorter", "the shortest"],
  ["happy", "happier", "the happiest"],
  ["easy", "easier", "the easiest"],
  ["hot", "hotter", "the hottest"],
  ["thin", "thinner", "the thinnest"],
  ["good", "better", "the best"],
  ["bad", "worse", "the worst"],
  ["far", "farther", "the farthest"],
  ["many", "more", "the most"],
  ["little", "less", "the least"],
  ["beautiful", "more beautiful", "the most beautiful"],
  ["difficult", "more difficult", "the most difficult"],
  ["interesting", "more interesting", "the most interesting"],
  ["expensive", "more expensive", "the most expensive"],
  ["slow", "slower", "the slowest"],
  ["strong", "stronger", "the strongest"],
  ["clean", "cleaner", "the cleanest"],
];

// sloveso to be
const BE = [
  ["I", "am"],
  ["you", "are"],
  ["he", "is"],
  ["she", "is"],
  ["it", "is"],
  ["we", "are"],
  ["they", "are"],
  ["Tom", "is"],
  ["my parents", "are"],
  ["the dog", "is"],
  ["you and I", "are"],
  ["the girls", "are"],
];

function conceptBankFrom(list, makePrompt, explanation) {
  const bank = [];
  for (const [a, b, wrong] of list) {
    for (const level of [1, 2, 3, 4, 5]) {
      bank.push([makePrompt(a, level), b, wrong, level, typeof explanation === "function" ? explanation(a, b) : explanation]);
    }
  }
  return bank;
}

module.exports = {
  "aj-5-opposites": OPPOSITES.map(([word, answer, wrong], i) => [
    `Opak slova ${word} je…`,
    answer,
    wrong,
    1 + (i % 5),
    `${word} znamená opak slova ${answer}.`,
  ]),
  "aj-4-plurals": PLURALS.map(([word, answer, wrong], i) => [
    `Množné číslo od ${word} je…`,
    answer,
    wrong,
    1 + (i % 5),
    `${word} → ${answer}.`,
  ]),
  "aj-5-articles": ARTICLES.map(([sentence, answer, wrong], i) => [
    `Doplň: ${sentence}`,
    answer,
    wrong,
    1 + (i % 5),
    `Správně je „${answer}“.`,
  ]),
  "aj-6-comparatives": ADJ.flatMap(([base, second, third], i) => [
    [`Druhý stupeň od ${base} je…`, second, ["more " + base, base + "er", third], 1 + (i % 5), `${base} → ${second}.`],
    [`Třetí stupeň od ${base} je…`, third, ["the most " + base, second, "the " + base + "est"], 1 + ((i + 2) % 5), `${base} → ${third}.`],
  ]),
  "aj-7-comparatives-superlatives": ADJ.flatMap(([base, second, third], i) => [
    [`Druhý stupeň od ${base} je…`, second, ["more " + base, base + "er", third], 1 + (i % 5), `${base} → ${second}.`],
    [`Třetí stupeň od ${base} je…`, third, ["the most " + base, second, "the " + base + "est"], 1 + ((i + 2) % 5), `${base} → ${third}.`],
  ]),
  "aj-p-stupnovani": ADJ.flatMap(([base, second, third], i) => [
    [`Druhý stupeň od ${base} je…`, second, ["more " + base, base + "er", third], 1 + (i % 5), `${base} → ${second}.`],
    [`Třetí stupeň od ${base} je…`, third, ["the most " + base, second, "the " + base + "est"], 1 + ((i + 2) % 5), `${base} → ${third}.`],
  ]),
  "aj-verb-to-be": BE.map(([subject, answer], i) => [
    `Doplň: ${subject} ... ${i % 2 ? "happy" : "at school"}.`,
    answer,
    ["am", "is", "are", "be"].filter((v) => v !== answer).slice(0, 3),
    1 + (i % 5),
    `Se zájmenem ${subject} se používá ${answer}.`,
  ]),
};
