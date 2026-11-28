// Doplňky pro francouzstina-6-9: tři kurzy, kterým chybělo 6 otázek.
// Kmenové soubory jsou plné překladových šablon, nové otázky jsou proto
// hlavně gramatika v kontextu a reálie frankofonního světa.
module.exports = { extra: {
  // ---------------- Slovíčka: rodina, škola, jídlo ----------------
  "fr-slovicka-kazdy-den": [
    [4, "Jak se francouzsky řekne „oběd“?", "le déjeuner", ["le dîner", "le goûter", "le petit déjeuner"], "Déjeuner = oběd, dîner = večeře."],
    [4, "Jak se francouzsky řekne „snídaně“?", "le petit déjeuner", ["le déjeuner", "le dîner", "le repas"], "Petit déjeuner = snídaně."],
    [5, "Jak se francouzsky řekne „babička“?", "la grand-mère", ["la grand-maman", "la mère-grand", "la belle-mère"], "Grand-mère = babička; belle-mère = tchyně."],
    [5, "Jak se francouzsky řekne „čtvrtek“?", "jeudi", ["mardi", "vendredi", "mercredi"], "Jeudi = čtvrtek."],
    [5, "Co znamená „le poisson“?", "ryba", ["maso", "pták", "sýr"], "Le poisson = ryba."],
    [1, "Jak se francouzsky řekne „voda“?", "l'eau", ["le pain", "le lait", "la viande"], "L'eau, ženský rod s apostrofem."],
    [1, "Jak se francouzsky řekne „den“?", "le jour", ["la nuit", "le mois", "la semaine"], "Le jour = den."],
    [2, "Jak se francouzsky řekne „mléko“?", "le lait", ["le jus", "le thé", "le vin"], "Le lait = mléko."],
    [3, "Jak se francouzsky řekne „vejce“?", "l'œuf", ["le beurre", "le sucre", "le sel"], "L'œuf = vejce."],
    [5, "Jak se francouzsky řekne „vnučka“?", "la petite-fille", ["la petite-fille de", "le petit-fils", "la belle-fille"], "Petite-fille = vnučka, petit-fils = vnuk."],
    [5, "Co je typické francouzské pečivo z listového těsta?", "le croissant", ["la baguette", "le pain de mie", "la brioche"], "Croissant = loupavé pečivo."],
  ],

  // ---------------- Gramatika: členy, être a avoir ----------------
  "fr-gramatika-zaklady": [
    [1, "Který člen dáme před „amie“ (kamarádka)?", "une", ["le", "la", "des"], "Amie je ženský rod, proto une amie."],
    [5, "Jak se řekne „Máme psa.“?", "Nous avons un chien.", ["Nous avons un chat.", "Nous avez un chien.", "Nous ont un chien."], "Nous avons = máme."],
    [5, "Jak se tvoří ženský rod přídavného jména „petit“?", "malá: petite", ["malá: petitee", "malá: petit", "malá: petites"], "Přidáním -e: petit → petite."],
    [1, "Který člen se používá u „école“?", "l'", ["le", "la", "un"], "École začíná samohláskou, proto l'école."],
    [2, "Jaký rod má slovo „livre“ (kniha)?", "mužský", ["ženský", "střední", "množný"], "Le livre, mužský rod."],
    [4, "Jak se řekne „Nemám čas.“?", "Je n'ai pas le temps.", ["Je n'ai pas de temps.", "Je ne suis pas le temps.", "J'ai pas le temps."], "Zápor s avoir: n'ai pas + člen."],
    [5, "Který tvar je správně pro „oni mají“?", "ils ont", ["ils sont", "ils aient", "ils avez"], "Avoir: ils ont."],
    [5, "Jak se řekne „Mluvíš francouzsky?“ (neformálně)", "Tu parles français ?", ["Tu parle français ?", "Vous parles français ?", "Tu parlez français ?"], "Tu parles, koncovka -es."],
    [5, "Co znamená „C'est mon frère.“?", "To je můj bratr.", ["To je moje sestra.", "To je jejich bratr.", "To je tvůj bratr."], "Mon = můj."],
  ],

  // ---------------- Slovesa a časy ----------------
  "fr-slovesa-casy": [
    [1, "Jak se francouzsky řekne „pít“?", "boire", ["manger", "lire", "dire"], "Boire = pít."],
    [2, "Jak se řekne „vidíš“?", "tu vois", ["tu voit", "tu voyez", "tu voir"], "Voir: tu vois."],
    [2, "Jaká je koncovka pro „je“ u sloves na -er?", "-e", ["-s", "-es", "-ent"], "Je parle, koncovka -e."],
    [1, "Jak se francouzsky řekne „jíst“?", "manger", ["boire", "dormir", "parler"], "Manger = jíst."],
    [1, "Jak se francouzsky řekne „jít“?", "aller", ["venir", "faire", "dire"], "Aller = jít."],
    [1, "Jak se francouzsky řekne „číst“?", "lire", ["dire", "boire", "écrire"], "Lire = číst."],
    [2, "Jak se řekne „mluvíš“?", "tu parles", ["tu parle", "tu parlez", "tu parlons"], "Koncovka -es u 2. os. j. č."],
    [4, "Doplň passé composé: Elle … (arriver) hier soir.", "est arrivée", ["a arrivé", "est arrivé", "a arrivée"], "U être se příčestí shoduje s podmětem, elle → arrivée."],
    [5, "Který tvar je správně v passé composé pro „nous“ u slovesa „aller“?", "nous sommes allés", ["nous avons allé", "nous sommes allé", "nous avons allés"], "Aller tvoří passé composé s être."],
    [5, "Co znamená „Ils vont partir demain.“?", "Zítra odejdou.", ["Včera odešli.", "Zítra přišli.", "Odešli by zítra."], "Futur proche: aller + infinitiv."],
  ],
} };
