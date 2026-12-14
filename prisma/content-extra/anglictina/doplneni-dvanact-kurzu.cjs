// Doplňky pro anglictina: dvanáct kurzů, které měly na některé obtížnosti
// 8–11 otázek. Kmenové soubory jsou plné překladových šablon, nové otázky
// jsou proto hlavně věty, dialogy a gramatika v kontextu.
module.exports = { extra: {
  // ---------------- Barvy a čísla ----------------
  "aj-colours-numbers": [
    [1, "Které číslo následuje po nine?", "ten", ["eleven", "eight", "twelve"], "Nine, ten, eleven."],
    [3, "Které číslo je mezi eleven a thirteen?", "twelve", ["ten", "fourteen", "twenty"], "Eleven, twelve, thirteen."],
    [4, "Které číslo je thirty?", "30", ["13", "3", "300"], "Thirty = 30, thirteen = 13."],
    [4, "Kolik je ten minus three?", "seven", ["six", "eight", "thirteen"], "10 − 3 = 7, seven."],
    [5,"Jak se anglicky řekne „první“?","first",["second","third","fifth"],"První se anglicky řekne „first“. „Fifth“ znamená pátý."],
    [5, "Co znamená „dark blue“?", "tmavě modrá", ["světle modrá", "tmavě zelená", "bledě růžová"], "Dark = tmavý, light = světlý."],
  ],

  // ---------------- Rodina ----------------
  "aj-family": [
    [1, "Kdo je „dad“?", "tatínek", ["maminka", "dědeček", "strýc"], "Dad je neformálně tatínek."],
    [3, "Jak se anglicky řekne „dvojčata“?", "twins", ["cousins", "parents", "children"], "Twins = dvojčata."],
    [4, "Co znamená „My aunt is my mother's sister.“?", "Moje teta je sestra mé matky.", ["Moje sestra je teta mé matky.", "Moje matka je sestra mé tety.", "Moje teta je matka mé sestry."], "Aunt = teta, matčina sestra."],
    [4, "Co znamená „stepmother“?", "nevlastní matka", ["babička", "kmotra", "tchyně"], "Step- znamená nevlastní."],
    [5, "Doplň: My father's father is my ...", "grandfather", ["grandmother", "uncle", "nephew"], "Otcův otec = dědeček."],
    [5, "Doplň: My sister's daughter is my ...", "niece", ["nephew", "cousin", "aunt"], "Dcera sestry = neteř."],
    [5, "Která věta správně znamená „Mám dva bratry.“?", "I have two brothers.", ["I have two brother.", "I has two brothers.", "I am two brothers."], "Množné číslo brothers."],
  ],

  // ---------------- Zvířata ----------------
  "aj-animals": [
    [1, "Jak se anglicky řekne „koza“?", "goat", ["sheep", "cow", "horse"], "Goat = koza, sheep = ovce."],
    [3, "Které zvíře říká „meow“?", "cat", ["dog", "cow", "duck"], "Kočka mňouká – meow."],
    [4,"Jaký je obvyklý množný tvar ve větě „There are three … in the pond“, když jde o tři ryby stejného druhu?","fish",["fishs","fishies","fishen"],"Pro několik jednotlivých ryb používáme běžně fish: one fish, three fish. Fishes se objevuje hlavně při rozlišování druhů."],
    [4, "Jak se anglicky řekne „velbloud“?", "camel", ["horse", "donkey", "goat"], "Camel = velbloud."],
    [5, "Jak se anglicky řekne „žirafa“?", "giraffe", ["zebra", "lion", "elephant"], "Giraffe = žirafa."],
    [5, "Jaké je množné číslo slova „fox“?", "foxes", ["foxs", "foxen", "fox"], "Po -x přidáváme -es."],
    [5, "Co znamená „penguin“?", "tučňák", ["papoušek", "delfín", "velryba"], "Penguin = tučňák."],
  ],

  // ---------------- Jídlo a pití ----------------
  "aj-food-drinks": [
    [1, "Jak se anglicky řekne „banán“?", "banana", ["apple", "orange", "potato"], "Banana = banán."],
    [3, "Jak se anglicky řekne „máslo“?", "butter", ["cheese", "milk", "bread"], "Butter = máslo."],
    [4, "Jak se anglicky řekne „jogurt“?", "yoghurt", ["juice", "soup", "sugar"], "Yoghurt = jogurt."],
    [4, "Jak se anglicky řekne „cukr“?", "sugar", ["salt", "honey", "butter"], "Sugar = cukr, salt = sůl."],
    [5, "Doplň: I ... hungry.", "am", ["is", "are", "have"], "I am hungry."],
    [5, "Která věta správně znamená „Nemám rád ryby.“?", "I don't like fish.", ["I not like fish.", "I doesn't like fish.", "I no like fish."], "Zápor: don't + infinitiv."],
    [5, "Jak se anglicky řekne „snídaně“?", "breakfast", ["lunch", "dinner", "snack"], "Breakfast = snídaně."],
  ],

  // ---------------- Dny, měsíce, čas ----------------
  "aj-days-months-time": [
    [1, "Jak se anglicky řekne „neděle“?", "Sunday", ["Saturday", "Monday", "Friday"], "Sunday = neděle."],
    [3, "Jak se anglicky řekne „čtvrtek“?", "Thursday", ["Tuesday", "Wednesday", "Friday"], "Thursday = čtvrtek."],
    [4, "Jak se anglicky řekne „srpen“?", "August", ["April", "October", "June"], "August = srpen."],
    [4, "What time is it? 9:45", "It's quarter to ten.", ["It's quarter past nine.", "It's half past nine.", "It's quarter to nine."], "Čtvrt hodiny před desátou."],
    [5, "Jak se anglicky řekne „prosinec“?", "December", ["November", "January", "September"], "December = prosinec."],
    [5, "What time is it? 5:10", "It's ten past five.", ["It's ten to five.", "It's half past five.", "It's five past ten."], "Deset minut po páté."],
    [5, "Jak se anglicky řekne „únor“?", "February", ["January", "March", "April"], "February = únor."],
  ],

  // ---------------- Pozdravy ----------------
  "aj-hello-greetings": [
    [1, "Co znamená „Hi“?", "ahoj", ["na shledanou", "dobrou noc", "promiňte"], "Hi je neformální pozdrav."],
    [1, "Co znamená „Goodbye“?", "na shledanou", ["ahoj při setkání", "dobré ráno", "děkuji"], "Goodbye = na shledanou."],
    [3, "Co znamená „How are you?“?", "Jak se máš?", ["Jak se jmenuješ?", "Odkud jsi?", "Kolik ti je?"], "Otázka na stav, ne na jméno."],
    [4, "Co znamená „Good afternoon“?", "dobrý den (odpoledne)", ["dobrou noc", "dobré ráno", "dobrý večer"], "Afternoon = odpoledne."],
    [4, "Co znamená „I'm fine, thank you.“?", "Mám se dobře, děkuji.", ["Jsem unavený.", "Je mi špatně.", "Mám hlad, děkuji."], "Fine = dobře."],
    [5, "Doplň: My name ... Petr.", "is", ["am", "are", "be"], "My name is…"],
    [5, "Jak se zeptáš, odkud někdo je?", "Where are you from?", ["Who are you from?", "What are you from?", "How are you from?"], "Where…from = odkud."],
    [5, "Co znamená „Have a nice day!“?", "Hezký den!", ["Dobrou noc!", "Uvidíme se zítra!", "Šťastnou cestu!"], "Have a nice day = hezký den."],
  ],

  // ---------------- Škola ----------------
  "aj-school": [
    [1, "Jak se anglicky řekne „učitel“?", "teacher", ["pupil", "student", "doctor"], "Teacher = učitel."],
    [2, "Jak se anglicky řekne „sešit“?", "notebook", ["book", "board", "bag"], "Notebook = sešit, book = kniha."],
    [3, "Jak se anglicky řekne „pravítko“?", "ruler", ["rubber", "pencil", "scissors"], "Ruler = pravítko."],
    [4, "Jak se anglicky řekne „guma“?", "rubber", ["ruler", "pencil case", "pen"], "Rubber = guma (britská angličtina)."],
    [4, "Doplň: There ... two books on the desk.", "are", ["is", "am", "be"], "Množné číslo → there are."],
    [5, "Co znamená „Open your books, please.“?", "Otevřete si knihy, prosím.", ["Zavřete si knihy, prosím.", "Vezměte si sešity.", "Pište do knih."], "Open = otevřít."],
    [5, "Jak se anglicky řekne „rozvrh hodin“?", "timetable", ["homework", "break", "lesson"], "Timetable = rozvrh."],
    [5, "Doplň: ... is my schoolbag.", "This", ["These", "Those", "They"], "Jednotné číslo → this."],
  ],

  // ---------------- Tělo a oblečení ----------------
  "aj-body-clothes": [
    [1, "Jak se anglicky řekne „nos“?", "nose", ["mouth", "ear", "neck"], "Nose = nos."],
    [3, "Jak se anglicky řekne „uši“?", "ears", ["eyes", "hands", "feet"], "Množné číslo ears."],
    [4,"Na hlavě máš sportovní čepici s kšiltem. Které anglické spojení ji označuje?","baseball cap",["woollen scarf","sun hat","leather belt"],"Baseball cap je konkrétní označení pro kšiltovku. Hat je obecnější název pro pokrývku hlavy."],
    [4, "Jak se anglicky řekne „krk“?", "neck", ["shoulder", "chest", "knee"], "Neck = krk."],
    [5, "Jak se anglicky řekne „prsty na nohou“?", "toes", ["fingers", "feet", "heels"], "Fingers = na rukou, toes = na nohou."],
    [5,"Doplň přítomný čas průběhový: „Look! She … a red dress.“","is wearing",["wear","wears","is wear"],"Právě teď má na sobě červené šaty, proto použijeme is wearing. Wears může označovat obvyklé nošení."],
    [5, "Jak se anglicky řekne „plavky“?", "swimsuit", ["trousers", "socks", "jacket"], "Swimsuit = plavky."],
    [5, "Co znamená „Put on your coat.“?", "Obleč si kabát.", ["Sundej si kabát.", "Umyj si kabát.", "Odlož si kabát."], "Put on = obléct si."],
  ],

  // ---------------- Sloveso to be ----------------
  "aj-verb-to-be": [
    [1, "Doplň: I ... from Prague.", "am", ["is", "are", "be"], "I am."],
    [3, "Jaký je krátký tvar od „I am“?", "I'm", ["Im", "I'am", "Ire"], "I'm = I am."],
    [4, "Doplň: He ... my friend.", "is", ["am", "are", "be"], "He is."],
    [4, "Doplň: We ... at home.", "are", ["is", "am", "be"], "We are."],
    [4, "Jaký je krátký tvar od „they are“?", "they're", ["their", "there", "they re"], "They're = they are."],
    [5, "Doplň zápor: She ... my sister.", "isn't", ["aren't", "amn't", "don't"], "She isn't = she is not."],
    [5, "Doplň otázku: ... he your brother?", "Is", ["Are", "Am", "Do"], "He → is."],
    [5, "Která věta je správně?", "They are from Spain.", ["They is from Spain.", "They am from Spain.", "They be from Spain."], "They are."],
  ],

  // ---------------- Předložky ----------------
  "aj-prepositions": [
    [1,"Co v českém překladu spojení „in the box“ znamená předložka „in“?","v",["na","pod","za"],"„In the box“ je v krabici. Mluvíme o poloze uvnitř."],
    [1,"Co v českém překladu spojení „on the table“ znamená předložka „on“?","na",["v","nad","vedle"],"„On the table“ je na stole. Mluvíme o poloze na jeho povrchu."],
    [3, "Co znamená „under“?", "pod", ["nad", "na", "vedle"], "Under = pod."],
    [4, "Doplň: The pen is ... the bag. (v tašce)", "in", ["on", "under", "at"], "Uvnitř → in."],
    [4, "Co znamená „between“?", "mezi", ["vedle", "naproti", "za"], "Between = mezi dvěma věcmi."],
    [4,"Doplň časový údaj „v pondělí“: „We play tennis … Monday.“","on",["in","at","to"],"Před názvem dne v tomto významu použijeme on. We play tennis on Monday."],
    [5, "Co znamená „behind the house“?", "za domem", ["před domem", "vedle domu", "v domě"], "Behind = za."],
    [5,"Doplň časový údaj „přesně v pět“: „The bus leaves … five o’clock.“","at",["in","on","by"],"Před přesným časem použijeme at. By udává nejzazší termín. The bus leaves at five o’clock."],
    [5, "Doplň: There is a lamp ... the bed. (nad postelí)", "above", ["below", "between", "behind"], "Above = nad."],
  ],

  // ---------------- Have got ----------------
  "aj-have-got": [
    [1, "Co znamená „I have got a dog.“?", "Mám psa.", ["Mám kočku.", "Chci psa.", "Vidím psa."], "Have got = mít."],
    [2,"Jaký je krátký tvar od „I have got“?","I've got",["I'm got","I have","I'd got"],"I have se zkrátí na I’ve. Slovo got zůstane beze změny."],
    [3, "Doplň: My brother ... got a new bike.", "has", ["have", "is", "haves"], "My brother has got."],
    [4, "Doplň: They ... got two children.", "have", ["has", "are", "is"], "They have got."],
    [4, "Doplň zápor: He ... got a bike.", "hasn't", ["haven't", "isn't", "don't"], "He hasn't got."],
    [4, "Doplň otázku: ... you got a pen?", "Have", ["Has", "Are", "Do"], "You have got → Have you got?"],
    [5,"Jak řekneš „Má dlouhé vlasy“, když popisuješ účes jako celek?","She has got long hair.",["She have got long hair.","She has got long hairs.","She is got long hair."],"Jde o vlasy jako celek, proto nepočitatelné hair. Hairs by označovalo jednotlivé vlasy či chlupy."],
    [5, "Co znamená „Have you got any brothers?“?", "Máš nějaké bratry?", ["Máš nějaké sestry?", "Kolik máš bratrů?", "Kdo je tvůj bratr?"], "Any brothers = nějací bratři."],
    [5, "Doplň: My sister ... got blue eyes.", "has", ["have", "is", "are"], "My sister has got."],
    [5, "Která věta je špatně?", "He have got a car.", ["He has got a car.", "He hasn't got a car.", "Has he got a car?"], "He má tvar has."],
  ],

  // ---------------- Can a can't ----------------
  "aj-can-cant": [
    [1, "Co znamená „I can swim.“?", "Umím plavat.", ["Neumím plavat.", "Chci plavat.", "Plavu teď."], "Can = umět, moci."],
    [2, "Jak se řekne „neumím“?", "I can't", ["I don't can", "I not can", "I can't not"], "Can't = cannot."],
    [3, "Doplň: My sister ... play the piano.", "can", ["cans", "can to", "is can"], "Po can následuje infinitiv bez to."],
    [4,"Doplň modální sloveso podle českého významu „Neumí jezdit na kole.“: „He … ride a bike.“","can't",["don't","isn't","doesn't"],"Pro neschopnost tu použijeme záporný tvar can’t. He can't ride a bike."],
    [4,"Doplň modální sloveso podle českého významu „Můžeš mi pomoci?“: „… you help me?“","Can",["Are","Do","Is"],"Žádost o pomoc začínáme slovem Can. Can you help me?"],
    [4, "Co znamená „Can I go out?“?", "Můžu jít ven?", ["Musím jít ven.", "Nechci jít ven.", "Jdu ven."], "Can I…? = můžu…?"],
    [5, "Která věta je správně?", "They can speak English.", ["They cans speak English.", "They can speaks English.", "They can to speak English."], "Po can infinitiv bez to."],
    [5, "Co znamená „I can't hear you.“?", "Neslyším tě.", ["Nevidím tě.", "Nerozumím ti.", "Neznám tě."], "Hear = slyšet."],
    [5, "Doplň: ... she dance?", "Can", ["Does can", "Is", "Has"], "Otázka: Can she dance?"],
    [5,"Která věta je špatně?","She cans swim.",["She can swim.","She can't swim.","Can she swim?"],"Modální can v přítomném čase nepřibírá u she koncovku -s. Správně je She can swim, nikoli She cans swim."],
  ],
} };
