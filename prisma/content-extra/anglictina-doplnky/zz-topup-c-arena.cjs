const { translations } = require("../question-rows.cjs");

const idioms = translations([
  [
    ["lend a hand", "pomoct", "Could you lend me a hand with this box?"],
    ["be in hot water", "mít potíže", "I'm in hot water for losing the key."],
    ["keep an eye on", "dohlédnout na někoho nebo něco", "Could you keep an eye on my bag?"],
    ["hold your horses", "počkej a nechvátej", "Hold your horses. I haven't packed yet."],
    ["get cold feet", "ztratit odvahu těsně před tím, než něco udělám", "I got cold feet before the audition."],
    ["be on cloud nine", "být nadšený radostí", "She was on cloud nine after winning the race."],
    ["speak of the devil", "o kom se mluví, ten se objeví", "Speak of the devil! We were just talking about you."],
  ],
  [
    ["go the extra mile", "udělat víc, než se očekává", "Our guide went the extra mile and arranged a ride for us."],
    ["the last straw", "poslední kapka", "Losing my notes was the last straw."],
    ["back to square one", "znovu na začátku", "The file was damaged, so we're back to square one."],
    ["sit on the fence", "nechtít se přiklonit ani k jedné straně", "Please choose a team instead of sitting on the fence."],
    ["cut corners", "ulehčit si práci na úkor kvality", "The builder cut corners and the shelf broke."],
    ["miss the boat", "propásnout příležitost", "The tickets sold out and we missed the boat."],
    ["be off the hook", "vyváznout z nepříjemné povinnosti", "You can go home now. You're off the hook."],
  ],
  [
    ["keep your chin up", "neklesat na mysli", "Keep your chin up. You'll get another chance."],
    ["see eye to eye", "mít stejný názor", "We don't always see eye to eye about music."],
    ["call it a day", "pro dnešek skončit s prací", "We've finished the first page. Let's call it a day."],
    ["get the hang of it", "přijít na to, jak se to dělá", "After a few tries, I got the hang of it."],
    ["get out of hand", "vymknout se kontrole", "The argument got out of hand."],
    ["get something off your chest", "svěřit se s tím, co mě tíží", "I need to get something off my chest."],
    ["beat around the bush", "chodit kolem horké kaše", "Stop beating around the bush and tell me what happened."],
  ],
  [
    ["get wind of something", "doslechnout se o něčem", "We got wind of the surprise on Monday."],
    ["go out on a limb", "riskovat kvůli vlastnímu názoru nebo odhadu", "I'll go out on a limb and back the new plan."],
    ["move the goalposts", "změnit pravidla nebo požadavky v průběhu", "They moved the goalposts after we submitted the report."],
    ["take it with a pinch of salt", "brát to s rezervou", "Take that rumour with a pinch of salt."],
    ["read between the lines", "vyčíst i nevyslovený význam", "Read between the lines and you'll see why he left."],
    ["throw in the towel", "vzdát to", "After six attempts, I almost threw in the towel."],
    ["on the spur of the moment", "bez předchozího plánování", "We bought the tickets on the spur of the moment."],
    ["go against the grain", "příčit se vlastním zvyklostem nebo přesvědčení", "Refusing to help goes against the grain for me."],
  ],
  [
    ["a blessing in disguise", "zdánlivá nepříjemnost, ze které nakonec vzejde něco dobrého", "Missing the train was a blessing in disguise. I met an old friend at the station."],
    ["steal someone's thunder", "připravit druhého o jeho pozornost nebo zásluhy", "Ben stole her thunder by announcing the news first."],
    ["throw someone in at the deep end", "postavit někoho před obtížný úkol bez přípravy", "My boss threw me in at the deep end on my first day."],
    ["by the skin of your teeth", "jen těsně", "I caught that train by the skin of my teeth."],
    ["have an axe to grind", "sledovat vlastní zájem nebo prosazovat osobní spor", "He has an axe to grind with the committee."],
    ["get a taste of your own medicine", "zažít na vlastní kůži, jak se chovám k druhým", "The bully got a taste of his own medicine."],
    ["burn the candle at both ends", "vyčerpávat se tím, že brzy vstávám a chodím pozdě spát", "She was burning the candle at both ends during exams."],
    ["water under the bridge", "minulá záležitost, kterou už není třeba řešit", "We argued last year, but it's water under the bridge now."],
  ],
], "anglicky");

module.exports = { extra: { "aj-9-idioms": idioms } };

// Reviewed question tuples by exact exported course and position.
module.exports.extra["aj-9-idioms"][30] = [5,"Který anglický idiom znamená „strhnout na sebe pozornost nebo získat uznání, které mělo patřit někomu jinému“?","steal someone's thunder",["throw someone in at the deep end","have an axe to grind","burn the candle at both ends"],"Ve větě „Ben stole her thunder by announcing the news first“ Ben oznámil novinku jako první, takže pozornost získal místo ní."];
