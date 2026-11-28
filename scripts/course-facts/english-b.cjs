// Angličtina: gramatické kurzy 2.–9. třídy a přehledy.
// Každá banka vrací pole řádků [zadání, správně, [3 špatné], obtížnost, vysvětlení].
"use strict";

const rows = (list) => list;

// doplňování do věty: [věta s mezerou, správně, špatné…, vysvětlení]
const gap = (sentence, correct, wrongs, expl, level = 1) => [
  `Doplň: ${sentence.replace(/___/g, "...")}`,
  correct,
  wrongs,
  level,
  expl || `Správně je „${correct}“.`,
];

// výběr z možností: [otázka, správně, špatné…, vysvětlení]
const pick = (question, correct, wrongs, expl, level = 1) => [
  String(question).replace(/___/g, "..."),
  correct,
  wrongs,
  level,
  expl || `Správně je „${correct}“.`,
];

// stupně obtížnosti cyklicky 1–5
const lv = (list) => list.map((r, i) => (r[3] ? r : [r[0], r[1], r[2], 1 + (i % 5), r[4]]));

const B = {};

// ---------- 2.–3. třída ----------
B["aj-2-this-is"] = () =>
  rows(
    lv([
      pick("Co znamená „This is a pen.“?", "To je pero.", ["To je tužka.", "To je kniha.", "To je stůl."], "This is = to je."),
      pick("Co znamená „This is a book.“?", "To je kniha.", ["To je pero.", "To je sešit.", "To je taška."], "This is = to je."),
      pick("Jak anglicky řekneme „To je pes.“?", "This is a dog.", ["This is a cat.", "This is a pen.", "This is a book."], "This is a dog."),
      pick("Jak anglicky řekneme „To je kočka.“?", "This is a cat.", ["This is a dog.", "This is a bag.", "This is a pen."], "This is a cat."),
      pick("Co znamená „This is my bag.“?", "To je moje taška.", ["To je tvoje taška.", "To je moje kniha.", "To je moje pero."], "my = moje."),
      pick("Co znamená „This is my school.“?", "To je moje škola.", ["To je moje taška.", "To je tvoje škola.", "To je naše škola."], "my = moje."),
      pick("Jak anglicky řekneme „To je moje kniha.“?", "This is my book.", ["This is your book.", "This is my bag.", "This is my pen."], "my book = moje kniha."),
      pick("Které slovo znamená „pero“?", "pen", ["book", "bag", "desk"], "pen = pero."),
      pick("Které slovo znamená „kniha“?", "book", ["pen", "bag", "cat"], "book = kniha."),
      pick("Které slovo znamená „taška“?", "bag", ["book", "pen", "dog"], "bag = taška."),
      pick("Které slovo znamená „stůl“?", "desk", ["cat", "pen", "book"], "desk = stůl."),
      pick("Které slovo znamená „pes“?", "dog", ["cat", "pen", "bag"], "dog = pes."),
      pick("Které slovo znamená „kočka“?", "cat", ["dog", "book", "desk"], "cat = kočka."),
      pick("Jak anglicky řekneme „To je stůl.“?", "This is a desk.", ["This is a dog.", "This is a bag.", "This is a cat."], "desk = stůl."),
      pick("Co znamená „This is a schoolbag.“?", "To je školní taška.", ["To je školní kniha.", "To je školní pero.", "To je školní stůl."], "schoolbag = školní taška."),
      pick("Jak anglicky řekneme „To je moje pero.“?", "This is my pen.", ["This is your pen.", "This is my book.", "This is my cat."], "my pen = moje pero."),
      pick("Co znamená „This is your desk.“?", "To je tvůj stůl.", ["To je můj stůl.", "To je tvoje kniha.", "To je tvůj pes."], "your = tvůj."),
      pick("Jak anglicky řekneme „To je tvoje taška.“?", "This is your bag.", ["This is my bag.", "This is your book.", "This is your desk."], "your bag = tvoje taška."),
      pick("Jak anglicky řekneme „To je moje kočka.“?", "This is my cat.", ["This is your cat.", "This is my dog.", "This is my school."], "my cat = moje kočka."),
      pick("Které slovo znamená „škola“?", "school", ["desk", "bag", "pen"], "school = škola."),
    ])
  );

