// Angličtina: 8.–9. třída, přehledy a konverzační témata.
"use strict";

const B = {};

function gapRows(list) {
  return list.map((r, i) => [
    `Doplň: ${r[0]}`,
    r[1],
    r[2],
    1 + (i % 5),
    r[3] || `Správně je „${r[1]}“.`,
  ]);
}

function pickRows(list) {
  return list.map((r, i) => [r[0], r[1], r[2], 1 + (i % 5), r[3] || `Správně je „${r[1]}“.`]);
}

// ---------- 8. třída ----------
B["aj-8-conditionals-0-1"] = () =>
  gapRows([
    ["If you heat ice, it ___.", "melts", ["will melt", "melted", "melting"], "0. kondicionál: obecná pravda."],
    ["If it rains, we ___ at home.", "will stay", ["stay", "stayed", "staying"], "1. kondicionál: if + přítomný, will."],
    ["If I have time, I ___ you.", "will call", ["call", "called", "calling"], "1. kondicionál."],
    ["If you don't hurry, you ___ the bus.", "will miss", ["miss", "missed", "missing"], "1. kondicionál."],
    ["If you mix red and blue, you ___ purple.", "get", ["will get", "got", "getting"], "0. kondicionál: obecná pravda."],
    ["If she ___ hard, she will pass.", "studies", ["will study", "studied", "studying"], "if + přítomný čas."],
    ["If we ___ now, we will arrive on time.", "leave", ["will leave", "left", "leaving"], "if + přítomný čas."],
    ["I will help you if you ___ me.", "ask", ["will ask", "asked", "asking"], "if + přítomný čas."],
    ["If you ___ water, it boils.", "heat", ["will heat", "heated", "heating"], "0. kondicionál."],
    ["If he ___ late, he will miss the train.", "is", ["will be", "was", "being"], "if + přítomný čas."],
    ["If I ___ money, I will buy a car.", "have", ["will have", "had", "having"], "if + přítomný čas."],
    ["She will be happy if you ___.", "come", ["will come", "came", "coming"], "if + přítomný čas."],
    ["If you don't eat, you ___ hungry.", "will be", ["are", "were", "being"], "1. kondicionál."],
    ["If it ___ tomorrow, we will go out.", "doesn't rain", ["won't rain", "didn't rain", "not rain"], "if + přítomný čas."],
    ["Plants die if they ___ water.", "don't get", ["won't get", "didn't get", "not get"], "0. kondicionál."],
    ["If you press this button, the machine ___.", "starts", ["will start", "started", "starting"], "0. kondicionál."],
    ["We will go to the beach if the weather ___ good.", "is", ["will be", "was", "being"], "if + přítomný čas."],
    ["If I ___ him, I will tell him.", "see", ["will see", "saw", "seeing"], "if + přítomný čas."],
    ["If you ___ careful, you will break it.", "aren't", ["won't be", "weren't", "not be"], "if + přítomný čas."],
    ["If she ___ to the party, I will dance with her.", "comes", ["will come", "came", "coming"], "if + přítomný čas."],
  ]);

B["aj-8-passive-voice"] = () =>
  gapRows([
    ["The book ___ written by Dickens.", "was", ["is", "were", "did"], "minulý trpný rod: was written."],
    ["English ___ spoken all over the world.", "is", ["was", "are", "did"], "přítomný trpný rod: is spoken."],
    ["The house ___ built in 1900.", "was", ["is", "were", "did"], "was built."],
    ["These cars ___ made in Germany.", "are", ["is", "was", "were"], "množné číslo: are made."],
    ["The letter ___ sent yesterday.", "was", ["is", "were", "did"], "was sent."],
    ["The window ___ broken by the boys.", "was", ["is", "were", "did"], "was broken."],
    ["Millions of books ___ printed every year.", "are", ["is", "was", "were"], "are printed."],
    ["The cake ___ eaten by the children.", "was", ["is", "were", "did"], "was eaten."],
    ["This song ___ sung by everybody.", "is", ["was", "are", "did"], "is sung."],
    ["The school ___ opened in 1990.", "was", ["is", "were", "did"], "was opened."],
    ["The homework ___ done by Tom.", "was", ["is", "were", "did"], "was done."],
    ["The cars ___ washed every Sunday.", "are", ["is", "was", "were"], "are washed."],
    ["The film ___ shown last night.", "was", ["is", "were", "did"], "was shown."],
    ["The room ___ cleaned every day.", "is", ["was", "are", "did"], "is cleaned."],
    ["The letter ___ written by my sister.", "was", ["is", "were", "did"], "was written."],
    ["The trees ___ planted last spring.", "were", ["was", "are", "did"], "were planted."],
    ["Coffee ___ grown in Brazil.", "is", ["was", "are", "did"], "is grown."],
    ["The thief ___ caught by the police.", "was", ["is", "were", "did"], "was caught."],
    ["These shoes ___ made in Italy.", "are", ["is", "was", "were"], "are made."],
    ["The bridge ___ built by the Romans.", "was", ["is", "were", "did"], "was built."],
  ]);

