const { byDifficulty, chooseForm } = require("../question-rows.cjs");

const be = ["am", "is", "are", "be"];
const continuousAgreement = {
  am: "Po I stojí am a sloveso s koncovkou -ing.",
  is: "S podmětem v jednotném čísle ve třetí osobě používáme is a tvar s -ing.",
  are: "Po you, we, they a podmětu v množném čísle stojí are.",
};
const continuous = [
  ...chooseForm([
    [
      ["am", "I … folding the map."],
      ["is", "The dog … scratching the door."],
      ["are", "We … peeling the potatoes."],
      ["is", "Anna … watering the plants."],
      ["are", "You … holding the wrong bag."],
      ["is", "My uncle … washing his bike."],
      ["are", "The birds … picking up crumbs."],
    ],
    [],
    [
      ["are", "The dancers … not wearing hats."],
      ["is", "The printer … not using any paper right now."],
      ["am", "I … not leaving the library yet."],
      ["is", "Our neighbour … not driving today."],
      ["are", "You … not listening to the instructions."],
      ["is", "The baby … not sleeping anymore."],
      ["are", "We … not taking photos during the show."],
    ],
    [
      ["is", "Why … the dog digging near the fence?"],
      ["are", "What … you carrying in that box?"],
      ["are", "Where … the scouts putting up their tents?"],
      ["am", "Why … I wearing this helmet?"],
      ["is", "Who … Anna talking to?"],
      ["are", "Which song … the children singing?"],
      ["is", "What … your mum baking right now?"],
      ["are", "Where … we meeting the others today?"],
    ],
  ], be, continuousAgreement),
  ...byDifficulty([
    [],
    [
      ["She is … a bookmark.", "making", ["makeing", "makes", "made"], "Koncové němé e ve slovese make před -ing odpadá."],
      ["We are … on the grass.", "sitting", ["siting", "sit", "sat"], "U krátkého slovesa sit před -ing zdvojíme t."],
      ["The cat is … in the sun.", "lying", ["lieing", "lies", "lay"], "Koncové -ie ve slovese lie se před -ing mění na y."],
      ["I am … a postcard.", "writing", ["writeing", "writes", "wrote"], "Koncové němé e ve slovese write před -ing odpadá."],
      ["He is … at the bus stop.", "waiting", ["waitting", "waits", "waited"], "Wait přibere -ing bez zdvojení t."],
      ["They are … a new shelf.", "building", ["buildding", "builds", "built"], "Ke slovesu build připojíme -ing."],
      ["You are … the blue rope.", "tying", ["tieing", "ties", "tied"], "Koncové -ie ve slovese tie se před -ing mění na y."],
    ],
    [],
    [],
    [
      ["Why … everyone … the gate?", "is / watching", ["are / watching", "is / watch", "are / watch"], "Everyone má jednotné číslo. V otázce je is před podmětem a watching za ním."],
      ["… at the map, or are we going by memory?", "Are we looking", ["Is we looking", "Are we look", "We are looking"], "Otázku s we tvoříme are + we + looking."],
      ["The children … upstairs, so please keep your voice down.", "are sleeping", ["is sleeping", "are sleep", "is sleep"], "Children je množné číslo. Právě probíhající děj vyjádří are sleeping."],
      ["I … to the match because I am helping at home.", "am not going", ["is not going", "am not go", "are not going"], "Po I použijeme am, potom not a going."],
      ["Why … today? The roads are icy.", "is she not cycling", ["are she not cycling", "is she not cycle", "she is not cycling"], "Tázací slovosled je is + she + not + cycling."],
      ["One of the runners … after the race.", "is stretching", ["are stretching", "is stretch", "are stretch"], "Podmětem je one, proto zvolíme is stretching."],
      ["… both … the same puzzle?", "Are you / solving", ["Is you / solving", "Are you / solve", "You are / solving"], "Are stojí před you. Za both patří solving."],
      ["Her two brothers … the same scarf today.", "are not wearing", ["is not wearing", "are not wear", "am not wearing"], "Brothers je množné číslo. Záporný tvar je are not wearing."],
    ],
  ], ([sentence, answer, wrong, explanation]) => [
    `Doplň průběhový čas ve větě „${sentence}“`, answer, wrong, explanation,
  ]),
];