B["aj-3-pronouns-be"] = () =>
  rows(
    lv([
      gap("I ___ a student.", "am", ["is", "are", "be"], "I am."),
      gap("You ___ my friend.", "are", ["am", "is", "be"], "you are."),
      gap("He ___ a boy.", "is", ["am", "are", "be"], "he is."),
      gap("She ___ a girl.", "is", ["am", "are", "be"], "she is."),
      gap("It ___ a cat.", "is", ["am", "are", "be"], "it is."),
      gap("We ___ at school.", "are", ["am", "is", "be"], "we are."),
      gap("They ___ my friends.", "are", ["am", "is", "be"], "they are."),
      gap("I ___ happy.", "am", ["is", "are", "be"], "I am."),
      gap("She ___ my sister.", "is", ["am", "are", "be"], "she is."),
      gap("They ___ at home.", "are", ["am", "is", "be"], "they are."),
      pick("Co znamená „I am a student.“?", "Jsem student.", ["Jsi student.", "Je student.", "Jsme studenti."], "I am = jsem."),
      pick("Co znamená „She is my sister.“?", "Ona je moje sestra.", ["On je můj bratr.", "Ona je moje matka.", "Ona není moje sestra."], "she = ona."),
      pick("Co znamená „We are at school.“?", "Jsme ve škole.", ["Jsi ve škole.", "Jsou ve škole.", "Nejsme ve škole."], "we = my."),
      pick("Jak anglicky řekneme „On je můj bratr.“?", "He is my brother.", ["She is my sister.", "He is my father.", "He is not my brother."], "he = on."),
      pick("Jak anglicky řekneme „Jsem učitel.“?", "I am a teacher.", ["You are a teacher.", "He is a teacher.", "I am not a teacher."], "I am = jsem."),
      pick("Které zájmeno znamená „my“?", "we", ["they", "you", "she"], "we = my."),
      pick("Které zájmeno znamená „oni“?", "they", ["we", "you", "he"], "they = oni."),
      pick("Které zájmeno znamená „ona“?", "she", ["he", "it", "they"], "she = ona."),
      pick("Které zájmeno znamená „to“ (věc)?", "it", ["he", "she", "they"], "it = to."),
      pick("Jak anglicky řekneme „Jsme přátelé.“?", "We are friends.", ["They are friends.", "We are not friends.", "You are friends."], "we are = jsme."),
      gap("My parents ___ at work.", "are", ["am", "is", "be"], "parents = they → are."),
      gap("The cat ___ black.", "is", ["am", "are", "be"], "the cat = it → is."),
      gap("My brother and I ___ students.", "are", ["am", "is", "be"], "my brother and I = we → are."),
      gap("Tom ___ my friend.", "is", ["am", "are", "be"], "Tom = he → is."),
      pick("Jak anglicky řekneme „Nejsem unavený.“?", "I am not tired.", ["I am tired.", "She is not tired.", "They are not tired."], "I am not = nejsem."),
      pick("Jak anglicky řekneme „Jsi můj kamarád.“?", "You are my friend.", ["I am my friend.", "He is my friend.", "You are not my friend."], "you are = jsi."),
      pick("Které zájmeno znamená „já“?", "I", ["you", "he", "we"], "I = já."),
      pick("Které zájmeno znamená „vy“?", "you", ["we", "they", "I"], "you = ty/vy."),
    ])
  );

