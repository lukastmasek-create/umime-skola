import { tr8, type Locale } from "@/i18n/config";

// Otázka k každému z 24 okének: vánoční zvyky, čeština, matematika a přírodní vědy. Pořadí odpovídá dni (okénko 4 = Barbora,
// 5–6 = Mikuláš, 13 = Lucie, 21 = slunovrat, 24 = Štědrý den). Psáno česky a anglicky; ostatní jazyky berou angličtinu.
type Text = Record<Locale, string>;
const both = (cs: string, en: string): Text => tr8(cs, en, en, en);

export type AdventQuiz = {
  subject: Text;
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
    subject: both("Vánoční tradice", "Christmas traditions"),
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
    subject: both("Vánoční tradice", "Christmas traditions"),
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
    subject: both("Vánoční tradice", "Christmas traditions"),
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
    subject: both("Vánoční tradice", "Christmas traditions"),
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
    subject: both("Vánoční tradice", "Christmas traditions"),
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
    subject: both("Vánoční tradice", "Christmas traditions"),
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
    subject: both("Vánoční tradice", "Christmas traditions"),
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
  // Reference: https://e-sbirka.gov.cz/sb/1990/167
  {
    subject: both("Dějepis", "History"),
    question: both("Ve kterém roce byl Štědrý den zařazen mezi dny pracovního klidu v tehdejším Československu?", "In what year did Czechoslovakia add Christmas Eve to its non-working holidays?"),
    options: [both("1993", "1993"), both("2005", "2005"), both("1990", "1990")],
    answer: 2,
    why: both("Bylo to v roce 1990. Zákon č. 167/1990 Sb. zařadil 24. prosinec mezi dny pracovního klidu.", "It was 1990. Act No. 167/1990 added 24 December to the country’s non-working holidays."),
  },
  // 9
  {
    subject: both("Vánoční tradice", "Christmas traditions"),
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
    subject: both("Výtvarná výchova", "Art"),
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
    subject: both("Vánoční tradice", "Christmas traditions"),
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
  // Reference: https://m.praha8.cz/Stanoviste-c-11-Misto-prvniho-vanocniho-stromku.html
  {
    subject: both("Dějepis", "History"),
    question: both("Kde podle pražské tradice postavil Johann Carl Liebich roku 1812 vánoční stromek pro své hosty?", "Where, according to Prague tradition, did Johann Carl Liebich put up a Christmas tree for his guests in 1812?"),
    options: [both("v libeňském zámečku", "at Libeň Château"), both("na Karlově mostě", "on Charles Bridge"), both("na Pražském hradě", "at Prague Castle")],
    answer: 0,
    why: both("Liebich řídil Stavovské divadlo, ale stromek postavil ve svém libeňském sídle pro štědrovečerní hosty.", "Liebich directed the Estates Theatre, but he put up the tree for his Christmas Eve guests at his home in Libeň."),
  },
  // 13 (svatá Lucie)
  {
    subject: both("Vánoční tradice", "Christmas traditions"),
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
    subject: both("Vánoční tradice", "Christmas traditions"),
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
    subject: both("Vánoční tradice", "Christmas traditions"),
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
    subject: both("Matematika", "Math"),
    question: both("V krabici je 24 perníčků. Třetina má tvar hvězdy. Kolik perníčků má jiný tvar?", "A box contains 24 gingerbread cookies. One third are star-shaped. How many have a different shape?"),
    options: [both("8", "8"), both("16", "16"), both("18", "18")],
    answer: 1,
    why: both("Třetina z 24 je 8. Zbylých 24 − 8 = 16 perníčků má jiný tvar.", "One third of 24 is 8. The other 24 − 8 = 16 cookies have a different shape."),
  },
  // 17
  {
    subject: both("Čeština", "Czech"),
    question: both("Které slovo ve větě „Na stole voní čerstvé perníčky.“ je přídavné jméno?", "Which word in the Czech sentence “Na stole voní čerstvé perníčky.” is an adjective?"),
    options: [both("voní", "voní"), both("perníčky", "perníčky"), both("čerstvé", "čerstvé")],
    answer: 2,
    why: both("Ptáme se: Jaké perníčky? Čerstvé. „Čerstvé“ popisuje vlastnost perníčků, „voní“ je sloveso.", "Ask: What kind of gingerbread cookies? Fresh ones. Čerstvé means “fresh” and describes the cookies; voní is the verb."),
  },
  // 18
  // Reference: https://www.nesdis.noaa.gov/about/k-12-education/ice-snow/how-do-snowflakes-form
  {
    subject: both("Přírodověda", "Science"),
    question: both("Kolik hlavních ramen má pravidelná hvězdicovitá sněhová vločka?", "How many main arms does a symmetrical star-shaped snowflake have?"),
    options: [both("šest", "six"), both("pět", "five"), both("osm", "eight")],
    answer: 0,
    why: both("Šest ramen souvisí se šestibokou krystalovou strukturou ledu. Vločky mohou mít i jiné tvary, třeba destičky nebo sloupky.", "The six arms reflect the hexagonal structure of ice. Snow crystals can take other shapes, including plates and columns."),
  },
  // 19
  {
    subject: both("Vánoční tradice", "Christmas traditions"),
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
    subject: both("Matematika", "Math"),
    question: both("Na světelném řetězu se opakuje trojice: červená, zelená, zlatá. Jakou barvu má 14. žárovka?", "A string of lights repeats red, green, gold. What colour is the 14th bulb?"),
    options: [both("zlatou", "gold"), both("červenou", "red"), both("zelenou", "green")],
    answer: 2,
    why: both("Prvních 12 žárovek tvoří čtyři celé trojice. Třináctá žárovka je červená a čtrnáctá zelená.", "The first 12 bulbs make four complete groups. Bulb 13 is red, so bulb 14 is green."),
  },
  // 21 (zimní slunovrat)
  // Reference: https://science.nasa.gov/svs/solstice-animations/
  {
    subject: both("Zeměpis a vesmír", "Geography and space"),
    question: both("Co platí pro Česko v den prosincového slunovratu?", "What is true of Czechia on the day of the December solstice?"),
    options: [both("Má nejkratší dobu denního světla v roce.", "It has the shortest daylight period of the year."), both("Slunce vychází nejdříve v roce.", "The Sun rises earliest in the year."), both("Den a noc jsou přibližně stejně dlouhé.", "Day and night are about equally long.")],
    answer: 0,
    why: both("Česko leží na severní polokouli, která je při prosincovém slunovratu nejvíc odkloněná od Slunce. Na jižní polokouli je to naopak: mají nejdelší den v roce.", "Czechia is in the Northern Hemisphere, which tilts farthest away from the Sun at the December solstice. The Southern Hemisphere gets its longest day instead."),
  },
  // 22
  {
    subject: both("Čeština", "Czech"),
    question: both("Která věta má správně čárky v jednoduchém výčtu?", "Which Czech sentence has the correct commas in its simple list?"),
    options: [both("Na věnec dáme šišky mašle a hvězdy.", "Na věnec dáme šišky mašle a hvězdy."), both("Na věnec dáme šišky, mašle a hvězdy.", "Na věnec dáme šišky, mašle a hvězdy."), both("Na věnec dáme šišky, mašle, a hvězdy.", "Na věnec dáme šišky, mašle, a hvězdy.")],
    answer: 1,
    why: both("Mezi „šišky“ a „mašle“ patří čárka. Před prostým spojovacím „a“ v tomto výčtu se čárka nepíše.", "A comma separates šišky and mašle. In this list there is no comma before the simple conjunction a (“and”)."),
  },
  // 23
  {
    subject: both("Fyzika", "Physics"),
    question: both("Proč kostka ledu plave na hladině vody?", "Why does an ice cube float on water?"),
    options: [both("Má vyšší hustotu než voda.", "It is denser than liquid water."), both("Voda led odpuzuje.", "Water repels ice."), both("Má nižší hustotu než voda.", "It is less dense than liquid water.")],
    answer: 2,
    why: both("Při mrznutí zabere stejné množství vody větší objem. Led má proto nižší hustotu než kapalná voda a část kostky vyčnívá nad hladinu.", "The same amount of water takes up more space when it freezes. Ice is therefore less dense than liquid water, and part of the cube stays above the surface."),
  },
  // 24 (Štědrý den)
  {
    subject: both("Vánoční tradice", "Christmas traditions"),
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