const someAny = byDifficulty([
  [
    ["Řekni, že máš několik tužek. I have … pencils.", "some", ["much", "any", "a"], "V kladné větě použijeme some před množným číslem."],
    ["Řekni, že v konvici nezbyla žádná voda. There isn't … water in the jug.", "any", ["many", "a few", "a"], "Any v záporu vyjadřuje nulové množství."],
  ],
  [
    ["Zeptej se na počet dobíjecích baterií. How … batteries do we need?", "many", ["much", "some", "any"], "Baterie jsou počitatelné, proto how many."],
    ["Zeptej se na množství rýže. How … rice should I cook?", "much", ["many", "some", "any"], "Rice je nepočitatelné, proto how much."],
    ["Nabídni spolužákovi pár třešní. Would you like … cherries?", "some", ["much", "a", "every"], "V nabídce můžeme použít some před množným číslem."],
  ],
  [
    ["Zeptej se, jestli doma vůbec máme mouku. Do we have … flour at home?", "any", ["many", "a few", "an"], "V neutrální otázce na zásobu použijeme any."],
    ["Řekni, že v šatně nejsou žádné ručníky. There aren't … towels in the changing room.", "any", ["much", "a", "an"], "Any v záporné větě znamená žádné."],
    ["Řekni, že na výlet potřebujeme trochu sýra. We need … cheese for the trip.", "some", ["many", "a few", "any"], "Some vyjadřuje kladné množství nepočitatelného cheese."],
  ],
  [
    ["Zeptej se, kolik kostek ledu je ve sklenici. How … ice cubes are in the glass?", "many", ["much", "some", "any"], "Ice cubes jsou počitatelné, proto how many."],
    ["Zdvořile požádej o trochu ledu. Could I have … ice, please?", "some", ["many", "a few", "an"], "V žádosti o určité množství používáme some."],
    ["Vyjádři, že času není moc. We don't have … time before the train leaves.", "much", ["many", "some", "a few"], "Před nepočitatelným time vyjadřuje not much malé množství."],
  ],
  [
    ["Zeptej se na množství těstovin a počet rajčat. How … pasta and how … tomatoes do we need?", "much / many", ["many / much", "many / many", "much / much"], "Pasta je nepočitatelné, tomatoes jsou počitatelné."],
    ["Nabídni trochu limonády a zeptej se, zda už mají nějaké sklenice. Would you like … lemonade? Do you have … glasses?", "some / any", ["any / any", "any / some", "much / many"], "Some se hodí do nabídky a any do neutrální otázky."],
    ["Řekni, že nezbyl žádný med, ale zbylo pár sušenek. There isn't … honey, but there are … biscuits.", "any / some", ["some / any", "many / much", "much / any"], "Any v záporu znamená žádný a some v kladné větě znamená několik."],
  ],
], ([prompt, answer, wrong, explanation]) => [prompt, answer, wrong, explanation]);

const wasWere = chooseForm([
  [
    ["was", "I … at the dentist yesterday."],
    ["was", "The sky … clear last night."],
    ["were", "We … ready before nine."],
    ["were", "You … first in the queue."],
    ["was", "The village … very quiet on Monday."],
    ["were", "The library doors … open yesterday."],
    ["was", "My scarf … in the cloakroom."],
  ],
  [
    ["was", "The bus … not late yesterday."],
    ["were", "The trainers … not in my locker."],
    ["was", "It … not cold at the lake."],
    ["were", "We … not ready at seven."],
    ["was", "Tom … not at the chess club on Tuesday."],
    ["were", "You … not on the guest list."],
    ["was", "Our dog … not hungry this morning."],
  ],
  [
    ["were", "Where … you after the lesson?"],
    ["was", "Why … the window open last night?"],
    ["were", "When … the results available?"],
    ["was", "How old … your cousin in that photo?"],
    ["was", "How long … the film yesterday?"],
    ["were", "Why … the lights off all afternoon?"],
    ["was", "Where … my notebook before the lesson?"],
  ],
  [
    ["was", "There … a candle on the table when we arrived."],
    ["were", "There … four empty lockers yesterday."],
    ["was", "There … no electricity after the storm."],
    ["were", "There … no seats left when we got on."],
    ["was", "Why … there a rope across the path?"],
    ["were", "How many actors … there on stage yesterday?"],
    ["was", "There … some soup left after lunch."],
    ["were", "There … two coats behind the door this morning."],
  ],
  [
    ["was", "One of the photos … blurry when I opened the file."],
    ["were", "The pupils from the smallest class … excited about the trip."],
    ["was", "Only one of the two answers … correct, the teacher said."],
    ["were", "His keys, along with two coins, … under the cushion."],
    ["was", "A pair of boots … by the back door yesterday."],
    ["were", "Both sides of the street … closed after the race."],
    ["was", "The box with all my drawings … under the bed."],
    ["were", "Its front and back wheels … muddy after the ride."],
  ],
], ["was", "were", "is", "are"], {
  was: "Pro I a podmět v jednotném čísle ve třetí osobě je minulý tvar was.",
  were: "Po you a podmětu v množném čísle používáme minulý tvar were.",
}, "Doplň minulý tvar slovesa to be ve větě");

