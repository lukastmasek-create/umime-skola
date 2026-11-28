// Angličtina: gramatika 4.–9. třídy (data-driven šablony).
"use strict";

const B = {};

// ---------- pomocné tvary ----------
// [věta s mezerou, správně, [3 špatné], vysvětlení]
function gapRows(list) {
  return list.map((r, i) => [
    `Doplň: ${r[0].replace(/___/g, "...")}`,
    r[1],
    r[2],
    1 + (i % 5),
    r[3] || `Správně je „${r[1]}“.`,
  ]);
}

// výběrové otázky
function pickRows(list) {
  return list.map((r, i) => [
    String(r[0]).replace(/___/g, "..."),
    r[1],
    r[2],
    1 + (i % 5),
    r[3] || `Správně je „${r[1]}“.`,
  ]);
}

// překladová cvičení: [česky, anglicky, [3 špatné překlady], vysvětlení]
function translateRows(list) {
  return list.map((r, i) => [
    `Jak anglicky řekneme „${r[0]}“?`,
    r[1],
    r[2],
    1 + (i % 5),
    r[3] || `Správně: ${r[1]}`,
  ]);
}

// ---------- 5. třída ----------
B["aj-5-present-simple-3rd"] = () =>
  gapRows([
    ["He ___ to school every day.", "goes", ["go", "going", "gone"], "go → goes."],
    ["She ___ her homework.", "does", ["do", "doing", "done"], "do → does."],
    ["It ___ a lot in winter.", "rains", ["rain", "raining", "rained"], "it rains."],
    ["Tom ___ football on Sundays.", "plays", ["play", "playing", "played"], "play → plays."],
    ["My mum ___ dinner every evening.", "cooks", ["cook", "cooking", "cooked"], "mum = she."],
    ["My dad ___ to work by car.", "goes", ["go", "going", "gone"], "dad = he."],
    ["Our teacher ___ English.", "teaches", ["teach", "teaching", "taught"], "teach → teaches."],
    ["The cat ___ milk.", "drinks", ["drink", "drinking", "drank"], "cat = it."],
    ["He ___ his bike every day.", "rides", ["ride", "riding", "rode"], "ride → rides."],
    ["She ___ TV in the evening.", "watches", ["watch", "watching", "watched"], "watch → watches."],
    ["My brother ___ up at seven.", "gets", ["get", "getting", "got"], "brother = he."],
    ["The bus ___ at eight.", "arrives", ["arrive", "arriving", "arrived"], "bus = it."],
    ["He ___ his room on Saturdays.", "tidies", ["tidy", "tidying", "tidied"], "tidy → tidies."],
    ["She ___ breakfast at seven.", "has", ["have", "having", "had"], "have → has."],
    ["My friend ___ in a bank.", "works", ["work", "working", "worked"], "friend = he/she."],
    ["It ___ in the garden.", "barks", ["bark", "barking", "barked"], "dog = it."],
    ["He ___ his teeth twice a day.", "brushes", ["brush", "brushing", "brushed"], "brush → brushes."],
    ["She ___ to music every evening.", "listens", ["listen", "listening", "listened"], "listen → listens."],
    ["My grandpa ___ in the garden.", "works", ["work", "working", "worked"], "grandpa = he."],
    ["The shop ___ at nine.", "opens", ["open", "opening", "opened"], "shop = it."],
  ]);

B["aj-5-present-continuous"] = () =>
  gapRows([
    ["I ___ reading a book.", "am", ["is", "are", "be"], "I am + -ing."],
    ["He ___ playing football.", "is", ["am", "are", "be"], "he is + -ing."],
    ["They ___ watching TV.", "are", ["am", "is", "be"], "they are + -ing."],
    ["She ___ cooking dinner.", "is", ["am", "are", "be"], "she is + -ing."],
    ["We ___ learning English.", "are", ["am", "is", "be"], "we are + -ing."],
    ["I ___ writing a letter.", "am", ["is", "are", "be"], "I am + -ing."],
    ["The dog ___ barking.", "is", ["am", "are", "be"], "it is + -ing."],
    ["My friends ___ playing tennis.", "are", ["am", "is", "be"], "they are + -ing."],
    ["He ___ not listening.", "is", ["am", "are", "be"], "zápor: is not."],
    ["They ___ not sleeping.", "are", ["am", "is", "be"], "zápor: are not."],
    ["What ___ you doing?", "are", ["am", "is", "be"], "otázka: are you."],
    ["___ he working now?", "Is", ["Am", "Are", "Be"], "otázka: is he."],
    ["___ they coming?", "Are", ["Am", "Is", "Be"], "otázka: are they."],
    ["She ___ having a shower.", "is", ["am", "are", "be"], "she is + -ing."],
    ["Look! It ___ snowing.", "is", ["am", "are", "be"], "it is + -ing."],
    ["We ___ going to the park.", "are", ["am", "is", "be"], "we are + -ing."],
    ["I ___ doing my homework.", "am", ["is", "are", "be"], "I am + -ing."],
    ["The children ___ playing outside.", "are", ["am", "is", "be"], "children = they."],
    ["___ you listening to me?", "Are", ["Am", "Is", "Be"], "otázka: are you."],
    ["My mum ___ cooking.", "is", ["am", "are", "be"], "mum = she."],
  ]);

