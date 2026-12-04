const { byDifficulty } = require("../question-rows.cjs");

const adjectives = byDifficulty([
  [
    ["a", "red", "balloon", "červený balónek"],
    ["a", "green", "jacket", "zelená bunda"],
    ["a", "black", "belt", "černý pásek"],
    ["a", "blue", "backpack", "modrý batoh"],
    ["a", "yellow", "scarf", "žlutá šála"],
    ["a", "pink", "skirt", "růžová sukně"],
    ["a", "white", "coat", "bílý kabát"],
  ],
  [
    ["an", "orange", "cap", "oranžová kšiltovka"],
    ["a", "purple", "shirt", "fialová košile"],
    ["a", "brown", "glove", "hnědá rukavice"],
    ["a", "grey", "sock", "šedá ponožka"],
    ["a", "small", "umbrella", "malý deštník"],
    ["an", "old", "sweater", "starý svetr"],
    ["a", "long", "raincoat", "dlouhá pláštěnka"],
  ],
  [
    ["two", "green", "gloves", "dvě zelené rukavice"],
    ["three", "white", "scarves", "tři bílé šály"],
    ["four", "yellow", "coats", "čtyři žluté kabáty"],
    ["five", "brown", "belts", "pět hnědých pásků"],
    ["six", "pink", "dresses", "šest růžových šatů"],
    ["two", "red", "umbrellas", "dva červené deštníky"],
    ["three", "black", "caps", "tři černé kšiltovky"],
  ],
  [
    ["a", "long blue", "scarf", "dlouhá modrá šála"],
    ["a", "short black", "skirt", "krátká černá sukně"],
    ["a", "big yellow", "bag", "velká žlutá taška"],
    ["a", "small green", "hat", "malý zelený klobouk"],
    ["a", "long brown", "coat", "dlouhý hnědý kabát"],
    ["a", "big red", "umbrella", "velký červený deštník"],
    ["a", "small white", "shirt", "malá bílá košile"],
    ["a", "short pink", "dress", "krátké růžové šaty"],
  ],
  [
    ["two", "small purple", "bags", "dvě malé fialové tašky"],
    ["three", "long grey", "skirts", "tři dlouhé šedé sukně"],
    ["four", "long red", "scarves", "čtyři dlouhé červené šály"],
    ["two", "small yellow", "backpacks", "dva malé žluté batohy"],
    ["five", "big blue", "balloons", "pět velkých modrých balónků"],
    ["three", "short brown", "jackets", "tři krátké hnědé bundy"],
    ["two", "big black", "hats", "dva velké černé klobouky"],
    ["four", "short green", "coats", "čtyři krátké zelené kabáty"],
  ],
], ([prefix, adjective, noun, czech]) => [
  `Které anglické spojení znamená „${czech}“?`,
  `${prefix} ${adjective} ${noun}`,
  [`${prefix} ${noun} ${adjective}`, `${adjective} ${prefix} ${noun}`, `${prefix} ${adjective}s ${noun}`],
  `Přídavné jméno stojí před podstatným jménem a v množném čísle nemění tvar. Správně je „${prefix} ${adjective} ${noun}“.`,
]);

const hourWords = [
  "twelve", "one", "two", "three", "four", "five",
  "six", "seven", "eight", "nine", "ten", "eleven",
];
const minuteWords = { 5: "five", 10: "ten", 15: "quarter", 20: "twenty", 25: "twenty-five" };
const hourOnClock = (hour) => hour % 12 || 12;
const digits = (hour, minutes) => `${hourOnClock(hour)}:${String(minutes).padStart(2, "0")}`;

function clockPhrase(hour, minutes) {
  const word = hourWords[hour % 12];
  if (minutes === 0) return `${word} o'clock`;
  if (minutes === 30) return `half past ${word}`;
  if (minutes < 30) return `${minuteWords[minutes]} past ${word}`;
  return `${minuteWords[60 - minutes]} to ${hourWords[(hour + 1) % 12]}`;
}

const tellingTime = byDifficulty([
  [1, 2, 4, 6, 7, 8, 9, 10, 12].map((hour) => [hour, 0]),
  [1, 2, 3, 4, 6, 8, 9, 11, 12].map((hour) => [hour, 30]),
  [1, 2, 3, 4, 5, 6, 8, 10, 12].map((hour) => [hour, 15]),
  [1, 2, 3, 4, 5, 6, 8, 9, 11, 12].map((hour) => [hour, 45]),
  [[2, 5], [4, 10], [5, 20], [7, 25], [8, 35], [9, 40], [10, 50], [11, 55], [12, 35], [1, 50]],
], ([hour, minutes], level) => {
  const time = digits(hour, minutes);
  const english = clockPhrase(hour, minutes);
  const explanation = `Výraz „${english}“ odpovídá času ${time}.`;
  return level === 5
    ? [
      `Jaký čas ukazují dvanáctihodinové hodiny, když někdo řekne „${english}“?`,
      time,
      [digits(hour, 60 - minutes), digits(hour + 1, minutes), digits(hour, 0)],
      explanation,
    ]
    : [
      `Hodiny ukazují ${time}. Jak to řekneš anglicky?`,
      english,
      [0, 15, 30, 45].filter((other) => other !== minutes).map((other) => clockPhrase(hour, other)),
      explanation,
    ];
});

module.exports = {
  extra: {
    "aj-3-adjective-noun": adjectives,
    "aj-4-telling-time": tellingTime,
  },
};
