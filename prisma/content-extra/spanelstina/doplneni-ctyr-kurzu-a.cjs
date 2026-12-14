// Doplňky pro spanelstina.cjs: pozdravy, čísla a barvy, slovíčka
// (rodina a škola), jídlo a pití – gramatika, fráze a porozumění.
module.exports = { extra: {
  "es-pozdravy-zaklady": [
    [4, "Jak odpovíš na otázku „¿Cómo estás?“", "Estoy bien, gracias.", ["Me llamo Ana.", "Soy de Praga.", "Hasta luego."], "odpověď na „jak se máš“."],
    [4, "Co znamená „Mucho gusto“?", "těší mě", ["dobrou chuť", "na shledanou", "promiňte"], "Mucho gusto – těší mě."],
    [4, "Jak se zeptáš, odkud někdo je?", "¿De dónde eres?", ["¿Cómo te llamas?", "¿Cuántos años tienes?", "¿Dónde vives?"], "de dónde – odkud."],
    [4, "Co znamená „No entiendo“?", "nerozumím", ["nemluvím", "nevím", "neslyším"], "entender – rozumět."],

    [5, "Jak se řekne „Mluvím trochu španělsky“?", "Hablo un poco de español.", ["Hablo mucho español.", "Hablo español no.", "Soy un poco español."], "un poco – trochu."],
    [5, "Co znamená „¿Puede repetirlo, por favor?“", "Můžete to zopakovat, prosím?", ["Můžete to napsat?", "Můžete mluvit pomaleji?", "Můžete mi pomoct?"], "repetir – opakovat."],
    [5, "Jak se řekne „Jak se máte?“ (vykání)?", "¿Cómo está usted?", ["¿Cómo estás tú?", "¿Cómo te llamas?", "¿Qué tal, chicos?"], "usted – vykání."],
    [5,"Jak se přeloží rozloučení „Hasta mañana“?","Tak zítra!",["Tak večer!","Tak příští týden!","Tak za měsíc!"],"„Hasta mañana“ je rozloučení s vyhlídkou na setkání zítra."],
    [5, "Jak se rozloučíš slovy „Uvidíme se brzy“?", "Hasta pronto", ["Hasta nunca", "Buenos días", "Mucho gusto"], "pronto – brzy."],
    [5, "Co znamená „Buen provecho“?", "dobrou chuť", ["dobrou noc", "dobré ráno", "šťastnou cestu"], "přání před jídlem."],
    [5, "Jak se řekne „Omlouvám se za zpoždění“?", "Perdón por el retraso.", ["Perdón por el viaje.", "Gracias por el retraso.", "Perdón por el tiempo."], "el retraso – zpoždění."],
  ],

  "es-cisla-barvy": [
    [1, "Kolik je „dos más dos“?", "cuatro", ["cinco", "tres", "seis"], "2 + 2 = 4."],

    [3, "Kolik je „diez menos tres“?", "siete", ["seis", "ocho", "nueve"], "10 − 3 = 7."],

    [4, "Kolik je „cinco más cinco“?", "diez", ["once", "nueve", "quince"], "5 + 5 = 10."],
    [4, "Co znamená „El plátano es amarillo“?", "Banán je žlutý.", ["Jablko je červené.", "Banán je zelený.", "Citron je kyselý."], "amarillo – žlutý."],
    [4, "Co znamená „La nieve es blanca“?", "Sníh je bílý.", ["Tráva je zelená.", "Sníh je studený.", "Obloha je modrá."], "blanco – bílý."],

    [5, "Co znamená „treinta“?", "třicet", ["třináct", "tři sta", "čtrnáct"], "treinta – 30."],
    [5, "Co znamená „cien“?", "sto", ["tisíc", "deset", "padesát"], "cien – 100."],
    [5, "Jak se španělsky řekne „dvacet pět“?", "veinticinco", ["veintidós", "cincuenta", "veinticuatro"], "veinte + cinco."],
    [5, "Kolik je „veinte dividido por cuatro“?", "cinco", ["cuatro", "seis", "diez"], "20 : 4 = 5."],
    [5, "Co znamená „El sol es amarillo y el mar es azul“?", "Slunce je žluté a moře modré.", ["Slunce je bílé a moře zelené.", "Měsíc je žlutý a řeka modrá.", "Slunce je modré a moře žluté."], "sol – slunce, mar – moře."],
  ],

  "es-slovicka-rodina-skola": [
    [1, "Jaké je množné číslo slova „el libro“?", "los libros", ["las libros", "los libro", "les libros"], "el → los."],
    [1, "Jaké je množné číslo slova „la casa“?", "las casas", ["los casas", "las casa", "la casas"], "la → las."],
    [1,"Který určitý člen doplníš v jednotném čísle před „escuela“?","la",["el","los","las"],"Escuela je ženského rodu, proto se řekne la escuela."],
    [1,"Který určitý člen doplníš v jednotném čísle před „libro“?","el",["la","los","las"],"Libro je mužského rodu, proto se řekne el libro."],
    [1, "Jak se řekne „teta“?", "la tía", ["la prima", "la suegra", "la nieta"], "tía – teta."],
    [1, "Jak se řekne „strýc“?", "el tío", ["el primo", "el suegro", "el nieto"], "tío – strýc."],

    [4, "Co znamená „Mi hermano es alumno“?", "Můj bratr je žák.", ["Můj bratranec je učitel.", "Moje sestra je žákyně.", "Můj otec je učitel."], "alumno – žák."],
    [4, "Jak se řekne „Moje sestra je učitelka“?", "Mi hermana es profesora.", ["Mi hermano es profesor.", "Mi hermana está profesora.", "Mi madre es hermana."], "profesora – učitelka."],

    [5, "Co znamená „la nevera“?", "lednice", ["myčka", "pračka", "trouba"], "nevera – lednice."],
    [5, "Co znamená „el salón“?", "obývací pokoj", ["koupelna", "ložnice", "kuchyně"], "el salón."],
    [5, "Jak se řekne „ložnice“?", "el dormitorio", ["el salón", "la cocina", "el pasillo"], "dormitorio – ložnice."],
    [5, "Co znamená „el despacho“?", "pracovna, kancelář", ["dílna", "spíž", "garáž"], "despacho – pracovna."],
    [5, "Jak se řekne „Moji rodiče bydlí v Praze“?", "Mis padres viven en Praga.", ["Mi padres viven en Praga.", "Mis padres vive en Praga.", "Mis padres viven a Praga."], "mis padres – moji rodiče."],
    [5, "Jak se řekne „vnučka“?", "la nieta", ["la abuela", "la sobrina", "la nuera"], "nieta – vnučka."],
  ],

  "es-jidlo-piti": [
    [1, "Co znamená „el plátano“?", "banán", ["jablko", "hruška", "brambora"], "plátano – banán."],
    [1, "Co znamená „el vino“?", "víno", ["pivo", "voda", "džus"], "vino – víno."],

    [3,"Které jídlo dne ve španělštině označuje snídani?","el desayuno",["la cena","el almuerzo","la merienda"],"El desayuno znamená snídaně. La cena je večeře a la merienda svačina."],

    [4, "Co znamená „Quiero un vaso de agua“?", "Chci sklenici vody.", ["Chci láhev vody.", "Chci šálek kávy.", "Chci kousek chleba."], "vaso – sklenice."],
    [4,"Jak v restauraci řekneš španělsky „Nemám rád ryby“?","No me gusta el pescado.",["Me gusta el pescado.","No me gustan el pescado.","No me gusta la carne."],"El pescado je v této větě jídlo v jednotném čísle. Přísudek proto zní gusta, ne gustan."],

    [5,"Jak se řekne „Chtěl bych kuřecí polévku“?","Quisiera una sopa de pollo.",["Quisiera una sopa de pescado.","Quisiera un caldo de verduras.","Quisiera una ensalada de pollo."],"„Quisiera“ vyjadřuje zdvořilou žádost. Kuřecí polévka je „sopa de pollo“."],
    [5, "Co znamená „Está delicioso“?", "Je to výborné.", ["Je to drahé.", "Je to studené.", "Je to moc slané."], "delicioso – výborný."],
    [5,"Jak se řekne „Bez cukru, prosím“? Přelož i slovo „prosím“.","Sin azúcar, por favor.",["Con azúcar, por favor.","Sin sal, por favor.","Sin leche, por favor."],"„Sin“ znamená bez, „azúcar“ cukr a „por favor“ prosím."],
    [5, "Co znamená „Soy vegetariano“?", "Jsem vegetarián.", ["Jsem nemocný.", "Jsem hladový.", "Jsem unavený."], "vegetariano."],
    [5, "Jak se zeptáš „Máte menu dne?“", "¿Tiene el menú del día?", ["¿Tiene la cuenta del día?", "¿Dónde está el menú?", "¿Cuánto es el menú?"], "menú del día."],
    [5, "Co znamená „una botella de vino tinto“?", "láhev červeného vína", ["sklenice bílého vína", "láhev bílého vína", "sklenice červeného vína"], "botella – láhev."],
  ],
} };
