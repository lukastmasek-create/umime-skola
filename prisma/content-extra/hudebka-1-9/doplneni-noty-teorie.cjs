// Doplňky pro hudebka-1-9: noty a hudební teorie.
module.exports = { extra: {
  // ---------------- Noty a notová osnova ----------------
  "hud-noty-osnova": [
    [1, "Kolik pomocných linek má notová osnova pod sebou?", "podle potřeby, kreslí se přerušovaně", ["vždy dvě", "žádnou", "pět"], "Pomocné linky se přidávají podle potřeby."],
    [5, "O kolik půltónů leží tón c² výš než c¹?", "o dvanáct", ["o sedm", "o osm", "o deset"], "Oktáva = 12 půltónů."],
    [5, "Které tóny leží na linkách houslového klíče (zdola)?", "e, g, h, d, f", ["f, a, c, e, g", "c, e, g, h, d", "d, f, a, c, e"], "Mezi linkami jsou f, a, c, e."],
    [5, "Co znamená předznamenání se dvěma křížky?", "tónina D dur nebo h moll", ["tónina C dur", "tónina F dur", "tónina G dur"], "D dur má fis a cis."],
    [5, "Jak se nazývá nota, která trvá osminu celé noty?", "osminová", ["čtvrťová", "šestnáctinová", "půlová"], "Celá = 2 půlové = 4 čtvrťové = 8 osmin."],
    [5,"Která pomlka trvá stejně dlouho jako čtvrťová nota bez tečky?","čtvrťová pomlka",["půlová pomlka","půlová pomlka s tečkou","šestnáctinová pomlka"],"Nota a pomlka stejné hodnoty trvají stejně dlouho. Místo tónu se při pomlce odpočítává ticho."],
    [1, "Kolik not má stupnice v jedné oktávě (včetně stejnojmenné oktávy)?", "osm", ["pět", "sedm", "dvanáct"], "Sedm různých tónů plus oktáva."],
    [1, "Jak se nazývá nota na druhé lince osnovy v houslovém klíči?", "g", ["e", "h", "d"], "Na druhé lince leží g¹."],
  ],

  // ---------------- Stupnice, intervaly a akordy ----------------
  "hud-teorie-stupnice-akordy": [
    [1, "Jak se nazývá první tón stupnice?", "tónika", ["dominanta", "tercie", "kvinta"], "Tónika je první stupeň."],
    [2, "Která stupnice má jeden křížek?", "G dur", ["C dur", "F dur", "D dur"], "G dur má fis."],
    [4, "Kolik béček má B dur?", "2 (b, es)", ["1 (b)", "3 (b, es, as)", "0"], "B dur má bé a es."],
    [5, "Jaký akord tvoří tóny e–g–h?", "e moll", ["E dur", "C dur", "G dur"], "Malá tercie e–g, proto moll."],
    [5, "Kolik půltónů má velká septima?", "11", ["10", "12", "9"], "Velká septima = 11 půltónů."],
    [5, "Co je transpozice?", "přenesení skladby do jiné tóniny", ["změna tempa", "změna rytmu", "změna nástroje"], "Transpozice mění výšku, ne melodii."],
    [1, "Jak se nazývá interval mezi dvěma stejnými tóny?", "prima", ["sekunda", "oktáva", "tercie"], "Prima = stejná výška."],
    [2, "Kolik tónů má durový kvintakord?", "tři", ["dva", "čtyři", "pět"], "Kvintakord = tři tóny, např. C–E–G."],
    [1, "Jak se nazývá tón, na kterém je skladba postavená?", "tónika", ["dominanta", "tercie", "septima"], "Tónika určuje tóninu."],
  ],
} };
