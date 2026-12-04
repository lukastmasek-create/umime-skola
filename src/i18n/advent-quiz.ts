import { tr8, type Locale } from "@/i18n/config";

// Otázka k každému z 24 okének: české vánoční zvyky, svátky a kultura. Pořadí odpovídá dni (okénko 4 = Barbora,
// 5–6 = Mikuláš, 13 = Lucie, 21 = slunovrat, 24 = Štědrý den). Psáno česky a anglicky; ostatní jazyky berou angličtinu.
type Text = Record<Locale, string>;
const both = (cs: string, en: string): Text => tr8(cs, en, en, en);

export type AdventQuiz = {
  question: Text;
  options: readonly [Text, Text, Text];
  // Index správné odpovědi v `options`.
  answer: 0 | 1 | 2;
  // Vysvětlení, které se ukáže po odpovědi (správné i špatné).
  why: Text;
};

export const ADVENT_QUIZ: readonly AdventQuiz[] = [
  // 1
  {
    question: both(
      "Co znamená latinské slovo adventus, od něhož pochází název „advent“?",
      "What does the Latin word adventus, the root of “Advent”, mean?",
    ),
    options: [both("odpočinek", "rest"), both("příchod", "arrival"), both("světlo", "light")],
    answer: 1,
    why: both(
      "Advent je doba čekání na příchod Vánoc. Začíná čtvrtou nedělí před Štědrým dnem a trvá do 24. prosince.",
      "Advent is the time of waiting for Christmas to arrive. It begins on the fourth Sunday before Christmas Eve and lasts until 24 December.",
    ),
  },
  // 2
  {
    question: both("Kolik svíček má tradiční adventní věnec?", "How many candles does a traditional Advent wreath have?"),
    options: [both("čtyři", "four"), both("sedm", "seven"), both("dvanáct", "twelve")],
    answer: 0,
    why: both(
      "Jedna svíčka patří ke každé ze čtyř adventních nedělí. Každou neděli se zapálí o jednu víc, takže před Vánoci hoří všechny čtyři.",
      "There is one candle for each of the four Sundays of Advent. One more is lit every Sunday, so by the last Sunday before Christmas all four are burning.",
    ),
  },
  // 3
  {
    question: both("Z jakého jazyka k nám přišlo slovo „Vánoce“?", "Which language did the Czech word “Vánoce” come from?"),
    options: [both("z latiny", "Latin"), both("z angličtiny", "English"), both("z němčiny", "German")],
    answer: 2,
    why: both(
      "Pochází z německého Weihnachten, což doslova znamená „svaté noci“. Čeština si slovo vypůjčila a upravila.",
      "It comes from German Weihnachten, literally “holy nights”. Czech borrowed the word and adapted it.",
    ),
  },
  // 4 (4. prosince, svatá Barbora)
  {
    question: both(
      "Co se podle zvyku dává 4. prosince, na svatou Barboru, do vázy s vodou?",
      "What, according to custom, goes into a vase of water on 4 December, St Barbara’s Day?",
    ),
    options: [both("jedlová větvička", "a fir twig"), both("třešňová větvička", "a cherry twig"), both("kočičky z vrby", "pussy willow catkins")],
    answer: 1,
    why: both(
      "Větvičkám se říká barborky. Pokud do Štědrého dne vykvetou, má to přinést štěstí, podle lidové víry hlavně dívce svatbu v příštím roce. Svatá Barbora je patronkou horníků.",
      "The twigs are called barborky. If they bloom by Christmas Eve, it is meant to bring luck, and in folk belief a wedding for a young woman in the coming year. St Barbara is the patron saint of miners.",
    ),
  },
  // 5 (mikulášský podvečer)
  {
    question: both(
      "Koho Mikuláš tradičně doprovází na návštěvě v podvečer 5. prosince?",
      "Who traditionally walks with St Nicholas on his visit on the evening of 5 December?",
    ),
    options: [both("anděla a čerta", "an angel and a devil"), both("Ježíška a pastýře", "Ježíšek and a shepherd"), both("sněhuláka a koledníka", "a snowman and a carol singer")],
    answer: 0,
    why: both(
      "Anděl odměňuje hodné děti, čert s řetězem a pytlem straší ty zlobivé. Děti obvykle zazpívají nebo zarecitují básničku a dostanou nadílku sladkostí, ovoce a ořechů.",
      "The angel rewards good children and the devil, with his chain and sack, teases the naughty ones. Children usually sing or recite a poem and get a treat of sweets, fruit and nuts.",
    ),
  },
  // 6 (Mikuláš)
  {
    question: both("Kým byl svatý Mikuláš, jehož svátek je 6. prosince?", "Who was St Nicholas, whose day is 6 December?"),
    options: [both("vojákem z Prahy", "a soldier from Prague"), both("českým knížetem", "a Czech duke"), both("biskupem z Myry", "the bishop of Myra")],
    answer: 2,
    why: both(
      "Mikuláš byl křesťanský biskup z Myry (dnešní Turecko). Podle legend potají pomáhal chudým, a proto se z něj stal obdarovatel dětí.",
      "Nicholas was a Christian bishop of Myra (in today’s Turkey). Legends say he helped the poor in secret, which is why he became the giver of gifts to children.",
    ),
  },
  // 7
  {
    question: both(
      "Jak se česky nazývá vánoční scéna s jesličkami, Marií, Josefem a pastýři?",
      "What do Czechs call a Christmas scene with the manger, Mary, Joseph and the shepherds?",
    ),
    options: [both("kalvárie", "kalvárie"), both("betlém", "betlém"), both("boží muka", "boží muka")],
    answer: 1,
    why: both(
      "Betlém je scéna narození Ježíše postavená z figurek. Rodiny ho staví doma o Vánocích a velké mechanické betlémy se ukazují návštěvníkům, třeba v Třebechovicích pod Orebem.",
      "A betlém is the Nativity built from figures. Families set one up at home at Christmas, and large mechanical ones are shown to visitors, for example in Třebechovice pod Orebem.",
    ),
  },
  // 8
  {
    question: both(
      "Od kterého roku je Štědrý den, 24. prosince, v Česku svátkem a dnem pracovního klidu?",
      "Since which year has Christmas Eve, 24 December, been a public holiday in Czechia?",
    ),
    options: [both("od roku 1993", "since 1993"), both("od roku 2005", "since 2005"), both("od roku 2016", "since 2016")],
    answer: 2,
    why: both(
      "Do té doby byl 24. prosinec běžným pracovním dnem. Dnes je volno, takže zbývá čas na poslední přípravy i rodinnou večeři.",
      "Until then 24 December was an ordinary working day. Today it is a day off, which leaves time for last preparations and the family dinner.",
    ),
  },
  // 9
  {
    question: both("Které město je v Česku nejproslulejší svým perníkem?", "Which Czech town is most famous for its gingerbread?"),
    options: [both("Pardubice", "Pardubice"), both("Plzeň", "Plzeň"), both("Karlovy Vary", "Karlovy Vary")],
    answer: 0,
    why: both(
      "Pardubický perník je tak známý, že má chráněné zeměpisné označení. O Vánocích se perníčky pečou, zdobí polevou a věší na stromeček.",
      "Pardubice gingerbread is so well known that it has a protected geographical indication. At Christmas, gingerbread cookies are baked, iced and hung on the tree.",
    ),
  },
  // 10
  {
    question: both(
      "Který malíř a ilustrátor je proslulý obrázky zasněžených českých vesnic a vánočních scén?",
      "Which painter and illustrator is famous for pictures of snowy Czech villages and Christmas scenes?",
    ),
    options: [both("Alfons Mucha", "Alfons Mucha"), both("Josef Lada", "Josef Lada"), both("František Kupka", "František Kupka")],
    answer: 1,
    why: both(
      "Josef Lada maloval zimní vesnice, děti na sáňkách a vánoční zvyky. Ilustroval také Dobrého vojáka Švejka.",
      "Josef Lada painted winter villages, children sledding and Christmas customs. He also illustrated The Good Soldier Švejk.",
    ),
  },
  // 11
  {
    question: both(
      "Kdo každý rok předává Betlémské světlo, plamínek přivezený z Betléma?",
      "Who hands out the Bethlehem Light, a flame brought from Bethlehem, every year?",
    ),
    options: [both("hasiči", "firefighters"), both("myslivci", "hunters"), both("skauti", "scouts")],
    answer: 2,
    why: both(
      "Plamínek zapálený v Betlémě si skauti předávají od ruky k ruce a roznášejí ho po zemi. Lidé si ho odnášejí domů v lucerničce.",
      "Scouts pass the flame lit in Bethlehem from hand to hand and carry it across the country. People take it home in a lantern.",
    ),
  },
  // 12
  {
    question: both(
      "Kde se podle tradice rozsvítil první veřejný vánoční stromek v Praze (rok 1812)?",
      "Where, by tradition, did the first public Christmas tree in Prague stand (in 1812)?",
    ),
    options: [both("ve Stavovském divadle", "in the Estates Theatre"), both("na Karlově mostě", "on Charles Bridge"), both("na Pražském hradě", "at Prague Castle")],
    answer: 0,
    why: both(
      "Podle tradičního vyprávění ho roku 1812 nechal postavit ředitel Stavovského divadla Liebich. Zvyk zdobit stromek se pak pomalu rozšířil do domácností.",
      "By the traditional account, the director of the Estates Theatre, Liebich, had it put up in 1812. The custom of decorating a tree then slowly spread to homes.",
    ),
  },
  // 13 (svatá Lucie)
  {
    question: both(
      "13. prosince má svátek svatá Lucie. S čím ji lidé v minulosti spojovali?",
      "13 December is St Lucy’s Day. What did people in the past connect it with?",
    ),
    options: [both("s prvním sněhem", "the first snow"), both("s nejdelší nocí v roce", "the longest night of the year"), both("s příchodem Ježíška", "the arrival of Ježíšek")],
    answer: 1,
    why: both(
      "Před reformou kalendáře v 16. století připadal zimní slunovrat zhruba na tuto dobu, a lidé proto věřili, že je noc nejdelší. V některých krajích tehdy chodily Lucky v bílém.",
      "Before the calendar reform of the 16th century the winter solstice fell around this date, so people believed it was the longest night. In some regions white-clad Lucky figures went from house to house.",
    ),
  },
  // 14
  {
    question: both(
      "Jak se jmenuje sladké pletené pečivo s rozinkami a mandlemi, které se peče na Vánoce?",
      "What is the sweet braided bread with raisins and almonds that is baked for Christmas called?",
    ),
    options: [both("bábovka", "bábovka"), both("koláč", "koláč"), both("vánočka", "vánočka")],
    answer: 2,
    why: both(
      "Vánočka se plete z několika pramenů těsta. Podle jednoho výkladu má pletení připomínat Ježíška zavinutého do peřinky.",
      "A vánočka is braided from several strands of dough. One explanation says the braiding recalls the baby Jesus swaddled in cloth.",
    ),
  },
  // 15
  {
    question: both("Kdy se v Česku tradičně rozdávají vánoční dárky?", "When are Christmas presents traditionally given in Czechia?"),
    options: [both("na Štědrý večer 24. prosince", "on the evening of 24 December"), both("ráno 25. prosince", "on the morning of 25 December"), both("6. ledna", "on 6 January")],
    answer: 0,
    why: both(
      "České děti čekají na dárky už v podvečer 24. prosince, podobně jako v Německu nebo na Slovensku. V anglicky mluvících zemích se dárky otevírají až ráno 25. prosince.",
      "Czech children get their presents already on the evening of 24 December, as in Germany or Slovakia. In English-speaking countries presents are opened on the morning of 25 December.",
    ),
  },
  // 16
  {
    question: both("Kdo napsal Českou mši vánoční „Hej, mistře“?", "Who composed the Czech Christmas Mass “Hej, mistře”?"),
    options: [both("Antonín Dvořák", "Antonín Dvořák"), both("Jakub Jan Ryba", "Jakub Jan Ryba"), both("Bedřich Smetana", "Bedřich Smetana")],
    answer: 1,
    why: both(
      "Napsal ji roku 1796 učitel a skladatel Jakub Jan Ryba z Rožmitálu pod Třemšínem. Patří k nejznámějším českým vánočním skladbám a o Vánocích zní v mnoha kostelech.",
      "It was written in 1796 by the teacher and composer Jakub Jan Ryba of Rožmitál pod Třemšínem. It is one of the best-known Czech Christmas works and is heard in many churches at Christmas.",
    ),
  },
  // 17
  {
    question: both(
      "Která pohádka z roku 1973 se v Česku o Vánocích vysílá v televizi skoro každý rok?",
      "Which 1973 fairy-tale film is shown on Czech television almost every Christmas?",
    ),
    options: [both("Pyšná princezna", "Pyšná princezna"), both("Princezna ze mlejna", "Princezna ze mlejna"), both("Tři oříšky pro Popelku", "Three Wishes for Cinderella (Tři oříšky pro Popelku)")],
    answer: 2,
    why: both(
      "Je to společná pohádka československých a východoněmeckých filmařů, v níž Popelku hraje Libuše Šafránková. Pro mnoho rodin patří k Vánocům stejně jako stromek.",
      "It is a Czechoslovak and East German co-production in which Libuše Šafránková plays Cinderella. For many families it belongs to Christmas as much as the tree.",
    ),
  },
  // 18
  {
    question: both(
      "Co podle pověry uvidí ten, kdo vydrží celý Štědrý den nejíst?",
      "What, according to the superstition, will you see if you manage not to eat all through Christmas Eve?",
    ),
    options: [both("zlaté prasátko", "a golden piglet"), both("zlatého kapra", "a golden carp"), both("zlatou hvězdu", "a golden star")],
    answer: 0,
    why: both(
      "Je to zlaté prasátko. Zvyk pochází z doby, kdy se na Štědrý den držel půst až do večeře.",
      "It is the golden piglet. The custom comes from the time when people fasted on Christmas Eve until dinner.",
    ),
  },
  // 19
  {
    question: both("Která ryba je tradičním českým štědrovečerním pokrmem?", "Which fish is the traditional Czech Christmas Eve dish?"),
    options: [both("losos", "salmon"), both("kapr", "carp"), both("štika", "pike")],
    answer: 1,
    why: both(
      "Kapr se v rybnících, třeba na Třeboňsku, chová od středověku. Jí se smažený s bramborovým salátem a z hlav a drobů se vaří rybí polévka.",
      "Carp has been farmed in ponds, for example around Třeboň, since the Middle Ages. It is eaten fried with potato salad, and fish soup is made from the heads and offal.",
    ),
  },
  // 20
  {
    question: both(
      "Co si podle zvyku dáváme pod talíř nebo do peněženky, aby se nás drželo štěstí a peníze?",
      "What, by custom, do we put under the plate or in the wallet to keep luck and money with us?",
    ),
    options: [both("kousek jmelí", "a sprig of mistletoe"), both("ořechovou skořápku", "a walnut shell"), both("kapří šupinu", "a carp scale")],
    answer: 2,
    why: both(
      "Šupina ze štědrovečerního kapra má podle lidové víry přinést peníze a štěstí na celý příští rok.",
      "A scale from the Christmas Eve carp is believed to bring money and luck for the whole coming year.",
    ),
  },
  // 21 (zimní slunovrat)
  {
    question: both(
      "Čím je zimní slunovrat, který připadá na 21. nebo 22. prosince, zvláštní?",
      "What is special about the winter solstice, which falls on 21 or 22 December?",
    ),
    options: [both("je to nejkratší den a nejdelší noc v roce", "it is the shortest day and longest night of the year"), both("Slunce vychází nejdříve v roce", "the Sun rises earliest in the year"), both("je to první den adventu", "it is the first day of Advent")],
    answer: 0,
    why: both(
      "Po slunovratu se dny zase prodlužují. Podle badatelů mají některé vánoční zvyky, třeba rozsvěcování světel a zdobení zelenými větvemi, kořeny v dávných oslavách slunovratu.",
      "After the solstice the days grow longer again. Researchers think some Christmas customs, such as lighting lights and decorating with green branches, have roots in ancient solstice celebrations.",
    ),
  },
  // 22
  {
    question: both(
      "Co podle zvyku znamená, když se v příčně rozkrojeném jablku objeví pravidelná hvězda?",
      "What does it mean, by custom, when a regular star appears in an apple cut across?",
    ),
    options: [both("dlouhou zimu", "a long winter"), both("zdraví a štěstí v příštím roce", "health and luck in the coming year"), both("hodně dárků", "plenty of presents")],
    answer: 1,
    why: both(
      "Jablko se na Štědrý večer krájí napříč. Hvězda z jadřince slibuje zdraví a štěstí, kříž naopak nemoc nebo starosti.",
      "On Christmas Eve the apple is cut across. A star made by the core promises health and luck, while a cross warns of illness or worries.",
    ),
  },
  // 23
  {
    question: both(
      "K čemu se na Štědrý večer lije do vody roztavené olovo, cín nebo vosk?",
      "What is molten lead, tin or wax poured into water on Christmas Eve for?",
    ),
    options: [both("k výrobě ozdob", "to make decorations"), both("k zahřátí vody", "to warm the water"), both("k věštění budoucnosti", "to tell the future")],
    answer: 2,
    why: both(
      "Z tvaru ztuhlého odlitku se věští, co přinese příští rok. Dnes se kvůli jedovatosti olova používá raději cín nebo vosk. Podobně se věští při pouštění ořechových lodiček nebo házení střevícem přes rameno.",
      "The shape of the hardened piece is read to predict the coming year. Because lead is poisonous, tin or wax is now preferred. Fortunes are told in a similar way by floating walnut-shell boats or throwing a shoe over the shoulder.",
    ),
  },
  // 24 (Štědrý den)
  {
    question: both("Kdo podle české tradice nosí dětem dárky pod stromeček?", "Who, in Czech tradition, brings the children their presents under the tree?"),
    options: [both("Ježíšek", "Ježíšek (the Baby Jesus)"), both("Santa Claus", "Santa Claus"), both("Děda Mráz", "Grandfather Frost")],
    answer: 0,
    why: both(
      "Dárky nosí Ježíšek a o sobě dá vědět zazvoněním zvonečku. Santa Claus a Děda Mráz obdarovávají děti v jiných zemích. Veselé Vánoce! Dnes mají v kalendáři jmeniny také Adam a Eva.",
      "Presents are brought by Ježíšek, who announces himself with a little bell. Santa Claus and Grandfather Frost give gifts in other countries. Merry Christmas! In the Czech calendar 24 December is also the name day of Adam and Eve.",
    ),
  },
];

export function adventQuiz(day: number): AdventQuiz | null {
  return Number.isInteger(day) && day >= 1 && day <= ADVENT_QUIZ.length ? ADVENT_QUIZ[day - 1] : null;
}
