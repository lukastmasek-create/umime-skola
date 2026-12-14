const { byDifficulty, chooseForm } = require("../question-rows.cjs");

const presentPerfect = [
  ...chooseForm([
    [
      ["has", "Ellie … lost her bus pass."],
      ["have", "We … finished the poster."],
      ["have", "I … washed the paintbrushes."],
      ["has", "My neighbour … planted a tree."],
      ["have", "The players … left the court."],
      ["has", "Someone … opened this parcel."],
      ["have", "You … missed the last bus."],
    ],
  ], ["has", "have", "had", "having"], {
    has: "Předpřítomný čas ve třetí osobě jednotného čísla tvoří has a příčestí.",
    have: "Po I, you, we, they a podmětu v množném čísle používáme have a příčestí.",
  }, "Doplň pomocné sloveso předpřítomného času ve větě"),
  ...chooseForm([
    [],
    [],
    [
      ["since", "We have had this sofa … 2021."],
      ["for", "She has known him … six years."],
      ["since", "I have lived here … last September."],
      ["for", "They have been outside … twenty minutes."],
      ["since", "The museum has been closed … Monday."],
      ["for", "You have kept that ticket … a long time."],
      ["since", "Tom has played chess … he was seven."],
    ],
  ], ["since", "for", "at", "under"], {
    since: "Since označuje začátek období, které pokračuje do teď.",
    for: "For označuje délku období.",
  }),
  ...byDifficulty([
    [],
    [
      ["Doplň příčestí slovesa break. I have … my glasses.", "broken", ["broke", "breaks", "breaking"], "Tvary jsou break, broke, broken."],
      ["Doplň příčestí slovesa choose. We have … the blue tent.", "chosen", ["chose", "chooses", "choosing"], "Tvary jsou choose, chose, chosen."],
      ["Doplň příčestí slovesa ring. The bell has … twice.", "rung", ["rang", "rings", "ringing"], "Tvary jsou ring, rang, rung."],
      ["Doplň příčestí slovesa write. I have … three emails today.", "written", ["wrote", "writes", "writing"], "Tvary jsou write, wrote, written."],
      ["Doplň příčestí slovesa hide. The cat has … behind the sofa.", "hidden", ["hid", "hides", "hiding"], "Tvary jsou hide, hid, hidden."],
      ["Doplň příčestí slovesa steal. Someone has … the bike.", "stolen", ["stole", "steals", "stealing"], "Tvary jsou steal, stole, stolen."],
      ["Doplň příčestí slovesa forget. Paul has … his locker number.", "forgotten", ["forgets", "forgotting", "forget"], "Po has je příčestí forgotten."],
    ],
    [],
    [
      ["Doplň „ještě“ ve větě „The parcel hasn't arrived …“", "yet", ["ever", "never", "for"], "V záporné větě klademe yet na konec."],
      ["Doplň „už“ ve větě „Dana has … returned the library book.“", "already", ["yet", "never", "for"], "Already může stát mezi has a příčestím."],
      ["Doplň „někdy“ ve větě „Have you … sailed a boat?“", "ever", ["yet", "since", "for"], "Ever se ptá na zkušenost kdykoli v životě."],
      ["Doplň „nikdy“ ve větě „I've … seen a wild owl.“", "never", ["ever", "already", "yet"], "Never vyjadřuje, že zkušenost dosud chybí."],
      ["Doplň „už“ na konci neutrální otázky „Has the plane landed …?“", "yet", ["for", "since", "never"], "V otázce zjišťující, zda je děj už hotový, se na konci používá yet."],
      ["Doplň „někdy“ ve větě „Have your cousins … camped in snow?“", "ever", ["yet", "for", "never"], "Ever v otázce znamená někdy do současnosti."],
      ["Doplň „už“ ve větě „The guests have … eaten.“", "already", ["yet", "never", "since"], "Already ukazuje, že jídlo je už za nimi."],
      ["Doplň „ještě“ ve větě „I haven't told my parents …“", "yet", ["ever", "already", "since"], "Yet se v záporném předpřítomném čase dává na konec."],
    ],
    [
      ["Která věta znamená „Ještě jsem nedokončil ten model“?", "I haven't finished the model yet.", ["I have already finished the model.", "I haven't finish the model yet.", "I haven't finished the model since."], "Záporný tvar má haven't + finished a věta končí yet."],
      ["Přelož „Už ti Eva někdy ukázala své fotky z Islandu?“", "Has Eva ever shown you her photos from Iceland?", ["Have Eva ever shown you her photos from Iceland?", "Has Eva ever showed you her photos from Iceland?", "Does Eva ever shown you her photos from Iceland?"], "V otázce stojí has před Evou a po ever následuje příčestí shown."],
      ["Která věta vyjadřuje, že Pavel pracuje v dílně už od pondělí?", "Pavel has worked in the workshop since Monday.", ["Pavel has worked in the workshop for Monday.", "Pavel have worked in the workshop since Monday.", "Pavel worked in the workshop last Monday."], "Since Monday stanoví začátek a has worked spojuje období se současností."],
      ["Přelož otázku „Jak dlouho bydlíte v této ulici?“ v předpřítomném čase.", "How long have you lived on this street?", ["How long has you lived on this street?", "How long have you live on this street?", "When have you lived on this street?"], "Ptáme se pomocí How long + have + you + lived."],
      ["Která věta říká, že se spolu neviděli od konce června?", "They haven't seen each other since the end of June.", ["They haven't seen each other for the end of June.", "They haven't saw each other since the end of June.", "They have already seen each other at the end of June."], "Since označuje počátek a po haven't je příčestí seen."],
      ["Přelož „Nikdy jsem nevyhrála ani jednu partii šachu“ v předpřítomném čase.", "I've never won a game of chess.", ["I've never win a game of chess.", "I've already won a game of chess.", "I've never winning a game of chess."], "Použijeme have + never + won."],
      ["Která věta říká, že děti mají psa dva roky a stále ho mají?", "The children have had a dog for two years.", ["The children have had a dog since two years.", "The children has had a dog for two years.", "The children had a dog two years ago."], "Have had vyjadřuje trvající stav a for two years jeho délku."],
      ["Přelož otázku „Už se autobus vrátil na nádraží?“ s yet.", "Has the bus returned to the station yet?", ["Has the bus return to the station yet?", "Have the bus returned to the station yet?", "The bus has already returned to the station."], "Has stojí před podmětem a yet na konci otázky."],
    ],
  ], ([prompt, answer, wrong, explanation]) => [prompt, answer, wrong, explanation]),
];

