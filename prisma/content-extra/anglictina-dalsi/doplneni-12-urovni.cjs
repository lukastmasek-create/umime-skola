// Doplňky pro kurz Travel English (aj-cestovani): 12 otázek na každou obtížnost.
// Cíl: každá hra jde dohrát z vlastní obtížnosti a kola se neopakují.
// Otázky se záměrně ptají jinak než ty stávající, aby se nezdvojovaly.
module.exports = { extra: {
  "aj-cestovani": [
    // ---------- obtížnost 1: úplné základy, jednotlivá slova ----------
    [1, "Jak anglicky řekneme „vlak“?", "train", ["bus", "plane", "ship"], "train = vlak."],
    [1, "Jak anglicky řekneme „auto“?", "car", ["train", "bike", "plane"], "car = auto."],
    [1, "Jak anglicky řekneme „letenka“?", "plane ticket", ["bus ticket", "map", "passport"], "plane ticket = letenka."],
    [1, "Jak anglicky řekneme „peníze“?", "money", ["ticket", "luggage", "map"], "money = peníze."],
    [1, "Co znamená anglické slovo bus?", "autobus", ["vlak", "letadlo", "loď"], "bus = autobus."],
    [1, "Co znamená anglické slovo taxi?", "taxík", ["vlak", "kolo", "loď"], "taxi = taxík."],
    [1, "Co znamená anglické slovo luggage?", "zavazadla", ["jízdenka", "mapa", "pas"], "luggage = zavazadla."],
    [1,"Jak anglicky vyjádříš „letět“ jako způsob cestování?","to fly",["to drive","to swim","to walk"],"Fly znamená letět. Drive, swim a walk popisují jízdu autem, plavání a chůzi."],
    [1,"Který anglický výraz znamená „cesta zpět“ ve spojení „on the …“?","way back",["way out","first day","next train"],"„On the way back“ znamená na cestě zpět. „Round trip“ by zahrnovalo cestu tam i zpět."],
    [1, "Jak anglicky řekneme „kde“?", "where", ["when", "who", "why"], "where = kde."],
    [1, "Jak anglicky řekneme „kdy“?", "when", ["where", "who", "what"], "when = kdy."],
    [1, "Jak anglicky řekneme „prosím“ (při podání věci)?", "here you are", ["thank you", "excuse me", "goodbye"], "Here you are = tady máte."],

    // ---------- obtížnost 2: jednoduché fráze a otázky ----------
    [2, "Jak se anglicky zeptáš, kolik to stojí?", "How much does it cost?", ["How many does it cost?", "How long does it cost?", "How old does it cost?"], "How much = kolik (cena)."],
    [2, "Jak anglicky řekneme „Nerozumím“?", "I don't understand.", ["I don't know.", "I don't speak.", "I don't hear."], "I don't understand = nerozumím."],
    [2, "Jak se anglicky zeptáš na cestu k nádraží?", "How do I get to the station?", ["How do I go the station?", "Where is go station?", "How I get station?"], "„get to“ = dostat se na."],
    [2,"Přelož otázku „Mluvíte anglicky?“ Použij obvyklý slovosled otázky s pomocným slovesem.","Do you speak English?",["Are you speak English?","Do you speaks English?","Does you speak English?"],"V přítomném prostém čase použijeme u „you“ otázku „Do you speak English?“"],
    [2, "Co znamená fráze „at the airport“?", "na letišti", ["ve vlaku", "na nádraží", "v hotelu"], "airport = letiště."],
    [2, "Jak anglicky řekneme „kolik je hodin?“?", "What time is it?", ["What hour is it?", "How time is it?", "Which time is it?"], "What time is it? = kolik je hodin."],
    [2, "Jak anglicky řekneme „dnes“ a „zítra“?", "today and tomorrow", ["yesterday and today", "today and tonight", "tomorrow and yesterday"], "today = dnes, tomorrow = zítra."],
    [2, "Jak anglicky řekneme „velmi daleko“?", "very far", ["very near", "very long", "very old"], "far = daleko."],
    [2, "Jak anglicky řekneme „Musím jít“?", "I have to go.", ["I has to go.", "I am have go.", "I must go to."], "have to = muset."],
    [2, "Co znamená „Can I help you?“?", "Mohu vám pomoci?", ["Kde bydlíte?", "Kolik to stojí?", "Kam jdete?"], "Can I help you = mohu pomoci."],
    [2, "Jak anglicky řekneme „jednosměrná jízdenka“?", "one-way ticket", ["return ticket", "day ticket", "child ticket"], "one-way = jednosměrný."],
    [2, "Jak anglicky řekneme „vpravo“ a „vlevo“?", "right and left", ["left and straight", "right and straight", "straight and back"], "right = vpravo, left = vlevo."],

    // ---------- obtížnost 3: souvislejší věty ----------
    [3, "Doplň: I would like ... book a room.", "to", ["for", "at", "in"], "would like to = chtěl bych."],
    [3, "Doplň: How long ... the flight take?", "does", ["do", "is", "are"], "How long does… = jak dlouho trvá."],
    [3, "Doplň: We arrived ... London yesterday.", "in", ["at", "to", "on"], "arrive in + město/země."],
    [3,"Doplň význam „Hledám svůj cestovní pas“: „I’m looking … my passport.“","for",["at","after","to"],"Look for znamená hledat. Look at znamená dívat se na něco, look after znamená starat se o něco."],
    [3, "Která věta je správně?", "She has already checked in.", ["She has already check in.", "She have already checked in.", "She already has check in."], "have/has + 3. tvar."],
    [3, "Co znamená „The flight has been cancelled“?", "Let byl zrušen.", ["Let byl odložen.", "Let už odletěl.", "Let byl plný."], "cancelled = zrušený."],
    [3, "Co znamená „boarding now“?", "právě probíhá nástup", ["právě přistál", "je zpožděn", "je zrušen"], "boarding = nástup do letadla."],
    [3, "Která otázka je zdvořilá žádost?", "Could you help me, please?", ["You help me!", "Help me now.", "Do you help?"], "Could you…, please? = zdvořilá žádost."],
    [3, "Doplň: This is my first ... to London.", "visit", ["visiting", "visited", "visits"], "first visit = první návštěva."],
    [3, "Co znamená „I'd rather take the train“?", "Radši bych jel vlakem.", ["Musím jet vlakem.", "Už jsem jel vlakem.", "Nesnáším vlaky."], "I'd rather = raději bych."],
    [3,"Doplň výraz pro přihlášení při příjezdu: „We need to … at the hotel before noon.“","check in",["check out","check up","check off"],"Check in je přihlášení při příjezdu do hotelu. Check out je odhlášení při odjezdu."],
    [3, "Co znamená „The train leaves from platform 3“?", "Vlak odjíždí z nástupiště 3.", ["Vlak přijíždí na nástupiště 3.", "Vlak má zpoždění 3 minuty.", "Vlak stojí ve třetí ulici."], "leave from = odjíždět z."],

    // ---------- obtížnost 4: složitější vazby ----------
    [4, "Doplň: If I ... more money, I would travel more.", "had", ["have", "has", "having"], "2. kondicionál: If I had…, I would…"],
    [4, "Doplň: I'm used to ... early.", "getting up", ["get up", "got up", "gets up"], "be used to + -ing."],
    [4, "Co znamená „The hotel was fully booked“?", "Hotel byl plně obsazen.", ["Hotel byl zavřený.", "Hotel byl levný.", "Hotel byl nový."], "fully booked = plně obsazen."],
    [4, "Doplň: She insisted ... paying for dinner.", "on", ["to", "for", "at"], "insist on + -ing."],
    [4,"Která věta vyjadřuje dvě dokončené návštěvy Paříže vazbou pro zkušenost s návštěvou místa?","I've been to Paris twice.",["I've went to Paris twice.","I was to Paris twice.","I have be to Paris twice."],"Have been to používáme pro návštěvu místa, ze které jsme se už vrátili: I’ve been to Paris twice."],
    [4, "Co znamená „It's worth visiting“?", "Stojí za to to navštívit.", ["Nedá se to navštívit.", "Je to zavřené.", "Není to daleko."], "be worth + -ing = stát za to."],
    [4,"Doplň: By the time we arrived, the train ... already left.","had",["has","have","was"],"Vlak odjel ještě před naším příjezdem. Dřívější z těchto minulých dějů vyjadřuje předminulý čas „had already left“."],
    [4, "Co znamená „I'd rather not go there“?", "Radši bych tam nešel.", ["Musím tam jít.", "Už jsem tam byl.", "Určitě tam půjdu."], "would rather not = raději ne."],
    [4, "Doplň: He suggested ... a taxi instead.", "taking", ["take", "to take", "took"], "suggest + -ing."],
    [4, "Co znamená „The view was breathtaking“?", "Výhled byl dechberoucí.", ["Výhled byl zakrytý.", "Výhled byl obyčejný.", "Výhled byl zdarma."], "breathtaking = dechberoucí."],
    [4, "Doplň: We had our luggage ... at the airport.", "checked", ["check", "checking", "to check"], "have something done."],
    [4, "Co znamená „I'm on a tight budget“?", "Mám omezený rozpočet.", ["Mám hodně peněz.", "Nemám peněženku.", "Půjčil jsem si peníze."], "tight budget = omezený rozpočet."],

    // ---------- obtížnost 5: nuance a idiomy ----------
    [5, "Co znamená idiom „to be under the weather“?", "necítit se dobře", ["být na cestách", "být v pohodě", "být promočený"], "under the weather = necítit se dobře."],
    [5, "Co znamená „to get cold feet“?", "na poslední chvíli ztratit odvahu", ["nastydnout", "jít pěšky", "něco zapomenout"], "get cold feet = dostat strach."],
    [5, "Co znamená „to hit the road“?", "vyrazit na cestu", ["dostat se do nehody", "zabloudit", "vrátit se domů"], "hit the road = vyrazit."],
    [5, "Doplň: I wish I ... booked the earlier flight.", "had", ["have", "would", "did"], "I wish + had + 3. tvar (litování)."],
    [5, "Co znamená „There's no point in arguing“?", "Nemá smysl se hádat.", ["Je nutné se hádat.", "Není čas na hádku.", "Hádka skončila."], "There's no point in = nemá smysl."],
    [5, "Co znamená „off the beaten track“?", "mimo turistické trasy", ["na hlavní silnici", "zcela bez cest", "velmi daleko od města"], "off the beaten track = na odlehlém místě."],
    [5,"Doplň vazbu It’s high time s minulým časem prostým: „It’s high time we … going.“","started",["start","starts","have start"],"V této vazbě má started minulou podobu, ale význam se týká přítomnosti: Už je nejvyšší čas vyrazit."],
    [5, "Co znamená „to put up with something“?", "snášet něco nepříjemného", ["něco postavit", "něco odložit", "něco nabídnout"], "put up with = snášet."],
    [5, "Co znamená „a once-in-a-lifetime trip“?", "cesta jednou za život", ["každoroční cesta", "cesta na jeden den", "cesta bez zavazadel"], "once in a lifetime = jednou za život."],
    [5, "Doplň: Had I known, I ... have gone.", "would", ["will", "did", "had"], "Had I known…, I would have… (3. kondicionál)."],
    [5,"Cestovatel na měsíc odloží telefon i internet. Co v tomto kontextu znamená „to go off the grid“?","odpojit se od sítí a být nedostupný",["vypnout telefon jen na noc","ztratit mapu","jet bez letenky"],"V této situaci chce cestovatel na čas přestat být k zastižení. Spojení off the grid může jindy znamenat i život mimo veřejné sítě."],
    [5, "Co znamená „to make the most of it“?", "vytěžit z toho maximum", ["udělat toho co nejmíň", "něco pokazit", "něco odložit"], "make the most of = využít naplno."],
  ],
} };
