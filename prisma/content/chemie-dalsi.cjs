// Chemie pro 8.–9. třídu, další kurzy (doplnění na 10). Řádek otázky: [obtížnost 1-5, otázka, správná, [3 špatné], vysvětlení]
module.exports = {
  subject: "CHEMIE",
  courses: [
    {
      slug: "chem-prvky-slouceniny",
      title: "Prvky a sloučeniny",
      desc: "Rozdíl mezi prvkem a sloučeninou, chemické značky a vzorce.",
      section: "Stavba látek",
      grade: 8,
      qs: [
        [1,"Co je to prvek?","Látka tvořená jedním druhem atomů",["Směs dvou látek","Látka tvořená více druhy atomů","Roztok soli ve vodě"],"Prvek má atomy stejného protonového čísla."],
        [1,"Co je chemická sloučenina?","Čistá látka složená z atomů alespoň dvou chemicky vázaných prvků",["Směs prvků bez chemické vazby","Jediný atom vzácného plynu","Roztok cukru"],"Ve sloučenině jsou atomy různých prvků chemicky vázány. Pouhé smíchání dvou prvků proto ještě neznamená vznik sloučeniny."],
        [2,"Jaká je značka pro kyslík?","O",["K","Ky","Os"],"Kyslík má značku O."],
        [2,"Jaká je značka pro vodík?","H",["V","Vo","Hy"],"Vodík má značku H."],
        [2,"Který molekulový vzorec označuje vodu?","H₂O",["HO₂","H₂O₂","OH₃"],"Molekula vody se skládá ze dvou atomů vodíku a jednoho atomu kyslíku. Dvojka proto patří jako dolní index k H."],
        [3,"Kolik atomů obsahuje jedna molekula kyseliny sírové H₂SO₄?","7",["5","6","8"],"Sečteme dva atomy vodíku, jeden atom síry a čtyři atomy kyslíku: 2 + 1 + 4 = 7."],
        [3,"Který z uvedených zápisů označuje sloučeninu?","NaCl",["O₂","N₂","Fe"],"NaCl obsahuje sodík a chlor, tedy dva různé prvky. O₂ i N₂ označují molekuly obsahující pouze jeden druh atomů."],
        [3,"Který vzorec označuje látku tvořenou jediným prvkem?","Cl₂",["CO₂","H₂O","NaOH"],"Molekula Cl₂ obsahuje dva atomy téhož prvku, chloru. Zbylé vzorce obsahují značky různých prvků."],
        [3,"Co udává dolní index 2 u značky H v molekulovém vzorci H₂O?","Počet atomů vodíku v jedné molekule vody",["Náboj iontu","Hmotnost molekuly","Skupenství"],"Dolní index patří ke značce před ním. Vodík je zastoupen dvakrát, kyslík jen jednou, protože za O index není."],
        [4,"Kolik atomů kyslíku patří do jedné molekuly CO₂?","2",["1","3","4"],"Dolní index 2 za O vyjadřuje dva atomy kyslíku. U značky C není číslice, takže molekula obsahuje jediný atom uhlíku."],
        [4,"Která z uvedených částic je součástí jádra každého atomu běžného chemického prvku?","Proton",["Elektron","Foton","Iont"],"Každé takové jádro obsahuje nejméně jeden proton. Neutron v jádře nejběžnějšího izotopu vodíku chybí."],
        [4,"Který počet přímo vyjadřuje protonové číslo i u atomu, který ztratil elektron?","Počet protonů v jádře",["Počet zbývajících elektronů v obalu","Počet neutronů v jádře","Počet obsazených elektronových slupek"],"Po ztrátě elektronu je elektronů méně než protonů. Protonové číslo se přitom nezmění, protože závisí na jádře."],
        [4,"Který vzorec vyjadřuje poměr iontů Ca²⁺ a Cl⁻ v chloridu vápenatém?","CaCl₂",["CaCl","Ca₂Cl","CaCl₃"],"Jeden vápenatý iont s nábojem +2 vyváží dva chloridové ionty, každý s nábojem −1. Poměr je 1 : 2."],
        [5,"Kolik elektronů má neutrální atom kyslíku (protonové číslo 8)?","8",["6","10","16"],"Neutrální atom má stejný počet elektronů jako protonů."],
        [5,"Jak nazýváme zápis, který pomocí značek prvků a dolních indexů udává druhy a počty atomů v jedné molekule?","Molekulový vzorec",["Chemická rovnice","Protonové číslo","Periodická tabulka"],"Molekulový vzorec ukazuje přesné počty atomů jednotlivých prvků v jedné molekule. Chemická rovnice popisuje přeměnu látek."]
      ]
    },
    {
      slug: "chem-vzduch-kyslik",
      title: "Vzduch a kyslík",
      desc: "Složení vzduchu, vlastnosti kyslíku a hoření.",
      section: "Chemie prvků",
      grade: 8,
      qs: [
        [1,"Který plyn tvoří největší objemový podíl suchého vzduchu u zemského povrchu?","Dusík",["Kyslík","Oxid uhličitý","Argon"],"Asi 78 % objemu suchého vzduchu tvoří dusík. Kyslík zaujímá přibližně 21 %."],
        [1,"Který plyn tvoří přibližně 21 % objemu suchého vzduchu u zemského povrchu?","Kyslík",["Dusík","Vodík","Oxid uhličitý"],"O něco více než pětinu suchého vzduchu tvoří kyslík. Podíl dusíku je podstatně větší."],
        [1,"Která složka vzduchu umožňuje běžné hoření svíčky?","Kyslík",["Dusík","Argon","Helium"],"Při běžném hoření svíčky se spotřebovává kyslík ze vzduchu. Ostatní uvedené plyny ve vzduchu jeho úlohu nemají."],
        [2,"Jaký vzorec má dvouatomová molekula kyslíku běžně přítomná ve vzduchu?","O₂",["O","O₃","2 O"],"Dolní index 2 označuje dva atomy v jedné molekule. O₃ je ozon a zápis 2 O představuje dva samostatné atomy kyslíku."],
        [2,"Který plyn vzniká při buněčném dýchání člověka a zelené rostliny jej spotřebovávají při fotosyntéze?","Oxid uhličitý",["Dusík","Vodík","Helium"],"Oxid uhličitý při buněčném dýchání vzniká. Při fotosyntéze se naopak využívá jako zdroj uhlíku pro tvorbu cukrů."],
        [2,"Jak se říká reakci látky s kyslíkem za vzniku tepla a světla?","Hoření",["Tání","Vypařování","Krystalizace"],"Hoření je exotermní reakce s kyslíkem."],
        [3,"Který plyn podporuje hoření?","Kyslík",["Oxid uhličitý","Dusík","Argon"],"Kyslík hoření podporuje, dusík a argon ne."],
        [3,"Který z uvedených plynů je nehořlavý a je náplní některých hasicích přístrojů?","Oxid uhličitý",["Vodík","Metan","Propan"],"Oxid uhličitý je za běžných podmínek nehořlavý. Neznamená to, že se stejný typ přístroje hodí ke každému požáru."],
        [3,"Jak se nazývá děj, při kterém se při vzniku běžného oxidu zvyšuje oxidační číslo kovu?","Oxidace",["Redukce","Destilace","Filtrace"],"Zvýšení oxidačního čísla označujeme jako oxidaci, snížení jako redukci. U vzniku oxidu probíhají oba děje, otázka míří na kov."],
        [3,"Který vzorec patří oxidu vznikajícímu při úplné oxidaci uhlíku?","CO₂",["CO","SO₂","NO"],"Oxid uhličitý obsahuje jeden atom uhlíku a dva atomy kyslíku v molekule. CO označuje jinou látku, oxid uhelnatý."],
        [4,"Jaký je produkt hoření vodíku?","Voda",["Oxid uhličitý","Amoniak","Metan"],"2 H2 + O2 → 2 H2O."],
        [4,"Proč je molekulární dusík ve vzduchu za běžné teploty poměrně málo reaktivní?","V molekule N₂ je pevná trojná vazba",["Má větší hustotu než všechny ostatní plyny","Je tvořen pouze radioaktivními atomy","Při pokojové teplotě je kapalný"],"K rozštěpení trojné vazby mezi atomy dusíku je zapotřebí mnoho energie. Nízká reaktivita neznamená naprostou netečnost."],
        [4,"Která definice vystihuje oxid v běžném školním názvosloví?","Dvouprvková sloučenina kyslíku s jiným prvkem, ve které má kyslík oxidační číslo −II",["Sloučenina s dusíkem","Kov ve vodě","Plyn bez vazby"],"Ne každá látka obsahující kyslík je oxid. Například v peroxidech má kyslík oxidační číslo −I, nikoli −II."],
        [5,"Jak se souhrnně označují běžné červenohnědé produkty koroze železa na vlhkém vzduchu?","Rez",["Mosaz","Bronz","Litina"],"Rez je směs sloučenin železa včetně hydratovaných oxidů a oxyhydroxidů. Nejde pouze o čistý oxid železitý."],
        [5,"Jaké je oxidační číslo kyslíku ve většině sloučenin?","−II",["+II","0","−I"],"Kyslík má ve většině sloučenin oxidační číslo −II, například ve vodě. V peroxidech je to −I."]
      ]
    },
    {
      slug: "chem-vodik-voda",
      title: "Vodík a voda",
      desc: "Vlastnosti vodíku, vody a jejích roztoků.",
      section: "Chemie prvků",
      grade: 8,
      qs: [
        [1,"Který z uvedených plynů má při stejné pokojové teplotě a stejném atmosférickém tlaku nejnižší hustotu?","Vodík",["Helium","Dusík","Kyslík"],"Molekula vodíku H₂ je lehčí než atom helia i molekuly N₂ a O₂. Při stejných podmínkách má proto plynný vodík nejmenší hustotu."],
        [1,"Jaká je chemická značka vodíku?","H",["V","Vo","Hy"],"H je značka vodíku."],
        [1,"Který plyn znázorňuje v chemické rovnici zápis H₂?","Vodík",["Kyslík","Dusík","Oxid uhličitý"],"Písmeno H označuje vodík. Dolní index 2 říká, že jeho molekulu tvoří dva atomy vodíku."],
        [2,"Který vzorec označuje molekulu vody?","H₂O",["HO₂","H₂O₂","OH"],"H₂O obsahuje dva atomy vodíku a jeden atom kyslíku. H₂O₂ označuje jinou látku s jedním atomem kyslíku navíc."],
        [2,"Co vznikne spálením vodíku?","Voda",["Oxid uhličitý","Metan","Amoniak"],"2 H2 + O2 → 2 H2O."],
        [2,"Která vlastnost je typická pro kapalnou vodu za běžných podmínek?","Je dobrým rozpouštědlem řady solí",["Hoří na vzduchu","Je plyn za pokojové teploty","Má nulovou hustotu"],"Polární molekuly vody dobře obklopují ionty mnoha solí. Voda ale nerozpouští všechny látky, například se nemísí s kuchyňským olejem."],
        [3,"Při jaké teplotě voda mrzne (za normálního tlaku)?","0 °C",["4 °C","100 °C","-10 °C"],"Bod tuhnutí vody je 0 °C."],
        [3,"Při jaké teplotě voda vře (za normálního tlaku)?","100 °C",["0 °C","50 °C","212 °C"],"Bod varu vody je 100 °C."],
        [3,"Která z uvedených možností jednoznačně popisuje kyselý vodný roztok při 25 °C?","Roztok s pH 3",["Roztok s pH 7","Roztok s pH 9","Roztok s pH 12"],"Při 25 °C je neutrální pH přibližně 7. Nižší hodnota znamená kyselé prostředí."],
        [3,"Co odlišuje vodu jako chemickou sloučeninu od pouhé směsi jejích prvků?","Atomy vodíku a kyslíku jsou ve vodě chemicky vázané",["Voda obsahuje pouze atomy vodíku","Voda nemá stálé složení","Molekuly vody neobsahují chemické vazby"],"V molekule H₂O jsou dva atomy vodíku chemicky vázané na atom kyslíku. Směs různých látek není totéž co sloučenina."],
        [4,"Kolik gramů vodíku je vázáno v 18 g vody? Pro výpočet použij relativní atomové hmotnosti H = 1 a O = 16.","2 g",["1 g","16 g","18 g"],"V molekule H₂O připadají na vodík 2 díly z celkových 18. Proto 18 g × 2/18 = 2 g."],
        [4,"Které pH má neutrální voda při 25 °C?","7",["0","1","14"],"Čistá voda má pH 7."],
        [4,"Proč má molekula vody nenulový elektrický dipólový moment?","Kyslík přitahuje vazebné elektrony silněji než vodík a molekula je lomená",["Obsahuje jen iontové vazby","Tvoří ji dva různé kovy","Všechny její atomy leží na jediné přímce"],"Vazby mezi kyslíkem a vodíkem jsou polární. Vzhledem k lomenému tvaru molekuly se jejich dipóly navzájem nevyruší."],
        [5,"Jak se jmenuje sůl vzniklá reakcí kyseliny chlorovodíkové s hydroxidem sodným?","Chlorid sodný",["Síran sodný","Uhličitan sodný","Dusičnan sodný"],"HCl + NaOH → NaCl + H2O."],
        [5,"Jaké produkty vzniknou při elektrolýze vody?","Vodík a kyslík",["Oxid uhličitý a vodík","Kyslík a dusík","Chlor a vodík"],"2 H2O → 2 H2 + O2 (elektrolýza)."]
      ]
    },
    {
      slug: "chem-kovy-koroze",
      title: "Kovy a koroze",
      desc: "Vlastnosti kovů, slitiny a rezivění.",
      section: "Kovy",
      grade: 9,
      qs: [
        [1,"Který z uvedených čistých kovů má při pokojové teplotě nejvyšší elektrickou vodivost?","Stříbro",["Železo","Hliník","Olovo"],"Z uvedených kovů vede elektrický proud nejlépe stříbro. Vodivost je vlastnost materiálu a závisí také na teplotě."],
        [1,"Který kov je lehký a používá se na plechovky?","Hliník",["Olovo","Zlato","Měď"],"Hliník je lehký a odolný proti korozi."],
        [1,"Jak označujeme kovový materiál, který vzniká spojením více prvků, například mědi a cínu?","Slitina",["Sloučenina","Krystal","Oxid"],"Slitina musí obsahovat alespoň jeden kov. Příkladem je cínový bronz, jehož hlavními složkami jsou měď a cín."],
        [2,"Jaká je hlavní složka oceli?","Železo",["Měď","Zlato","Hliník"],"Ocel je slitina železa s uhlíkem."],
        [2,"Jak se nazývá rezivění železa?","Koroze",["Destilace","Sublimace","Krystalizace"],"Koroze je chemické narušení kovu prostředím."],
        [2,"Které složky prostředí jsou potřeba k běžnému rezivění železa na vzduchu?","Vlhkost a kyslík",["Jen teplo","Jen světlo","Jen sůl"],"Při běžném rezivění na vzduchu se uplatňuje kyslík a voda. Sůl může rezivění urychlit, není však nezbytná."],
        [3,"Proč bývá povrch hliníku za běžných podmínek na vzduchu odolný proti další korozi?","Na povrchu vzniká ochranná vrstva oxidu",["Je ušlechtilý kov","Je pokryt zlatem","Neobsahuje kyslík"],"Hliník se na povrchu oxiduje. Tenká soudržná vrstva oxidu pak omezuje další kontakt kovu s prostředím."],
        [3,"Který z uvedených kovů patří mezi ušlechtilé kovy velmi odolné vůči korozi na běžném vzduchu?","Zlato",["Železo","Zinek","Hořčík"],"Zlato je málo reaktivní a za běžných podmínek na vzduchu velmi stálé. To ale neznamená, že nemůže reagovat vůbec."],
        [3,"Jak se chrání ocel proti korozi?","Pozinkováním",["Ohřátím","Zalitím vodou","Vystavením světlu"],"Zinek chrání železo před rezivěním."],
        [3,"Který z uvedených kovů leží ve školní řadě reaktivity před vodíkem?","Zinek",["Zlato","Stříbro","Platina"],"Zinek je reaktivnější než vodík. Zlato, stříbro a platina jsou v řadě reaktivity až za vodíkem."],
        [4,"Co je to ušlechtilý kov?","Kov málo reaktivní",["Kov s vysokou teplotou tání","Kov s nízkou hustotou","Kov bez elektronů"],"Ušlechtilé kovy se obtížně oxidují."],
        [4,"Která dvojice prvků tvoří základ tradičního cínového bronzu?","Měď a cín",["Železo a uhlík","Zlato a stříbro","Hliník a hořčík"],"V cínovém bronzu je hlavní složkou měď a důležitou přísadou cín. Železo s uhlíkem tvoří základ ocelí a litin."],
        [4,"Která dvojice mechanických vlastností je typická pro mnoho běžných kovů, například pro měď?","Kujnost a tažnost",["Vysoká křehkost a snadná štěpnost","Dokonalá pružnost a nestlačitelnost","Nulová tažnost a vysoká křehkost"],"Kujný kov lze tvarovat tlakem a tažný lze protahovat do drátu. Ne všechny kovy však mají tyto vlastnosti ve stejné míře."],
        [5,"Který kov je nejreaktivnější mezi uvedenými: Cu, Fe, Mg?","Hořčík (Mg)",["Měď (Cu)","Železo (Fe)","Všechny stejně"],"Hořčík je reaktivnější než železo a měď."],
        [5,"Jak se nazývá vrstva oxidu vznikající na hliníku?","Pasivační vrstva",["Galvanická vrstva","Emailová vrstva","Krystalová mřížka"],"Oxidová vrstva chrání hliník před korozí."]
      ]
    },
    {
      slug: "chem-sacharidy-tuky-bilkoviny",
      title: "Sacharidy, tuky a bílkoviny",
      desc: "Základní živiny: sacharidy, tuky a bílkoviny.",
      section: "Organická chemie",
      grade: 9,
      qs: [
        [1,"Která z uvedených složek běžné stravy může člověku přímo dodávat využitelnou energii?","Sacharidy",["Vitamíny","Voda","Minerály"],"Při zpracování sacharidů tělo získává energii. Voda, vitaminy ani minerální látky samy o sobě energii nedodávají."],
        [1,"Z čeho jsou tvořeny bílkoviny?","Z aminokyselin",["Z cukrů","Z tuků","Z vody"],"Bílkoviny jsou polypeptidy."],
        [1,"Jaký je sumární vzorec glukózy neboli hroznového cukru?","C₆H₁₂O₆",["C₁₂H₂₂O₁₁","(C₆H₁₀O₅)ₙ","C₂H₅OH"],"V molekule glukózy je šest atomů uhlíku, dvanáct atomů vodíku a šest atomů kyslíku."],
        [2,"Který z uvedených sacharidů je typickým zásobním polysacharidem rostlin?","Škrob",["Glukóza","Sacharóza","Fruktóza"],"Rostliny ukládají zásobní látky například ve formě škrobu. Jeho dlouhé řetězce jsou sestavené z glukózových jednotek."],
        [2,"Které složky tvoří základ molekuly běžného tuku, tedy triacylglycerolu?","Glycerol a mastné kyseliny",["Aminokyseliny","Glukóza a voda","Dusík a fosfor"],"Triacylglycerol je ester glycerolu a tří mastných kyselin. Nejde o jediný chemický prvek."],
        [2,"Které tři chemické prvky jsou zastoupeny v glukóze, sacharóze i škrobu?","Uhlík, vodík a kyslík",["Uhlík, dusík a síra","Sodík, vodík a chlor","Železo, kyslík a měď"],"Všechny tři uvedené sacharidy obsahují uhlík, vodík a kyslík. Obecný poměr vodíku a kyslíku 2 : 1 však nelze předpokládat pro všechny sacharidy a jejich deriváty."],
        [3,"Který sacharid je disacharid?","Sacharóza",["Glukóza","Škrob","Celulóza"],"Sacharóza se skládá ze dvou monosacharidů."],
        [3,"Co je celulóza?","Polysacharid tvořící buněčné stěny rostlin",["Tuk v mléce","Bílkovina krve","Vitamin"],"Celulóza je stavební látka rostlinných buněk."],
        [3,"Které stavební jednotky získáme úplným rozštěpením všech peptidových vazeb v bílkovině?","Aminokyseliny",["Glukóza","Mastné kyseliny","Glycerol"],"Bílkovinný řetězec je složen z aminokyselin. Při částečném rozštěpení mohou zůstat kratší řetězce, při úplném jsou jednotlivé aminokyseliny oddělené."],
        [3,"Která vazba spojuje sousední aminokyseliny v hlavním řetězci bílkoviny?","Peptidová",["Iontová","Kovová","Vodíková"],"Peptidová vazba spojuje aminokyseliny do řetězce. Jiné vazby a přitažlivé síly, například vodíkové vazby, se podílejí na jeho prostorovém uspořádání."],
        [4,"Co znamená, že je mastná kyselina nasycená?","Mezi atomy uhlíku v jejím řetězci jsou jen jednoduché vazby",["V řetězci je právě jedna vazba C=C","V řetězci je několik vazeb C=C","Řetězec neobsahuje žádný uhlík"],"Rozhodují vazby mezi atomy uhlíku. Dvojná vazba mezi uhlíkem a kyslíkem v karboxylové skupině se zde nepočítá."],
        [4,"Jak se nazývá reakce tuku s hydroxidem sodným?","Zmýdelnění",["Esterifikace","Hydrogenace","Polymerace"],"Zmýdelněním vzniká mýdlo a glycerol."],
        [4,"Který prvek najdeme ve všech běžných bílkovinách, ale ne v glukóze, sacharóze ani škrobu?","Dusík",["Uhlík","Kyslík","Vodík"],"Aminokyseliny v bílkovinách obsahují dusík. Ve třech zmíněných sacharidech jsou jen uhlík, vodík a kyslík."],
        [5,"Který zápis se běžně používá pro polymerní řetězec škrobu s n opakujícími se jednotkami?","(C₆H₁₀O₅)ₙ",["C₆H₁₂O₆","C₁₂H₂₂O₁₁","C₂H₆O"],"Škrob obsahuje opakující se jednotky odvozené od glukózy. Zápis v závorce představuje jednotku řetězce, nikoli volnou molekulu glukózy."],
        [5,"Do které skupiny látek patří většina enzymů?","Bílkoviny",["Tuky","Sacharidy","Minerály"],"Většina enzymů jsou bílkoviny, které urychlují chemické reakce. Existují i výjimky, například některé molekuly RNA s katalytickou funkcí."]
      ]
    }
  ]
};