const modalVerbs = byDifficulty([
  [
    ["Vyjádři současnou schopnost. Even without a recipe, Ana … make bread.", "can", ["may", "must", "should"], "Can vyjadřuje schopnost něco udělat."],
    ["Vyjádři radu. You … check the tyre pressure before a long ride.", "should", ["can", "may", "mustn't"], "Should vyjadřuje doporučení."],
  ],
  [
    ["Vyjádři dovednost v minulosti. At the age of six, Dan … already swim across the pool.", "could", ["can", "must", "may"], "Could vyjadřuje schopnost v minulosti."],
    ["Zdvořile požádej o svolení s may. … I borrow your charger?", "May", ["Must", "Should", "Have"], "May I…? je zdvořilá otázka na dovolení."],
  ],
  [
    ["Vyjádři minulou povinnost. Yesterday we … wait outside until the room was ready.", "had to", ["must", "have to", "might"], "Minulý čas povinnosti se tvoří had to."],
    ["Vyjádři, že není nutné vozit židli. You … bring a chair. The hall has plenty.", "don't have to", ["mustn't", "couldn't", "should"], "Don't have to vyjadřuje nepovinnost."],
  ],
  [
    ["Vyjádři zákaz. You … leave bicycles in the emergency exit.", "mustn't", ["don't have to", "could", "may"], "Mustn't znamená, že je něco zakázáno."],
    ["Požádej zdvořile o pomoc s could. … you carry this end of the bench, please?", "Could", ["Must", "Should", "May"], "Could you…? je zdvořilá žádost o pomoc."],
  ],
  [
    ["Vyjádři možnost, že vlak přijede pozdě. The train … be late because of fog.", "may", ["mustn't", "has to", "shouldn't"], "May vyjadřuje nejistou možnost."],
    ["Vyjádři budoucí povinnost pomocí have to. With a flat tyre, we … walk home tonight.", "will have to", ["will have", "will must", "had to"], "Po will použijeme have to jako budoucí tvar povinnosti."],
    ["Vyjádři dřívější schopnost. Before the injury, Klara … climb without a rope on this wall.", "could", ["can", "must", "have to"], "Could se hodí k dovednosti v minulosti."],
  ],
], ([prompt, answer, wrong, explanation]) => [prompt, answer, wrong, explanation]);

