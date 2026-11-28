// Chemie: doplnění zbývajících kurzů (kyseliny, organika, prvky, voda, kovy).
// Formát: [zadání, správná odpověď, [tři špatné], obtížnost 1–5, vysvětlení]
"use strict";
const { compose } = require("./_compose.cjs");
const G = require("./_gen.cjs");

const B = {};

B["chem-kyseliny-zasady"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["kyselina", "látka s pH menším než 7"],
    ["zásada", "látka s pH větším než 7"],
    ["pH", "míra kyselosti nebo zásaditosti"],
    ["neutralizace", "reakce kyseliny a zásady za vzniku soli a vody"],
    ["sůl", "produkt neutralizace"],
    ["kyselina chlorovodíková", "kyselina obsažená v žaludku"],
    ["kyselina sírová", "nejsilnější průmyslová kyselina"],
    ["kyselina octová", "kyselina obsažená v octu"],
    ["hydroxid sodný", "silná zásada zvaná louh"],
    ["červený lakmus", "indikátor modrající v zásadách"],
  ], 0),
  ...G.records([
    ["neutralizace", "reakce kyseliny a zásady"], ["pH", "míra kyselosti"],
    ["kyselina octová", "kyselina v octě"], ["hydroxid sodný", "silná zásada"],
  ], 0),
], { avoid, seed: 5001 });

B["chem-kyseliny-zasady-bezpecnost"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["ochranné brýle", "pomůcka při práci s kyselinami"],
    ["kyselinu lít do vody", "správný postup při ředění"],
    ["vodu do kyseliny nelít", "častá chyba při ředění"],
    ["poleptání", "zranění způsobené kyselinou"],
    ["hasič", "pomoc při poleptání oka vodou"],
    ["velké množství vody", "první pomoc při poleptání"],
    ["označení nebezpečí", "výstražný symbol na obalu"],
    ["zásady jsou žíravé", "vlastnost hydroxidů"],
    ["nést ve dvou rukou", "způsob přenášení nádob"],
    ["rýhy na rukou", "důsledek poleptání kyselinou"],
  ], 0),
  ...G.records([
    ["ochranné brýle", "ochrana očí"], ["poleptání", "zranění kyselinou"],
    ["velké množství vody", "první pomoc při poleptání"], ["sůl a voda", "produkty neutralizace"],
  ], 0),
], { avoid, seed: 5011 });

B["chem-uhlovodiky-organika"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["uhlovodík", "sloučenina uhlíku a vodíku"],
    ["methan", "nejjednodušší uhlovodík"],
    ["ethan", "uhlovodík se dvěma atomy uhlíku"],
    ["propan-butan", "směs užívaná jako palivo"],
    ["ethen", "uhlovodík s dvojnou vazbou"],
    ["ethyn", "uhlovodík s trojnou vazbou"],
    ["benzen", "aromatický uhlovodík"],
    ["nafta a benzín", "produkty zpracování ropy"],
    ["ropná skvrna", "znečištění moří ropou"],
    ["ether", "těkavá organická sloučenina"],
  ], 0),
  ...G.records([
    ["methan", "nejjednodušší uhlovodík"], ["benzen", "aromatický uhlovodík"],
    ["propan-butan", "palivo v láhvi"], ["ethen", "uhlovodík s dvojnou vazbou"],
  ], 0),
], { avoid, seed: 5021 });

B["chem-organicka-chemie"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["organická chemie", "chemie sloučenin uhlíku"],
    ["uhlík", "prvek tvořící základ organických látek"],
    ["C-C vazba", "vazba mezi atomy uhlíku"],
    ["ethanol", "alkohol vznikající kvašením"],
    ["methanol", "jedovatý alkohol"],
    ["kyselina octová", "karboxylová kyselina v octu"],
    ["aminokyselina", "stavební jednotka bílkovin"],
    ["polymer", "makromolekula vzniká z monomerů"],
    ["mučivý methanol", "způsobuje slepotu"],
    ["glukóza", "jednoduchý cukr"],
  ], 0),
  ...G.records([
    ["organická chemie", "chemie sloučenin uhlíku"], ["ethanol", "alkohol z kvašení"],
    ["methanol", "jedovatý alkohol"], ["polymer", "makromolekula"],
  ], 0),
], { avoid, seed: 5031 });

