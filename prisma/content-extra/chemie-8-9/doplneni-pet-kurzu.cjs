// Doplňky pro chemie-8-9: pět kurzů, kterým chybělo 4–5 otázek.
module.exports = { extra: {
  // ---------------- Kyseliny, zásady a soli ----------------
  "chem-kyseliny-zasady": [
    [1, "Co je lučavka královská?", "směs kyselin, která rozpouští zlato", ["zásada", "sůl", "oxid"], "Lučavka královská, HNO₃ + HCl."],
    [1, "Jak chutná zásada?", "mýdlově (louhovitě)", ["kysele", "slaně", "sladce"], "Zásady chutnají mýdlově."],
    [5, "Který oxid je kyselinotvorný?", "CO₂", ["CaO", "Na₂O", "MgO"], "CO₂ s vodou tvoří slabou kyselinu."],
    [5, "Kolik gramů H₂SO₄ (M = 98 g/mol) je v 0,5 molu?", "49 g", ["98 g", "24,5 g", "196 g"], "0,5 × 98 = 49 g."],
  ],

  // ---------------- Uhlovodíky a organické látky ----------------
  "chem-uhlovodiky-organika": [
    [1, "Která látka je alkohol?", "etanol", ["benzen", "methan", "kyselina octová"], "Etanol, -OH skupina."],
    [1, "Co je základem přírodního plynu?", "metan", ["etanol", "benzen", "glukóza"], "Zemní plyn, metan."],
    [5, "Který vzorec má ethan?", "C₂H₆", ["C₂H₄", "CH₄", "C₃H₈"], "Ethan, dva uhlíky, šest vodíků."],
    [5, "Kolik atomů uhlíku má molekula glukózy?", "šest", ["tři", "dvanáct", "dva"], "Glukóza C₆H₁₂O₆."],
    [5, "Co je esterifikace?", "reakce alkoholu s kyselinou za vzniku esteru", ["spalování", "neutralizace", "kvašení"], "Vznik esterů, vůně."],
  ],

  // ---------------- Látky a směsi ----------------
  "chem-latky-smesi": [
    [1, "Jak se nazývá přeměna kapaliny na pevnou látku?", "tuhnutí", ["tání", "vypařování", "sublimace"], "Tuhnutí, např. mrznutí vody."],
    [5, "Jaká je hustota látky o hmotnosti 60 g a objemu 20 cm³?", "3 g/cm³", ["1,2 g/cm³", "0,3 g/cm³", "30 g/cm³"], "60 : 20 = 3."],
    [4, "Co je destilace?", "oddělení kapalin podle teploty varu", ["filtrace", "odpařování", "usazování"], "Destilace, rozdílné teploty varu."],
    [5, "Kolik gramů soli je ve 250 g 8% roztoku?", "20 g", ["8 g", "25 g", "32 g"], "0,08 × 250 = 20 g."],
    [5, "Kolik ml 96% ethanolu je ve 150 ml roztoku? (objemové procento)", "144 ml", ["96 ml", "150 ml", "54 ml"], "0,96 × 150 = 144 ml."],
  ],

  // ---------------- Atom a periodická tabulka ----------------
  "chem-atom-tabulka": [
    [1, "Kolik neutronů má nejběžnější atom vodíku?", "žádný", ["jeden", "dva", "tři"], "Vodík ¹H nemá neutron."],
    [5, "Kolik elektronů má iont Cl⁻?", "18", ["17", "16", "19"], "17 + 1 = 18 elektronů."],
    [4, "Který plyn tvoří většinu vzduchu?", "dusík", ["kyslík", "oxid uhličitý", "argon"], "Dusík 78 %."],
    [5, "Který prvek má protonové číslo 20?", "vápník", ["draslík", "hořčík", "argon"], "Vápník, Ca, Z = 20."],
    [5, "Kolik elektronů má neutrální atom s nukleonovým číslem 23 a 12 neutrony?", "11", ["12", "23", "35"], "23 − 12 = 11 protonů = 11 elektronů."],
  ],

  // ---------------- Chemické reakce a rovnice ----------------
  "chem-reakce-rovnice": [
    [1, "Co vzniká hořením uhlíku v dostatku kyslíku?", "oxid uhličitý", ["oxid uhelnatý", "vodík", "voda"], "C + O₂ → CO₂."],
    [1, "Co je produkt reakce?", "látka, která při reakci vzniká", ["výchozí látka", "katalyzátor", "teplo"], "Produkt = nová látka."],
    [1, "Který děj je chemická reakce?", "rezavění železa", ["tání sněhu", "vaření vody", "řezání dřeva"], "Rezavění je chemická změna."],
    [5, "Kolik gramů vody vznikne z 2 molů vodíku a dostatku kyslíku (M(H₂O) = 18)?", "36 g", ["18 g", "72 g", "9 g"], "2 moly vody = 2 × 18 g."],
    [5, "Která reakce je redoxní?", "Fe₂O₃ + 3 CO → 2 Fe + 3 CO₂", ["NaCl → Na⁺ + Cl⁻", "HCl + NaOH → NaCl + H₂O", "CaCO₃ → CaO + CO₂"], "Redox: mění se oxidační čísla."],
  ],
} };