const future = byDifficulty([
  [
    ["Použij will pro nabídku, která tě právě napadla. I … carry those folders for you.", "will", ["am", "will to", "going to"], "Po will následuje základní tvar carry."],
    ["Vyjádři dřívější plán pomocí going to. We … paint the bench this weekend.", "are going to", ["is going to", "are go to", "will to"], "Po we je are going to a základní tvar paint."],
  ],
  [
    ["Doplň slib s will. I promise I … call when I get there.", "will", ["am", "will to", "go to"], "Slib v okamžiku promluvy vyjádří will + call."],
    ["Předpověz podle toho, co právě vidíš, pomocí going to. Look at that branch! It … fall.", "is going to", ["are going to", "is go to", "will to"], "Po it je is going to a základní tvar fall."],
  ],
  [
    ["Použij přítomný průběhový čas pro domluvenou schůzku. I … Vera at the gym at six tomorrow.", "am meeting", ["am meet", "is meeting", "was meeting"], "I am meeting s budoucím časem označuje domluvenou schůzku."],
    ["Vytvoř otázku na plán s going to. … you … bring your camera?", "Are / going to", ["Do / going to", "Is / going to", "Are / go to"], "Otázka k plánu má pořadí Are + you + going to + bring."],
  ],
  [
    ["Slib, že už nezapomeneš. I … forget the key again, I promise.", "won't", ["am not", "will to", "am going"], "Zápor od will je won't a za ním stojí forget."],
    ["Vyjádři plán v záporu s going to. We have enough at home. We … buy any more rice.", "aren't going to", ["isn't going to", "aren't go to", "won't to"], "Zápor u we tvoří aren't going to + buy."],
    ["Vyjádři potvrzenou rezervaci přítomným průběhovým časem. They … to Dublin next Friday. Their tickets are booked.", "are flying", ["is flying", "are fly", "flying"], "Rezervovanou cestu může vyjádřit they are flying s údajem next Friday."],
  ],
  [
    ["Vyjádři rychlé rozhodnutí, jakmile se ozve zvonek. The doorbell is ringing. I … get it.", "will", ["am", "go to", "will to"], "Pro rozhodnutí v okamžiku řeči použijeme will get."],
    ["Předpověz z viditelných důkazů pomocí going to. The glass is sliding off the edge. It … break.", "is going to", ["are going to", "has going to", "will to"], "Is going to + break se hodí pro předpověď podle toho, co vidíme."],
    ["Vyjádři domluvenou cestu přítomným průběhovým časem. The coach … at eight tomorrow. The seats are reserved.", "is leaving", ["are leaving", "is leave", "left"], "Podmět the coach je jednotný. Domluvený budoucí děj vyjádří is leaving."],
  ],
], ([prompt, answer, wrong, explanation]) => [prompt, answer, wrong, explanation]);