B["aj-5-there-is-are"] = () =>
  gapRows([
    ["___ a book on the desk.", "There is", ["There are", "There have", "There be"], "jednotné číslo: there is."],
    ["___ two cats in the garden.", "There are", ["There is", "There have", "There be"], "množné číslo: there are."],
    ["___ a dog in the house.", "There is", ["There are", "There have", "There be"], "jednotné číslo: there is."],
    ["___ three books on the shelf.", "There are", ["There is", "There have", "There be"], "množné číslo: there are."],
    ["___ any milk in the fridge?", "Is there", ["Are there", "Have there", "There is"], "otázka jednotného čísla."],
    ["___ any apples on the table?", "Are there", ["Is there", "Have there", "There are"], "otázka množného čísla."],
    ["___ a park near our school.", "There is", ["There are", "There have", "There be"], "jednotné číslo: there is."],
    ["___ many shops in this street.", "There are", ["There is", "There have", "There be"], "many = množné číslo."],
    ["___ a computer in my room.", "There is", ["There are", "There have", "There be"], "jednotné číslo: there is."],
    ["___ five people in my family.", "There are", ["There is", "There have", "There be"], "five = množné číslo."],
    ["___ no milk in the fridge.", "There is", ["There are", "There have", "There be"], "milk = nepočitatelné."],
    ["___ no chairs in the room.", "There are", ["There is", "There have", "There be"], "chairs = množné číslo."],
    ["___ a cat under the table.", "There is", ["There are", "There have", "There be"], "jednotné číslo: there is."],
    ["___ some children in the park.", "There are", ["There is", "There have", "There be"], "children = množné číslo."],
    ["___ a lot of snow in winter.", "There is", ["There are", "There have", "There be"], "snow = nepočitatelné."],
    ["___ a lot of cars in the street.", "There are", ["There is", "There have", "There be"], "cars = množné číslo."],
    ["___ a big tree in our garden.", "There is", ["There are", "There have", "There be"], "jednotné číslo: there is."],
    ["___ two windows in my room.", "There are", ["There is", "There have", "There be"], "množné číslo: there are."],
    ["___ a bus stop near here?", "Is there", ["Are there", "Have there", "There is"], "otázka jednotného čísla."],
    ["___ any books on the desk?", "Are there", ["Is there", "Have there", "There are"], "otázka množného čísla."],
  ]);

B["aj-5-possessives"] = () =>
    gapRows([
    ["This is ___ book. (já)", "my", ["mine", "me", "I"], "my + podstatné jméno."],
    ["This is ___ book. (ty)", "your", ["yours", "you", "ye"], "your + podstatné jméno."],
    ["This is ___ book. (on)", "his", ["her", "him", "he"], "his = jeho."],
    ["This is ___ book. (ona)", "her", ["his", "she", "hers"], "her = její."],
    ["This is ___ book. (my)", "our", ["us", "ours", "we"], "our = náš."],
    ["This is ___ book. (oni)", "their", ["them", "theirs", "they"], "their = jejich."],
    ["The book is ___. (moje)", "mine", ["my", "me", "I"], "mine = samostatně."],
    ["The book is ___. (tvoje)", "yours", ["your", "you", "ye"], "yours = samostatně."],
    ["The book is ___. (jeho)", "his", ["him", "he", "her"], "his = samostatně i s podstatným jménem."],
    ["The book is ___. (její)", "hers", ["her", "she", "his"], "hers = samostatně."],
    ["The book is ___. (naše)", "ours", ["our", "us", "we"], "ours = samostatně."],
    ["The book is ___. (jejich)", "theirs", ["their", "them", "they"], "theirs = samostatně."],
    ["___ name is Tom. (jeho)", "His", ["Her", "Him", "He"], "his name = jeho jméno."],
    ["___ name is Anna. (její)", "Her", ["His", "She", "Hers"], "her name = její jméno."],
    ["___ name is Rex. (jeho – pes)", "Its", ["His", "Her", "It's"], "its = jeho (zvíře)."],
    ["My ___ car is red. (rodiče)", "parents'", ["parents", "parent's", "parent"], "množné číslo + apostrof."],
    ["Tom's ___ is blue. (kolo)", "bike", ["bikes", "bike's", "biking"], "Tom's bike."],
    ["This is my ___ room. (sestra)", "sister's", ["sisters", "sister", "sisters'"], "jednotné číslo + 's."],
    ["These are my ___ books. (bratři)", "brothers'", ["brother's", "brothers", "brother"], "množné číslo + apostrof."],
    ["___ dog is very friendly. (náš)", "Our", ["Ours", "Us", "We"], "our + podstatné jméno."],
  ]);