B["aj-8-reported-speech"] = () =>
  gapRows([
    ["He said he ___ tired.", "was", ["is", "are", "be"], "posun časů: is → was."],
    ["She said she ___ come later.", "would", ["will", "is", "be"], "will → would."],
    ["They said they ___ at home.", "were", ["are", "is", "be"], "are → were."],
    ["He said he ___ a doctor.", "was", ["is", "are", "be"], "is → was."],
    ["She told me she ___ seen the film.", "had", ["has", "have", "is"], "předminulý čas."],
    ["He said he ___ finish it the next day.", "would", ["will", "is", "be"], "will → would."],
    ["She said she ___ not like coffee.", "did", ["does", "is", "was"], "do → did."],
    ["He told me he ___ busy.", "was", ["is", "are", "be"], "is → was."],
    ["They said they ___ going to travel.", "were", ["are", "is", "be"], "are → were."],
    ["She said she ___ a new car.", "had", ["has", "have", "is"], "has → had."],
    ["He said he ___ play football well.", "could", ["can", "is", "be"], "can → could."],
    ["She said she ___ been to London.", "had", ["has", "have", "is"], "has → had."],
    ["He said it ___ raining.", "was", ["is", "are", "be"], "is → was."],
    ["They said they ___ come tomorrow.", "would", ["will", "is", "are"], "will → would."],
    ["She told me she ___ hungry.", "was", ["is", "are", "be"], "is → was."],
    ["He said he ___ like pizza.", "did", ["does", "is", "was"], "do → did."],
    ["She said she ___ work harder.", "would", ["will", "is", "are"], "will → would."],
    ["He said he ___ my brother.", "knew", ["knows", "know", "known"], "know → knew."],
    ["They said they ___ help us.", "would", ["will", "are", "is"], "will → would."],
    ["She said she ___ tired.", "was", ["is", "are", "be"], "is → was."],
  ]);

B["aj-8-relative-clauses"] = () =>
  gapRows([
    ["The man ___ lives next door is a doctor.", "who", ["which", "where", "whose"], "who = osoba."],
    ["The book ___ I bought is interesting.", "which", ["who", "where", "whose"], "which = věc."],
    ["The house ___ we live is old.", "where", ["which", "who", "whose"], "where = místo."],
    ["The girl ___ hair is long is my sister.", "whose", ["who", "which", "where"], "whose = jejíž."],
    ["This is the dog ___ bit me.", "which", ["who", "where", "whose"], "which = zvíře."],
    ["The teacher ___ teaches English is nice.", "who", ["which", "where", "whose"], "who = osoba."],
    ["The film ___ we watched was boring.", "which", ["who", "where", "whose"], "which = věc."],
    ["The park ___ we play is near.", "where", ["which", "who", "whose"], "where = místo."],
    ["The boy ___ won the race is my cousin.", "who", ["which", "where", "whose"], "who = osoba."],
    ["The car ___ he bought is red.", "which", ["who", "where", "whose"], "which = věc."],
    ["The city ___ I was born is Prague.", "where", ["which", "who", "whose"], "where = místo."],
    ["The woman ___ we met was friendly.", "who", ["which", "where", "whose"], "who = osoba."],
    ["The cake ___ she made was delicious.", "which", ["who", "where", "whose"], "which = věc."],
    ["The school ___ my children study is new.", "where", ["which", "who", "whose"], "where = místo."],
    ["The man ___ car was stolen called police.", "whose", ["who", "which", "where"], "whose = jehož."],
    ["The cat ___ sleeps on my bed is black.", "which", ["who", "where", "whose"], "which = zvíře."],
    ["I know a girl ___ speaks French.", "who", ["which", "where", "whose"], "who = osoba."],
    ["The shop ___ sells bread is closed.", "which", ["who", "where", "whose"], "which = věc."],
    ["The village ___ he lives is small.", "where", ["which", "who", "whose"], "where = místo."],
    ["The people ___ live here are old.", "who", ["which", "where", "whose"], "who = osoby."],
  ]);

B["aj-8-quantifiers-used-to"] = () =>
  gapRows([
    ["I ___ play football when I was young.", "used to", ["use to", "am used to", "used"], "used to = dřív jsem."],
    ["She ___ live in London.", "used to", ["use to", "is used to", "used"], "used to = dřív."],
    ["There is ___ water in the glass.", "a little", ["a few", "many", "few"], "a little + nepočitatelné."],
    ["There are ___ apples.", "a few", ["a little", "much", "little"], "a few + počitatelné."],
    ["I have ___ money.", "a little", ["a few", "many", "few"], "nepočitatelné."],
    ["How ___ sugar do you want?", "much", ["many", "few", "little"], "much + nepočitatelné."],
    ["How ___ people were there?", "many", ["much", "little", "few"], "many + počitatelné."],
    ["He ___ smoke, but he stopped.", "used to", ["use to", "is used to", "used"], "used to = dřív."],
    ["There is too ___ noise here.", "much", ["many", "few", "little"], "much + nepočitatelné."],
    ["There are too ___ cars in the street.", "many", ["much", "little", "few"], "many + počitatelné."],
    ["We ___ go to the sea every summer.", "used to", ["use to", "are used to", "used"], "used to = dřív."],
    ["I have ___ time today.", "a little", ["a few", "many", "few"], "nepočitatelné."],
    ["She has ___ friends in Brno.", "a few", ["a little", "much", "little"], "počitatelné."],
    ["There isn't ___ milk left.", "much", ["many", "few", "a few"], "much v záporu."],
    ["There aren't ___ chairs in the room.", "many", ["much", "little", "a little"], "many v záporu."],
    ["My dad ___ work in a factory.", "used to", ["use to", "is used to", "used"], "used to = dřív."],
    ["There's ___ bread on the table.", "a little", ["a few", "many", "few"], "nepočitatelné."],
    ["I've got ___ questions.", "a few", ["a little", "much", "little"], "počitatelné."],
    ["They ___ live in the countryside.", "used to", ["use to", "are used to", "used"], "used to = dřív."],
    ["How ___ time do we have?", "much", ["many", "few", "little"], "much + nepočitatelné."],
  ]);