const passive = [
  ...chooseForm([
    [
      ["is", "This bridge … inspected every spring."],
      ["is", "The car park … locked at nine each evening."],
      ["is", "Our soup … served with bread every day."],
      ["is", "The sports hall … cleaned daily."],
    ],
    [
      ["are", "These uniforms … washed every Friday."],
      ["are", "The forms … checked daily."],
      ["are", "Fresh rolls … baked here each morning."],
      ["are", "The lights … turned off at the end of every show."],
    ],
    [
      ["was", "The old clock … repaired last week."],
      ["were", "The windows … replaced yesterday."],
      ["was", "The stage … decorated before yesterday's show."],
      ["were", "The tickets … printed last Tuesday."],
    ],
  ], ["is", "are", "was", "were"], {
    is: "Přítomný trpný rod v jednotném čísle tvoří is a příčestí.",
    are: "Přítomný trpný rod v množném čísle tvoří are a příčestí.",
    was: "Minulý trpný rod v jednotném čísle tvoří was a příčestí.",
    were: "Minulý trpný rod v množném čísle tvoří were a příčestí.",
  }, "Doplň pomocné sloveso trpného rodu ve větě"),
  ...byDifficulty([
    [],
    [],
    [],
    [
      ["Doplň trpný rod slovesa take. These photos were … at sunrise.", "taken", ["took", "takes", "taking"], "Příčestí take je taken, proto were taken."],
      ["Doplň trpný rod slovesa write. The notice was … in English.", "written", ["wrote", "writes", "writing"], "Příčestí write je written, proto was written."],
      ["Doplň trpný rod slovesa send. The messages are … once a week.", "sent", ["send", "sends", "sending"], "Příčestí send je sent, proto are sent."],
      ["Doplň trpný rod slovesa give. Each player is … a number.", "given", ["gave", "gives", "giving"], "Příčestí give je given, proto is given."],
    ],
    [
      ["Převeď do trpného rodu „The school collects used batteries every month.“", "Used batteries are collected every month.", ["Used batteries were collected every month.", "Used batteries is collected every month.", "Used batteries collect every month."], "Přítomné collects se při změně podmětu na množné číslo změní na are collected."],
      ["Převeď do trpného rodu „The wind broke two windows last night.“", "Two windows were broken by the wind last night.", ["Two windows are broken by the wind last night.", "Two windows was broken by the wind last night.", "Two windows were broke by the wind last night."], "Minulé broke převedeme s množným podmětem na were broken."],
      ["Převeď do trpného rodu „Someone left the keys on the bench an hour ago.“", "The keys were left on the bench an hour ago.", ["The keys was left on the bench an hour ago.", "The keys are left on the bench an hour ago.", "The keys were leaving on the bench an hour ago."], "Minulý trpný rod s množným keys je were left."],
      ["Převeď do trpného rodu „The café serves lunch until two.“", "Lunch is served until two.", ["Lunch are served until two.", "Lunch was served until two.", "Lunch is serving until two."], "Lunch je v jednotném čísle. Přítomný trpný rod má tvar is served."],
      ["Převeď do trpného rodu „Someone took my umbrella yesterday.“", "My umbrella was taken yesterday.", ["My umbrella were taken yesterday.", "My umbrella was took yesterday.", "My umbrella is taken yesterday."], "Minulý trpný rod je was + taken."],
    ],
  ], ([prompt, answer, wrong, explanation]) => [prompt, answer, wrong, explanation]),
];

const relativeClauses = chooseForm([
  [
    ["who", "The nurse … helped me was very kind."],
    ["who", "I know a girl … speaks three languages."],
    ["who", "The people … live upstairs have a dog."],
    ["who", "The boy … won the race is in my class."],
    ["who", "The woman … answered the phone is my aunt."],
    ["who", "A guide … knows the trail can lead us."],
    ["who", "This is the baker … makes our bread."],
  ],
  [
    ["which", "The bike … is chained to the fence is mine."],
    ["which", "I lost the key … opens the garden shed."],
    ["which", "The sign … points to the river is missing."],
    ["which", "The box … arrived today was heavy."],
    ["which", "I found a book … explains how clocks work."],
    ["which", "The camera … you lent me works well."],
    ["which", "The path … crosses the field is closed."],
  ],
  [
    ["whose", "The boy … jacket is by the door is my cousin."],
    ["whose", "These are the players … coach won an award."],
    ["whose", "I thanked the neighbour … ladder we borrowed."],
    ["whose", "The pupil … notebook was lost found it at reception."],
    ["whose", "We're visiting a friend … family moved here in June."],
    ["whose", "The artist … pictures hang here is from Brno."],
    ["whose", "The farmer … sheep escaped found them by the road."],
  ],
  [
    ["where", "This is the park … our band practises."],
    ["where", "I know a café … we can sit outside."],
    ["where", "The village … my grandparents grew up is near a river."],
    ["where", "Show me the shelf … I should put these folders."],
    ["where", "We walked past the court … Maya plays tennis."],
    ["where", "They found a room … the children could paint."],
    ["where", "That's the hall … the orchestra rehearses."],
    ["where", "Is this the station … we change trains?"],
  ],
  [
    ["who", "Marta, … works at the cinema, lent us a torch."],
    ["which", "The red bag, … you left in the hall, is on the chair now."],
    ["whose", "Our teacher, … sister is a pilot, showed us a map."],
    ["where", "Our old school, … my brother still studies, is near the station."],
    ["which", "The stone bridge, … crosses the canal, was built a century ago."],
    ["who", "Mr Shaw, … designed the library, will speak at the meeting."],
    ["whose", "Eva, … bike was stolen last week, took the bus today."],
    ["where", "The museum café, … we usually have lunch, is closed on Mondays."],
  ],
], ["who", "which", "whose", "where"], {
  who: "Who uvozuje vztažnou větu, která popisuje osobu.",
  which: "Which uvozuje vztažnou větu, která odkazuje na věc.",
  whose: "Whose odkazuje na vlastníka a stojí před vlastněným podstatným jménem.",
  where: "Where odkazuje na místo, ve kterém se odehrává děj vztažné věty.",
});

