// Doplňky pro zemepis-doplnky: nejvyšší hory světadílů.
// Kmenový kurz se ptá jen „Která hora je nejvyšší v oblasti X?“ a pak
// na nadmořské výšky; tady přidávám země, pohoří a prvenství.
module.exports = { extra: {
  "zem-p-nejvyssi-hory": [
    // --- obtížnost 1 ---
    [1,"Ve kterém pohoří se zvedá Mount Everest nad hranicí Nepálu a Číny?","v Himálaji",["v Andách","v Alpách","na Uralu"],"Himálaj se táhne jižní Asií. Patří do něj Mount Everest a řada dalších osmitisícovek."],
    [1,"Na kterém světadílu leží horský masiv Kilimandžáro?","v Africe",["v Asii","v Evropě","v Jižní Americe"],"Kilimandžáro leží v Tanzanii na východě Afriky. Jeho nejvyšší vrchol se jmenuje Uhuru."],
    [1,"Které pohoří se táhne podél západního pobřeží Jižní Ameriky?","Andy",["Alpy","Himálaj","Ural"],"Andy procházejí podél západního okraje Jižní Ameriky od severu k jihu. Jejich nejvyšší horou je Aconcagua."],
    [1,"Ve kterém českém pohoří najdeme Sněžku?","v Krkonoších",["na Šumavě","v Beskydech","v Jeseníkách"],"Sněžka je nejvyšším vrcholem Krkonoš. Praděd zase patří do Jeseníků."],
    [1,"Která hora je nejvyšší v Německu?","Zugspitze",["Grossglockner","Mont Blanc","Matterhorn"],"Zugspitze leží v Alpách na německo-rakouské hranici. S výškou 2 962 metrů je nejvyšším bodem Německa."],

    // --- obtížnost 2 ---
    [2,"Ve které zemi leží Aconcagua?","v Argentině",["v Chile","v Peru","v Bolívii"],"Aconcagua leží v argentinské provincii Mendoza. Hranice s Chile je nedaleko, ale samotný vrchol je v Argentině."],
    [2,"Která hora je nejvyšší v Rakousku?","Grossglockner",["Zugspitze","Matterhorn","K2"],"Grossglockner patří do Vysokých Taur a dosahuje 3 798 m n. m. Je tak vyšší než německá Zugspitze."],
    [2,"Na které hoře se nachází nejvýše položený bod Polska?","Rysy",["Gerlachovský štít","Sněžka","Babia hora"],"Polský vrchol Rysů na hranici se Slovenskem dosahuje podle polského statistického úřadu 2 499 m. Ještě vyšší vrchol této hory leží na Slovensku."],
    [2,"Ve kterém pohoří leží Mont Blanc?","v Alpách",["v Pyrenejích","v Karpatech","v Apeninách"],"Mont Blanc leží v západní části Alp. Je nejvyšší horou celého tohoto pohoří."],
    [2,"Ve kterém státě leží hora Denali neboli Mount McKinley?","ve Spojených státech amerických",["v Kanadě","v Mexiku","v Argentině"],"Hora se zvedá na Aljašce. Ta je jedním ze států USA a s Kanadou pouze sousedí."],

    // --- obtížnost 3 ---
    [3,"Která dvojice uskutečnila v roce 1953 první doložený výstup na vrchol Mount Everestu?","Edmund Hillary a Tenzing Norgay",["Roald Amundsen a Robert Scott","Reinhold Messner a Peter Habeler","George Mallory a Andrew Irvine"],"Doložený prvovýstup zvládli Edmund Hillary a Tenzing Norgay. U dřívější výpravy Malloryho a Irvina se dosažení vrcholu neprokázalo."],
    [3,"Ve které zemi leží Kilimandžáro?","v Tanzanii",["v Keni","v Ugandě","v Etiopii"],"Kilimandžáro se tyčí v severovýchodní Tanzanii, nedaleko Keni. Z keňské strany je vidět, ale vrchol leží v Tanzanii."],
    [3,"Která hora je nejvyšší v Turecku?","Ararat",["Elbrus","Damavand","Olymp"],"Velký Ararat je sopečná hora na východě Turecka. Jeho vrchol přesahuje 5 000 m nad mořem."],
    [3,"Která hora je nejvyšší na Novém Zélandu?","Mount Cook (Aoraki)",["Mount Kosciuszko","Puncak Jaya","Mount Erebus"],"Aoraki neboli Mount Cook leží v Jižních Alpách na Jižním ostrově Nového Zélandu. Australský Mount Kosciuszko leží v jiné zemi."],
    [3,"Které pohoří leží na hranici Francie a Španělska?","Pyreneje",["Alpy","Apeniny","Karpaty"],"Pyreneje tvoří přirozenou hranici mezi Francií a Španělskem. V jejich východní části leží i Andorra."],

    // --- obtížnost 4 ---
    [4,"Která hora je nejvyšší v Kanadě?","Mount Logan",["Denali","Mount Whitney","Mount Robson"],"Mount Logan na kanadském území Yukon dosahuje 5 959 m. Je nejvyšší horou Kanady a po aljašském Denali druhou nejvyšší v Severní Americe."],
    [4,"Která hora je nejvyšší v pevninské Austrálii?","Mount Kosciuszko",["Puncak Jaya","Uluru","Mount Cook"],"Mount Kosciuszko leží v Novém Jižním Walesu a dosahuje 2 228 metrů. Vyšší Puncak Jaya leží mimo australskou pevninu."],
    [4,"Ke které části Alp patří rakouský vrchol Grossglockner?","k Vysokým Taurám",["k Dolomitům","k Bernským Alpám","k Julským Alpám"],"Grossglockner leží v rakouských Vysokých Taurách, které jsou součástí Východních Alp."],
    [4,"Která hora je nejvyšší v Íránu?","Damavand",["Ararat","Elbrus","K2"],"Nejvyšším vrcholem Íránu je sopečná hora Damavand v pohoří Alborz. Leží jižně od Kaspického moře."],

    // --- obtížnost 5 ---
    [5,"Která hora je podle nadmořské výšky druhá nejvyšší na Zemi?","K2",["Kangčendženga","Lhotse","Makalu"],"K2 v pohoří Karákóram měří 8 611 m. Větší nadmořskou výšku má jen Mount Everest."],
    [5,"Který z uvedených alpských vrcholů jako jediný přesahuje výšku 4 800 m n. m.?","Mont Blanc",["Grossglockner","Matterhorn","Zugspitze"],"Mont Blanc je nejvyšší horou Alp. Matterhorn měří necelých 4 500 m, ostatní dvě nabídnuté hory nedosahují ani 4 000 m."],
    [5,"Která hora je nejvyšším vrcholem pohoří Ural?","Narodnaja",["Elbrus","Mont Blanc","Gerlachovský štít"],"Narodnaja v severní části Uralu měří přibližně 1 895 m. Elbrus patří k jinému pohoří, ke Kavkazu."],
    [5,"Který vrchol v masivu Tavan Bogd na hranici s Čínou je nejvyšším bodem Mongolska?","Chüjten (Khüiten)",["Chán Tengri","Munku-Sardyk","Elbrus"],"Nejvyšší bod Mongolska leží v Altaji na hoře Chüjten. Mongolský zeměměřický úřad pro ni používá název Хүйтэн уул."],
  ],
} };