// ---------- 9. třída ----------
B["aj-9-conditionals-2-3"] = () =>
  gapRows([
    ["If I ___ rich, I would travel.", "were", ["am", "will be", "would be"], "2. kondicionál: were."],
    ["If I had known, I ___ come.", "would have", ["would", "will", "had"], "3. kondicionál: would have."],
    ["If I ___ you, I would apologise.", "were", ["am", "will be", "would be"], "2. kondicionál: if I were you."],
    ["She ___ passed if she had studied.", "would have", ["will have", "would", "had"], "3. kondicionál."],
    ["If we ___ more time, we would help.", "had", ["have", "will have", "would have"], "2. kondicionál: if + minulý."],
    ["If he ___ harder, he would succeed.", "worked", ["works", "will work", "would work"], "2. kondicionál: if + minulý."],
    ["I would have called you if I ___ my phone.", "hadn't lost", ["didn't lose", "haven't lost", "wouldn't lose"], "3. kondicionál: had + -ed."],
    ["If I ___ you, I would go.", "were", ["am", "is", "would be"], "2. kondicionál: if I were you."],
    ["They would have won if they ___ better.", "had played", ["played", "would play", "play"], "3. kondicionál."],
    ["If she ___ here, she would help us.", "were", ["is", "will be", "would be"], "2. kondicionál: were."],
    ["I ___ travel if I had money.", "would", ["will", "would have", "had"], "2. kondicionál: would."],
    ["If we had left earlier, we ___ missed the train.", "wouldn't have", ["won't have", "wouldn't", "hadn't"], "3. kondicionál."],
    ["What ___ you do if you won the lottery?", "would", ["will", "would have", "had"], "2. kondicionál: would."],
    ["If it ___ tomorrow, we would go out.", "didn't rain", ["doesn't rain", "won't rain", "hadn't rained"], "2. kondicionál."],
    ["She would have come if you ___ her.", "had asked", ["asked", "would ask", "ask"], "3. kondicionál."],
    ["If I ___ more, I would be healthier.", "exercised", ["exercise", "will exercise", "would exercise"], "2. kondicionál."],
    ["If he hadn't been late, he ___ the meeting.", "would have caught", ["would catch", "will catch", "had caught"], "3. kondicionál."],
    ["I ___ help you if I could.", "would", ["will", "would have", "can"], "2. kondicionál."],
    ["If you had told me, I ___ helped.", "would have", ["would", "will have", "had"], "3. kondicionál."],
    ["If she ___ taller, she would play basketball.", "were", ["is", "will be", "would be"], "2. kondicionál: were."],
  ]);

B["aj-9-passive-all-tenses"] = () =>
  gapRows([
    ["The house ___ being built now.", "is", ["was", "has", "had"], "přítomný průběhový trpný."],
    ["The letter ___ already been sent.", "has", ["is", "was", "had"], "předpřítomný trpný."],
    ["The work ___ be finished tomorrow.", "will", ["is", "was", "has"], "budoucí trpný."],
    ["The book ___ been read by many people.", "has", ["is", "was", "had"], "předpřítomný trpný."],
    ["The car ___ repaired yesterday.", "was", ["is", "has", "were"], "minulý trpný."],
    ["The road ___ being repaired last week.", "was", ["is", "has", "were"], "minulý průběhový trpný."],
    ["The results ___ be announced soon.", "will", ["are", "were", "have"], "budoucí trpný."],
    ["English ___ taught in our school.", "is", ["was", "are", "did"], "přítomný trpný."],
    ["The letters ___ been written.", "have", ["has", "are", "was"], "množné číslo předpřítomný."],
    ["The dinner ___ being cooked.", "is", ["was", "has", "had"], "přítomný průběhový trpný."],
    ["The homework ___ been done.", "has", ["is", "was", "had"], "předpřítomný trpný."],
    ["These houses ___ built in the 1990s.", "were", ["was", "are", "have"], "minulý trpný."],
    ["The thief ___ been caught.", "has", ["is", "was", "had"], "předpřítomný trpný."],
    ["The tickets ___ sold out.", "are", ["is", "was", "has"], "přítomný trpný."],
    ["The cake ___ being decorated.", "is", ["was", "has", "had"], "přítomný průběhový trpný."],
    ["The report ___ been finished.", "has", ["is", "was", "had"], "předpřítomný trpný."],
    ["The trees ___ planted last autumn.", "were", ["was", "are", "has"], "minulý trpný."],
    ["The room ___ be cleaned tomorrow.", "will", ["is", "was", "has"], "budoucí trpný."],
    ["The song ___ played on the radio every day.", "is", ["was", "are", "has"], "přítomný trpný."],
    ["The bridge ___ been rebuilt.", "has", ["is", "was", "had"], "předpřítomný trpný."],
  ]);

