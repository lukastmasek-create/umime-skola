// Doplňky pro chemie-dalsi.cjs: prvky a sloučeniny + vzduch a kyslík.
module.exports = { extra: {
  "chem-prvky-slouceniny": [
    [1, "Která značka patří vápníku?", "Ca", ["C", "Cl", "Cu"], "calcium – Ca."],
    [1, "Která značka patří draslíku?", "K", ["Kr", "D", "Dr"], "kalium – K."],

    [2, "Která značka patří mědi?", "Cu", ["C", "Co", "Mg"], "cuprum – Cu."],

    [4, "Která částice atomu má záporný náboj?", "elektron", ["proton", "neutron", "jádro"], "elektron – záporný."],
    [4,"Co v základním školním modelu udává číslo periody u neutrálního atomu prvku hlavní skupiny v základním stavu?","počet obsazených elektronových slupek",["počet protonů","počet neutronů","hmotnost atomu"],"Například sodík ve třetí periodě má rozdělení elektronů do slupek 2, 8, 1. Obsazeny jsou tedy tři slupky."],

    [5, "Kolik neutronů má atom uhlíku ¹²C (protonové číslo 6)?", "6", ["12", "18", "4"], "12 − 6 = 6."],
    [5,"Který vzorec patří oxidu hlinitému?","Al₂O₃",["AlO","Al₂O","AlO₃"],"Dva ionty Al³⁺ mají celkový náboj +6. Vyrovnají jej tři ionty O²⁻ s celkovým nábojem −6. Nejmenší poměr je 2 : 3."],
    [5,"Který vzorec patří sulfidu zinečnatému?","ZnS",["ZnS₂","Zn₂S","ZnSO₄"],"Ionty Zn²⁺ a S²⁻ mají stejně velké opačné náboje, takže se vyrovnají v poměru 1 : 1. Získáme vzorec ZnS."],
    [5, "Kolik atomů obsahuje molekula glukózy C₆H₁₂O₆?", "24", ["6", "12", "18"], "6 + 12 + 6 = 24."],
  ],

  "chem-vzduch-kyslik": [
    [1,"Který plyn dodává zeleným rostlinám při fotosyntéze uhlík pro tvorbu cukrů?","oxid uhličitý",["kyslík","dusík","vodík"],"Oxid uhličitý obsahuje uhlík i kyslík. Uhlík pro tvorbu cukrů získávají rostliny právě z tohoto plynu."],
    [1,"Který plyn ze vzduchu potřebujeme k dýchání?","kyslík",["dusík","argon","oxid uhelnatý"],"Kyslík potřebují buňky při aerobním buněčném dýchání. Vzduch sice obsahuje více dusíku, ten však tuto funkci neplní."],

    [2,"Jak se nazývá plynný obal Země?","atmosféra",["hydrosféra","litosféra","biosféra"],"Atmosféra je plynný obal Země. Hydrosféra naopak zahrnuje vodu a biosféra souvisí se životem na Zemi."],
    [2,"Je-li v přehledu fotosyntézy uveden vzorec CO₂, kterou látku přijímanou ze vzduchu označuje?","oxid uhličitý",["kyslík","dusík","helium"],"CO₂ je oxid uhličitý, zdroj uhlíku pro fotosyntézu. Molekulární kyslík má vzorec O₂."],
    [2,"Kterého plynu předáváme z vdechnutého vzduchu do krve nejvíce pro potřeby buněčného dýchání?","kyslíku",["dusíku","argonu","helia"],"Část vdechnutého kyslíku přechází do krve a putuje k buňkám. Výdech proto obvykle obsahuje menší podíl kyslíku než nádech."],
    [2, "Který vzácný plyn svítí v reklamních trubicích oranžově červeně?", "neon", ["helium", "argon", "krypton"], "neonky – neon."],

    [3,"Který oxid uhlíku má v každé molekule jediný atom kyslíku a může se objevit při nedokonalém hoření?","oxid uhelnatý",["oxid uhličitý","oxid dusný","oxid siřičitý"],"Oxid uhelnatý CO obsahuje jeden atom kyslíku. Oxid uhličitý CO₂ obsahuje dva. Při nedokonalém hoření mohou vznikat oba plyny."],
    [3, "Co je k hoření nutné kromě kyslíku?", "hořlavá látka a zápalná teplota", ["jen hořlavá látka", "jen zápalná teplota", "vodní pára"], "tři podmínky hoření."],

    [4,"Který plyn běžně využívaný v ochranné atmosféře potravin zároveň tvoří přibližně 78 % objemu suchého vzduchu?","dusík",["kyslík","ozon","oxid uhelnatý"],"Dusík převládá v suchém vzduchu a je málo reaktivní. V potravinových obalech se podle konkrétního výrobku mohou používat i jiné plyny."],
    [4,"Jaké oxidační číslo má kyslík v peroxidech?","−I",["−II","0","+II"],"Kyslík má v běžném peroxidu oxidační číslo −I. Například u H₂O₂ mají dva vodíky dohromady +II a oba kyslíky dohromady −II."],
    [4,"Co je suchý led?","pevný oxid uhličitý",["pevná voda","pevný dusík","pevný kyslík"],"Suchý led je oxid uhličitý v pevném skupenství. Při běžném atmosférickém tlaku se mění přímo v plyn, tedy sublimuje."],

    [5,"V modelové chemické rovnici odpovídají jednomu molu výchozí látky dva moly molekulárního kyslíku. Jakou hmotnost mají tyto dva moly kyslíku, je-li M(O₂) = 32 g/mol?","64 g",["16 g","32 g","128 g"],"Dva moly kyslíku mají hmotnost 2 mol × 32 g/mol = 64 g. Nezaměňujeme molární hmotnost molekuly O₂ za molární hmotnost atomu O."],
    [5, "Proč se ozon používá k dezinfekci vody?", "má silné oxidační účinky", ["je těžší než voda", "je bezbarvý", "nemá zápach"], "ozon – silné oxidovadlo."],
    [5,"Který proces dlouhodobě doplňuje do zemské atmosféry velké množství molekulárního kyslíku?","fotosyntéza rostlin, řas a sinic",["sopečná činnost","dýchání živočichů","hoření"],"Při fotosyntéze rostlin, řas a sinic se uvolňuje kyslík. Významný podíl této produkce pochází z oceánů."],
    [5, "Který plyn vzniká rozkladem peroxidu vodíku?", "kyslík", ["vodík", "oxid uhličitý", "dusík"], "2 H₂O₂ → 2 H₂O + O₂."],
  ],
} };
