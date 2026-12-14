// Doplňky pro francouzstina-6-9: tři kurzy, kterým chybělo 6 otázek.
// Kmenové soubory jsou plné překladových šablon, nové otázky jsou proto
// hlavně gramatika v kontextu a reálie frankofonního světa.
module.exports = { extra: {
  // ---------------- Slovíčka: rodina, škola, jídlo ----------------
  "fr-slovicka-kazdy-den": [
    [4,"Jak se ve Francii běžně nazývá polední jídlo, oběd?","le déjeuner",["le dîner","le goûter","le petit déjeuner"],"Le déjeuner ve Francii běžně označuje oběd. V jiných frankofonních zemích se polednímu jídlu může říkat také le dîner."],
    [4,"Jak se ve Francii běžně říká snídani, prvnímu jídlu ráno?","le petit déjeuner",["le déjeuner","le dîner","le repas"],"Ve Francii se ráno podává le petit déjeuner a v poledne le déjeuner. V jiných zemích se názvy mohou lišit."],
    [5,"Jak francouzsky označíš babičku, tedy maminku jednoho z rodičů?","la grand-mère",["la tante","la sœur","la mère"],"La grand-mère je matka jednoho z rodičů, tedy babička. La mère je matka a la tante teta."],
    [5, "Jak se francouzsky řekne „čtvrtek“?", "jeudi", ["mardi", "vendredi", "mercredi"], "Jeudi = čtvrtek."],
    [5, "Co znamená „le poisson“?", "ryba", ["maso", "pták", "sýr"], "Le poisson = ryba."],
    [1,"Jak se francouzsky řekne „voda“?","l'eau",["le pain","le lait","la viande"],"Eau znamená „voda“. Slovo je ženského rodu a začíná samohláskou, takže se určitý člen la zkrátí na l’: l’eau."],
    [1, "Jak se francouzsky řekne „den“?", "le jour", ["la nuit", "le mois", "la semaine"], "Le jour = den."],
    [2, "Jak se francouzsky řekne „mléko“?", "le lait", ["le jus", "le thé", "le vin"], "Le lait = mléko."],
    [3, "Jak se francouzsky řekne „vejce“?", "l'œuf", ["le beurre", "le sucre", "le sel"], "L'œuf = vejce."],
    [5, "Jak se francouzsky řekne „vnučka“?", "la petite-fille", ["la petite-fille de", "le petit-fils", "la belle-fille"], "Petite-fille = vnučka, petit-fils = vnuk."],
    [5,"Který z těchto druhů francouzského pečiva se připravuje z kynutého lístkového těsta?","le croissant",["la baguette","le pain de mie","la brioche"],"Croissant se dělá z kynutého těsta překládaného s tukem. Při pečení se tak tvoří charakteristické vrstvy."],
  ],

  // ---------------- Gramatika: členy, être a avoir ----------------
  "fr-gramatika-zaklady": [
    [1,"Doplň neurčitý člen v jednotném čísle před „amie“ (kamarádka).","une",["le","la","des"],"Amie je ženského rodu. S neurčitým členem se řekne une amie, s určitým l’amie."],
    [5, "Jak se řekne „Máme psa.“?", "Nous avons un chien.", ["Nous avons un chat.", "Nous avez un chien.", "Nous ont un chien."], "Nous avons = máme."],
    [5,"Jak se řekne „malá“ v ženském rodě jednotného čísla od přídavného jména „petit“?","malá: petite",["malá: petitee","malá: petit","malá: petites"],"K tvaru petit připojíme v ženském rodě jednotného čísla -e: petite. Tvar petites patří do množného čísla."],
    [1, "Který člen se používá u „école“?", "l'", ["le", "la", "un"], "École začíná samohláskou, proto l'école."],
    [2, "Jaký rod má slovo „livre“ (kniha)?", "mužský", ["ženský", "střední", "množný"], "Le livre, mužský rod."],
    [4,"Jak napíšeš „Nemám čas“ s úplným záporem a vazbou avoir le temps?","Je n'ai pas le temps.",["Je ne suis pas le temps.","J’ai le temps.","Je n’as pas le temps."],"Ve vazbě avoir le temps se tvar ai v úplném záporu obklopí slovy ne a pas. Před samohláskou se ne zkrátí na n’ a určitý člen le zůstává: Je n’ai pas le temps."],
    [5, "Který tvar je správně pro „oni mají“?", "ils ont", ["ils sont", "ils aient", "ils avez"], "Avoir: ils ont."],
    [5, "Jak se řekne „Mluvíš francouzsky?“ (neformálně)", "Tu parles français ?", ["Tu parle français ?", "Vous parles français ?", "Tu parlez français ?"], "Tu parles, koncovka -es."],
    [5, "Co znamená „C'est mon frère.“?", "To je můj bratr.", ["To je moje sestra.", "To je jejich bratr.", "To je tvůj bratr."], "Mon = můj."],
  ],

  // ---------------- Slovesa a časy ----------------
  "fr-slovesa-casy": [
    [1, "Jak se francouzsky řekne „pít“?", "boire", ["manger", "lire", "dire"], "Boire = pít."],
    [2, "Jak se řekne „vidíš“?", "tu vois", ["tu voit", "tu voyez", "tu voir"], "Voir: tu vois."],
    [2,"Jakou koncovku mají pro „je“ v přítomném čase oznamovacím pravidelná slovesa na -er?","-e",["-s","-es","-ent"],"Například sloveso parler má tvar je parle. Koncovka je -e."],
    [1, "Jak se francouzsky řekne „jíst“?", "manger", ["boire", "dormir", "parler"], "Manger = jíst."],
    [1, "Jak se francouzsky řekne „jít“?", "aller", ["venir", "faire", "dire"], "Aller = jít."],
    [1, "Jak se francouzsky řekne „číst“?", "lire", ["dire", "boire", "écrire"], "Lire = číst."],
    [2, "Jak se řekne „mluvíš“?", "tu parles", ["tu parle", "tu parlez", "tu parlons"], "Koncovka -es u 2. os. j. č."],
    [4, "Doplň passé composé: Elle … (arriver) hier soir.", "est arrivée", ["a arrivé", "est arrivé", "a arrivée"], "U être se příčestí shoduje s podmětem, elle → arrivée."],
    [5,"Který tvar slovesa aller v passé composé použijí dva chlapci, když o sobě řeknou „šli jsme“?","nous sommes allés",["nous avons allé","nous sommes allé","nous avons allés"],"K zájmenu nous patří tvar sommes. Příčestí má pro dva chlapce podobu allés: nous sommes allés."],
    [5, "Co znamená „Ils vont partir demain.“?", "Zítra odejdou.", ["Včera odešli.", "Zítra přišli.", "Odešli by zítra."], "Futur proche: aller + infinitiv."],
  ],
} };