B["aj-9-reported-questions-orders"] = () =>
  gapRows([
    ["He asked me ___ I was tired.", "if", ["that", "what", "did"], "otázka ano/ne: if."],
    ["She asked me where I ___ from.", "came", ["come", "coming", "did come"], "posun časů."],
    ["He told me ___ sit down.", "to", ["that", "for", "at"], "rozkaz: tell + to."],
    ["She asked ___ I liked pizza.", "if", ["that", "what", "did"], "otázka ano/ne: if."],
    ["He asked me what my name ___.", "was", ["is", "are", "be"], "posun časů."],
    ["She told him ___ not to smoke.", "not", ["no", "don't", "doesn't"], "záporný rozkaz: not to."],
    ["He asked me how old I ___.", "was", ["am", "is", "be"], "posun časů."],
    ["She asked me ___ I could help.", "whether", ["that", "what", "did"], "otázka ano/ne: whether."],
    ["They asked us where we ___.", "lived", ["live", "living", "do live"], "posun časů."],
    ["He asked me why I ___ late.", "was", ["am", "is", "be"], "posun časů."],
    ["She asked me when I ___ coming.", "was", ["am", "is", "be"], "posun časů."],
    ["The teacher told us ___ be quiet.", "to", ["that", "for", "at"], "rozkaz: tell + to."],
    ["He asked me ___ I had seen the film.", "whether", ["that", "what", "did"], "otázka ano/ne."],
    ["She asked me what time it ___.", "was", ["is", "are", "be"], "posun časů."],
    ["He asked me ___ I could swim.", "if", ["that", "what", "did"], "otázka ano/ne: if."],
    ["She told me ___ wait outside.", "to", ["that", "for", "at"], "rozkaz: tell + to."],
    ["He asked me where I ___ going.", "was", ["am", "is", "be"], "posun časů."],
    ["They asked me ___ I understood.", "if", ["that", "what", "did"], "otázka ano/ne: if."],
    ["She asked me how long I ___ been waiting.", "had", ["have", "has", "was"], "předminulý čas."],
    ["He told her ___ take an umbrella.", "to", ["that", "for", "at"], "rozdkaz: tell + to."],
  ]);

B["aj-9-gerund-infinitive"] = () =>
  gapRows([
    ["I enjoy ___ music.", "listening to", ["listen to", "to listen to", "listened to"], "enjoy + -ing."],
    ["She wants ___ a doctor.", "to be", ["being", "be", "been"], "want + to."],
    ["They decided ___ home.", "to go", ["going", "go", "went"], "decide + to."],
    ["I don't mind ___.", "waiting", ["to wait", "wait", "waited"], "mind + -ing."],
    ["He suggested ___ a break.", "taking", ["to take", "take", "took"], "suggest + -ing."],
    ["We hope ___ you soon.", "to see", ["seeing", "see", "saw"], "hope + to."],
    ["I like ___ books.", "reading", ["to read", "read", "reads"], "like + -ing."],
    ["She agreed ___ us.", "to help", ["helping", "help", "helped"], "agree + to."],
    ["I'm interested in ___ languages.", "learning", ["to learn", "learn", "learned"], "předložka + -ing."],
    ["He promised ___ there.", "to be", ["being", "be", "been"], "promise + to."],
    ["I can't help ___.", "laughing", ["to laugh", "laugh", "laughed"], "can't help + -ing."],
    ["They plan ___ a house.", "to buy", ["buying", "buy", "bought"], "plan + to."],
    ["I avoid ___ late.", "being", ["to be", "be", "been"], "avoid + -ing."],
    ["She refused ___ my question.", "to answer", ["answering", "answer", "answered"], "refuse + to."],
    ["Do you mind ___ the window?", "opening", ["to open", "open", "opened"], "mind + -ing."],
    ["We expect ___ tomorrow.", "to arrive", ["arriving", "arrive", "arrived"], "expect + to."],
    ["He enjoys ___ football.", "playing", ["to play", "play", "played"], "enjoy + -ing."],
    ["I forgot ___ my homework.", "to do", ["doing", "do", "did"], "forget + to = zapomenout udělat."],
    ["She stopped ___.", "smoking", ["to smoke", "smoke", "smoked"], "stop + -ing = přestat."],
    ["They are looking forward to ___ us.", "seeing", ["see", "to see", "saw"], "look forward to + -ing."],
  ]);