module.exports = {
  extra: {
    "aj-7-present-perfect": presentPerfect,
    "aj-7-modal-verbs": modalVerbs,
    "aj-7-future-will-going-to": future,
    "aj-8-passive-voice": passive,
    "aj-8-relative-clauses": relativeClauses,
  },
};

// Reviewed question tuples by exact exported course and position.
module.exports.extra["aj-7-future-will-going-to"][4] = [3,"Použij přítomný průběhový čas pro domluvenou schůzku. I … Vera at the gym at six tomorrow.","am meeting",["am meet","is meeting","was meeting"],"Přítomný průběhový čas „I am meeting“ s údajem o budoucnosti „at six tomorrow“ zde označuje domluvenou schůzku."];
module.exports.extra["aj-7-modal-verbs"][1] = [1,"Vyjádři radu ve smyslu „měl bys“. You … check the tyre pressure before a long ride.","should",["can","may","mustn't"],"Should ve významu „měl bys“ vyjadřuje doporučení. Can by nabízelo možnost, ne stejnou míru doporučení."];
module.exports.extra["aj-7-present-perfect"][8] = [3,"Doplň výraz pro význam „celých šest let“: „She has known him … six years.“","for",["since","at","under"],"For před údajem o trvání uvádí délku celého období."];
module.exports.extra["aj-7-present-perfect"][10] = [3,"Doplň výraz pro význam „celých dvacet minut“: „They have been outside … twenty minutes.“","for",["since","at","under"],"For před údajem o trvání uvádí délku celého období."];
module.exports.extra["aj-7-present-perfect"][12] = [3,"Doplň výraz pro význam „už dlouho“: „You have kept that ticket … a long time.“","for",["since","at","under"],"For před údajem o trvání uvádí délku celého období."];
module.exports.extra["aj-7-present-perfect"][30] = [5,"Přelož otázku „Už ti Eva někdy ukázala své fotky z Islandu?“ v předpřítomném čase.","Has Eva ever shown you her photos from Iceland?",["Have Eva ever shown you her photos from Iceland?","Has Eva ever show you her photos from Iceland?","Does Eva ever shown you her photos from Iceland?"],"K podmětu Eva patří has. Otázku na zkušenost doplní ever a příčestí shown."];
module.exports.extra["aj-7-modal-verbs"][3] = [2,"Jak zdvořile požádáš o svolení: „… I borrow your charger?“","May",["Must","Should","Have"],"May I borrow…? je zdvořilá otázka, zda si něco smím půjčit."];
module.exports.extra["aj-7-modal-verbs"][7] = [4,"Požádej zdvořile o pomoc: „… you carry this end of the bench, please?“","Could",["Must","Should","May"],"Could you…? je běžná zdvořilá žádost o pomoc."];
module.exports.extra["aj-7-future-will-going-to"][0] = [1,"Vyjádři nabídku pomocí budoucího času prostého (future simple): „I … carry those folders for you.“","will",["am","will to","going to"],"V budoucím čase prostém použijeme will a základní tvar slovesa. I will carry those folders for you."];
module.exports.extra["aj-7-future-will-going-to"][2] = [2,"Vyjádři slib pomocí budoucího času prostého (future simple): „I promise I … call when I get there.“","will",["am","will to","go to"],"V budoucím čase prostém použijeme will a základní tvar slovesa. I promise I will call when I get there."];
module.exports.extra["aj-7-present-perfect"][11] = [3,"Doplň výraz pro „od pondělí“: „The museum has been closed … Monday.“","since",["for","at","under"],"Začátek dosud trvajícího období vyjadřuje „since Monday“, zatímco „for“ běžně uvádí délku trvání."];
module.exports.extra["aj-7-future-will-going-to"][1] = [1,"Vyjádři dříve domluvený plán do budoucna pomocí „going to“: „We … paint the bench this weekend.“","are going to",["is going to","are go to","will to"],"Plán do budoucna se po „we“ vyjadřuje spojením „are going to“ a základním tvarem „paint“."];
module.exports.extra["aj-8-passive-voice"][0] = [1,"Doplň pomocné sloveso trpného rodu v přítomném čase prostém: „This bridge … inspected every spring.“","is",["are","was","were"],"Podmět je v jednotném čísle. V přítomném čase proto použijeme is: This bridge is inspected every spring."];
module.exports.extra["aj-8-passive-voice"][1] = [1,"Doplň pomocné sloveso trpného rodu v přítomném čase prostém: „The car park … locked at nine each evening.“","is",["are","was","were"],"Podmět je v jednotném čísle. V přítomném čase proto použijeme is: The car park is locked at nine each evening."];
module.exports.extra["aj-8-passive-voice"][2] = [1,"Doplň pomocné sloveso trpného rodu v přítomném čase prostém: „Our soup … served with bread every day.“","is",["are","was","were"],"Podmět je v jednotném čísle. V přítomném čase proto použijeme is: Our soup is served with bread every day."];
module.exports.extra["aj-8-passive-voice"][3] = [1,"Doplň pomocné sloveso trpného rodu v přítomném čase prostém: „The sports hall … cleaned daily.“","is",["are","was","were"],"Podmět je v jednotném čísle. V přítomném čase proto použijeme is: The sports hall is cleaned daily."];
module.exports.extra["aj-8-passive-voice"][4] = [2,"Doplň pomocné sloveso trpného rodu v přítomném čase prostém: „These uniforms … washed every Friday.“","are",["is","was","were"],"Podmět je v množném čísle. V přítomném čase proto použijeme are: These uniforms are washed every Friday."];
module.exports.extra["aj-8-passive-voice"][5] = [2,"Doplň pomocné sloveso trpného rodu v přítomném čase prostém: „The forms … checked daily.“","are",["is","was","were"],"Podmět je v množném čísle. V přítomném čase proto použijeme are: The forms are checked daily."];
module.exports.extra["aj-8-passive-voice"][6] = [2,"Doplň pomocné sloveso trpného rodu v přítomném čase prostém: „Fresh rolls … baked here each morning.“","are",["is","was","were"],"Podmět je v množném čísle. V přítomném čase proto použijeme are: Fresh rolls are baked here each morning."];
module.exports.extra["aj-8-passive-voice"][7] = [2,"Doplň pomocné sloveso trpného rodu v přítomném čase prostém: „The lights … turned off at the end of every show.“","are",["is","was","were"],"Podmět je v množném čísle. V přítomném čase proto použijeme are: The lights are turned off at the end of every show."];
module.exports.extra["aj-8-relative-clauses"][26] = [4,"Vyber vztažný výraz: „They found a room … the children could paint pictures.“","where",["who","which","whose"],"Výraz where znamená „kde“. Věta říká, na kterém místě někdo vykonává činnost."];
module.exports.extra["aj-8-relative-clauses"][32] = [5,"Vyber vztažný výraz: „Our old school, … my brother still studies French, is near the station.“","where",["who","which","whose"],"Výraz where znamená „kde“. Věta říká, na kterém místě někdo vykonává činnost."];
module.exports.extra["aj-8-relative-clauses"][17] = [3,"Doplň správný výraz: „The pupil … notebook was missing asked for help.“","whose",["who","which","where"],"Vazba „whose notebook“ vyjadřuje vlastnictví: o pomoc požádal žák, kterému chyběl sešit."];
