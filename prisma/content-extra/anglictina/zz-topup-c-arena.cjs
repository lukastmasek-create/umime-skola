const { byDifficulty, chooseForm } = require("../question-rows.cjs");

const verbToBe = chooseForm([
  [
    ["am", "I … at the library."],
    ["is", "My watch … in this drawer."],
    ["are", "We … in the same class."],
  ],
  [
    ["is", "The new puzzle … on the table."],
    ["are", "These boots … too big."],
    ["am", "I … ready for lunch."],
    ["are", "You … very good at chess."],
  ],
  [
    ["is", "The swimming pool … not open today."],
    ["are", "The mirrors … not clean yet."],
    ["am", "I … not on the list."],
    ["are", "We … not near the station."],
  ],
  [
    ["is", "Where … the entrance to the museum?"],
    ["are", "How old … your kittens?"],
    ["am", "… I in the right group?"],
    ["is", "… the blanket still in the car?"],
  ],
  [
    ["is", "One of my gloves … in the hallway."],
    ["are", "Both sides of the card … blue."],
    ["is", "Where … the box with the extra pencils?"],
    ["are", "The pages at the end of the book … blank."],
  ],
], ["am", "is", "are", "be"], {
  am: "Po zájmenu I je tvar am.",
  is: "S podmětem v jednotném čísle ve třetí osobě používáme is.",
  are: "Po you, we, they a podmětu v množném čísle používáme are.",
}, "Doplň přítomný tvar slovesa to be ve větě");