const modalMeanings = {
  must: ["povinnost", "Must vyjadřuje povinnost."],
  "mustn't": ["zákaz", "Mustn't vyjadřuje zákaz."],
  should: ["doporučení", "Should se používá při doporučení."],
  can: ["schopnost", "Can vyjadřuje, že někdo něco dokáže."],
};
const mustShould = byDifficulty([
  [
    ["must", "You … bring your ticket."],
    ["mustn't", "You … enter this room."],
    ["should", "You … wear a warm hat."],
    ["can", "Eva … skate very well."],
    ["must", "We … be here by eight."],
    ["should", "You … use a bigger bag."],
    ["can", "My sister … read a map."],
  ],
  [
    ["mustn't", "Visitors … feed the seals."],
    ["must", "Players … follow the referee's instructions."],
    ["should", "He … ask the librarian for help."],
    ["can", "Our new puppy … open the door with its paw."],
    ["mustn't", "Cyclists … ride on this footpath."],
    ["should", "You … write down the address."],
    ["can", "Nina … play a melody by ear."],
  ],
  [
    ["must", "Everyone … sign the form before using the gym."],
    ["mustn't", "We … touch the wet paint."],
    ["should", "I think you … put a spare battery in your torch."],
    ["can", "After three lessons, I … steer the canoe on my own."],
    ["must", "You … turn off the gas before you leave."],
    ["mustn't", "Passengers … lean out of these windows."],
    ["should", "She … save a copy of the file before editing it."],
  ],
  [
    ["must", "The lab rule is clear. You … wear safety glasses."],
    ["mustn't", "You … pass this sign while the warning light is flashing."],
    ["should", "If the music is too loud, you … move farther from the speakers."],
    ["can", "Although the hill looks steep, Lina … climb it without help."],
    ["must", "Before you return a book, you … remove any notes you left inside."],
    ["mustn't", "It's a nature reserve. You … pick the wild flowers."],
    ["should", "If you get lost on the route, you … go back to the last signpost."],
    ["can", "Now that his leg has healed, Alex … run again."],
  ],
  [
    ["must", "All visitors … show their passes, even if they know a member of staff."],
    ["mustn't", "You … use the lift in the event of a fire."],
    ["should", "If you want the bread to stay soft, you … wrap it after it cools."],
    ["can", "Sofia … solve the puzzle without looking at the instructions."],
    ["must", "The alarm will not set unless you close the window. You … close it first."],
    ["mustn't", "Because the ice is thin, children … step onto the pond."],
    ["should", "If you find the text hard to read, you … try a larger font."],
    ["can", "Despite the low light, this camera … capture sharp images."],
  ],
], ([answer, sentence]) => [
  `Doplň modální sloveso pro význam „${modalMeanings[answer][0]}“ ve větě „${sentence}“`,
  answer,
  Object.keys(modalMeanings).filter((option) => option !== answer),
  modalMeanings[answer][1],
]);

