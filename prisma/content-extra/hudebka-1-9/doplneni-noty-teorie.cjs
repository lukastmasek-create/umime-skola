// Doplňky pro hudebka-1-9: noty a hudební teorie.
module.exports = { extra: {
  // ---------------- Noty a notová osnova ----------------
  "hud-noty-osnova": [
    [1,"Kolik pomocných linek lze podle výšky noty přidat pod osnovu?","tolik, kolik nota potřebuje",["vždy dvě","žádnou","pět"],"Pomocné linky jsou krátké čárky pro zápis tónů mimo osnovu. Jejich počet záleží na výšce tónu."],
    [5, "O kolik půltónů leží tón c² výš než c¹?", "o dvanáct", ["o sedm", "o osm", "o deset"], "Oktáva = 12 půltónů."],
    [5,"Které tóny leží na pěti linkách osnovy v houslovém klíči zdola nahoru?","e¹, g¹, h¹, d², f²",["f¹, a¹, c², e², g²","c¹, e¹, g¹, h¹, d²","d¹, f¹, a¹, c², e²"],"Na druhé lince je g¹. Po linkách postupujeme ob jeden stupeň, tedy e¹, g¹, h¹, d² a f²."],
    [5, "Co znamená předznamenání se dvěma křížky?", "tónina D dur nebo h moll", ["tónina C dur", "tónina F dur", "tónina G dur"], "D dur má fis a cis."],
    [5, "Jak se nazývá nota, která trvá osminu celé noty?", "osminová", ["čtvrťová", "šestnáctinová", "půlová"], "Celá = 2 půlové = 4 čtvrťové = 8 osmin."],
    [5,"Která pomlka trvá stejně dlouho jako čtvrťová nota bez tečky?","čtvrťová pomlka",["půlová pomlka","půlová pomlka s tečkou","šestnáctinová pomlka"],"Nota a pomlka stejné hodnoty trvají stejně dlouho. Místo tónu se při pomlce odpočítává ticho."],
    [1,"Kolik tónů zazpíváš při postupu stupnicí C dur od c¹ po c² včetně obou krajních tónů?","osm",["pět","sedm","dvanáct"],"Zazní c¹, d¹, e¹, f¹, g¹, a¹, h¹ a c². Poslední tón je o oktávu vyšší než první."],
    [1,"Který tón označuje druhá linka osnovy zdola v houslovém klíči?","g¹",["e¹","h¹","d²"],"Smyčka houslového klíče vyznačuje na druhé lince tón g¹."],
  ],

  // ---------------- Stupnice, intervaly a akordy ----------------
  "hud-teorie-stupnice-akordy": [
    [1,"Jak se nazývá první stupeň durové nebo mollové stupnice?","tónika",["dominanta","tercie","kvinta"],"Tónika je základní tón stupnice, například c pro C dur a a pro a moll."],
    [2,"Která z uvedených durových stupnic má v předznamenání jediný křížek?","G dur",["C dur","F dur","D dur"],"G dur má jeden křížek pro tón fis. F dur má jedno béčko."],
    [4, "Kolik béček má B dur?", "2 (b, es)", ["1 (b)", "3 (b, es, as)", "0"], "B dur má bé a es."],
    [5,"Jaký akord tvoří tóny e–g–h?","e moll",["E dur","C dur","G dur"],"Tóny e a g tvoří malou tercii, e a h čistou kvintu. To jsou znaky kvintakordu e moll."],
    [5, "Kolik půltónů má velká septima?", "11", ["10", "12", "9"], "Velká septima = 11 půltónů."],
    [5,"Co je v hudbě transpozice?","posunutí všech tónů o stejný interval",["změna tempa","změna rytmu","změna nástroje"],"Přenesením všech tónů písně o stejný interval změníme jejich výšku, ale zachováme vztahy mezi nimi."],
    [1,"Jak se jmenuje interval mezi dvěma stejně zapsanými tóny stejné výšky?","čistá prima",["sekunda","oktáva","tercie"],"Při čisté primě je vzdálenost mezi tóny nula půltónů."],
    [2, "Kolik tónů má durový kvintakord?", "tři", ["dva", "čtyři", "pět"], "Kvintakord = tři tóny, např. C–E–G."],
    [1,"Jak se říká základnímu tónu tóniny, například g v G dur?","tónika",["dominanta","tercie","septima"],"Tónika je první stupeň tóniny. K tomuto tónu melodie často směřuje při závěru."],
  ],
} };
