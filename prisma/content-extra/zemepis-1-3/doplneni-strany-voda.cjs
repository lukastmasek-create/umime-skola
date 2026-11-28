// Doplňky pro zemepis-1-3: světové strany a voda v krajině.
// Oba kurzy mají hodně šablonovitých definic, ale málo úloh, kde se
// orientace nebo hydrologie skutečně používají.
module.exports = { extra: {
  // ---------------- Světové strany ----------------
  "zem-2-svetove-strany": [
    [1, "Která světová strana je na mapě nahoře?", "sever", ["jih", "východ", "západ"], "Dohoda kartografů."],
    [1, "Která světová strana je na mapě vpravo?", "východ", ["západ", "sever", "jih"], "Vpravo je východ."],
    [1, "Která světová strana je na mapě vlevo?", "západ", ["východ", "sever", "jih"], "Vlevo je západ."],
    [2, "Jak se jmenuje přístroj, který kromě severu ukazuje i úhel?", "buzola", ["hodinky", "teploměr", "mapa"], "Buzola má stupnici."],
    [2, "Která světová strana je na mapě dole?", "jih", ["sever", "východ", "západ"], "Dole je jih."],
    [3, "Kolik stupňů má úplný kruh světových stran?", "360", ["180", "90", "270"], "Plný kruh 360°."],
    [4, "Která světová strana leží mezi západem a jihem?", "jihozápad", ["severozápad", "jihovýchod", "severovýchod"], "Mezi západem a jihem."],
    [4, "Která světová strana leží mezi severem a západem?", "severozápad", ["severovýchod", "jihozápad", "jihovýchod"], "Mezi severem a západem."],
    [5, "Jak se jmenuje hvězda, která ukazuje sever?", "Polárka", ["Vega", "Sirius", "Slunce"], "Severka."],
    [5, "Proč se Severka jmenuje Polárka?", "je blízko severního pólu oblohy", ["je nejjasnější hvězda", "je nejbližší hvězda", "obíhá Zemi"], "Nad severním obzorem."],
    [5, "Co znamená zkratka JV na mapě?", "jihovýchod", ["jihozápad", "severovýchod", "severozápad"], "Jih + východ."],
    [5, "Co znamená zkratka SV na mapě?", "severovýchod", ["severozápad", "jihovýchod", "jihozápad"], "Sever + východ."],
  ],

  // ---------------- Voda v krajině ----------------
  "zem-2-voda-v-krajine": [
    [1, "Co je rybník?", "umělá vodní nádrž na chov ryb", ["přirozené jezero", "řeka", "moře"], "Rybníky se zakládaly uměle."],
    [1, "Kde najdeme sladkou vodu?", "v řekách, jezerech a rybnících", ["v moři", "v oceánu", "v poušti"], "Většina vody je slaná."],
    [2, "Co je vodní nádrž?", "místo, kde se zadržuje voda", ["most", "hráz", "potok"], "Přehrady a rybníky."],
    [2, "Co je hráz?", "zeď, která zadržuje vodu", ["cesta", "most", "břeh"], "Chrání před povodní."],
    [3, "Která řeka protéká Brnem?", "Svratka", ["Vltava", "Labe", "Morava"], "Svratka a Svitava."],
    [3, "Která česká řeka teče do Dunaje?", "Morava", ["Vltava", "Labe", "Ohře"], "Morava ústí do Dunaje."],
    [4, "Co je povodí?", "území, ze kterého voda odtéká do jedné řeky", ["místo, kde řeka pramení", "hráz", "soutok"], "Povodí Labe nebo Moravy."],
    [4, "Proč se v ČR stavěly rybníky?", "kvůli chovu ryb a zadržování vody", ["kvůli plavbě lodí", "kvůli výrobě elektřiny", "kvůli těžbě uhlí"], "Třeba na Třeboňsku."],
    [5, "Který jihočeský rybník je největší v ČR?", "Rožmberk", ["Máchovo jezero", "Lipno", "Orlík"], "Na Lužnici."],
    [5, "Co je vodní elektrárna?", "zařízení, které vyrábí elektřinu z vody", ["zařízení na chov ryb", "čistírna vody", "přehrada bez turbín"], "Voda pohání turbínu."],
    [5, "Proč se v ČR stavěly přehrady?", "kvůli pitné vodě, elektřině a ochraně před povodněmi", ["kvůli plavbě nákladních lodí", "kvůli rybolovu", "kvůli koupání"], "Vltavská kaskáda."],
    [5, "Co je nejvodnatější řeka v ČR?", "Labe (v Česku má největší průtok u hranic)", ["Vltava", "Morava", "Odra"], "Vltava je delší, Labe vodnatější."],
  ],
} };
