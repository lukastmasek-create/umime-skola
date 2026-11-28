// Továrny na fakta: stejná data, ale jiné formulace podle `style`, takže
// kurzy o stejném tématu nedostanou identické otázky.
"use strict";

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

// styl = index do pole formulací (cyklicky)
const st = (list, style) => list[((style % list.length) + list.length) % list.length];

// státy → hlavní města
function capitals(list, style = 0, { reverse = true, level } = {}) {
  const forwards = [
    (r) => `Které město je hlavním městem státu ${r[0]}?`,
    (r) => `Jak se jmenuje hlavní město státu ${r[0]}?`,
    (r) => `Ve kterém městě sídlí vláda státu ${r[0]}?`,
    (r) => `Které z měst je hlavní město ${gen(r[0])}?`,
  ];
  const backwards = [
    (r) => `Hlavním městem kterého státu je ${r[1]}?`,
    (r) => `Ke kterému státu patří hlavní město ${r[1]}?`,
  ];
  const out = list.map((r, i) => [
    [st(forwards, style)(r)],
    r[1],
    list.map((x) => x[1]),
    level ? level(r, i) : 1 + (i % 5),
    `Hlavní město ${r[0]} je ${r[1]}.`,
  ]);
  if (reverse) {
    out.push(
      ...list.map((r, i) => [
        [st(backwards, style)(r)],
        r[0],
        list.map((x) => x[0]),
        level ? level(r, i) : 1 + (i % 5),
        `${r[1]} je hlavní město státu ${r[0]}.`,
      ])
    );
  }
  return out;
}

// pomocný tvar 2. pádu pro „hlavní město Norska“
function gen(name) {
  return `${name}`;
}

// region → centrum (kraje, okresy…)
function regionCentres(list, labels, style = 0) {
  const { region, centre } = labels;
  const forwards = [
    (r) => `Které město je ${centre} ${region} ${r[0]}?`,
    (r) => `Jaké město je ${centre} ${region} ${r[0]}?`,
    (r) => `Kde sídlí vedení ${region} ${r[0]}?`,
  ];
  const backwards = [
    (r) => `${cap(centre)} kterého územního celku je ${r[1]}?`,
    (r) => `Ke kterému celku patří ${centre} ${r[1]}?`,
  ];
  return list
    .map((r, i) => [
      [st(forwards, style)(r)],
      r[1],
      list.map((x) => x[1]),
      1 + (i % 5),
      `${r[0]}: ${r[1]}.`,
    ])
    .concat(
      list.map((r, i) => [
        [st(backwards, style)(r)],
        r[0],
        list.map((x) => x[0]),
        1 + (i % 5),
        `${r[1]} – ${r[0]}.`,
      ])
    );
}

// „Kde leží X?“ (město → kraj/země)
function whereIs(list, question, style = 0) {
  const forms = [
    (q) => `Ve kterém kraji leží město ${q[0]}?`,
    (q) => `Do kterého kraje patří ${q[0]}?`,
    (q) => `Který kraj má ve svém území město ${q[0]}?`,
  ];
  return list.map((r, i) => [
    [st(forms, style)(r)],
    r[1],
    list.map((x) => x[1]),
    1 + (i % 5),
    `${r[0]} leží v: ${r[1]}.`,
  ]);
}

// pohoří → nejvyšší hora
function ranges(list, style = 0) {
  const forms = [
    (r) => `Jak se jmenuje nejvyšší hora pohoří ${r[0]}?`,
    (r) => `Která hora je nejvyšší v pohoří ${r[0]}?`,
    (r) => `Jaký vrchol je nejvyšší v ${r[0]}?`,
  ];
  const back = [
    (r) => `Ve kterém pohoří leží hora ${r[1]}?`,
    (r) => `Do kterého pohoří patří vrchol ${r[1]}?`,
  ];
  return list
    .map((r, i) => [
      [st(forms, style)(r)],
      r[1],
      list.map((x) => x[1]),
      1 + (i % 5),
      `Nejvyšší hora pohoří ${r[0]} je ${r[1]}.`,
    ])
    .concat(
      list.map((r, i) => [
        [st(back, style)(r)],
        r[0],
        list.map((x) => x[0]),
        1 + (i % 5),
        `${r[1]} je nejvyšší hora pohoří ${r[0]}.`,
      ])
    );
}

// řeka → co/ kam teče
function riverFlow(list, style = 0) {
  const forms = [
    (r) => `Do které řeky se vlévá ${r[0]}?`,
    (r) => `Která řeka přijímá vody ${r[0] ? r[0] : ""}?`,
    (r) => `Kam ústí řeka ${r[0]}?`,
  ];
  return list.map((r, i) => [
    [style === 2 ? `Kam ústí řeka ${r[0]}?` : st(forms, style)(r)],
    r[1],
    list.map((x) => x[1]),
    1 + (i % 5),
    `${r[0]} → ${r[1]}.`,
  ]);
}