B["chem-prvky-slouceniny"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["prvek", "látka z jednoho druhu atomů"],
    ["sloučenina", "látka z atomů více prvků"],
    ["atom", "nejmenší částice prvku"],
    ["molekula", "částice ze spojených atomů"],
    ["periodická tabulka", "přehled chemických prvků"],
    ["chemická značka", "označení prvku písmeny"],
    ["H₂O", "vzorec vody"],
    ["kov", "prvek vedoucí proud a teplo"],
    ["nekov", "prvek nevedoucí proud"],
    ["proton", "kladně nabitá částice jádra"],
  ], 0),
  ...G.records([
    ["prvek", "látka z jednoho druhu atomů"], ["sloučenina", "látka z více prvků"],
    ["H₂O", "vzorec vody"], ["periodická tabulka", "přehled prvků"],
  ], 0),
], { avoid, seed: 5041 });

B["chem-vzduch-kyslik"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["kyslík", "plyn potřebný k dýchání"],
    ["dusík", "nejvíce zastoupený plyn ve vzduchu"],
    ["oxid uhličitý", "plyn vznikající dýcháním a hořením"],
    ["hoření", "reakce s kyslíkem za vzniku tepla"],
    ["oxidace", "slučování s kyslíkem"],
    ["fotosyntéza", "děj produkující kyslík"],
    ["ozon", "tříatomová molekula kyslíku"],
    ["21 % kyslíku", "podíl kyslíku ve vzduchu"],
    ["78 % dusíku", "podíl dusíku ve vzduchu"],
    ["kyslík kapalný", "modrá kapalina"],
  ], 0),
  ...G.records([
    ["dusík", "nejvíce zastoupený plyn"], ["kyslík", "plyn nutný k dýchání"],
    ["oxid uhličitý", "plyn ze dýchání"], ["ozon", "tříatomová molekula kyslíku"],
  ], 0),
], { avoid, seed: 5051 });

B["chem-vodik-voda"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["vodík", "nejlehčí prvek"],
    ["voda", "sloučenina vodíku a kyslíku"],
    ["H₂O", "chemický vzorec vody"],
    ["destilovaná voda", "čistá voda bez minerálů"],
    ["tvrdá voda", "voda s vysokým obsahem minerálů"],
    ["minerální voda", "voda s rozpuštěnými minerály"],
    ["elektrolýza vody", "rozklad vody na vodík a kyslík"],
    ["vodní pára", "plynné skupenství vody"],
    ["led", "pevné skupenství vody"],
    ["zákal vody", "přítomnost nerozpuštěných látek"],
  ], 0),
  ...G.records([
    ["vodík", "nejlehčí prvek"], ["H₂O", "vzorec vody"],
    ["destilovaná voda", "voda bez minerálů"], ["elektrolýza", "rozklad vody proudem"],
  ], 0),
], { avoid, seed: 5061 });

B["chem-kovy-koroze"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["koroze", "postupné rozrušování kovu"],
    ["rez", "produkt koroze železa"],
    ["železo", "kov, který nejčastěji rezaví"],
    ["pozinkování", "ochrana oceli vrstvou zinku"],
    ["nátěr", "ochrana kovu barvou"],
    ["legování", "přidání jiných kovů do slitiny"],
    ["nerezavějící ocel", "slitina železa a chromu"],
    ["hliník", "kov kryjící se ochrannou vrstvou"],
    ["galvanické pokovování", "ochrana kovu elektrolyticky"],
    ["vlhkost a kyslík", "podmínky pro vznik rzi"],
  ], 0),
  ...G.records([
    ["koroze", "rozrušování kovu"], ["rez", "produkt koroze železa"],
    ["pozinkování", "ochrana zinkem"], ["nerezavějící ocel", "slitina železa a chromu"],
  ], 0),
], { avoid, seed: 5071 });

B["chem-sacharidy-tuky-bilkoviny"] = ({ avoid = [] } = {}) => compose([
  ...G.feature([
    ["sacharid", "látka zvaná cukr nebo škrob"],
    ["glukóza", "jednoduchý cukr v krvi"],
    ["škrob", "zásobní sacharid rostlin"],
    ["celulóza", "stavební látka rostlinných buněk"],
    ["tuk", "látka ze sloučeniny glycerolu a mastných kyselin"],
    ["bílkovina", "látka z aminokyselin"],
    ["aminokyselina", "stavební jednotka bílkovin"],
    ["potravinový trojúhelník", "přehled živin"],
    ["enzym", "bílkovina urychlující reakce"],
    ["tuk jako zásobní látka", "funkce tuků v těle"],
  ], 0),
  ...G.records([
    ["glukóza", "jednoduchý cukr"], ["škrob", "zásobní sacharid rostlin"],
    ["bílkovina", "látka z aminokyselin"], ["celulóza", "stavební látka rostlin"],
  ], 0),
], { avoid, seed: 5081 });

module.exports = B;