B["aj-9-wish-and-regrets"] = () =>
  gapRows([
    ["I wish I ___ taller.", "were", ["am", "was being", "will be"], "wish + minulý: were."],
    ["I wish I ___ more money.", "had", ["have", "will have", "would have"], "wish + minulý."],
    ["She wishes she ___ play the piano.", "could", ["can", "will", "may"], "wish + could."],
    ["I regret ___ him the truth.", "telling", ["to tell", "tell", "told"], "regret + -ing = lituji."],
    ["I wish it ___ raining.", "would stop", ["stops", "stopped", "will stop"], "wish + would."],
    ["He wishes he ___ studied harder.", "had", ["has", "have", "would"], "wish + had + -ed."],
    ["I wish you ___ here.", "were", ["are", "will be", "be"], "wish + were."],
    ["She wishes she ___ a car.", "had", ["has", "have", "would have"], "wish + minulý."],
    ["I regret not ___ harder.", "studying", ["to study", "study", "studied"], "regret + -ing."],
    ["I wish I ___ speak French.", "could", ["can", "will", "may"], "wish + could."],
    ["They wish they ___ bought the house.", "had", ["have", "has", "would"], "wish + had + -ed."],
    ["I wish it ___ sunny tomorrow.", "would be", ["is", "was", "will be"], "wish + would."],
    ["He regrets ___ that.", "saying", ["to say", "say", "said"], "regret + -ing."],
    ["I wish I ___ so tired.", "weren't", ["am not", "not be", "don't be"], "wish + were."],
    ["She wishes she ___ more time.", "had", ["has", "have", "will have"], "wish + minulý."],
    ["I wish he ___ calling me.", "would stop", ["stops", "stopped", "will stop"], "wish + would."],
    ["We wish we ___ the tickets.", "had bought", ["bought", "buy", "have bought"], "wish + had + -ed."],
    ["I regret ___ my keys.", "losing", ["to lose", "lose", "lost"], "regret + -ing."],
    ["I wish I ___ at the party.", "had been", ["was", "am", "have been"], "wish + had been."],
    ["He wishes he ___ work so late.", "didn't have to", ["doesn't have to", "won't have to", "not have to"], "wish + minulý."],
  ]);

// ---------- přehledy ----------
B["aj-p-casy"] = () =>
  gapRows([
    ["I usually ___ up at seven.", "get", ["am getting", "got", "have got"], "přítomný prostý: obvykle."],
    ["Look! It ___ raining.", "is", ["was", "were", "be"], "přítomný průběhový."],
    ["Yesterday I ___ to the cinema.", "went", ["go", "have gone", "am going"], "minulý čas."],
    ["I ___ never been to Paris.", "have", ["has", "had", "am"], "předpřítomný čas."],
    ["Tomorrow I ___ call you.", "will", ["am", "have", "did"], "budoucí čas."],
    ["She ___ TV every evening.", "watches", ["is watching", "watched", "have watched"], "přítomný prostý."],
    ["They ___ football at the moment.", "are playing", ["play", "played", "have played"], "přítomný průběhový."],
    ["He ___ his homework yesterday.", "did", ["does", "is doing", "has done"], "minulý čas."],
    ["We ___ here since 2010.", "have lived", ["live", "lived", "are living"], "předpřítomný čas."],
    ["I ___ my keys yesterday.", "lost", ["have lost", "lose", "am losing"], "minulý čas."],
    ["She ___ already finished.", "has", ["have", "is", "did"], "předpřítomný čas."],
    ["What ___ you doing now?", "are", ["do", "did", "have"], "přítomný průběhový."],
    ["I ___ not like coffee.", "do", ["am", "have", "did"], "přítomný prostý."],
    ["They ___ to school every day.", "go", ["going", "went", "have gone"], "přítomný prostý."],
    ["It ___ yesterday.", "rained", ["rains", "has rained", "is raining"], "minulý čas."],
    ["I ___ my homework before dinner.", "have finished", ["finish", "finished", "am finishing"], "předpřítomný čas."],
    ["We ___ watching TV when he came.", "were", ["are", "have", "did"], "minulý průběhový."],
    ["She ___ arrive at nine. (jízdní řád)", "will", ["is", "has", "did"], "budoucí čas."],
    ["He ___ a shower every morning.", "has", ["is having", "had", "have had"], "přítomný prostý."],
    ["I ___ reading a book now.", "am", ["is", "are", "was"], "přítomný průběhový."],
  ]);

B["aj-p-clenky-predlozky"] = () =>
  gapRows([
    ["I have ___ dog.", "a", ["an", "the", "some"], "a + souhláska."],
    ["She is ___ teacher.", "a", ["an", "the", "some"], "a + souhláska."],
    ["He ate ___ apple.", "an", ["a", "the", "some"], "an + samohláska."],
    ["___ sun shines in the sky.", "The", ["A", "An", "Some"], "the = určitý."],
    ["We went to ___ school.", "the", ["a", "an", "some"], "the = určitý."],
    ["I get up ___ 7 o'clock.", "at", ["on", "in", "to"], "at + hodina."],
    ["We meet ___ Monday.", "on", ["at", "in", "to"], "on + den."],
    ["Her birthday is ___ May.", "in", ["at", "on", "to"], "in + měsíc."],
    ["The book is ___ the table.", "on", ["in", "at", "to"], "on the table."],
    ["The cat is ___ the box.", "in", ["on", "at", "to"], "in the box."],
    ["I go ___ school by bus.", "to", ["at", "in", "on"], "go to school."],
    ["There is ___ orange on the table.", "an", ["a", "the", "some"], "an + samohláska."],
    ["I like ___ music.", "the", ["a", "an", "some"], "the music = určitá hudba."],
    ["We play football ___ Sunday.", "on", ["at", "in", "to"], "on + den."],
    ["He was born ___ 2005.", "in", ["at", "on", "to"], "in + rok."],
    ["The keys are ___ my bag.", "in", ["on", "at", "to"], "in the bag."],
    ["She goes ___ work by train.", "to", ["at", "in", "on"], "go to work."],
    ["The picture is ___ the wall.", "on", ["in", "at", "to"], "on the wall."],
    ["We have lunch ___ noon.", "at", ["on", "in", "to"], "at noon."],
    ["There is ___ cat under the table.", "a", ["an", "the", "some"], "a + souhláska."],
  ]);