B["aj-3-whats-this"] = () =>
  rows(
    lv([
      pick("Co znamená otázka „What's this?“?", "Co je to?", ["Kdo je to?", "Kde je to?", "Jak se máš?"], "What's this? = Co je to?"),
      pick("Jak anglicky řekneme „Co je to?“?", "What's this?", ["Who's this?", "Where's this?", "How are you?"], "What = co."),
      pick("Jak odpovíš na „What's this?“ u knihy?", "It's a book.", ["It's a pen.", "It's a cat.", "It's a desk."], "It's a book."),
      pick("Jak odpovíš na „What's this?“ u pera?", "It's a pen.", ["It's a book.", "It's a bag.", "It's a dog."], "It's a pen."),
      pick("Které slovo znamená „okno“?", "window", ["door", "desk", "chair"], "window = okno."),
      pick("Které slovo znamená „dveře“?", "door", ["window", "chair", "desk"], "door = dveře."),
      pick("Které slovo znamená „židle“?", "chair", ["door", "bag", "pen"], "chair = židle."),
      pick("Které slovo znamená „tabule“?", "board", ["door", "book", "chair"], "board = tabule."),
      pick("Co znamená „It's a chair.“?", "Je to židle.", ["Je to stůl.", "Je to taška.", "Je to pero."], "chair = židle."),
      pick("Co znamená „It's a door.“?", "Jsou to dveře.", ["Je to okno.", "Je to tabule.", "Je to stůl."], "door = dveře."),
      pick("Jak anglicky řekneme „Je to okno.“?", "It's a window.", ["It's a door.", "It's a desk.", "It's a chair."], "window = okno."),
      pick("Jak anglicky řekneme „Je to tabule.“?", "It's a board.", ["It's a door.", "It's a book.", "It's a window."], "board = tabule."),
      pick("Co znamená „What's that?“?", "Co je tamto?", ["Co je toto?", "Kdo je to?", "Kde je to?"], "that = tamto."),
      pick("Která otázka se ptá na věc?", "What's this?", ["Who's this?", "How are you?", "Where are you?"], "What = co."),
      pick("Jak anglicky řekneme „Je to moje židle.“?", "It's my chair.", ["It's your chair.", "It's my desk.", "It's my door."], "my chair = moje židle."),
      pick("Co znamená „It's my book.“?", "Je to moje kniha.", ["Je to tvoje kniha.", "Je to moje pero.", "Je to moje taška."], "my = moje."),
      pick("Které slovo znamená „učitel“?", "teacher", ["student", "doctor", "driver"], "teacher = učitel."),
      pick("Které slovo znamená „student“?", "student", ["teacher", "doctor", "driver"], "student = student."),
      pick("Co znamená „This is a window.“?", "To je okno.", ["To jsou dveře.", "To je tabule.", "To je židle."], "window = okno."),
      pick("Co znamená „It's a pen.“?", "Je to pero.", ["Je to tužka.", "Je to pravítko.", "Je to kniha."], "pen = pero."),
    ])
  );

// ---------- 4. třída ----------
B["aj-4-present-simple"] = () =>
  rows(
    lv([
      gap("I ___ football every day.", "play", ["plays", "playing", "played"], "I + play."),
      gap("You ___ in Brno.", "live", ["lives", "living", "lived"], "you + live."),
      gap("We ___ to school.", "go", ["goes", "going", "went"], "we + go."),
      gap("They ___ English.", "study", ["studies", "studying", "studied"], "they + study."),
      gap("He ___ football.", "plays", ["play", "playing", "played"], "he + -s."),
      gap("She ___ in Prague.", "lives", ["live", "living", "lived"], "she + -s."),
      gap("It ___ in the garden.", "runs", ["run", "running", "ran"], "it + -s."),
      gap("My brother ___ to school.", "goes", ["go", "going", "went"], "go → goes."),
      gap("My sister ___ English.", "studies", ["study", "studying", "studied"], "study → studies."),
      gap("Tom ___ TV every evening.", "watches", ["watch", "watching", "watched"], "watch → watches."),
      pick("Kdy používáme v přítomném čase -s?", "u 3. osoby jednotného čísla", ["u 1. osoby", "u všech osob", "u množného čísla"], "he, she, it + -s."),
      pick("Co znamená „She works in a hospital.“?", "Pracuje v nemocnici.", ["Pracuji v nemocnici.", "Pracují v nemocnici.", "Nepracuje v nemocnici."], "she works = ona pracuje."),
      pick("Jak anglicky řekneme „Hraji tenis.“?", "I play tennis.", ["I plays tennis.", "I playing tennis.", "I played tennis."], "I + play."),
      pick("Jak anglicky řekneme „On hraje tenis.“?", "He plays tennis.", ["He play tennis.", "He playing tennis.", "He played tennis."], "he plays."),
      pick("Který tvar je správně u slovesa watch?", "She watches TV.", ["She watch TV.", "She watching TV.", "She watche TV."], "watch → watches."),
      pick("Který tvar je správně u slovesa go?", "He goes to school.", ["He go to school.", "He going to school.", "He goes school."], "go → goes."),
      pick("Co znamená „They live in London.“?", "Žijí v Londýně.", ["Žiji v Londýně.", "Žije v Londýně.", "Nežijí v Londýně."], "they live = oni žijí."),
      pick("Jak anglicky řekneme „Moje sestra studuje angličtinu.“?", "My sister studies English.", ["My sister study English.", "My sister studying English.", "My sister studied English."], "study → studies."),
      pick("Které slovo patří do věty „We ___ English.“?", "study", ["studies", "studying", "studied"], "we + study."),
      pick("Co znamená „He runs every morning.“?", "Běhá každé ráno.", ["Běhám každé ráno.", "Běhají každé ráno.", "Neběhá každé ráno."], "he runs = on běhá."),
      pick("Který tvar je správně u slovesa study?", "She studies maths.", ["She study maths.", "She studying maths.", "She studyies maths."], "study → studies."),
    ])
  );

