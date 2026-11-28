// Doplňky pro anglictina-prijimacky: pět kurzů na 12/12/12/12/12.
// Kmenové soubory mají hlavně „doplň tvar“, nové otázky jsou proto
// gramatika v kontextu, překlad vět a chybné věty k rozpoznání.
module.exports = { extra: {
  // ---------------- Slovesné časy ----------------
  "aj-p-casy": [
    [1, "Co znamená „I am reading a book.“?", "Právě čtu knihu.", ["Čtu knihy každý den.", "Přečetl jsem knihu.", "Budu číst knihu."], "Přítomný čas průběhový."],
    [1, "Co znamená „She goes to school by bus.“?", "Jezdí do školy autobusem.", ["Jela do školy autobusem.", "Pojede do školy autobusem.", "Právě jede do školy."], "Přítomný čas prostý = zvyk."],
    [1, "Co znamená „We played football yesterday.“?", "Včera jsme hráli fotbal.", ["Zítra budeme hrát fotbal.", "Hrajeme fotbal každý den.", "Právě hrajeme fotbal."], "Minulý čas prostý."],
    [4, "Která věta je chybná?", "She have finished her homework.", ["She has finished her homework.", "She finished her homework.", "She is finishing her homework."], "She → has."],
    [5, "Doplň: I wish I ... known about it earlier.", "had", ["have", "would", "did"], "I wish + past perfect."],
    [5, "Vyber správně: „Žiji tady od roku 2015.“", "I have lived here since 2015.", ["I live here since 2015.", "I am living here since 2015.", "I lived here since 2015."], "Since + letopočet s present perfect."],
    [5, "Doplň: She said she ... call me later.", "would", ["will", "is", "does"], "Nepřímá řeč: will → would."],
    [5, "Doplň: While I ... dinner, the light went out.", "was cooking", ["cooked", "am cooking", "have cooked"], "Průběhový čas v minulosti."],
    [5, "Doplň: They ... married for ten years by next June.", "will have been", ["will be", "have been", "are"], "Předbudoucí čas."],
  ],

  // ---------------- Členy a předložky ----------------
  "aj-p-clenky-predlozky": [
    [1, "Doplň člen: She is ... engineer.", "an", ["a", "the", "—"], "Engineer začíná samohláskou."],
    [3, "Doplň: I am interested ... history.", "in", ["on", "at", "for"], "Interested in."],
    [4, "Doplň: I'm good ... English.", "at", ["in", "on", "for"], "Good at = dobrý v."],
    [4, "Doplň: He is afraid ... heights.", "of", ["from", "with", "to"], "Afraid of = mít strach z."],
    [4, "Doplň: She is married ... a teacher.", "to", ["with", "by", "for"], "Married to."],
    [4, "Doplň: I have been waiting ... two hours.", "for", ["since", "from", "during"], "For + doba, since + bod v čase."],
    [5, "Která věta nemá člen správně?", "She plays piano very well.", ["She plays the piano very well.", "The sun rises in the east.", "He is a university student."], "U hudebních nástrojů se používá the."],
    [5, "Doplň: We arrived ... the station at noon.", "at", ["in", "on", "to"], "Arrive at (místo), arrive in (město)."],
    [5, "Doplň: The film starts ... 8 p.m.", "at", ["in", "on", "by"], "U hodin at."],
    [5, "Doplň: There is a bridge ... the river.", "over", ["above", "on", "under"], "Over = přes (řeku)."],
    [5, "Doplň: The cat jumped ... the table.", "onto", ["into", "in", "at"], "Onto = na (povrch, pohyb)."],
  ],

  // ---------------- Slovní zásoba ----------------
  "aj-p-slovni-zasoba": [
    [1, "Co znamená „big“?", "velký", ["malý", "dlouhý", "rychlý"], "Big = velký."],
    [2, "Které slovo znamená „půjčit někomu“?", "lend", ["borrow", "buy", "sell"], "Lend = půjčit (někomu), borrow = půjčit si."],
    [3, "Co znamená „crowded“?", "přeplněný", ["prázdný", "tichý", "špinavý"], "Crowded = plný lidí."],
    [4, "Co znamená „to afford“?", "dovolit si (finančně)", ["nabídnout", "koupit", "půjčit"], "Can't afford = nemohu si dovolit."],
    [4, "Které slovo znamená „vzácně“?", "rarely", ["usually", "often", "always"], "Rarely = zřídka."],
    [5, "Které slovo znamená „i když“?", "although", ["however", "therefore", "moreover"], "Although = ačkoli, i když."],
    [5, "Co znamená „nevertheless“?", "přesto", ["proto", "kromě toho", "zejména"], "Nevertheless = přesto."],
    [5, "Které slovo znamená „dostatečně“?", "enough", ["quite", "rather", "too"], "Enough = dost."],
    [5, "Co znamená „to complain“?", "stěžovat si", ["pochválit", "vysvětlovat", "dopisovat"], "Complain = stěžovat si."],
    [5, "Co znamená „to refuse“?", "odmítnout", ["souhlasit", "nabídnout", "opravit"], "Refuse = odmítnout."],
  ],

  // ---------------- Nepravidelná slovesa ----------------
  "aj-p-nepravidelna-slovesa": [
    [1, "Jaký je minulý tvar slovesa do?", "did", ["done", "does", "doing"], "Do – did – done."],
    [2, "Jaký je minulý tvar slovesa come?", "came", ["come", "comed", "coming"], "Come – came – come."],
    [4, "Jaké je příčestí (3. tvar) slovesa break?", "broken", ["broke", "breaked", "breaking"], "Break – broke – broken."],
    [4, "Jaké je příčestí (3. tvar) slovesa forget?", "forgotten", ["forgot", "forgetted", "forgetting"], "Forget – forgot – forgotten."],
    [4, "Jaké je příčestí (3. tvar) slovesa hide?", "hidden", ["hid", "hided", "hidding"], "Hide – hid – hidden."],
    [5, "Které sloveso má stejný tvar pro minulý čas i příčestí?", "put", ["write", "take", "speak"], "Put – put – put."],
    [5, "Jaké je příčestí (3. tvar) slovesa steal?", "stolen", ["stealed", "stole", "stealing"], "Steal – stole – stolen."],
    [5, "Jaký je minulý tvar slovesa fight?", "fought", ["fighted", "foughted", "fighting"], "Fight – fought – fought."],
    [5, "Jaké je příčestí (3. tvar) slovesa understand?", "understood", ["understanded", "understand", "understanding"], "Understand – understood – understood."],
    [5, "Jaký je minulý tvar slovesa lie (ležet)?", "lay", ["lied", "lien", "layed"], "Lie – lay – lain (ležet); lie – lied (lhal)."],
  ],

  // ---------------- Stupňování ----------------
  "aj-p-stupnovani": [
    [1, "Jaký je 2. stupeň slova „big“?", "bigger", ["more big", "biggest", "bigest"], "Zdvojení souhlásky: bigger."],
    [1, "Jaký je 3. stupeň slova „good“?", "best", ["goodest", "better", "most good"], "Good – better – best."],
    [3, "Jaký je 2. stupeň slova „little“ (množství)?", "less", ["littler", "least", "more little"], "Little – less – least."],
    [4, "Jaký je 2. stupeň slova „expensive“?", "more expensive", ["expensiver", "most expensive", "expensivest"], "Dlouhá slova: more + přídavné jméno."],
    [4, "Jaký je 3. stupeň slova „bad“?", "worst", ["baddest", "worse", "most bad"], "Bad – worse – worst."],
    [4, "Která věta je chybná?", "She is more taller than me.", ["She is taller than me.", "She is the tallest in the class.", "She is as tall as me."], "Taller už je 2. stupeň, more je navíc."],
    [5, "Doplň: This is ... film I have ever seen.", "the best", ["the better", "best", "the most good"], "3. stupeň s the."],
    [5, "Doplň: She is ... than her sister.", "taller", ["tallest", "more tall", "the tallest"], "Than → 2. stupeň."],
    [5, "Doplň: The ... we leave, the sooner we arrive.", "earlier", ["early", "earliest", "more early"], "The + 2. stupeň, the + 2. stupeň."],
    [5, "Doplň: This is by far the ... film of the year.", "worst", ["worse", "most bad", "baddest"], "By far + 3. stupeň."],
    [5, "Doplň: Her English is getting ... and ...", "better and better", ["more better", "good and good", "best and best"], "Zdůraznění: 2. stupeň and 2. stupeň."],
  ],
} };
