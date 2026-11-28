// Doplňky pro spanelstina.cjs: ser/estar, presente, členy a rod,
// pretérito perfecto – gramatické doplňovačky a porozumění.
module.exports = { extra: {
  "es-ser-estar": [
    [1, "Které sloveso použiješ pro vyjádření povolání?", "ser", ["estar", "tener", "hacer"], "povolání je trvalá vlastnost."],
    [1, "Které sloveso použiješ pro vyjádření polohy věci?", "estar", ["ser", "ir", "venir"], "poloha – estar."],
    [1, "Co znamená „Está lloviendo“?", "Prší.", ["Sněží.", "Svítí slunce.", "Fouká vítr."], "llover – pršet."],
    [1, "Co znamená „Ella es mi madre“?", "Ona je moje matka.", ["Ona je moje sestra.", "To je moje babička.", "Ona je učitelka."], "mi madre – moje matka."],
    [1, "Co znamená „El libro está en la mesa“?", "Kniha je na stole.", ["Kniha je v tašce.", "Kniha je nová.", "Kniha leží na zemi."], "estar en – být na."],

    [2, "Doplň: Vosotros ... en la escuela. (estar)", "estáis", ["estamos", "están", "estás"], "vosotros estáis."],

    [3, "Doplň: Nosotros ... estudiantes. (ser)", "somos", ["sois", "son", "estamos"], "nosotros somos."],

    [4, "Doplň: María ... muy contenta hoy. (estar)", "está", ["es", "estoy", "están"], "přechodný stav – estar."],

    [5, "Proč se řekne „Es alto“ a ne „Está alto“?", "jde o trvalou vlastnost", ["jde o přechodný stav", "jde o polohu", "jde o počasí"], "vlastnost → ser."],
    [5, "Kdy použiješ estar s přídavným jménem?", "u přechodného stavu", ["u trvalé vlastnosti", "u povolání", "u národnosti"], "estado – stav."],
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

    [2, "Jaká je koncovka pro „yo“ u sloves zakončených na -ar?", "-o", ["-as", "-es", "-a"], "hablo, estudio."],
    [2, "Jaká je koncovka pro „tú“ u sloves zakončených na -er?", "-es", ["-as", "-e", "-o"], "comes, bebes."],

    [3, "„Ellos“ + escribir = ?", "escriben", ["escriben ellos", "escribimos", "escribe"], "ellos escriben."],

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

    [4, "Jak se řekne „ta malá holčička“?", "la niña pequeña", ["la niña pequeño", "el niña pequeña", "la pequeña niña chica"], "shoda rodu a čísla."],

    [5, "Jaké je množné číslo slova „el viernes“?", "los viernes", ["los vierneses", "las viernes", "los vierne"], "stejný tvar."],
    [5, "Co je zvláštního na slově „el agua“?", "je ženského rodu, ale používá člen el", ["je mužského rodu", "má jen množné číslo", "nemá člen"], "el agua fría."],
    [5, "Jaké je množné číslo slova „el carácter“?", "los caracteres", ["los carácteres", "los carácters", "las caracteres"], "charácter → caracteres."],
    [5, "Jaké je množné číslo slova „el rubí“?", "los rubíes", ["los rubís", "los rubíses", "las rubíes"], "rubí → rubíes."],
    [5, "Jak se řekne „nějaké město“?", "una ciudad", ["un ciudad", "unos ciudad", "una ciudades"], "ciudad je ženského rodu."],
  ],

  "es-minulost-perfecto": [
    [1, "Jak se tvoří pretérito perfecto?", "haber + příčestí", ["ser + příčestí", "estar + infinitiv", "tener + příčestí"], "he hablado."],
    [1, "Které pomocné sloveso se používá v pretérito perfecto?", "haber", ["ser", "estar", "tener"], "haber – pomocné."],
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
