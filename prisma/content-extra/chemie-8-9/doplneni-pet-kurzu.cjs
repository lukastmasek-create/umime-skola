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
    [5,"Jaká je hustota látky o hmotnosti 60 g a objemu 20 cm³?","3 g/cm³",["1,2 g/cm³","0,3 g/cm³","30 g/cm³"],"Hmotnost dělíme objemem. Hustota je 60 g / 20 cm³ = 3 g/cm³."],
    [4,"Která vlastnost složek kapalné směsi je základem destilace?","rozdílná těkavost",["rozdílná barva","rozdílná přitažlivost k magnetu","rozdílná tvrdost"],"Za daných podmínek přechází těkavější složka snáze do plynné fáze. Destilace proto využívá vypařování i následnou kondenzaci."],
    [5,"Hmotnostní zlomek soli v roztoku je 8 %. Kolik gramů soli obsahuje 250 g tohoto roztoku?","20 g",["8 g","25 g","32 g"],"Hmotnost celého roztoku vynásobíme hmotnostním zlomkem soli: 250 × 0,08 = 20 g."],
    [5,"Ve 150 ml roztoku je 96 objemových procent ethanolu. Jakému objemu čistého ethanolu při stejné teplotě tento podíl odpovídá?","144 ml",["96 ml","150 ml","54 ml"],"Objemové procento vztahujeme k objemu celého roztoku. Vypočítáme 150 ml × 0,96 = 144 ml."],
  ],

  // ---------------- Atom a periodická tabulka ----------------
  "chem-atom-tabulka": [
    [1, "Kolik neutronů má nejběžnější atom vodíku?", "žádný", ["jeden", "dva", "tři"], "Vodík ¹H nemá neutron."],
    [5,"Chlor má protonové číslo 17. Kolik elektronů má chloridový iont Cl⁻?","18",["17","16","19"],"Neutrální atom chloru má 17 elektronů. Iont s jedním záporným nábojem má o jeden elektron navíc, tedy 18."],
    [4,"Který plyn tvoří největší objemový podíl suchého vzduchu u zemského povrchu?","dusík",["kyslík","oxid uhličitý","argon"],"Asi 78 % objemu suchého vzduchu připadá na dusík. Kyslík tvoří přibližně 21 %."],
    [5, "Který prvek má protonové číslo 20?", "vápník", ["draslík", "hořčík", "argon"], "Vápník, Ca, Z = 20."],
    [5, "Kolik elektronů má neutrální atom s nukleonovým číslem 23 a 12 neutrony?", "11", ["12", "23", "35"], "23 − 12 = 11 protonů = 11 elektronů."],
  ],

  // ---------------- Chemické reakce a rovnice ----------------
  "chem-reakce-rovnice": [
    [1, "Co vzniká hořením uhlíku v dostatku kyslíku?", "oxid uhličitý", ["oxid uhelnatý", "vodík", "voda"], "C + O₂ → CO₂."],
    [1,"Jak nazýváme látku zapsanou v běžné chemické rovnici napravo od šipky?","produkt",["výchozí látka","katalyzátor","teplo"],"Šipka směřuje od výchozích látek k produktům, které při reakci vznikají."],
    [1, "Který děj je chemická reakce?", "rezavění železa", ["tání sněhu", "vaření vody", "řezání dřeva"], "Rezavění je chemická změna."],
    [5,"Jakou hmotnost mají 2 moly vody při molární hmotnosti 18 g/mol?","36 g",["18 g","72 g","9 g"],"Hmotnost získáme vynásobením látkového množství molární hmotností: 2 mol × 18 g/mol = 36 g."],
    [5, "Která reakce je redoxní?", "Fe₂O₃ + 3 CO → 2 Fe + 3 CO₂", ["NaCl → Na⁺ + Cl⁻", "HCl + NaOH → NaCl + H₂O", "CaCO₃ → CaO + CO₂"], "Redox: mění se oxidační čísla."],
  ],
} };