B["aj-p-nepravidelna-slovesa"] = () =>
  gapRows([
    ["go – went – ___", "gone", ["goed", "went", "going"], "go, went, gone."],
    ["see – saw – ___", "seen", ["seed", "saw", "seeing"], "see, saw, seen."],
    ["take – took – ___", "taken", ["taked", "took", "taking"], "take, took, taken."],
    ["write – wrote – ___", "written", ["writed", "wrote", "writing"], "write, wrote, written."],
    ["speak – spoke – ___", "spoken", ["speaked", "spoke", "speaking"], "speak, spoke, spoken."],
    ["break – broke – ___", "broken", ["breaked", "broke", "breaking"], "break, broke, broken."],
    ["give – gave – ___", "given", ["gived", "gave", "giving"], "give, gave, given."],
    ["eat – ate – ___", "eaten", ["eated", "ate", "eating"], "eat, ate, eaten."],
    ["drink – drank – ___", "drunk", ["drinked", "drank", "drinking"], "drink, drank, drunk."],
    ["swim – swam – ___", "swum", ["swimmed", "swam", "swimming"], "swim, swam, swum."],
    ["begin – began – ___", "begun", ["beginning", "began", "beginned"], "begin, began, begun."],
    ["know – knew – ___", "known", ["knowed", "knew", "knowing"], "know, knew, known."],
    ["fly – flew – ___", "flown", ["flied", "flew", "flying"], "fly, flew, flown."],
    ["grow – grew – ___", "grown", ["growed", "grew", "growing"], "grow, grew, grown."],
    ["throw – threw – ___", "thrown", ["throwed", "threw", "throwing"], "throw, threw, thrown."],
    ["choose – chose – ___", "chosen", ["choosed", "chose", "choosing"], "choose, chose, chosen."],
    ["forget – forgot – ___", "forgotten", ["forgetted", "forgot", "forgetting"], "forget, forgot, forgotten."],
    ["steal – stole – ___", "stolen", ["stealed", "stole", "stealing"], "steal, stole, stolen."],
    ["ride – rode – ___", "ridden", ["rided", "rode", "riding"], "ride, rode, ridden."],
    ["sing – sang – ___", "sung", ["singed", "sang", "singing"], "sing, sang, sung."],
  ]);

B["aj-p-otazky-zaporu"] = () =>
  gapRows([
    ["___ you like coffee?", "Do", ["Does", "Are", "Have"], "otázka: do you."],
    ["___ she live in Prague?", "Does", ["Do", "Is", "Has"], "otázka: does she."],
    ["___ they coming?", "Are", ["Do", "Does", "Have"], "průběhový: are they."],
    ["I ___ not like tea.", "do", ["am", "have", "does"], "zápor: do not."],
    ["She ___ not speak German.", "does", ["do", "is", "has"], "zápor: does not."],
    ["He ___ not at home.", "is", ["does", "do", "has"], "zápor: is not."],
    ["___ he playing football?", "Is", ["Does", "Do", "Has"], "průběhový: is he."],
    ["They ___ not come yesterday.", "did", ["do", "does", "were"], "zápor: did not."],
    ["___ you see him yesterday?", "Did", ["Do", "Does", "Were"], "otázka: did you."],
    ["We ___ not going to the party.", "are", ["do", "does", "have"], "zápor: are not."],
    ["___ she your sister?", "Is", ["Does", "Do", "Has"], "otázka: is she."],
    ["I ___ not have any money.", "do", ["am", "have", "does"], "zápor: do not."],
    ["___ they finished yet?", "Have", ["Do", "Are", "Did"], "předpřítomný: have they."],
    ["He ___ not know the answer.", "does", ["do", "is", "has"], "zápor: does not."],
    ["___ we go now?", "Shall", ["Do", "Are", "Have"], "nabídka: shall we."],
    ["She ___ not like fish.", "does", ["do", "is", "has"], "zápor: does not."],
    ["___ you ever been to London?", "Have", ["Do", "Are", "Did"], "předpřítomný: have you."],
    ["I ___ not going to tell you.", "am", ["do", "does", "have"], "zápor: am not."],
    ["___ it rain yesterday?", "Did", ["Does", "Do", "Was"], "otázka: did it."],
    ["They ___ not at school yesterday.", "were", ["did", "do", "was"], "zápor: were not."],
  ]);