const ability = [
  ...byDifficulty([
    [
      ["can", "My grandad … whistle."],
      ["can't", "The penguin … fly."],
      ["can", "Eva … draw a horse."],
      ["can't", "I … see in complete darkness."],
      ["can", "A dolphin … swim."],
      ["can't", "Ostriches … fly."],
      ["can", "My sister … play the drums."],
      ["can't", "The tortoise … run as fast as a hare."],
    ],
    [
      ["can", "Adam … play that tune on the recorder."],
      ["can't", "My phone … make calls in the tunnel."],
      ["can", "Our cat … open the cupboard door."],
      ["can't", "We … reach the top shelf."],
      ["can", "Both twins … spell their surname."],
      ["can't", "I … find my classroom without a map."],
      ["can", "You … carry both bags by yourself."],
      ["can't", "A fish … breathe on land like we do."],
    ],
  ], ([answer, sentence]) => [
    `Vyjádři ${answer === "can" ? "schopnost" : "neschopnost"} ve větě „${sentence}“`,
    answer,
    [answer === "can" ? "can't" : "can", "cans", "can to"],
    answer === "can"
      ? "Can vyjadřuje, že někdo něco umí nebo dokáže."
      : "Can't vyjadřuje, že někdo něco neumí nebo nedokáže.",
  ]),
  ...byDifficulty([
    [],
    [],
    [
      ["… you speak Polish?", "umí mluvit polsky"],
      ["… your dog catch a ball?", "jeho pes umí chytit míček"],
      ["… I use your pencil?", "smíš použít jeho tužku"],
      ["… we sit next to each other?", "smíte sedět vedle sebe"],
      ["… Hana skate backwards?", "Hana umí bruslit pozadu"],
      ["… the children tell the time in English?", "děti umějí říct čas anglicky"],
      ["… I open the window, please?", "smíš otevřít okno"],
      ["… your brother ride without training wheels?", "jeho bratr umí jezdit bez postranních koleček"],
    ],
  ], ([sentence, czech]) => [
    `Zeptej se pomocí can, zda ${czech}. „${sentence}“`,
    "Can",
    ["Do", "Does", "Is"],
    "V otázce stojí Can před podmětem a hlavní sloveso má základní tvar.",
  ]),
  ...byDifficulty([
    [],
    [],
    [],
    [
      ["Can you steer a kayak?", "I", true],
      ["Can your sister dive to the bottom?", "she", false],
      ["Can you two count to a hundred in English?", "we", true],
      ["Can that bird imitate a phone ringtone?", "it", false],
      ["Can Peter put up the tent alone?", "he", true],
      ["Can your cousins skate on ice?", "they", false],
      ["Can we put our bags here?", "you", true],
      ["Can I borrow your ruler?", "you", false],
    ],
  ], ([sentence, subject, yes]) => [
    `Která krátká odpověď je ${yes ? "kladná" : "záporná"}? „${sentence}“`,
    yes ? `Yes, ${subject} can.` : `No, ${subject} can't.`,
    yes
      ? [`No, ${subject} can't.`, `Yes, ${subject} can't.`, `Yes, ${subject} do.`]
      : [`Yes, ${subject} can.`, `No, ${subject} can.`, `No, ${subject} don't.`],
    yes ? `V krátké kladné odpovědi použijeme Yes, ${subject} can.` : `V krátké záporné odpovědi použijeme No, ${subject} can't.`,
  ]),
  ...byDifficulty([
    [],
    [],
    [],
    [],
    [
      ["Která věta říká, že Max umí postavit stan?", "Max can put up a tent.", ["Max cans put up a tent.", "Max can puts up a tent.", "Max can to put up a tent."], "I po he nebo Max zůstává can beze změny a následuje základní tvar put."],
      ["Která otázka žádá o svolení pomoci s vařením?", "Can I help with the cooking?", ["Can I helping with the cooking?", "I can help with the cooking.", "Can I to help with the cooking?"], "V otázce na svolení je pořadí Can + I + help."],
      ["Která věta říká, že bez brýlí nedokážu přečíst nápis?", "I can't read the sign without my glasses.", ["I can read the sign without my glasses.", "I can't to read the sign without my glasses.", "I don't can read the sign without my glasses."], "Zápor od can je can't a následuje základní tvar read."],
      ["Zeptej se, kde si můžeme půjčit helmy.", "Where can we borrow helmets?", ["Where we can borrow helmets?", "Where do we can borrow helmets?", "Where can we borrowing helmets?"], "Po tázacím Where stojí can, potom we a základní tvar borrow."],
      ["Přelož „Moji bratři umějí plavat, ale neumějí se potápět“.", "My brothers can swim, but they can't dive.", ["My brothers can't swim, but they can dive.", "My brothers can swimming, but they can't dive.", "My brothers can swim, but they can't to dive."], "Can swim je kladná schopnost a can't dive je zápor."],
      ["Požádej někoho pomocí can, aby podržel dveře.", "Can you hold the door, please?", ["Do you can hold the door, please?", "Can you holds the door, please?", "Can you holding the door, please?"], "Žádost má tvar Can + you + hold."],
      ["Zeptej se pomocí can, kdo dokáže opravit ten zvonek.", "Who can fix the bell?", ["Who does can fix the bell?", "Who can fixes the bell?", "Who can to fix the bell?"], "Když se ptáme na podmět, po Who následuje can a základní tvar fix."],
      ["Která věta říká, že její telefon neumí přehrát tohle video?", "Her phone can't play this video.", ["Her phone can play this video.", "Her phone doesn't can play this video.", "Her phone can't plays this video."], "Po can't píšeme základní tvar play i s podmětem v jednotném čísle."],
    ],
  ], ([prompt, answer, wrong, explanation]) => [prompt, answer, wrong, explanation]),
];

const place = [
  [1, "Řekni, že míč je pod lavicí. „The ball is … the bench.“", "under", ["on", "in", "behind"], "Under znamená pod."],
  [2, "Řekni, že sešit je na polici. „The notebook is … the shelf.“", "on", ["in", "under", "behind"], "Předmět na povrchu vyjádříme pomocí on."],
  [3, "Řekni, že klíče jsou uvnitř červené tašky. „The keys are … the red bag.“", "in", ["on", "behind", "under"], "In znamená uvnitř."],
  [4, "Řekni, že garáž je za domem. „The garage is … the house.“", "behind", ["in front of", "in", "on"], "Behind vyjadřuje polohu za něčím."],
  [5, "Řekni, že lékárna stojí mezi školou a poštou. „The pharmacy is … the school and the post office.“", "between", ["in front of", "under", "behind"], "Při poloze mezi dvěma uvedenými místy použijeme between."],
  [5, "Řekni, že lampa stojí přímo vedle pohovky. „The lamp is … the sofa.“", "next to", ["under", "in front of", "behind"], "Next to znamená hned vedle."],
];