B["aj-5-some-any"] = () =>
  gapRows([
    ["I have ___ apples.", "some", ["any", "a", "an"], "some v kladné větě."],
    ["I don't have ___ apples.", "any", ["some", "a", "an"], "any v záporné větě."],
    ["Do you have ___ apples?", "any", ["some", "a", "an"], "any v otázce."],
    ["There is ___ milk in the fridge.", "some", ["any", "a", "an"], "some v kladné větě."],
    ["There isn't ___ milk in the fridge.", "any", ["some", "a", "an"], "any se záporem."],
    ["Would you like ___ tea?", "some", ["any", "a", "an"], "v nabídce some."],
    ["Can I have ___ water, please?", "some", ["any", "a", "an"], "v žádosti some."],
    ["We need ___ bread.", "some", ["any", "a", "an"], "some v kladné větě."],
    ["She doesn't have ___ money.", "any", ["some", "a", "an"], "any se záporem."],
    ["Are there ___ eggs?", "any", ["some", "a", "an"], "any v otázce."],
    ["I bought ___ new shoes.", "some", ["any", "a", "an"], "some v kladné větě."],
    ["He didn't buy ___ shoes.", "any", ["some", "a", "an"], "any se záporem."],
    ["There are ___ children outside.", "some", ["any", "a", "an"], "some v kladné větě."],
    ["Is there ___ butter?", "any", ["some", "a", "an"], "any v otázce."],
    ["I have ___ questions.", "some", ["any", "a", "an"], "some v kladné větě."],
    ["She doesn't need ___ help.", "any", ["some", "a", "an"], "any se záporem."],
    ["Here are ___ photos.", "some", ["any", "a", "an"], "some v kladné větě."],
    ["Don't give him ___ sweets.", "any", ["some", "a", "an"], "any se záporem."],
    ["Could I have ___ sugar?", "some", ["any", "a", "an"], "v žádosti some."],
    ["There aren't ___ people here.", "any", ["some", "a", "an"], "any se záporem."],
    ["I have ___ questions.", "some", ["any", "much", "a"], "kladná věta → some."],
    ["She doesn't have ___ brothers.", "any", ["some", "much", "a"], "zápor → any."],
    ["Is there ___ milk?", "any", ["some", "much", "a"], "otázka → any."],
    ["We need ___ bread.", "some", ["any", "many", "a"], "kladná věta → some."],
    ["There aren't ___ chairs.", "any", ["some", "much", "a"], "zápor → any."],
  ]);

// ---------- 6. třída ----------
B["aj-6-was-were"] = () =>
  gapRows([
    ["I ___ at home yesterday.", "was", ["were", "am", "been"], "I was."],
    ["You ___ at school yesterday.", "were", ["was", "are", "been"], "you were."],
    ["He ___ tired.", "was", ["were", "is", "been"], "he was."],
    ["She ___ happy.", "was", ["were", "is", "been"], "she was."],
    ["It ___ cold yesterday.", "was", ["were", "is", "been"], "it was."],
    ["We ___ at the cinema.", "were", ["was", "are", "been"], "we were."],
    ["They ___ at the party.", "were", ["was", "are", "been"], "they were."],
    ["I ___ not at school.", "was", ["were", "am", "been"], "I was not."],
    ["They ___ not at home.", "were", ["was", "are", "been"], "they were not."],
    ["___ you at home?", "Were", ["Was", "Are", "Been"], "otázka: were you."],
    ["___ he at school?", "Was", ["Were", "Is", "Been"], "otázka: was he."],
    ["My brother ___ ill last week.", "was", ["were", "is", "been"], "brother = he."],
    ["My parents ___ on holiday.", "were", ["was", "are", "been"], "parents = they."],
    ["The weather ___ nice.", "was", ["were", "is", "been"], "weather = it."],
    ["The shops ___ closed.", "were", ["was", "are", "been"], "shops = they."],
    ["Yesterday ___ Monday.", "was", ["were", "is", "been"], "yesterday = minulost."],
    ["We ___ very hungry.", "were", ["was", "are", "been"], "we were."],
    ["The film ___ boring.", "was", ["were", "is", "been"], "film = it."],
    ["The children ___ in the garden.", "were", ["was", "are", "been"], "children = they."],
    ["Where ___ you yesterday?", "were", ["was", "are", "been"], "otázka: were you."],
  ]);