// ---------- konverzační témata ----------
B["aj-verb-to-be"] = () =>
  gapRows([
    ["I ___ from the Czech Republic.", "am", ["is", "are", "be"], "I am."],
    ["You ___ my best friend.", "are", ["am", "is", "be"], "you are."],
    ["He ___ twelve years old.", "is", ["am", "are", "be"], "he is."],
    ["She ___ at school.", "is", ["am", "are", "be"], "she is."],
    ["It ___ a nice day.", "is", ["am", "are", "be"], "it is."],
    ["We ___ in the classroom.", "are", ["am", "is", "be"], "we are."],
    ["They ___ my classmates.", "are", ["am", "is", "be"], "they are."],
    ["I ___ not hungry.", "am", ["is", "are", "be"], "zápor: am not."],
    ["He ___ not at home.", "is", ["am", "are", "be"], "zápor: is not."],
    ["We ___ not late.", "are", ["am", "is", "be"], "zápor: are not."],
    ["___ you from Prague?", "Are", ["Am", "Is", "Be"], "otázka: are you."],
    ["___ he your brother?", "Is", ["Am", "Are", "Be"], "otázka: is he."],
    ["___ they at school?", "Are", ["Am", "Is", "Be"], "otázka: are they."],
    ["My sister ___ ten.", "is", ["am", "are", "be"], "sister = she."],
    ["My parents ___ teachers.", "are", ["am", "is", "be"], "parents = they."],
    ["The weather ___ nice today.", "is", ["am", "are", "be"], "weather = it."],
    ["My friends ___ from Brno.", "are", ["am", "is", "be"], "friends = they."],
    ["I ___ a student.", "am", ["is", "are", "be"], "I am."],
    ["The book ___ on the desk.", "is", ["am", "are", "be"], "book = it."],
    ["The children ___ in the garden.", "are", ["am", "is", "be"], "children = they."],
  ]);

B["aj-have-got"] = () =>
  gapRows([
    ["I ___ got a new bike.", "have", ["has", "am", "be"], "I have got."],
    ["She ___ got a cat.", "has", ["have", "is", "be"], "she has got."],
    ["They ___ got two children.", "have", ["has", "are", "be"], "they have got."],
    ["He ___ got a big house.", "has", ["have", "is", "be"], "he has got."],
    ["We ___ got a dog.", "have", ["has", "are", "be"], "we have got."],
    ["___ you got a pen?", "Have", ["Has", "Are", "Do"], "otázka: have you."],
    ["___ she got a brother?", "Has", ["Have", "Is", "Does"], "otázka: has she."],
    ["I ___ not got any money.", "have", ["has", "am", "be"], "zápor: have not."],
    ["He ___ not got a car.", "has", ["have", "is", "be"], "zápor: has not."],
    ["My brother ___ got a new phone.", "has", ["have", "is", "are"], "brother = he."],
    ["My parents ___ got a garden.", "have", ["has", "are", "is"], "parents = they."],
    ["The dog ___ got a long tail.", "has", ["have", "is", "be"], "dog = it."],
    ["We ___ got a lot of homework.", "have", ["has", "are", "be"], "we have got."],
    ["___ they got a garden?", "Have", ["Has", "Are", "Do"], "otázka: have they."],
    ["I ___ got brown eyes.", "have", ["has", "am", "be"], "I have got."],
    ["She ___ got long hair.", "has", ["have", "is", "be"], "she has got."],
    ["The children ___ got new books.", "have", ["has", "are", "is"], "children = they."],
    ["He ___ got a lot of friends.", "has", ["have", "is", "be"], "he has got."],
    ["My grandma ___ got a small garden.", "has", ["have", "is", "are"], "grandma = she."],
    ["___ you got any brothers?", "Have", ["Has", "Are", "Do"], "otázka: have you."],
  ]);

B["aj-can-cant"] = () =>
  gapRows([
    ["I ___ swim very well.", "can", ["can't", "must", "may"], "can = umět."],
    ["She ___ play the piano.", "can", ["can't", "must", "may"], "can = umět."],
    ["He ___ not ride a bike.", "can", ["must", "may", "should"], "can not = neumí."],
    ["___ you speak English?", "Can", ["Must", "May", "Should"], "otázka: can you."],
    ["They ___ run fast.", "can", ["can't", "must", "should"], "can = umět."],
    ["My brother ___ not swim.", "can", ["must", "may", "should"], "can not = neumí."],
    ["We ___ see the mountains from here.", "can", ["can't", "must", "may"], "can = můžeme."],
    ["___ she cook?", "Can", ["Must", "May", "Should"], "otázka: can she."],
    ["I ___ not open the window.", "can", ["must", "may", "should"], "can not = nemůžu."],
    ["You ___ come with us.", "can", ["can't", "must", "should"], "can = můžeš."],
    ["The baby ___ not walk yet.", "can", ["must", "may", "should"], "can not = neumí."],
    ["___ they help us?", "Can", ["Must", "May", "Should"], "otázka: can they."],
    ["My dog ___ do tricks.", "can", ["can't", "must", "should"], "can = umí."],
    ["We ___ not hear you.", "can", ["must", "may", "should"], "can not = nemůžeme."],
    ["She ___ speak three languages.", "can", ["can't", "must", "should"], "can = umí."],
    ["___ I use your phone?", "Can", ["Must", "Should", "Need"], "can = smím."],
    ["He ___ not find his keys.", "can", ["must", "may", "should"], "can not = nemůže."],
    ["I ___ play chess.", "can", ["can't", "must", "should"], "can = umím."],
    ["The students ___ ask questions.", "can", ["can't", "must", "should"], "can = mohou."],
    ["___ you swim?", "Can", ["Must", "May", "Should"], "otázka: can you."],
  ]);