const linkMeanings = {
  and: ["přidání informace", "And připojuje další informaci."],
  but: ["protiklad", "But vyjadřuje protiklad mezi částmi věty."],
  because: ["důvod", "Because uvádí důvod."],
  so: ["důsledek", "So uvádí důsledek předchozího děje."],
  or: ["volbu", "Or nabízí alternativu."],
};
const conjunctions = byDifficulty([
  [
    ["and", "I have a pencil … a ruler."],
    ["but", "The hall is small … bright."],
    ["or", "Would you like juice … lemonade?"],
    ["because", "I took a coat … it was cold."],
    ["so", "It got dark, … I switched on the light."],
    ["and", "Sam cut the paper … folded it."],
    ["or", "We can walk … take the bus."],
  ],
  [
    ["but", "I brought a ball, … the field was closed."],
    ["so", "We were hungry, … we made sandwiches."],
    ["because", "We stayed indoors … it was raining."],
    ["and", "The cat jumped onto the shelf … hid behind the box."],
    ["or", "Do you want to read a book … play chess?"],
    ["but", "I know the street … I can't find the house."],
    ["because", "I opened the window … the room was hot."],
  ],
  [
    ["so", "Mia missed the bus, … she walked to the library."],
    ["but", "We had a map, … we still got lost."],
    ["and", "Max locked the gate … put the key in his pocket."],
    ["because", "The teacher repeated the question … I hadn't heard it."],
    ["or", "You can leave a message … call back later."],
    ["so", "The path was muddy, … we used the road."],
    ["because", "I used a spoon … I couldn't find a fork."],
  ],
  [
    ["but", "Jon practised all week, … he was still nervous before the show."],
    ["because", "We cancelled the picnic … the weather forecast predicted thunderstorms."],
    ["so", "There was no milk left, … I drank my coffee black."],
    ["or", "Shall I put the parcel on your desk … leave it at reception?"],
    ["and", "She copied the number into her notebook … checked it against the original."],
    ["but", "The shoes looked waterproof, … my socks were wet after five minutes."],
    ["because", "Lucia spoke quietly … the baby had just fallen asleep."],
    ["so", "I saved the file before closing my laptop, … I could finish the report later."],
  ],
  [
    ["but", "The toolbox looked light, … it was nearly too heavy to carry."],
    ["so", "The road was closed after the storm, … we had to take a different route."],
    ["because", "We moved the rehearsal to Thursday … several pupils were away on Wednesday."],
    ["or", "You may either collect the order yourself … ask a friend to pick it up."],
    ["and", "She found the missing page … slipped it back into the folder."],
    ["but", "The queue stretched around the corner, … it moved surprisingly fast."],
    ["because", "The lights went out … a branch had fallen onto a power line."],
    ["so", "Nobody had the key, … we waited outside until the caretaker arrived."],
  ],
], ([answer, sentence]) => [
  `Doplň spojku, která vyjadřuje ${linkMeanings[answer][0]}, do věty „${sentence}“`,
  answer,
  Object.keys(linkMeanings).filter((option) => option !== answer).slice(0, 3),
  linkMeanings[answer][1],
]);

const timePrepositions = chooseForm([
  [["at", "The bell rings … noon.", "Před noon (poledne) používáme at."]],
  [["on", "The art club meets … Fridays.", "Před dny v týdnu používáme on."]],
  [["in", "We usually visit our cousins … August.", "Před názvy měsíců používáme in."]],
  [
    ["on", "The new class starts … 14 September.", "Před datem používáme on."],
    ["in", "The paths are often icy … winter.", "Před ročním obdobím používáme in."],
  ],
  [
    ["on", "The shelves will arrive … Tuesday afternoon.", "Odpoledne konkrétního dne se pojí s on."],
    ["at", "The trail closes … sunset.", "Před bodem v čase, jako je sunset, dáváme at."],
  ],
], ["in", "on", "at", "into"], {});

module.exports = {
  extra: {
    "aj-5-present-continuous": continuous,
    "aj-5-there-is-are": [
      [5,"Doplň vazbu there is / there are v přítomnosti podle zadání ve stejném pořadí. 1. „There … a pair of scissors in the drawer right now.“ (tvrzení) 2. „… five people in my family.“ (tvrzení) 3. „… four cats in the garden.“ (tvrzení)","is → There are → There are",["are → There are → There are","is → There be → There are","is → There are → There am"],"„There is a pair of scissors in the drawer right now.“ Počítá se jeden pár nůžek, tedy „a pair“, a proto „is“. „There are five people in my family.“ U výrazu v množném čísle použij v psané angličtině „There are“. „There are four cats in the garden.“ U výrazu v množném čísle použij v psané angličtině „There are“."],
    ],
    "aj-5-question-words": [
      [3, "Odpovědí je „Because I missed the bus.“ Jak začíná otázka?", "Why", ["Where", "Who", "When"], "Why se ptá na důvod, který může začínat because."],
      [4, "Odpovědí je „The woman in the green coat.“ Jak začíná otázka na tuto osobu?", "Who", ["Where", "When", "How often"], "Who se ptá, která osoba to je."],
      [5, "Odpovědí je „For about twenty minutes.“ Který výraz se ptá na tuto délku?", "How long", ["How far", "How many", "How often"], "How long se ptá na délku trvání."],
    ],
    "aj-5-some-any": someAny,
    "aj-6-was-were": wasWere,
    "aj-6-must-should": mustShould,
    "aj-6-conjunctions": conjunctions,
    "aj-6-prepositions-time": timePrepositions,
  },
};

