// Doplňky pro spanelstina.cjs: ser/estar, presente, členy a rod,
// pretérito perfecto – gramatické doplňovačky a porozumění.
module.exports = { extra: {
  "es-ser-estar": [
    [1,"Které sloveso použiješ ve větě „Ana … médica“, když říkáš, že je Ana lékařka?","ser",["estar","tener","hacer"],"Povolání tu vyjadřujeme slovesem ser: Ana es médica. Nezáleží na tom, zda bude lékařkou celý život."],
    [1, "Které sloveso použiješ pro vyjádření polohy věci?", "estar", ["ser", "ir", "venir"], "poloha – estar."],
    [1, "Co znamená „Está lloviendo“?", "Prší.", ["Sněží.", "Svítí slunce.", "Fouká vítr."], "llover – pršet."],
    [1, "Co znamená „Ella es mi madre“?", "Ona je moje matka.", ["Ona je moje sestra.", "To je moje babička.", "Ona je učitelka."], "mi madre – moje matka."],
    [1, "Co znamená „El libro está en la mesa“?", "Kniha je na stole.", ["Kniha je v tašce.", "Kniha je nová.", "Kniha leží na zemi."], "estar en – být na."],

    [2, "Doplň: Vosotros ... en la escuela. (estar)", "estáis", ["estamos", "están", "estás"], "vosotros estáis."],

    [3, "Doplň: Nosotros ... estudiantes. (ser)", "somos", ["sois", "son", "estamos"], "nosotros somos."],

    [4, "Doplň: María ... muy contenta hoy. (estar)", "está", ["es", "estoy", "están"], "přechodný stav – estar."],

    [5,"Proč je v běžném popisu člověka „Pablo es alto“ sloveso ser?","jde o popis Pablovy postavy",["jde o přechodný stav","jde o polohu","jde o počasí"],"Es alto popisuje, jaký Pablo je: je vysoký. Volba ser tu neznamená, že se jeho výška nikdy nezmění."],
    [5,"Co vyjadřuje sloveso estar ve větě „Lucía está cansada después del viaje“?","jak se Lucía po cestě cítí",["jaké má povolání","odkud pochází","kde se právě nachází"],"Lucía je po cestě unavená. Está cansada popisuje, jak se právě cítí."],
    [5, "Co znamená „Estoy de acuerdo“?", "Souhlasím.", ["Nesouhlasím.", "Jsem připraven.", "Jsem unavený."], "de acuerdo – souhlas."],
    [5, "Co znamená „¿Estás listo?“?", "Jsi připravený?", ["Jsi unavený?", "Jsi nemocný?", "Jsi doma?"], "listo – připravený."],
  ],

  "es-presente-slovesa": [
    [1, "Které sloveso znamená „pít“?", "beber", ["comer", "vivir", "leer"], "beber – pít."],
    [1, "Které sloveso znamená „jíst“?", "comer", ["beber", "escribir", "estudiar"], "comer – jíst."],
    [1, "Které sloveso znamená „žít, bydlet“?", "vivir", ["beber", "leer", "tener"], "vivir – žít."],
    [1, "Které sloveso znamená „učit se“?", "estudiar", ["escribir", "hablar", "comer"], "estudiar – učit se."],
    [1, "Které sloveso znamená „psát“?", "escribir", ["leer", "hablar", "beber"], "escribir – psát."],
    [1, "Které sloveso znamená „číst“?", "leer", ["escribir", "vivir", "comer"], "leer – číst."],

    [2,"Jakou koncovku mají v přítomném čase oznamovacím pravidelná slovesa na -ar ve tvaru pro „yo“?","-o",["-as","-es","-a"],"Například hablar má tvar yo hablo. Koncovka je -o."],
    [2,"Jakou koncovku mají v přítomném čase oznamovacím pravidelná slovesa na -er ve tvaru pro „tú“?","-es",["-as","-e","-o"],"Například comer má tvar tú comes. Koncovka je -es."],

    [3,"Doplň pouze tvar slovesa escribir v přítomném čase: „Ellos … una carta.“","escriben",["escriben ellos","escribimos","escribe"],"K zájmenu ellos patří ve třetí osobě množného čísla tvar escriben."],

    [5, "„Yo“ + decir (říct) = ?", "digo", ["dico", "deco", "dices"], "decir → digo."],
    [5, "„Nosotros“ + ir = ?", "vamos", ["imos", "van", "voy"], "ir → vamos."],
    [5, "„Ella“ + querer = ?", "quiere", ["quiero", "quieren", "queria"], "querer → quiere."],
  ],

  "es-cleny-rod": [
    [1, "Jaký člen má slovo „mesa“?", "la", ["el", "los", "un"], "la mesa."],
    [1, "Jaký člen má slovo „perro“?", "el", ["la", "las", "una"], "el perro."],
    [1, "Co znamená člen „las“?", "určitý člen ženského rodu v množném čísle", ["určitý člen mužského rodu v jednotném čísle", "neurčitý člen ženského rodu", "určitý člen mužského rodu v množném čísle"], "las casas."],
    [1, "Jaký člen má slovo „ciudad“?", "la", ["el", "los", "las"], "la ciudad."],
    [1, "Jaký člen má slovo „día“?", "el", ["la", "los", "las"], "el día – výjimka."],
    [1, "Jaký člen má slovo „mano“?", "la", ["el", "los", "las"], "la mano – výjimka."],

    [2, "Jaké je množné číslo slova „el lápiz“?", "los lápices", ["los lápizes", "los lápiz", "las lápices"], "z → ces."],
    [2, "Jaké je množné číslo slova „la canción“?", "las canciones", ["las cancións", "los canciones", "las canciónez"], "přípona -es."],

    [4,"Jak se řekne „ta malá holčička“?","la niña pequeña",["la niña pequeño","el niña pequeña","la niña alta"],"Člen „la“ a přídavné jméno „pequeña“ se shodují se slovem „niña“ v ženském rodě a jednotném čísle."],

    [5, "Jaké je množné číslo slova „el viernes“?", "los viernes", ["los vierneses", "las viernes", "los vierne"], "stejný tvar."],
    [5, "Co je zvláštního na slově „el agua“?", "je ženského rodu, ale používá člen el", ["je mužského rodu", "má jen množné číslo", "nemá člen"], "el agua fría."],
    [5,"Jaké je množné číslo slova „el carácter“?","los caracteres",["los carácteres","los carácters","las caracteres"],"Ke slovu carácter přidáme -es a přízvuk se posune na slabiku te. V množném čísle se proto nepíše přízvukové znaménko: los caracteres."],
    [5,"Který správný množný tvar spojení „el rubí“ má koncovku -es?","los rubíes",["los rubí","los rubíses","las rubíes"],"U slova rubí se používá rubíes i rubís. Zadání žádá tvar na -es, tedy los rubíes."],
    [5, "Jak se řekne „nějaké město“?", "una ciudad", ["un ciudad", "unos ciudad", "una ciudades"], "ciudad je ženského rodu."],
  ],

  "es-minulost-perfecto": [
    [1,"Jak se tvoří španělský čas pretérito perfecto compuesto?","přítomný tvar haber + příčestí minulé",["přítomný tvar ser + příčestí minulé","přítomný tvar estar + infinitiv","přítomný tvar tener + příčestí minulé"],"Příkladem je „he hablado“: k přítomnému tvaru slovesa haber připojíme minulé příčestí."],
    [1,"Které pomocné sloveso se užívá ve španělském pretérito perfecto compuesto?","haber",["ser","estar","tener"],"Pomocným slovesem je haber, například „hemos“ v „hemos comido“."],
    [1, "Co znamená „He trabajado“?", "Pracoval jsem.", ["Budu pracovat.", "Pracuji.", "Chtěl bych pracovat."], "he + participio."],
    [1, "Co znamená „Has visto“?", "Viděl jsi.", ["Uvidíš.", "Vidím.", "Chtěl bys vidět."], "has visto."],
    [1, "Jaké je příčestí slovesa „hablar“?", "hablado", ["hablé", "hablando", "habla"], "-ar → -ado."],
    [1, "Jaké je příčestí slovesa „beber“?", "bebido", ["bebado", "bebiendo", "bebió"], "-er → -ido."],
    [1, "Co znamená tvar „he“ v pretérito perfecto?", "jsem (pomocné sloveso)", ["mám", "budu", "byl"], "he – 1. os. haber."],

    [2, "Jaký tvar má haber pro „yo“?", "he", ["has", "ha", "hemos"], "yo he."],
    [2, "Jaký tvar má haber pro „él“?", "ha", ["he", "has", "han"], "él ha."],
    [2, "Jak se řekne „Viděl jsem film“?", "He visto una película.", ["He veo una película.", "He visto un película.", "Has visto una película."], "he visto."],
    [2, "Co znamená „¿Has comido?“?", "Jedl jsi?", ["Budeš jíst?", "Jíš?", "Máš hlad?"], "otázka v perfectu."],

    [3, "Příčestí slovesa „leer“ je…", "leído", ["leído es", "leiendo", "leyó"], "leer → leído."],
    [3, "Příčestí slovesa „hacer“ je…", "hecho", ["hacido", "haciendo", "hizo"], "nepravidelné hecho."],

    [4, "Příčestí slovesa „ver“ je…", "visto", ["vido", "veído", "viendo"], "ver → visto."],
    [4, "Co znamená „Hoy he estudiado mucho“?", "Dnes jsem se hodně učil.", ["Včera jsem se hodně učil.", "Dnes se hodně učím.", "Zítra se budu hodně učit."], "hoy – dnes."],

    [5, "Příčestí slovesa „decir“ je…", "dicho", ["decido", "diciendo", "dijo"], "decir → dicho."],
    [5, "Příčestí slovesa „poner“ je…", "puesto", ["ponido", "poniendo", "puso"], "poner → puesto."],
    [5, "Příčestí slovesa „volver“ je…", "vuelto", ["volvido", "volviendo", "volvió"], "volver → vuelto."],
    [5, "Jak se řekne „Ještě jsem nejedl“?", "Todavía no he comido.", ["Ya he comido.", "Todavía no como.", "Nunca he comido."], "todavía no – ještě ne."],
    [5, "Co znamená „¿Alguna vez has estado en España?“?", "Byl jsi někdy ve Španělsku?", ["Budeš někdy ve Španělsku?", "Jsi teď ve Španělsku?", "Jak dlouho jsi ve Španělsku?"], "alguna vez – někdy."],
  ],
} };