// konverzační okruhy: slovíčka a fráze
const odd = (cs, en, wrongs, expl, i) => [
  `Jak anglicky řekneme „${cs}“?`,
  en,
  wrongs,
  1 + (i % 5),
  expl || `${cs} = ${en}.`,
];

const vocabBank = (list) => () => list.map((r, i) => odd(r[0], r[1], r[2], r[3], i));

B["aj-cestovani"] = vocabBank([
  ["letiště", "airport", ["station", "harbour", "garage"]],
  ["nádraží", "train station", ["airport", "bus stop", "port"]],
  ["jízdenka", "ticket", ["passport", "luggage", "map"]],
  ["pas", "passport", ["ticket", "suitcase", "visa"]],
  ["kufr", "suitcase", ["backpack", "bag", "box"]],
  ["hotel", "hotel", ["hostel", "house", "hospital"]],
  ["mapa", "map", ["book", "plan", "guide"]],
  ["výlet", "trip", ["journey", "travel", "tourist"]],
  ["pláž", "beach", ["sea", "coast", "island"]],
  ["moře", "sea", ["lake", "river", "ocean"]],
  ["hory", "mountains", ["hills", "rocks", "forest"]],
  ["turista", "tourist", ["traveller", "guide", "visitor"]],
  ["průvodce", "guide", ["tourist", "map", "driver"]],
  ["rezervace", "booking", ["ticket", "reservation", "order"]],
  ["odjezd", "departure", ["arrival", "return", "delay"]],
  ["příjezd", "arrival", ["departure", "return", "delay"]],
  ["zpoždění", "delay", ["departure", "arrival", "cancel"]],
  ["cestovní kancelář", "travel agency", ["travel office", "tour office", "travel shop"]],
  ["ubytování", "accommodation", ["food", "transport", "luggage"]],
  ["výhled", "view", ["sight", "look", "see"]],
]);

B["aj-technologie"] = vocabBank([
  ["počítač", "computer", ["laptop", "keyboard", "screen"]],
  ["notebook", "laptop", ["computer", "tablet", "phone"]],
  ["klávesnice", "keyboard", ["mouse", "screen", "printer"]],
  ["obrazovka", "screen", ["keyboard", "mouse", "monitor"]],
  ["myš", "mouse", ["keyboard", "screen", "printer"]],
  ["tiskárna", "printer", ["scanner", "screen", "mouse"]],
  ["nabíječka", "charger", ["cable", "battery", "adapter"]],
  ["baterie", "battery", ["charger", "cable", "screen"]],
  ["heslo", "password", ["username", "login", "email"]],
  ["soubor", "file", ["folder", "document", "picture"]],
  ["složka", "folder", ["file", "document", "box"]],
  ["stáhnout", "download", ["upload", "install", "delete"]],
  ["nainstalovat", "install", ["download", "delete", "save"]],
  ["smazat", "delete", ["save", "install", "download"]],
  ["uložit", "save", ["delete", "download", "install"]],
  ["přihlásit se", "log in", ["log out", "sign up", "shut down"]],
  ["odhlásit se", "log out", ["log in", "sign up", "shut down"]],
  ["vypnout", "turn off", ["turn on", "restart", "install"]],
  ["zapnout", "turn on", ["turn off", "restart", "delete"]],
  ["internet", "internet", ["website", "network", "email"]],
]);

B["aj-sport-a-volny-cas"] = vocabBank([
  ["fotbal", "football", ["basketball", "tennis", "hockey"]],
  ["hokej", "hockey", ["football", "tennis", "golf"]],
  ["tenis", "tennis", ["football", "hockey", "golf"]],
  ["plavání", "swimming", ["running", "cycling", "skiing"]],
  ["běhání", "running", ["swimming", "cycling", "walking"]],
  ["lyžování", "skiing", ["skating", "swimming", "running"]],
  ["bruslení", "skating", ["skiing", "swimming", "cycling"]],
  ["kolo", "bike", ["car", "skateboard", "scooter"]],
  ["míč", "ball", ["puck", "racket", "goal"]],
  ["branka", "goal", ["point", "ball", "match"]],
  ["zápas", "match", ["game", "goal", "team"]],
  ["tým", "team", ["group", "club", "player"]],
  ["trenér", "coach", ["player", "referee", "team"]],
  ["hráč", "player", ["coach", "referee", "team"]],
  ["vítězství", "victory", ["defeat", "match", "game"]],
  ["prohra", "defeat", ["victory", "match", "game"]],
  ["volný čas", "free time", ["spare day", "free day", "holiday"]],
  ["koníček", "hobby", ["job", "sport", "game"]],
  ["procházka", "walk", ["run", "trip", "ride"]],
  ["číst knihy", "read books", ["watch books", "look books", "see books"]],
]);

module.exports = B;