// Reviewed question tuples by exact exported course and position.
module.exports.extra["aj-5-present-continuous"][15] = [4,"Doplň správný tvar ve větě „What … you carrying in that box?“","are",["am","is","be"],"S podmětem „you“ používáme „are“. V této otázce je před podmětem: „What are you carrying …?“"];
module.exports.extra["aj-5-present-continuous"][16] = [4,"Doplň správný tvar ve větě „Where … the scouts putting up their tents?“","are",["am","is","be"],"Podmět „the scouts“ je v množném čísle. V otázce je „are“ před ním: „Where are the scouts putting up their tents?“"];
module.exports.extra["aj-5-present-continuous"][17] = [4,"Doplň správný tvar ve větě „Why … I wearing this helmet?“","am",["is","are","be"],"K zájmenu „I“ patří „am“. V této otázce se pořadí obrací: „Why am I wearing this helmet?“"];
module.exports.extra["aj-5-present-continuous"][19] = [4,"Doplň správný tvar ve větě „Which song … the children singing?“","are",["am","is","be"],"„The children“ je množné číslo. V této otázce před ním stojí „are“: „Which song are the children singing?“"];
module.exports.extra["aj-5-present-continuous"][21] = [4,"Doplň správný tvar ve větě „Where … we meeting the others today?“","are",["am","is","be"],"S podmětem „we“ používáme „are“. V otázce se pořadí obrací: „Where are we meeting the others today?“"];
module.exports.extra["aj-6-was-were"][14] = [3,"Doplň minulý tvar slovesa to be ve větě „Where … you after the lesson?“","were",["was","is","are"],"S podmětem „you“ zde užijeme minulý tvar „were“. V otázce stojí před podmětem: „Where were you …?“"];
module.exports.extra["aj-6-was-were"][16] = [3,"Doplň minulý tvar slovesa to be ve větě „When … the results available?“","were",["was","is","are"],"„The results“ je množné číslo, a proto se ptáme „When were the results available?“"];
module.exports.extra["aj-6-was-were"][19] = [3,"Doplň minulý tvar slovesa to be ve větě „Why … the lights off all afternoon?“","were",["was","is","are"],"„The lights“ je množné číslo. V otázce mu předchází tvar „were“: „Why were the lights off …?“"];
module.exports.extra["aj-6-was-were"][22] = [4,"Doplň minulý tvar slovesa to be ve větě „There … four empty lockers yesterday.“","were",["was","is","are"],"Spojení „four empty lockers“ je v množném čísle. Věta začíná „There were four empty lockers …“."];
module.exports.extra["aj-6-was-were"][24] = [4,"Doplň minulý tvar slovesa to be ve větě „There … no seats left when we got on.“","were",["was","is","are"],"„Seats“ je množné číslo. Spojení „There were no seats left“ znamená, že už nezbyla žádná volná místa."];
module.exports.extra["aj-6-was-were"][26] = [4,"Doplň minulý tvar slovesa to be ve větě „How many actors … there on stage yesterday?“","were",["was","is","are"],"„Actors“ je množné číslo. V otázce s „there“ proto použijeme slovosled „How many actors were there …?“"];
module.exports.extra["aj-6-was-were"][28] = [4,"Doplň minulý tvar slovesa to be ve větě „There … two coats behind the door this morning.“","were",["was","is","are"],"Počet „two coats“ vyžaduje množné číslo: „There were two coats …“ znamená „Byly tam dva kabáty …“."];
module.exports.extra["aj-5-present-continuous"][30] = [5,"Doplň otázku se slovesem před podmětem v přítomném průběhovém čase: „… at the map, or are we going by memory?“","Are we looking",["Is we looking","Are we look","We are looking"],"K zájmenu we patří pomocné are. Zjišťovací otázka má pořadí Are we looking at the map…?"];
module.exports.extra["aj-5-present-continuous"][35] = [5,"Vytvoř běžnou zjišťovací otázku s pomocným slovesem před podmětem: „… both … the same puzzle?“","Are you / solving",["Is you / solving","Are you / solve","You are / solving"],"Před you postavíme are a za both dáme příčestí solving. Výsledek: Are you both solving the same puzzle?"];
module.exports.extra["aj-5-present-continuous"][36] = [5,"Doplň průběhový čas ve větě „Her two brothers … their school scarves today.“","are not wearing",["is not wearing","are not wear","am not wearing"],"Zájmeno nahrazující oba bratry by bylo they. Záporný průběhový tvar je tedy are not wearing."];
module.exports.extra["aj-5-some-any"][12] = [5,"Doplň běžnou nabídku trochy limonády a neutrální otázku, zda jsou k dispozici vůbec nějaké sklenice. „Would you like … lemonade? Do you have … glasses?“","some / any",["many / any","some / much","much / a"],"Při nabídce je obvyklé some lemonade. V neutrální otázce na to, zda vůbec nějaké sklenice jsou, se užívá any glasses."];
module.exports.extra["aj-5-some-any"][2] = [2,"Zeptej se, kolik baterií potřebujeme: „How … batteries do we need?“","many",["much","some","any"],"Baterie jsou počitatelné, proto se na jejich počet ptáme spojením „how many“."];
module.exports.extra["aj-6-conjunctions"][28] = [4,"Doplň spojku s významem „takže“: „I saved the file before closing my laptop, … I didn’t lose any work.“","so",["and","but","because"],"Spojka „so“ uvádí důsledek. Soubor jsem uložil, takže jsem nepřišel o svou práci."];
module.exports.extra["aj-6-must-should"][2] = [1,"Doplň modální sloveso pro význam „měl bys“ ve větě „You … wear a warm hat.“","should",["must","mustn't","can"],"Should ve významu „měl bys“ vyjadřuje doporučení. Can by nabízelo možnost, ne stejnou míru doporučení."];
module.exports.extra["aj-6-must-should"][5] = [1,"Doplň modální sloveso pro význam „měl bys“ ve větě „You … use a bigger bag.“","should",["must","mustn't","can"],"Should ve významu „měl bys“ vyjadřuje doporučení. Can by nabízelo možnost, ne stejnou míru doporučení."];
module.exports.extra["aj-6-must-should"][9] = [2,"Doplň modální sloveso pro význam „měl by“ ve větě „He … ask the librarian for help.“","should",["must","mustn't","can"],"Should ve významu „měl by“ vyjadřuje doporučení. Can by nabízelo možnost, ne stejnou míru doporučení."];
module.exports.extra["aj-6-must-should"][12] = [2,"Doplň modální sloveso pro význam „měl bys“ ve větě „You … write down the address.“","should",["must","mustn't","can"],"Should ve významu „měl bys“ vyjadřuje doporučení. Can by nabízelo možnost, ne stejnou míru doporučení."];
module.exports.extra["aj-6-must-should"][16] = [3,"Doplň modální sloveso pro význam „měl bys“ ve větě „I think you … put a spare battery in your torch.“","should",["must","mustn't","can"],"Should ve významu „měl bys“ vyjadřuje doporučení. Can by nabízelo možnost, ne stejnou míru doporučení."];
module.exports.extra["aj-6-must-should"][20] = [3,"Doplň modální sloveso pro význam „měla by“ ve větě „She … save a copy of the file before editing it.“","should",["must","mustn't","can"],"Should ve významu „měla by“ vyjadřuje doporučení. Can by nabízelo možnost, ne stejnou míru doporučení."];
module.exports.extra["aj-6-must-should"][23] = [4,"Doplň modální sloveso pro význam „měl bys“ ve větě „If the music is too loud, you … move farther from the speakers.“","should",["must","mustn't","can"],"Should ve významu „měl bys“ vyjadřuje doporučení. Can by nabízelo možnost, ne stejnou míru doporučení."];
module.exports.extra["aj-6-must-should"][27] = [4,"Doplň modální sloveso pro význam „měl bys“ ve větě „If you get lost on the route, you … go back to the last signpost.“","should",["must","mustn't","can"],"Should ve významu „měl bys“ vyjadřuje doporučení. Can by nabízelo možnost, ne stejnou míru doporučení."];
module.exports.extra["aj-6-must-should"][31] = [5,"Doplň modální sloveso pro význam „měl bys“ ve větě „If you want the bread to stay soft, you … wrap it after it cools.“","should",["must","mustn't","can"],"Should ve významu „měl bys“ vyjadřuje doporučení. Can by nabízelo možnost, ne stejnou míru doporučení."];
module.exports.extra["aj-6-must-should"][35] = [5,"Doplň modální sloveso pro význam „měl bys“ ve větě „If you find the text hard to read, you … try a larger font.“","should",["must","mustn't","can"],"Should ve významu „měl bys“ vyjadřuje doporučení. Can by nabízelo možnost, ne stejnou míru doporučení."];
