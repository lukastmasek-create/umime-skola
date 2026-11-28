// Doplňky pro zemepis-doplnky: řeky a moře, do kterých ústí.
// Kmenový kurz má jen otázky „Do kterého moře ústí X?“ (a část z nich je
// gramaticky špatně – „Do které řeky se vlévá Nil?“), tady přidávám přítoky,
// prameny, státy a soutoky.
module.exports = { extra: {
  "zem-p-reky-more": [
    // --- obtížnost 1 ---
    [1, "Která řeka protéká Prahou?", "Vltava", ["Labe", "Ohře", "Berounka"], "Vltava, Praha."],
    [1, "Která řeka protéká Paříží?", "Seina", ["Loire", "Rhôna", "Garonna"], "Seina, Paříž."],
    [1, "Která řeka protéká Londýnem?", "Temže", ["Severn", "Trent", "Mersey"], "Temže, Londýn."],
    [1, "Která řeka protéká Vídní?", "Dunaj", ["Inn", "Morava", "Váh"], "Dunaj, Vídeň."],
    [1, "Která řeka protéká Římem?", "Tibera", ["Arno", "Pád", "Adiže"], "Tibera, Řím."],

    // --- obtížnost 2 ---
    [2, "Který přítok se vlévá do Labe u Mělníka?", "Vltava", ["Ohře", "Jizera", "Berounka"], "Vltava se vlévá do Labe."],
    [2, "Do které řeky se vlévá Morava?", "do Dunaje", ["do Labe", "do Odry", "do Vltavy"], "Morava-Dunaj."],
    [2, "Která řeka protéká Budapeští?", "Dunaj", ["Tisa", "Dráva", "Sáva"], "Dunaj dělí Budapešť."],
    [2, "Která řeka protéká Bělehradem?", "Dunaj", ["Tisa", "Dráva", "Váh"], "Bělehrad leží na Dunaji."],
    [2, "Která řeka protéká Krakovem a Varšavou?", "Visla", ["Odra", "Warta", "Bug"], "Visla protéká Krakovem i Varšavou."],

    // --- obtížnost 3 ---
    [3, "Která řeka je nejvodnatější v Africe?", "Kongo", ["Nil", "Niger", "Zambezi"], "Kongo má největší průtok."],
    [3, "Která řeka tvoří hranici mezi USA a Mexikem?", "Rio Grande", ["Mississippi", "Colorado", "Rio Pecos"], "Rio Grande, hranice."],
    [3, "Která řeka protéká Bagdádem?", "Tigris", ["Eufrat", "Jordán", "Kárún"], "Tigris, Bagdád."],
    [3, "Do kterého moře ústí řeka Eufrat?", "do Perského zálivu", ["do Černého moře", "do Kaspického moře", "do Rudého moře"], "Eufrat a Tigris, Šatt al-Arab."],

    // --- obtížnost 4 ---
    [4, "Která řeka pramení v Krkonoších a ústí do Severního moře?", "Labe", ["Odra", "Vltava", "Morava"], "Labe pramení v Krkonoších."],
    [4, "Která řeka protéká Innsbruckem?", "Inn", ["Dunaj", "Isar", "Salzach"], "Inn, Innsbruck."],
    [4, "Která řeka je nejdelší v Polsku?", "Visla", ["Odra", "Warta", "Bug"], "Visla 1047 km."],
    [4, "Která řeka napájí Asuánskou přehradu?", "Nil", ["Kongo", "Niger", "Modrý Nil"], "Nil, Asuán."],

    // --- obtížnost 5 ---
    [5, "Který přítok přivádí do Nilu nejvíc vody?", "Modrý Nil", ["Bílý Nil", "Atbara", "Sobat"], "Modrý Nil z Etiopie."],
    [5, "Která řeka je nejdelší v Austrálii?", "Murray", ["Darling", "Murrumbidgee", "Lachlan"], "Murray-Darling."],
    [5, "Do kterého moře ústí řeka Jenisej?", "do Karského moře", ["do Laptevova moře", "do Barentsova moře", "do Černého moře"], "Jenisej, Karské moře."],
    [5, "Které dvě řeky se stékají v Plzni?", "Mže a Radbuza", ["Vltava a Sázava", "Labe a Ohře", "Otava a Vltava"], "Mže a Radbuza tvoří Berounku."],
    [5, "Která je nejdelší řeka v Jižní Americe?", "Amazonka", ["Paraná", "Orinoko", "São Francisco"], "Amazonka, 6400 km."],
  ],
} };