B["aj-6-past-regular"] = () =>
  gapRows([
    ["I ___ football yesterday. (play)", "played", ["play", "plays", "playing"], "play → played."],
    ["We ___ to the cinema. (watch)", "watched", ["watch", "watches", "watching"], "watch → watched."],
    ["She ___ her homework. (finish)", "finished", ["finish", "finishes", "finishing"], "finish → finished."],
    ["They ___ in London. (live)", "lived", ["live", "lives", "living"], "live → lived."],
    ["He ___ me yesterday. (call)", "called", ["call", "calls", "calling"], "call → called."],
    ["I ___ the door. (close)", "closed", ["close", "closes", "closing"], "close → closed."],
    ["She ___ at the party. (dance)", "danced", ["dance", "dances", "dancing"], "dance → danced."],
    ["We ___ our grandma. (visit)", "visited", ["visit", "visits", "visiting"], "visit → visited."],
    ["They ___ the game. (stop)", "stopped", ["stop", "stops", "stopping"], "stop → stopped (zdvojení)."],
    ["He ___ the ball. (carry)", "carried", ["carry", "carries", "carrying"], "carry → carried."],
    ["I ___ early. (start)", "started", ["start", "starts", "starting"], "start → started."],
    ["She ___ the window. (open)", "opened", ["open", "opens", "opening"], "open → opened."],
    ["We ___ TV last night. (watch)", "watched", ["watch", "watches", "watching"], "watch → watched."],
    ["I ___ not like it. (do)", "did", ["do", "does", "done"], "zápor: did not."],
    ["___ you enjoy the film?", "Did", ["Do", "Does", "Done"], "otázka: did you."],
    ["He ___ not come.", "did", ["do", "does", "done"], "zápor: did not."],
    ["They ___ happy. (look)", "looked", ["look", "looks", "looking"], "look → looked."],
    ["She ___ the letter. (type)", "typed", ["type", "types", "typing"], "type → typed."],
    ["I ___ my keys. (lose – pravidelné?)", "losed", ["lose", "loses", "losing"], "lose je nepravidelné – lose → lost."],
    ["We ___ for two hours. (walk)", "walked", ["walk", "walks", "walking"], "walk → walked."],
  ]);

B["aj-6-past-irregular"] = () =>
  gapRows([
    ["I ___ to school yesterday. (go)", "went", ["goed", "go", "gone"], "go → went."],
    ["She ___ a cake. (make)", "made", ["maked", "make", "making"], "make → made."],
    ["He ___ a book. (write)", "wrote", ["writed", "write", "writen"], "write → wrote."],
    ["We ___ a film. (see)", "saw", ["seed", "see", "seen"], "see → saw."],
    ["They ___ home late. (come)", "came", ["comed", "come", "coming"], "come → came."],
    ["I ___ breakfast. (have)", "had", ["haved", "have", "having"], "have → had."],
    ["She ___ her keys. (lose)", "lost", ["losed", "lose", "losing"], "lose → lost."],
    ["He ___ me a present. (give)", "gave", ["gived", "give", "given"], "give → gave."],
    ["We ___ the bus. (take)", "took", ["taked", "take", "taken"], "take → took."],
    ["They ___ in the sea. (swim)", "swam", ["swimmed", "swim", "swum"], "swim → swam."],
    ["I ___ a lot of water. (drink)", "drank", ["drinked", "drink", "drunk"], "drink → drank."],
    ["She ___ a letter. (write)", "wrote", ["writed", "write", "written"], "write → wrote."],
    ["He ___ his bike. (ride)", "rode", ["rided", "ride", "ridden"], "ride → rode."],
    ["We ___ a song. (sing)", "sang", ["singed", "sing", "sung"], "sing → sang."],
    ["They ___ at home. (be)", "were", ["beed", "are", "been"], "be → was/were."],
    ["I ___ tired. (be)", "was", ["were", "been", "am"], "be → was."],
    ["She ___ the answer. (know)", "knew", ["knowed", "know", "known"], "know → knew."],
    ["He ___ his leg. (break)", "broke", ["breaked", "break", "broken"], "break → broke."],
    ["We ___ a new car. (buy)", "bought", ["buyed", "buy", "boughten"], "buy → bought."],
    ["I ___ the truth. (tell)", "told", ["telled", "tell", "tolden"], "tell → told."],
  ]);