B["aj-4-this-that"] = () =>
  rows(
    lv([
      pick("Co znamená „this“?", "toto (blízko)", ["tamto (daleko)", "ono", "tam"], "this = blízko."),
      pick("Co znamená „that“?", "tamto (daleko)", ["toto (blízko)", "ono", "tady"], "that = daleko."),
      pick("Co znamená „these“?", "tato (množné číslo, blízko)", ["tamta (množné číslo)", "toto", "tamto"], "these = tato."),
      pick("Co znamená „those“?", "tamta (množné číslo)", ["tato (množné číslo)", "toto", "ono"], "those = tamta."),
      gap("___ is my book. (blízko)", "This", ["That", "These", "Those"], "this = blízko."),
      gap("___ is your bag. (daleko)", "That", ["This", "These", "Those"], "that = daleko."),
      gap("___ are my pens. (blízko)", "These", ["This", "That", "Those"], "these = množné číslo blízko."),
      gap("___ are your books. (daleko)", "Those", ["This", "That", "These"], "those = množné číslo daleko."),
      pick("Jak anglicky řekneme „Toto je moje pero.“?", "This is my pen.", ["That is my pen.", "These are my pens.", "Those are my pens."], "this = blízko."),
      pick("Jak anglicky řekneme „Tamta jsou tvoje knihy.“?", "Those are your books.", ["These are your books.", "That is your book.", "This is your book."], "those = tamta."),
      pick("Které slovo je množné číslo od „this“?", "these", ["those", "that", "them"], "this → these."),
      pick("Které slovo je množné číslo od „that“?", "those", ["these", "this", "them"], "that → those."),
      pick("Co znamená „These are my friends.“?", "Toto jsou moji přátelé.", ["Tamto jsou moji přátelé.", "To je můj přítel.", "Kdo jsou tvoji přátelé?"], "these = tito."),
      pick("Co znamená „That is my school.“?", "Tamto je moje škola.", ["Toto je moje škola.", "Tamta je moje škola.", "Kde je moje škola?"], "that = tamto."),
      pick("Která věta správně používá these?", "These are my books.", ["These is my books.", "This are my books.", "Those is my books."], "these + are."),
      pick("Která věta správně používá this?", "This is my book.", ["This are my book.", "These is my book.", "Those is my book."], "this + is."),
      pick("Jak anglicky řekneme „Tamta je moje taška.“?", "That is my bag.", ["This is my bag.", "Those are my bags.", "These are my bags."], "that + is."),
      pick("Jak anglicky řekneme „Tato jsou moje jablka.“?", "These are my apples.", ["Those are my apples.", "This is my apple.", "That is my apple."], "these + are."),
      pick("Co znamená „Those are my shoes.“?", "Tamta jsou moje boty.", ["Tato jsou moje boty.", "To jsou tvoje boty.", "Kde jsou moje boty?"], "those = tamta."),
      pick("Které slovo znamená „tamta“ (množné číslo)?", "those", ["these", "that", "this"], "those = tamta."),
      pick("Která otázka správně používá these?", "Are these your books?", ["Is these your books?", "Are this your books?", "Is this your books?"], "these + are."),
    ])
  );

module.exports = B;
