// Doplňky pro zemepis-doplnky: 12 otázek na každou obtížnost pro dva kurzy.
// Původní kurzy mají jen 7 otázek na úroveň a všechny stejného typu, takže
// hra se po pár kolech opakovala. Nové otázky se ptají i opačně a přidávají
// státy, které v kurzu dosud nebyly.

const SVETADILY = ["Evropa", "Asie", "Afrika", "Severní Amerika", "Jižní Amerika", "Austrálie a Oceánie"];

// Pomocník: otázka na světadíl + tři špatné z ostatních světadílů.
function svetadil(level, stat, spravny) {
  const wrong = SVETADILY.filter((s) => s !== spravny).slice(0, 3);
  return [level, `Na kterém světadílu leží stát ${stat}?`, spravny, wrong, `${stat} leží na světadílu ${spravny}.`];
}

module.exports = { extra: {
  "zem-p-vlajky-a-statni-symboly": [
    // ---------- obtížnost 1 ----------
    svetadil(1, "Německo", "Evropa"),
    svetadil(1, "Francie", "Evropa"),
    svetadil(1, "Rusko", "Evropa"),
    [1, "Na kterém světadílu leží stát Česko?", "Evropa", ["Asie", "Afrika", "Jižní Amerika"], "Česko leží ve střední Evropě."],
    [1, "Který světadíl je největší?", "Asie", ["Evropa", "Afrika", "Austrálie a Oceánie"], "Asie je největší světadíl."],
    [1, "Který světadíl je nejmenší?", "Austrálie a Oceánie", ["Evropa", "Afrika", "Jižní Amerika"], "Austrálie je nejmenší světadíl."],
    [1, "Na kterém světadílu leží stát USA?", "Severní Amerika", ["Jižní Amerika", "Evropa", "Asie"], "Spojené státy leží v Severní Americe."],
    [1, "Na kterém světadílu leží stát Slovensko?", "Evropa", ["Asie", "Afrika", "Severní Amerika"], "Slovensko sousedí s Českem."],
    [1, "Na kterém světadílu leží stát Rakousko?", "Evropa", ["Asie", "Afrika", "Jižní Amerika"], "Rakousko leží ve střední Evropě."],
    [1, "Na kterém světadílu leží stát Itálie?", "Evropa", ["Afrika", "Asie", "Severní Amerika"], "Itálie je v jižní Evropě."],
    [1, "Na kterém světadílu leží stát Španělsko?", "Evropa", ["Afrika", "Asie", "Jižní Amerika"], "Španělsko leží na Pyrenejském poloostrově."],
    [1, "Na kterém světadílu leží stát Chorvatsko?", "Evropa", ["Asie", "Afrika", "Austrálie a Oceánie"], "Chorvatsko leží u Jaderského moře."],

    // ---------- obtížnost 2 ----------
    svetadil(2, "Belgie", "Evropa"),
    svetadil(2, "Řecko", "Evropa"),
    [2, "Na kterém světadílu leží stát Nigérie?", "Afrika", ["Asie", "Evropa", "Jižní Amerika"], "Nigérie leží v západní Africe."],
    [2, "Na kterém světadílu leží stát Peru?", "Jižní Amerika", ["Severní Amerika", "Afrika", "Asie"], "Peru leží v Jižní Americe."],
    [2, "Na kterém světadílu leží stát Vietnam?", "Asie", ["Afrika", "Evropa", "Austrálie a Oceánie"], "Vietnam leží v jihovýchodní Asii."],
    [2, "Na kterém světadílu leží stát Mali?", "Afrika", ["Asie", "Evropa", "Severní Amerika"], "Mali leží v západní Africe."],
    [2, "Na kterém světadílu leží stát Chile?", "Jižní Amerika", ["Severní Amerika", "Asie", "Afrika"], "Chile leží na západě Jižní Ameriky."],
    [2, "Na kterém světadílu leží stát Finsko?", "Evropa", ["Asie", "Afrika", "Severní Amerika"], "Finsko leží v severní Evropě."],
    [2, "Na kterém světadílu leží stát Írán?", "Asie", ["Afrika", "Evropa", "Austrálie a Oceánie"], "Írán leží v jihozápadní Asii."],
    [2, "Na kterém světadílu leží stát Mongolsko?", "Asie", ["Evropa", "Afrika", "Severní Amerika"], "Mongolsko leží ve vnitrozemí Asie."],
    [2, "Na kterém světadílu leží stát Tunisko?", "Afrika", ["Evropa", "Asie", "Jižní Amerika"], "Tunisko leží v severní Africe."],

    [2, "Na kterém světadílu leží stát Irsko?", "Evropa", ["Asie", "Afrika", "Severní Amerika"], "Irsko je ostrov v západní Evropě."],
    // ---------- obtížnost 3 ----------
    svetadil(3, "Kolumbie", "Jižní Amerika"),
    svetadil(3, "Indonésie", "Asie"),
    [3, "Na kterém světadílu leží stát Pákistán?", "Asie", ["Afrika", "Evropa", "Jižní Amerika"], "Pákistán leží v jižní Asii."],
    [3, "Na kterém světadílu leží stát Etiopie?", "Afrika", ["Asie", "Evropa", "Austrálie a Oceánie"], "Etiopie leží ve východní Africe."],
    [3, "Na kterém světadílu leží stát Bolívie?", "Jižní Amerika", ["Severní Amerika", "Afrika", "Asie"], "Bolívie leží ve vnitrozemí Jižní Ameriky."],
    [3, "Na kterém světadílu leží stát Lotyšsko?", "Evropa", ["Severní Amerika", "Asie", "Afrika"], "Lotyšsko leží v Pobaltí."],
    [3, "Na kterém světadílu leží stát Thajsko?", "Asie", ["Afrika", "Evropa", "Austrálie a Oceánie"], "Thajsko leží v jihovýchodní Asii."],
    [3, "Na kterém světadílu leží stát Ghana?", "Afrika", ["Asie", "Evropa", "Jižní Amerika"], "Ghana leží v západní Africe."],
    [3, "Na kterém světadílu leží stát Uruguay?", "Jižní Amerika", ["Severní Amerika", "Afrika", "Asie"], "Uruguay leží na jihovýchodě Jižní Ameriky."],
    [3, "Na kterém světadílu leží stát Norsko?", "Evropa", ["Asie", "Afrika", "Severní Amerika"], "Norsko leží ve Skandinávii."],
    [3, "Na kterém světadílu leží stát Filipíny?", "Asie", ["Afrika", "Evropa", "Austrálie a Oceánie"], "Filipíny jsou ostrovní stát v Asii."],

    [3, "Na kterém světadílu leží stát Zambie?", "Afrika", ["Asie", "Evropa", "Jižní Amerika"], "Zambie leží v jižní Africe."],
    // ---------- obtížnost 4 ----------
    svetadil(4, "Guatemala", "Severní Amerika"),
    svetadil(4, "Kazachstán", "Asie"),
    [4, "Na kterém světadílu leží stát Senegal?", "Afrika", ["Asie", "Evropa", "Jižní Amerika"], "Senegal leží v západní Africe."],
    [4, "Na kterém světadílu leží stát Ekvádor?", "Jižní Amerika", ["Severní Amerika", "Afrika", "Asie"], "Ekvádor leží na rovníku v Jižní Americe."],
    [4, "Na kterém světadílu leží stát Bangladéš?", "Asie", ["Afrika", "Evropa", "Austrálie a Oceánie"], "Bangladéš leží v jižní Asii."],
    [4, "Na kterém světadílu leží stát Chorvatsko a Řecko?", "Evropa", ["Asie", "Afrika", "Severní Amerika"], "Řecko i Chorvatsko leží v Evropě."],
    [4, "Na kterém světadílu leží stát Keňa a Tanzanie?", "Afrika", ["Asie", "Evropa", "Jižní Amerika"], "Keňa i Tanzanie leží ve východní Africe."],
    [4, "Na kterém světadílu leží stát Nový Zéland a Papua-Nová Guinea?", "Austrálie a Oceánie", ["Asie", "Afrika", "Jižní Amerika"], "Oba státy leží v Oceánii."],
    [4, "Na kterém světadílu leží stát Panama?", "Severní Amerika", ["Jižní Amerika", "Afrika", "Asie"], "Panama leží ve Střední Americe."],
    [4, "Na kterém světadílu leží stát Bělorusko?", "Evropa", ["Asie", "Afrika", "Severní Amerika"], "Bělorusko leží ve východní Evropě."],
    [4, "Na kterém světadílu leží stát Myanmar?", "Asie", ["Afrika", "Evropa", "Austrálie a Oceánie"], "Myanmar (Barma) leží v jihovýchodní Asii."],

    [4, "Na kterém světadílu leží stát Kanada a Mexiko?", "Severní Amerika", ["Jižní Amerika", "Afrika", "Asie"], "Kanada i Mexiko leží v Severní Americe."],
    // ---------- obtížnost 5 ----------
    svetadil(5, "Surinam", "Jižní Amerika"),
    svetadil(5, "Ázerbájdžán", "Asie"),
    [5, "Na kterém světadílu leží stát Zimbabwe?", "Afrika", ["Asie", "Evropa", "Jižní Amerika"], "Zimbabwe leží v jižní Africe."],
    [5, "Na kterém světadílu leží stát Paraguay?", "Jižní Amerika", ["Severní Amerika", "Afrika", "Asie"], "Paraguay leží ve vnitrozemí Jižní Ameriky."],
    [5, "Na kterém světadílu leží stát Laos?", "Asie", ["Afrika", "Evropa", "Austrálie a Oceánie"], "Laos leží v jihovýchodní Asii."],
    [5, "Na kterém světadílu leží stát Albánie a Severní Makedonie?", "Evropa", ["Asie", "Afrika", "Severní Amerika"], "Oba státy leží na Balkáně."],
    [5, "Na kterém světadílu leží stát Mali a Niger?", "Afrika", ["Asie", "Evropa", "Jižní Amerika"], "Oba státy leží v západní Africe."],
    [5, "Na kterém světadílu leží stát Východní Timor?", "Asie", ["Afrika", "Evropa", "Austrálie a Oceánie"], "Východní Timor leží v jihovýchodní Asii."],
    [5, "Na kterém světadílu leží stát Kostarika?", "Severní Amerika", ["Jižní Amerika", "Afrika", "Asie"], "Kostarika leží ve Střední Americe."],
    [5, "Na kterém světadílu leží stát Moldavsko?", "Evropa", ["Asie", "Afrika", "Severní Amerika"], "Moldavsko leží ve východní Evropě."],
    [5, "Na kterém světadílu leží stát Kambodža?", "Asie", ["Afrika", "Evropa", "Austrálie a Oceánie"], "Kambodža leží v jihovýchodní Asii."],
    [5, "Na kterém světadílu leží stát Papua-Nová Guinea?", "Austrálie a Oceánie", ["Asie", "Afrika", "Jižní Amerika"], "Papua-Nová Guinea leží v Oceánii."],
  ],
} };