B["aj-6-comparatives"] = () =>
  gapRows([
    ["Tom is ___ than Jim. (tall)", "taller", ["tallest", "more tall", "tall"], "tall → taller."],
    ["My bag is ___ than yours. (heavy)", "heavier", ["heavyer", "most heavy", "heavy"], "heavy → heavier."],
    ["This book is ___ than that one. (interesting)", "more interesting", ["interestingest", "interestinger", "most interesting"], "dlouhá slova: more."],
    ["She is ___ than her sister. (young)", "younger", ["youngest", "more young", "young"], "young → younger."],
    ["This test is ___ than the last one. (easy)", "easier", ["easyer", "most easy", "easy"], "easy → easier."],
    ["Brno is ___ than Prague. (small)", "smaller", ["more small", "smallest", "small"], "small → smaller."],
    ["He is ___ than me. (old)", "older", ["oldest", "more old", "old"], "old → older."],
    ["This film is ___ than that film. (good)", "better", ["gooder", "best", "more good"], "good → better."],
    ["The weather is ___ today. (bad)", "worse", ["bader", "worst", "more bad"], "bad → worse."],
    ["This street is ___ than that one. (busy)", "busier", ["busyer", "most busy", "busy"], "busy → busier."],
    ["My phone is ___ than yours. (expensive)", "more expensive", ["expensiver", "most expensive", "expensive"], "dlouhá slova: more."],
    ["This exercise is ___ than the last. (difficult)", "more difficult", ["difficulter", "most difficult", "difficult"], "dlouhá slova: more."],
    ["She is ___ than her brother. (clever)", "cleverer", ["more cleverer", "cleverest", "clever"], "clever → cleverer."],
    ["Today is ___ than yesterday. (hot)", "hotter", ["hoter", "most hot", "hot"], "hot → hotter (zdvojení)."],
    ["This road is ___ than that one. (narrow)", "narrower", ["more narrow", "narrowest", "narrow"], "narrow → narrower."],
    ["Her hair is ___ than mine. (long)", "longer", ["longest", "more long", "long"], "long → longer."],
    ["This pizza is ___ than that one. (tasty)", "tastier", ["tastyer", "most tasty", "tasty"], "tasty → tastier."],
    ["My dog is ___ than yours. (friendly)", "friendlier", ["friendlier", "most friendly", "friendly"], "friendly → friendlier."],
    ["This house is ___ than our house. (big)", "bigger", ["biger", "most big", "big"], "big → bigger."],
    ["The film was ___ than the book. (exciting)", "more exciting", ["excitinger", "most exciting", "exciting"], "dlouhá slova: more."],
    ["Her house is ___ than mine. (modern)", "more modern", ["moderner", "most modern", "modern"], "tříslabičná: more."],
  ]);

B["aj-6-going-to"] = () =>
  gapRows([
    ["I ___ visit my grandma tomorrow.", "am going to", ["is going to", "are going to", "go to"], "I am going to."],
    ["She ___ buy a new phone.", "is going to", ["am going to", "are going to", "go to"], "she is going to."],
    ["They ___ play football.", "are going to", ["am going to", "is going to", "go to"], "they are going to."],
    ["We ___ watch a film tonight.", "are going to", ["am going to", "is going to", "go to"], "we are going to."],
    ["He ___ study for the test.", "is going to", ["am going to", "are going to", "go to"], "he is going to."],
    ["It ___ rain.", "is going to", ["am going to", "are going to", "go to"], "it is going to."],
    ["___ you going to come?", "Are", ["Is", "Am", "Be"], "otázka: are you."],
    ["___ he going to help?", "Is", ["Are", "Am", "Be"], "otázka: is he."],
    ["I am not ___ to tell you.", "going", ["go", "goes", "went"], "not going to."],
    ["What ___ you going to do?", "are", ["is", "am", "be"], "otázka: are you."],
    ["My parents ___ going to travel.", "are", ["is", "am", "be"], "parents = they."],
    ["Our teacher ___ going to give us a test.", "is", ["are", "am", "be"], "teacher = he/she."],
    ["The children ___ going to play outside.", "are", ["is", "am", "be"], "children = they."],
    ["I ___ going to be a doctor.", "am", ["is", "are", "be"], "I am."],
    ["This evening we ___ going to cook.", "are", ["is", "am", "be"], "we are."],
    ["My brother ___ going to buy a bike.", "is", ["are", "am", "be"], "brother = he."],
    ["___ it going to snow?", "Is", ["Are", "Am", "Be"], "otázka: is it."],
    ["They ___ not going to come.", "are", ["is", "am", "be"], "zápor: are not."],
    ["She ___ going to call you.", "is", ["are", "am", "be"], "she is."],
    ["We ___ going to have a party.", "are", ["is", "am", "be"], "we are."],
  ]);