module.exports = {
  extra: {
    "aj-verb-to-be": verbToBe,
    "aj-can-cant": ability,
    "aj-prepositions": place,
  },
};

// Reviewed question tuples by exact exported course and position.
module.exports.extra["aj-verb-to-be"][12] = [4,"Doplň přítomný tvar slovesa to be ve větě „How old … your kittens?“","are",["am","is","be"],"„Your kittens“ je podmět v množném čísle, proto použijeme „are“. V otázce je sloveso před podmětem: „How old are your kittens?“"];
module.exports.extra["aj-verb-to-be"][13] = [4,"Doplň přítomný tvar slovesa be na začátek otázky: „… I in the right group?“","Am",["Is","Are","Be"],"Otázku začínáme velkým písmenem. U I patří Am: Am I in the right group?"];
module.exports.extra["aj-verb-to-be"][14] = [4,"Doplň přítomný tvar slovesa be na začátek otázky: „… the blanket still in the car?“","Is",["Am","Are","Be"],"Otázku začínáme velkým písmenem. U the blanket patří Is: Is the blanket still in the car?"];
module.exports.extra["aj-can-cant"][15] = [2,"Doplň modální sloveso podle českého významu „Pstruh nedokáže na souši dýchat jako my.“: „A trout … breathe on land like we do.“","can't",["can","cans","can to"],"Pro neschopnost tu použijeme záporný tvar can’t. A trout can't breathe on land like we do."];
module.exports.extra["aj-can-cant"][16] = [3,"Doplň modální sloveso podle českého významu „Umíš mluvit polsky?“: „… you speak Polish?“","Can",["Do","Does","Is"],"Otázku na schopnost začínáme slovem Can. Can you speak Polish?"];
module.exports.extra["aj-can-cant"][17] = [3,"Doplň modální sloveso podle českého významu „Umí tvůj pes chytit míček?“: „… your dog catch a ball?“","Can",["Do","Does","Is"],"Otázku na schopnost začínáme slovem Can. Can your dog catch a ball?"];
module.exports.extra["aj-can-cant"][18] = [3,"Doplň modální sloveso podle českého významu „Smím použít tvoji tužku?“: „… I use your pencil?“","Can",["Do","Does","Is"],"Žádost o svolení začínáme slovem Can. Can I use your pencil?"];
module.exports.extra["aj-can-cant"][19] = [3,"Doplň modální sloveso podle českého významu „Smíme sedět vedle sebe?“: „… we sit next to each other?“","Can",["Do","Does","Is"],"Žádost o svolení začínáme slovem Can. Can we sit next to each other?"];
module.exports.extra["aj-can-cant"][20] = [3,"Doplň modální sloveso podle českého významu „Umí Hana bruslit pozadu?“: „… Hana skate backwards?“","Can",["Do","Does","Is"],"Otázku na schopnost začínáme slovem Can. Can Hana skate backwards?"];
module.exports.extra["aj-can-cant"][21] = [3,"Doplň modální sloveso podle českého významu „Umějí děti říct čas anglicky?“: „… the children tell the time in English?“","Can",["Do","Does","Is"],"Otázku na schopnost začínáme slovem Can. Can the children tell the time in English?"];
module.exports.extra["aj-can-cant"][22] = [3,"Doplň modální sloveso podle českého významu „Smím prosím otevřít okno?“: „… I open the window, please?“","Can",["Do","Does","Is"],"Žádost o svolení začínáme slovem Can. Can I open the window, please?"];
module.exports.extra["aj-can-cant"][23] = [3,"Doplň modální sloveso podle českého významu „Umí tvůj bratr jezdit bez postranních koleček?“: „… your brother ride without training wheels?“","Can",["Do","Does","Is"],"Otázku na schopnost začínáme slovem Can. Can your brother ride without training wheels?"];