// obecné: pojem → popis („Co je X?“ i obráceně „Který pojem znamená…“)
function concepts(list, style = 0) {
  const a = list.map((r, i) => [
    [style % 2 === 0 ? `Co je ${r[0]}?` : `Co znamená pojem ${r[0]}?`],
    r[1],
    list.map((x) => x[1]),
    1 + (i % 5),
    `${r[0]}: ${r[1]}.`,
  ]);
  const b = list.map((r, i) => [
    [style % 2 === 0 ? `Který pojem znamená „${r[1]}“?` : `Jak se nazývá jev: ${r[1]}?`],
    r[0],
    list.map((x) => x[0]),
    1 + ((i + 2) % 5),
    `Jde o ${r[0]}.`,
  ]);
  return a.concat(b);
}

// vlastnost → nositel (rekordy: „Co je nej…?“)
function records(list, style = 0) {
  const forms = [
    (r) => `Co je ${r[1]}?`,
    (r) => `Který útvar je ${r[1]}?`,
    (r) => `Jak se jmenuje ${r[1]}?`,
  ];
  return list.map((r, i) => [
    [st(forms, style)(r)],
    r[0],
    list.map((x) => x[0]),
    1 + (i % 5),
    `${cap(r[1])}: ${r[0]}.`,
  ]);
}

// číselná fakta: „Kolik …?“
function numbers(list, style = 0) {
  const forms = [
    (r) => r[0],
    (r) => `${r[0]} (jinak formulováno)`,
  ];
  return list.map((r, i) => [
    [st(forms, style)(r)],
    r[1],
    list.map((x) => x[1]),
    1 + (i % 5),
    `${r[2] || r[1]}`,
  ]);
}


// stát → světadíl (kontrolní otázka k hlavním městům)
function capitalContinent(list, continent, style = 0) {
  const forms = [
    (r) => `Na kterém světadíle leží stát ${r[0]}?`,
    (r) => `Ve které části světa najdeme ${r[0]}?`,
  ];
  return list.map((r, i) => [
    [st(forms, style)(r)],
    continent,
    ["Asie", "Afrika", "Severní Amerika", "Jižní Amerika", "Austrálie a Oceánie"],
    1 + (i % 5),
    `${r[0]} leží v Evropě.`,
  ]);
}


// „Který pojem/útvar…?“ – z dvojic pojem → popis
function feature(list, style = 0) {
  const a = list.map((r, i) => [
    [style % 2 === 0 ? `Co je ${r[0]}?` : `Co znamená ${r[0]}?`],
    r[1],
    list.map((x) => x[1]),
    1 + (i % 5),
    `${r[0]}: ${r[1]}.`,
  ]);
  const b = list.map((r, i) => [
    [style % 2 === 0 ? `Který pojem odpovídá popisu „${r[1]}“?` : `Jak se nazývá: ${r[1]}?`],
    r[0],
    list.map((x) => x[0]),
    1 + ((i + 3) % 5),
    `Odpověď: ${r[0]}.`,
  ]);
  return a.concat(b);
}

module.exports = { feature, capitalContinent, capitals, regionCentres, whereIs, ranges, riverFlow, concepts, records, numbers, st, cap };
// „Co je X?“ s volbou formulace podle indexu a
function conceptPairList(list, offsets) {
  const a = list.map((r, i) => {
    const forms = [
      `Co je ${r[0]}?`,
      `Co znamená pojem ${r[0]}?`,
      `Jak bys popsal ${r[0]}?`,
      `Které tvrzení platí pro ${r[0]}?`,
      `Co označuje výraz ${r[0]}?`,
    ];
    return [[forms[offsets.a % forms.length]], r[1], list.map((x) => x[1]), 1 + (i % 5), `${r[0]}: ${r[1]}.`];
  });
  const b = list.map((r, i) => {
    const forms = [
      `Který pojem znamená „${r[1]}“?`,
      `Jak se nazývá: ${r[1]}?`,
      `Který výraz odpovídá popisu „${r[1]}“?`,
      `Který pojem popisuje: ${r[1]}?`,
      `Které slovo označuje: ${r[1]}?`,
    ];
    return [[forms[offsets.b % forms.length]], r[0], list.map((x) => x[0]), 1 + ((i + 2) % 5), `Odpověď: ${r[0]}.`];
  });
  return a.concat(b);
}

module.exports.conceptPairList = conceptPairList;

// zeměpisné hodnoty: „Jakou hodnotu má rovník?“ (aby nekolidovalo s „Co je…?“)
function values(list) {
  const a = list.map((r, i) => [
    [`Jakou hodnotu má ${r[0]}?`, `Kolik stupňů má ${r[0]}?`],
    r[1],
    list.map((x) => x[1]),
    1 + (i % 5),
    `${r[0]}: ${r[1]}.`,
  ]);
  const b = list.map((r, i) => [
    [`Které místo nebo čára má hodnotu ${r[1]}?`],
    r[0],
    list.map((x) => x[0]),
    1 + ((i + 2) % 5),
    `Hodnota ${r[1]} odpovídá: ${r[0]}.`,
  ]);
  return a.concat(b);
}

module.exports.values = values;