B["aj-6-must-should"] = () =>
  gapRows([
    ["You ___ wear a helmet. (povinnost)", "must", ["should", "can", "may"], "must = muset."],
    ["You ___ see a doctor. (rada)", "should", ["must", "can", "may"], "should = měl bys."],
    ["I ___ go to school. (povinnost)", "must", ["should", "can", "may"], "must = muset."],
    ["You ___ eat more vegetables. (rada)", "should", ["must", "can", "may"], "should = měl bys."],
    ["You ___ not smoke here. (zákaz)", "must", ["should", "can", "may"], "must not = nesmět."],
    ["You ___ not be late. (zákaz)", "must", ["should", "can", "may"], "must not = nesmět."],
    ["We ___ help our parents. (povinnost)", "must", ["should", "can", "may"], "must = muset."],
    ["You ___ try this cake. (rada)", "should", ["must", "can", "may"], "should = měl bys."],
    ["He ___ get up early. (povinnost)", "must", ["should", "can", "may"], "must = muset."],
    ["You ___ go to bed earlier. (rada)", "should", ["must", "can", "may"], "should = měl bys."],
    ["Children ___ go to school. (povinnost)", "must", ["should", "can", "may"], "must = muset."],
    ["You ___ be more careful. (rada)", "should", ["must", "can", "may"], "should = měl bys."],
    ["I ___ finish my homework. (povinnost)", "must", ["should", "can", "may"], "must = muset."],
    ["You ___ drink more water. (rada)", "should", ["must", "can", "may"], "should = měl bys."],
    ["She ___ wear a uniform at school. (povinnost)", "must", ["should", "can", "may"], "must = muset."],
    ["You ___ not run in the corridor. (zákaz)", "must", ["should", "can", "may"], "must not = nesmět."],
    ["They ___ study for the exam. (rada)", "should", ["must", "can", "may"], "should = měl bys."],
    ["We ___ not forget our homework. (zákaz)", "must", ["should", "can", "may"], "must not = nesmět."],
    ["You ___ visit your grandma. (rada)", "should", ["must", "can", "may"], "should = měl bys."],
    ["Everybody ___ follow the rules. (povinnost)", "must", ["should", "can", "may"], "must = muset."],
  ]);

B["aj-6-prepositions-time"] = () =>
  gapRows([
    ["I get up ___ seven o'clock.", "at", ["on", "in", "by"], "at + hodina."],
    ["School starts ___ Monday.", "on", ["at", "in", "by"], "on + den."],
    ["My birthday is ___ May.", "in", ["at", "on", "by"], "in + měsíc."],
    ["We go to the beach ___ summer.", "in", ["at", "on", "by"], "in + roční období."],
    ["The film starts ___ 8 p.m.", "at", ["on", "in", "by"], "at + hodina."],
    ["I have a test ___ Friday.", "on", ["at", "in", "by"], "on + den."],
    ["Christmas is ___ December.", "in", ["at", "on", "by"], "in + měsíc."],
    ["We met ___ the morning.", "in", ["at", "on", "by"], "in the morning."],
    ["I do my homework ___ the evening.", "in", ["at", "on", "by"], "in the evening."],
    ["He was born ___ 2010.", "in", ["at", "on", "by"], "in + rok."],
    ["See you ___ Monday morning.", "on", ["at", "in", "by"], "on + den + část dne."],
    ["The shop opens ___ nine.", "at", ["on", "in", "by"], "at + hodina."],
    ["We have holidays ___ July.", "in", ["at", "on", "by"], "in + měsíc."],
    ["I was born ___ 3rd May.", "on", ["at", "in", "by"], "on + datum."],
    ["She studies ___ night.", "at", ["on", "in", "by"], "at night."],
    ["My lesson starts ___ 2 o'clock.", "at", ["on", "in", "by"], "at + hodina."],
    ["We go skiing ___ winter.", "in", ["at", "on", "by"], "in + roční období."],
    ["His birthday is ___ September.", "in", ["at", "on", "by"], "in + měsíc."],
    ["I'll see you ___ Saturday.", "on", ["at", "in", "by"], "on + den."],
    ["The train leaves ___ noon.", "at", ["on", "in", "by"], "at noon."],
    ["The film starts ___ 8 o'clock.", "at", ["in", "on", "to"], "at + hodina."],
    ["Christmas is ___ December.", "in", ["on", "at", "to"], "in + měsíc."],
    ["My birthday is ___ 5 May.", "on", ["in", "at", "to"], "on + datum."],
    ["We meet ___ the weekend.", "at", ["in", "on", "to"], "at the weekend."],
    ["He was born ___ 2010.", "in", ["on", "at", "to"], "in + rok."],
    ["The lesson is ___ Monday morning.", "on", ["in", "at", "to"], "on + den."],
  ]);

