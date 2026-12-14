// Další otázky k Zeměpisu (základní kurzy 3.–6. ročníku, přidáno k existujícím).
// Načítá se přes prisma/build-courses-sql.cjs (content-extra/<název souboru>/*.cjs).
module.exports = {
  extra: {
    "zem-orientace-mapa": [
      [3,"Který přístroj využívá magnetické pole Země k orientaci v krajině?","kompas",["teploměr","barometr","hodiny"],"Střelka běžného kompasu se natáčí podle magnetického pole. Její směr se může od zeměpisného severu lišit."],
      [4,"Jak bývají na běžné turistické mapě barevně vyznačeny lesy?","zeleně",["modře","hnědě","černě"],"Zelená plocha na turistické mapě často znamená les. Na mapách výšek může znamenat něco jiného."],
      [5, "Jak se nazývá vedlejší světová strana mezi severem a východem?", "severovýchod", ["jihovýchod", "severozápad", "jihozápad"], "Severovýchod leží mezi severem a východem."],
    ],
    "zem-cr-priroda": [
      [3,"Jak se jmenuje nejvyšší hora Moravskoslezských Beskyd?","Lysá hora",["Praděd","Sněžka","Boubín"],"Lysá hora je nejvyšším vrcholem Moravskoslezských Beskyd. V dalších částech širšího pásma Beskyd leží i vyšší hory."],
      [4,"Které pohoří leží na severovýchodě Čech u hranice s Polskem a patří do něj Luční hora?","Krkonoše",["Brdy","Šumava","Křivoklátsko"],"Krkonoše zasahují do severních a severovýchodních Čech. Kromě Sněžky k nim patří i Luční hora."],
      [5,"Která řeka teče z Čech přes Děčín do německých Drážďan?","Labe",["Vltava","Ohře","Odra"],"Labe protéká Děčínem, u Hřenska překračuje státní hranici a v Německu pokračuje k Drážďanům."],
    ],
    "zem-cr-pamatky-mesta": [
      [3,"Kde stojí Lednický zámek?","na jižní Moravě",["na Vysočině","v Krkonoších","na Šumavě"],"Zámek v Lednici stojí na jižní Moravě v Lednicko-valtickém areálu. Ten zahrnuje i rozsáhlou upravenou krajinu."],
      [4,"Ve kterém městě prováděl Gregor Johann Mendel v klášterní zahradě pokusy s hrachem?","v Brně",["v Olomouci","v Opavě","v Ostravě"],"Mendel zkoumal dědičnost znaků hrachu v zahradě augustiniánského opatství na Starém Brně."],
      [5, "Které město leží u soutoku Labe a Orlice?", "Hradec Králové", ["Pardubice", "Litomyšl", "Chrudim"], "Hradec Králové leží u soutoku Labe a Orlice."],
    ],
    "zem-evropa-staty": [
      [3,"Které je hlavní město Litvy?","Vilnius",["Riga","Tallinn","Kyjev"],"Vilnius leží ve vnitrozemí na jihovýchodě Litvy. Riga je hlavním městem Lotyšska a Tallinn Estonska."],
      [4,"Které je hlavní město Slovinska?","Lublaň",["Záhřeb","Bělehrad","Sarajevo"],"Lublaň je hlavním městem Slovinska, jižního souseda Rakouska. Nezaměňuj Slovinsko se Slovenskem, jehož hlavním městem je Bratislava."],
      [5,"Který stát leží na západě Pyrenejského poloostrova a má za hlavní město Lisabon?","Portugalsko",["Itálie","Francie","Andorra"],"Portugalsko sdílí pozemní hranici jen se Španělskem, zatímco Andorra leží v horách mezi Španělskem a Francií."],
    ],
    "zem-evropa-priroda": [
      [3,"Které moře se rozkládá mezi italským pobřežím u Ancony a chorvatským pobřežím u Splitu?","Jaderské moře",["Egejské moře","Tyrhénské moře","Ligurské moře"],"Jaderské moře je severní částí prostoru mezi Apeninským a Balkánským poloostrovem. Jižněji se nachází Jónské moře."],
      [4, "Které pohoří leží v Norsku a Švédsku?", "Skandinávské pohoří", ["Pyreneje", "Karpaty", "Apeniny"], "Skandinávské pohoří se táhne přes Norsko a Švédsko."],
      [5,"Které moře omývá západní pobřeží dánské i německé části Jutského poloostrova?","Severní moře",["Baltské moře","Středozemní moře","Černé moře"],"Západní břeh Jutského poloostrova lemuje Severní moře. Na východě Německa a Dánska leží i Baltské moře, proto je důležitá světová strana."],
    ],
    "zem-svet-kontinenty": [
      [3,"Který oceán překoná loď na přímé plavbě od Madagaskaru k západní Austrálii?","Indický oceán",["Tichý oceán","Atlantský oceán","Severní ledový oceán"],"Madagaskar leží u jihovýchodní Afriky v Indickém oceánu. Tentýž oceán omývá i západní pobřeží Austrálie."],
      [4,"Ve kterém světadílu žila podle OSN v roce 2025 více než polovina obyvatel Země?","v Asii",["v Africe","v Evropě","v Severní Americe"],"Odhad pro Asii byl přes 4,8 miliardy lidí. Na celé Zemi přitom tehdy žilo zhruba 8,2 miliardy obyvatel."],
      [5,"Který kontinent má nejvyšší průměrnou nadmořskou výšku?","Antarktida",["Asie","Jižní Amerika","Afrika"],"Průměrnou nadmořskou výšku Antarktidy výrazně zvyšuje silný ledový příkrov. Neporovnáváme jen nejvyšší hory."],
    ],
    "zem-asie-afrika": [
      [3,"Které je hlavní město Myanmaru?","Nay Pyi Taw",["Jangún","Mandalaj","Bangkok"],"Nay Pyi Taw se nachází ve vnitrozemí Myanmaru. Dříve bylo hlavním městem země přístavní město Jangún."],
      [4, "Který africký stát je největší rozlohou?", "Alžírsko", ["Súdán", "Libye", "Egypt"], "Alžírsko je největší stát Afriky."],
      [5,"Který z uvedených států leží v Indickém oceánu jihozápadně od Indie a tvoří ho korálové atoly?","Maledivy",["Singapur","Bahrajn","Brunej"],"Maledivy se skládají z drobných korálových ostrovů. Bahrajn leží v Perském zálivu, Singapur u Malajského poloostrova."],
    ],
    "zem-ameriky-australie": [
      [3,"Které pohoří je nejdelším pevninským pohořím na světě?","Andy",["Skalnaté hory","Apalačské pohoří","Ural"],"Andy se táhnou podél západu Jižní Ameriky. Podmořské hřbety do tohoto srovnání nepočítáme."],
      [4,"Která metropole leží v Novém Jižním Walesu a podle australského statistického úřadu měla v červnu 2024 v celé metropolitní oblasti přes 5,5 milionu obyvatel?","Sydney",["Melbourne","Perth","Brisbane"],"Metropolitní oblast Sydney měla k 30. červnu 2024 přibližně 5,56 milionu obyvatel. Melbourne patří do státu Victoria."],
      [5, "Který průplav spojuje Atlantský a Tichý oceán?", "Panamský průplav", ["Suezský průplav", "Kielský průplav", "Korintský průplav"], "Panamský průplav spojuje dva oceány."],
    ],
    "zem-pocasi-podnebi": [
      [3,"Jak se nazývá vrstva vzduchu obklopující Zemi?","atmosféra",["litosféra","hydrosféra","biosféra"],"Atmosféra je plynný obal Země. Na rozdíl od hydrosféry ji tvoří hlavně dusík a kyslík ve vzduchu."],
      [4,"Jak se nazývá místní vánek, který ve dne často vane z chladnějšího moře na teplejší pevninu?","mořský vánek",["bóra","sirocco","föhn"],"Přes den se pevnina často ohřívá rychleji. Nad pevninou stoupá ohřátý vzduch a u země k pobřeží proudí chladnější vzduch od moře."],
      [5, "Co je teplotní inverze?", "stav, kdy teplota s výškou roste", ["teplota s výškou klesá", "vítr ze severu", "suchá půda"], "Při inverzi je teplejší vzduch nad chladnějším."],
    ],
    "zem-voda-krajina": [
      [3,"Jak obvykle nazýváme menší přírodní tok, který se může vlévat do řeky?","potok",["jezero","přehrada","rybník"],"Potok má vlastní koryto a menší průtok než velká řeka. Voda teče korytem a může se spojit s jiným potokem."],
      [4, "Jak se nazývá místo, kde se potok vlévá do řeky?", "soutok", ["pramen", "vodopád", "rozvodí"], "Soutok je místo spojení dvou toků."],
      [5,"Jak se přesně nazývá vodní plocha, kterou na řece vytvořila přehradní hráz?","přehradní nádrž",["říční pramen","jezerní břeh","vodní kanál"],"Hráz zadržuje vodu a za ní vzniká nádrž. Příkladem je Lipno na Vltavě."],
    ],
    "zem-cr-obyvatele-hospodarstvi": [
      [3,"Ve kterém městě založili sourozenci Baťovi roku 1894 obuvnický podnik?","ve Zlíně",["v Brně","v Opavě","v Plzni"],"Rodinný podnik vznikl ve Zlíně. Velký rozvoj obuvnického průmyslu pak ovlivnil i podobu tohoto města."],
      [4,"Který typ elektráren zajistil v roce 2024 podle ČSÚ přibližně 40 % hrubé výroby elektřiny v Česku?","jaderné elektrárny",["větrné elektrárny","solární elektrárny","vodní elektrárny"],"V roce 2024 se na hrubé výrobě elektřiny v Česku podílely jaderné elektrárny zhruba dvěma pětinami. Patří sem Temelín a Dukovany."],
      [5,"Co znamená nezaměstnanost?","stav, kdy člověk bez práce aktivně hledá zaměstnání a je připraven nastoupit",["dobrovolný odchod do důchodu","změnu jména firmy","práci na zkrácený úvazek"],"Ne každý člověk, který právě nepracuje, je nezaměstnaný. Při zjišťování nezaměstnanosti se sleduje i hledání práce a možnost nastoupit."],
    ],
    "zem-vesmir-zeme": [
      [3,"Která planeta sluneční soustavy má nejvyšší průměrnou teplotu povrchu?","Venuše",["Merkur","Mars","Jupiter"],"Kvůli silnému skleníkovému efektu má Venuše vyšší povrchovou teplotu než Merkur, přestože je dál od Slunce."],
      [4,"Jak se nazývá síla, která u povrchu Země působí na tělesa svisle dolů a zahrnuje i vliv otáčení Země?","tíhová síla",["třecí síla","odstředivá síla","vztlaková síla"],"Tíhová síla je výslednicí gravitační síly Země a odstředivé síly spojené s otáčením Země."],
      [5,"Která dvojice měsíců obíhá kolem Jupiteru?","Io a Europa",["Phobos a Deimos","Titan a Enceladus","Triton a Nereida"],"Io, Europa, Ganymed a Callisto obíhají kolem Jupiteru. Podle svého pozorovatele dostaly společný název Galileovy měsíce."],
    ],
  },
};