// ---------- 7. třída ----------
B["aj-7-present-perfect"] = () =>
  gapRows([
    ["I ___ never been to Paris.", "have", ["has", "am", "did"], "I have."],
    ["She ___ already finished.", "has", ["have", "is", "did"], "she has."],
    ["They ___ just arrived.", "have", ["has", "are", "did"], "they have."],
    ["He ___ not seen the film yet.", "has", ["have", "is", "did"], "he has."],
    ["___ you ever eaten sushi?", "Have", ["Has", "Are", "Did"], "otázka: have you."],
    ["We ___ lived here for five years.", "have", ["has", "are", "did"], "we have."],
    ["My sister ___ lost her keys.", "has", ["have", "is", "did"], "sister = she."],
    ["I ___ done my homework.", "have", ["has", "am", "did"], "I have."],
    ["___ he finished yet?", "Has", ["Have", "Is", "Did"], "otázka: has he."],
    ["It ___ rained all day.", "has", ["have", "is", "did"], "it has."],
    ["We ___ not seen him since Monday.", "have", ["has", "are", "did"], "we have not."],
    ["She ___ been ill for a week.", "has", ["have", "is", "did"], "she has."],
    ["They ___ already left.", "have", ["has", "are", "did"], "they have."],
    ["I ___ just finished my dinner.", "have", ["has", "am", "did"], "I have."],
    ["My parents ___ bought a new car.", "have", ["has", "are", "did"], "parents = they."],
    ["___ they arrived yet?", "Have", ["Has", "Are", "Did"], "otázka: have they."],
    ["He ___ never been late.", "has", ["have", "is", "did"], "he has."],
    ["I ___ known her since 2015.", "have", ["has", "am", "did"], "I have."],
    ["The children ___ finished their homework.", "have", ["has", "are", "did"], "children = they."],
    ["She ___ worked here since 2010.", "has", ["have", "is", "did"], "she has."],
  ]);

B["aj-7-past-simple-continuous"] = () =>
  gapRows([
    ["I ___ TV when the phone rang.", "was watching", ["watched", "am watching", "were watching"], "průběhový děj v minulosti."],
    ["She ___ a shower when I came home.", "was having", ["had", "is having", "were having"], "she was + -ing."],
    ["They ___ football at 5 p.m.", "were playing", ["played", "are playing", "was playing"], "they were + -ing."],
    ["He ___ his homework when his mum called.", "was doing", ["did", "is doing", "were doing"], "he was + -ing."],
    ["We ___ dinner at eight.", "were having", ["had", "are having", "was having"], "we were + -ing."],
    ["It ___ when I woke up.", "was raining", ["rained", "is raining", "were raining"], "it was + -ing."],
    ["I ___ to the radio when the lights went out.", "was listening", ["listened", "am listening", "were listening"], "průběhový děj."],
    ["She ___ in the garden when we arrived.", "was working", ["worked", "is working", "were working"], "she was + -ing."],
    ["The children ___ when we came in.", "were sleeping", ["slept", "are sleeping", "was sleeping"], "children were + -ing."],
    ["He ___ when I called him.", "was driving", ["drove", "is driving", "were driving"], "he was + -ing."],
    ["We ___ for the bus when it started to rain.", "were waiting", ["waited", "are waiting", "was waiting"], "we were + -ing."],
    ["My mum ___ when I got home.", "was cooking", ["cooked", "is cooking", "were cooking"], "mum was + -ing."],
    ["I ___ a book when the doorbell rang.", "was reading", ["read", "am reading", "were reading"], "průběhový děj."],
    ["They ___ when the film started.", "were talking", ["talked", "are talking", "was talking"], "they were + -ing."],
    ["He ___ his bike when he fell.", "was riding", ["rode", "is riding", "were riding"], "he was + -ing."],
    ["We ___ at the beach when it began to rain.", "were sitting", ["sat", "are sitting", "was sitting"], "we were + -ing."],
    ["She ___ when the postman came.", "was sleeping", ["slept", "is sleeping", "were sleeping"], "she was + -ing."],
    ["I ___ my room when my friend called.", "was cleaning", ["cleaned", "am cleaning", "were cleaning"], "průběhový děj."],
    ["The dog ___ when we opened the gate.", "was barking", ["barked", "is barking", "were barking"], "dog was + -ing."],
    ["They ___ tennis at 3 p.m. yesterday.", "were playing", ["played", "are playing", "was playing"], "they were + -ing."],
  ]);

B["aj-7-modal-verbs"] = () =>
  gapRows([
    ["___ you help me, please? (zdvořilá žádost)", "Could", ["Must", "Should", "Need"], "could = mohl bys."],
    ["You ___ not smoke here. (zákaz)", "must", ["can", "may", "should"], "must not = nesmět."],
    ["I ___ swim when I was five. (dovednost v minulosti)", "could", ["can", "may", "must"], "could = mohl jsem."],
    ["___ I open the window? (žádost o svolení)", "May", ["Must", "Should", "Need"], "may = smím."],
    ["She ___ speak three languages.", "can", ["may", "must", "should"], "can = umí."],
    ["You ___ visit a doctor. (rada)", "should", ["must", "can", "may"], "should = měl bys."],
    ["I ___ not come yesterday. (nebyl jsem schopen)", "could", ["can", "may", "should"], "could not = nemohl."],
    ["___ you swim? (umíš)", "Can", ["May", "Must", "Should"], "can = umět."],
    ["He ___ be at home, I'm not sure. (možnost)", "may", ["must", "should", "can"], "may = může být."],
    ["You ___ take my bike. (dovolení)", "can", ["must", "should", "need"], "can = můžeš."],
    ["We ___ hurry or we'll be late. (nutnost)", "must", ["may", "should", "can"], "must = muset."],
    ["___ I ask you a question?", "May", ["Must", "Should", "Need"], "may = smím."],
    ["You ___ not touch this. (zákaz)", "must", ["may", "can", "should"], "must not = nesmět."],
    ["I ___ play the piano when I was young.", "could", ["can", "may", "must"], "could = minulost."],
    ["She ___ not come to the party. (nedostala svolení)", "could", ["can", "must", "should"], "could not = nesměla."],
    ["You ___ be tired after such a trip. (pravděpodobnost)", "must", ["may", "should", "can"], "must = určitě."],
    ["___ you speak louder, please?", "Could", ["Must", "Should", "Need"], "could = mohl bys."],
    ["They ___ come later. (možnost)", "may", ["must", "should", "need"], "may = možná."],
    ["I ___ not find my keys. (nedokázal jsem)", "could", ["can", "may", "should"], "could not = nedokázal."],
    ["You ___ not eat so much sugar. (rada)", "should", ["must", "can", "may"], "should not = neměl bys."],
  ]);

B["aj-7-future-will-going-to"] = () =>
  gapRows([
    ["I think it ___ rain. (předpověď)", "will", ["going to", "is", "are"], "will = předpověď."],
    ["I ___ visit my grandma next week. (plán)", "am going to", ["will", "is going to", "going to"], "plán: be going to."],
    ["She ___ call you tomorrow. (slib)", "will", ["is going to", "are going to", "going"], "slib: will."],
    ["They ___ move to a new house. (plán)", "are going to", ["will", "is going to", "going"], "plán: be going to."],
    ["___ you help me? (nabídka)", "Will", ["Are", "Do", "Going"], "nabídka: will you."],
    ["We ___ have a party on Saturday. (plán)", "are going to", ["will", "is going to", "going"], "plán: be going to."],
    ["I ___ be 12 next year.", "will", ["am going to", "is going to", "going to"], "budoucnost: will."],
    ["Watch out! You ___ fall!", "are going to", ["will", "is going to", "going to"], "bezprostřední hrozba."],
    ["I promise I ___ be there.", "will", ["am going to", "is going to", "going"], "slib: will."],
    ["He ___ study medicine. (rozhodnutí)", "is going to", ["will", "are going to", "going"], "plán: be going to."],
    ["Maybe she ___ come later.", "will", ["is going to", "are going to", "going"], "možnost: will."],
    ["We ___ not be late. (slib)", "will", ["are going to", "is going to", "going"], "slib: will not."],
    ["They ___ not come. (předpověď)", "will", ["are going to", "is going", "going"], "předpověď: will not."],
    ["I ___ do it now. (rozhodnutí při řeči)", "will", ["am going to", "is going to", "going"], "rozhodnutí: will."],
    ["The train ___ arrive at nine.", "will", ["is going to", "are going to", "going"], "jízdní řád: will."],
    ["My parents ___ buy a new car. (plán)", "are going to", ["will", "is going to", "going"], "plán: be going to."],
    ["It ___ snow tomorrow. (předpověď)", "will", ["is going to", "are going to", "going"], "předpověď: will."],
    ["She ___ be a teacher. (plán)", "is going to", ["will", "are going to", "going"], "plán: be going to."],
    ["I ___ help you with that. (nabídka)", "will", ["am going to", "is going to", "going"], "nabídka: will."],
    ["We ___ meet at six. (dohoda)", "are going to", ["will", "is going to", "going"], "dohoda: be going to."],
  ]);

module.exports = B;
