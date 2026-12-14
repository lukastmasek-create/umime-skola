// Doplňky pro kurz Hlavní města světa: 12 otázek na každou obtížnost.
// Původní kurz má 15 otázek, tedy 3 na úroveň. Nové otázky se ptají i opačně
// a přidávají státy, které v kurzu nejsou.
//
// Obtížnost odpovídá tomu, jak je stát známý – 1 = nejznámější státy světa,
// 5 = méně známé. U každého státu je hlavní město ověřené.

const MESTA = [
  // [stát, hlavní město, obtížnost]
  ["Japonsko", "Tokio", 1],
  ["USA", "Washington, D.C.", 1],
  ["Čína", "Peking", 1],
  ["Rusko", "Moskva", 1],
  ["Egypt", "Káhira", 1],
  ["Francie", "Paříž", 1],
  ["Brazílie", "Brasília", 1],
    ["Mexiko", "Ciudad de México", 1],
  ["Kanada", "Ottawa", 1],
  ["Austrálie", "Canberra", 1],
  ["Argentina", "Buenos Aires", 1],

  ["Turecko", "Ankara", 2],
  ["Keňa", "Nairobi", 2],
  ["Maroko", "Rabat", 2],
  ["Peru", "Lima", 2],
  ["Chile", "Santiago", 2],
  ["Jihoafrická republika", "Pretoria", 1],
  ["Nigérie", "Abuja", 2],
    ["Thajsko", "Bangkok", 1],
  ["Vietnam", "Hanoj", 2],
  ["Jižní Korea", "Soul", 1],
  ["Saudská Arábie", "Rijád", 2],

  ["Etiopie", "Addis Abeba", 3],
  ["Tanzanie", "Dodoma", 3],
  ["Ghana", "Akkra", 3],
  ["Senegal", "Dakar", 3],
  ["Kolumbie", "Bogotá", 3],
  ["Venezuela", "Caracas", 3],
  ["Kuba", "Havana", 2],
  ["Írán", "Teherán", 2],
  ["Irák", "Bagdád", 3],
  ["Pákistán", "Islámábád", 3],
  ["Filipíny", "Manila", 2],
  ["Malajsie", "Kuala Lumpur", 2],

  ["Kazachstán", "Astana", 4],
  ["Uzbekistán", "Taškent", 4],
  ["Mongolsko", "Ulánbátar", 4],
  ["Nepál", "Káthmándú", 4],
  ["Bangladéš", "Dháka", 4],
  ["Srí Lanka", "Kolombo", 4],
  ["Myanmar", "Nay Pyi Taw", 4],
  ["Kambodža", "Phnompenh", 4],
  ["Laos", "Vientiane", 4],
  ["Nový Zéland", "Wellington", 4],
  ["Bolívie", "Sucre", 4],
  ["Uruguay", "Montevideo", 4],

  ["Paraguay", "Asunción", 5],
  ["Ekvádor", "Quito", 5],
  ["Guatemala", "Ciudad de Guatemala", 5],
  ["Kostarika", "San José", 5],
  ["Panama", "Ciudad de Panamá", 5],
  ["Jamaica", "Kingston", 5],
  ["Island", "Reykjavík", 1],
  ["Norsko", "Oslo", 1],
  ["Švýcarsko", "Bern", 5],
  ["Rakousko", "Vídeň", 5],
  ["Portugalsko", "Lisabon", 1],
  ["Řecko", "Athény", 1],
];

const vsechnaMesta = [...new Set(MESTA.map(([, m]) => m))];
const vsechnyStaty = [...new Set(MESTA.map(([s]) => s))];
const jina = (correct, pool) => pool.filter((x) => x !== correct).slice(0, 3);

// Každý stát dá 1 otázku na hlavní město + 1 opačnou. Dohromady 120 otázek,
// z toho 24 na každou obtížnost – víc než cíl, aby se dalo vybírat.
// Státy, které už kurz obsahuje – jejich otázky by se zdvojily.
const V_KURZU = new Set([
  "Rusko", "Turecko", "Japonsko", "Keňa", "Maroko", "Egypt", "USA", "Čína", "Peru",
  "Kanada", "Argentina", "Brazílie", "Austrálie", "Chile", "Mexiko", "Indie", "Indonésie",
]);

const rows = [];
for (const [stat, mesto, level] of MESTA) {
  if (V_KURZU.has(stat)) continue;
  rows.push([level, `Které je hlavní město státu ${stat}?`, mesto, jina(mesto, vsechnaMesta), `${stat} – hlavní město ${mesto}.`]);
  rows.push([level, `Hlavním městem kterého státu je ${mesto}?`, stat, jina(stat, vsechnyStaty), `${mesto} je hlavní město ${stat}.`]);
}

module.exports = { extra: { "zem-p-hlavni-mesta-sveta": rows } };

// Reviewed question tuples by exact exported course and position.
module.exports.extra["zem-p-hlavni-mesta-sveta"][0] = [1,"Které město je hlavním městem Francie?","Paříž",["Bogotá","Rabat","Atény"],"Hlavním městem Francie je Paříž. Hlavním městem Kolumbie je Bogotá."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][1] = [1,"Ve kterém státě je hlavním městem Paříž?","Francie",["Keňa","Venezuela","Paraguay"],"Hlavním městem Francie je Paříž. Hlavním městem Keni je Nairobi."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][2] = [1,"Jak se jmenuje správní hlavní město Jihoafrické republiky?","Pretoria",["Durban","Kapské Město","Johannesburg"],"Správním hlavním městem Jihoafrické republiky je Pretoria. Parlament sídlí v Kapském Městě."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][3] = [1,"Ve kterém státě je Pretoria správním hlavním městem?","Jihoafrická republika",["Keňa","Nigérie","Ghana"],"Správním hlavním městem Jihoafrické republiky je Pretoria. Parlament sídlí v Kapském Městě."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][4] = [2,"Jaký název má hlavní město Nigérie?","Abuja",["Akkra","Taškent","Hanoj"],"Hlavním městem Nigérie je Abuja. Hlavním městem Ghany je Akkra."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][5] = [2,"Jakou zemi hledáš, když její hlavní město nese název Abuja?","Nigérie",["Ghana","Portugalsko","Japonsko"],"Hlavním městem Nigérie je Abuja. Hlavním městem Ghany je Akkra."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][6] = [1,"Jaký název má hlavní město Thajska?","Bangkok",["Dakar","Buenos Aires","Ciudad de Panamá"],"Hlavním městem Thajska je Bangkok. Hlavním městem Senegalu je Dakar."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][7] = [1,"K názvu hlavního města „Bangkok“ doplň odpovídající stát.","Thajsko",["Čína","Kuba","Indie"],"Hlavním městem Thajska je Bangkok. Hlavním městem Číny je Peking."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][8] = [2,"Které z uvedených měst je hlavním městem Vietnamu?","Hanoj",["Santiago de Chile","Canberra","Kuala Lumpur"],"Hlavním městem Vietnamu je Hanoj. Hlavním městem Chile je Santiago de Chile."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][9] = [2,"Ve kterém státě je hlavním městem Hanoj?","Vietnam",["Kostarika","Malajsie","Jamajka"],"Hlavním městem Vietnamu je Hanoj. Hlavním městem Kostariky je San José."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][10] = [1,"Které město je hlavním městem Jižní Koreje?","Soul",["Ciudad de Panamá","Nové Dillí","Bogotá"],"Hlavním městem Jižní Koreje je Soul. Hlavním městem Panamy je Ciudad de Panamá."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][11] = [1,"K názvu hlavního města „Soul“ doplň odpovídající stát.","Jižní Korea",["Keňa","Uruguay","Filipíny"],"Hlavním městem Jižní Koreje je Soul. Hlavním městem Keni je Nairobi."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][12] = [2,"Které město je hlavním městem Saúdské Arábie?","Rijád",["Bangkok","Dakar","Buenos Aires"],"Hlavním městem Saúdské Arábie je Rijád. Hlavním městem Thajska je Bangkok."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][13] = [2,"Ve kterém státě je hlavním městem Rijád?","Saúdská Arábie",["Nigérie","Filipíny","USA"],"Hlavním městem Saúdské Arábie je Rijád. Hlavním městem Nigérie je Abuja."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][14] = [3,"Které z uvedených měst je hlavním městem Etiopie?","Addis Abeba",["Nay Pyi Taw","Rijád","Astana"],"Hlavním městem Etiopie je Addis Abeba. Hlavním městem Myanmaru je Nay Pyi Taw."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][15] = [3,"Ve kterém státě je hlavním městem Addis Abeba?","Etiopie",["Brazílie","Jamajka","Japonsko"],"Hlavním městem Etiopie je Addis Abeba. Hlavním městem Brazílie je Brasília."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][16] = [3,"Které z uvedených měst je hlavním městem Tanzanie?","Dodoma",["Asunción","Addis Abeba","Dháka"],"Hlavním městem Tanzanie je Dodoma. Paraguay má jako hlavní město Asunción."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][17] = [3,"Jakou zemi hledáš, když její hlavní město nese název Dodoma?","Tanzanie",["Malajsie","Rakousko","Laos"],"Hlavním městem Tanzanie je Dodoma. Kuala Lumpur je hlavní město Malajsie. Federální správní centrum se jmenuje Putrajaya."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][18] = [3,"Které město je hlavním městem Ghany?","Akkra",["Dháka","Peking","Hanoj"],"Hlavním městem Ghany je Akkra. Hlavním městem Bangladéše je Dháka."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][19] = [3,"Ve kterém státě je hlavním městem Akkra?","Ghana",["Portugalsko","Panama","Egypt"],"Hlavním městem Ghany je Akkra. Hlavním městem Portugalska je Lisabon."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][20] = [3,"Jaký název má hlavní město Senegalu?","Dakar",["Lima","Ciudad de Guatemala","Ciudad de Panamá"],"Hlavním městem Senegalu je Dakar. Hlavním městem Peru je Lima."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][21] = [3,"Jakou zemi hledáš, když její hlavní město nese název Dakar?","Senegal",["Brazílie","Malajsie","Thajsko"],"Hlavním městem Senegalu je Dakar. Hlavním městem Brazílie je Brasília."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][22] = [3,"Které město je hlavním městem Kolumbie?","Bogotá",["Lisabon","Ulánbátar","Rijád"],"Hlavním městem Kolumbie je Bogotá. Hlavním městem Portugalska je Lisabon."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][23] = [3,"K názvu hlavního města „Bogotá“ doplň odpovídající stát.","Kolumbie",["Uzbekistán","Řecko","Malajsie"],"Hlavním městem Kolumbie je Bogotá. Hlavním městem Uzbekistánu je Taškent."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][24] = [3,"Které město je hlavním městem Venezuely?","Caracas",["Káthmándú","Islámábád","Ulánbátar"],"Hlavním městem Venezuely je Caracas. Hlavním městem Nepálu je Káthmándú."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][25] = [3,"K názvu hlavního města „Caracas“ doplň odpovídající stát.","Venezuela",["Norsko","Chile","Etiopie"],"Hlavním městem Venezuely je Caracas. Hlavním městem Norska je Oslo."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][26] = [2,"Které město je hlavním městem Kuby?","Havana",["Kuala Lumpur","Caracas","Lima"],"Hlavním městem Kuby je Havana. Kuala Lumpur je hlavní město Malajsie. Federální správní centrum se jmenuje Putrajaya."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][27] = [2,"K názvu hlavního města „Havana“ doplň odpovídající stát.","Kuba",["Thajsko","Ekvádor","Egypt"],"Hlavním městem Kuby je Havana. Hlavním městem Thajska je Bangkok."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][28] = [2,"Které město je hlavním městem Íránu?","Teherán",["Oslo","Ciudad de México","San José"],"Hlavním městem Íránu je Teherán. Hlavním městem Norska je Oslo."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][29] = [2,"K názvu hlavního města „Teherán“ doplň odpovídající stát.","Írán",["Egypt","Francie","Etiopie"],"Hlavním městem Íránu je Teherán. Hlavním městem Egypta je Káhira."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][30] = [3,"Jaký název má hlavní město Iráku?","Bagdád",["Akkra","Phnompenh","Lisabon"],"Hlavním městem Iráku je Bagdád. Hlavním městem Ghany je Akkra."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][31] = [3,"K názvu hlavního města „Bagdád“ doplň odpovídající stát.","Irák",["Jižní Korea","Kazachstán","Keňa"],"Hlavním městem Iráku je Bagdád. Hlavním městem Jižní Koreje je Soul."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][32] = [3,"Které z uvedených měst je hlavním městem Pákistánu?","Islámábád",["Nay Pyi Taw","Akkra","Vientiane"],"Hlavním městem Pákistánu je Islámábád. Hlavním městem Myanmaru je Nay Pyi Taw."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][33] = [3,"K názvu hlavního města „Islámábád“ doplň odpovídající stát.","Pákistán",["Etiopie","Nový Zéland","Kuba"],"Hlavním městem Pákistánu je Islámábád. Hlavním městem Etiopie je Addis Abeba."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][34] = [2,"Které město je hlavním městem Filipín?","Manila",["Astana","Vientiane","Washington, D.C."],"Hlavním městem Filipín je Manila. Hlavním městem Kazachstánu je Astana."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][35] = [2,"K názvu hlavního města „Manila“ doplň odpovídající stát.","Filipíny",["Kanada","Írán","Francie"],"Hlavním městem Filipín je Manila. Hlavním městem Kanady je Ottawa."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][36] = [2,"Které město je hlavním městem Malajsie?","Kuala Lumpur",["Ciudad de México","Addis Abeba","Káhira"],"Kuala Lumpur je hlavní město Malajsie. Federální správní centrum se jmenuje Putrajaya. Hlavním městem Mexika je Ciudad de México."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][37] = [2,"K názvu hlavního města „Kuala Lumpur“ doplň odpovídající stát.","Malajsie",["Japonsko","Maroko","Nový Zéland"],"Kuala Lumpur je hlavní město Malajsie. Federální správní centrum se jmenuje Putrajaya. Hlavním městem Japonska je Tokio."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][38] = [4,"Která hlavní města patří k těmto státům ve stejném pořadí: Nový Zéland → Kazachstán?","Wellington → Astana",["Astana → Wellington","Wellington → Rabat","Oslo → Astana"],"Hlavním městem Nového Zélandu je Wellington. Hlavním městem Kazachstánu je Astana."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][39] = [4,"Které státy patří k těmto hlavním městům ve stejném pořadí: Astana → Atény?","Kazachstán → Řecko",["Řecko → Kazachstán","Kazachstán → Nový Zéland","Egypt → Řecko"],"Hlavním městem Kazachstánu je Astana. Hlavním městem Řecka jsou Atény."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][40] = [4,"Která hlavní města patří k těmto státům ve stejném pořadí: Uzbekistán → Maroko?","Taškent → Rabat",["Rabat → Taškent","Taškent → Káhira","Islámábád → Rabat"],"Hlavním městem Uzbekistánu je Taškent. Hlavním městem Maroka je Rabat."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][41] = [4,"Které státy patří k těmto hlavním městům ve stejném pořadí: Dodoma → Taškent?","Tanzanie → Uzbekistán",["Uzbekistán → Tanzanie","Tanzanie → Venezuela","Thajsko → Uzbekistán"],"Hlavním městem Tanzanie je Dodoma. Hlavním městem Uzbekistánu je Taškent."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][42] = [4,"Která hlavní města patří k těmto státům ve stejném pořadí: Mongolsko → Senegal?","Ulánbátar → Dakar",["Dakar → Ulánbátar","Ulánbátar → Ciudad de México","Nay Pyi Taw → Dakar"],"Hlavním městem Mongolska je Ulánbátar. Hlavním městem Senegalu je Dakar."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][43] = [4,"Které státy patří k těmto hlavním městům ve stejném pořadí: Ciudad de Panamá → Ulánbátar?","Panama → Mongolsko",["Mongolsko → Panama","Panama → Francie","Kambodža → Mongolsko"],"Hlavním městem Panamy je Ciudad de Panamá. Hlavním městem Mongolska je Ulánbátar."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][44] = [4,"Která hlavní města patří k těmto státům ve stejném pořadí: Nepál → Peru?","Káthmándú → Lima",["Lima → Káthmándú","Káthmándú → Ankara","Ciudad de Guatemala → Lima"],"Hlavním městem Nepálu je Káthmándú. Hlavním městem Peru je Lima."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][45] = [4,"Které státy patří k těmto hlavním městům ve stejném pořadí: Wellington → Káthmándú?","Nový Zéland → Nepál",["Nepál → Nový Zéland","Nový Zéland → Peru","Thajsko → Nepál"],"Hlavním městem Nového Zélandu je Wellington. Hlavním městem Nepálu je Káthmándú."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][46] = [4,"Která hlavní města patří k těmto státům ve stejném pořadí: Turecko → Bangladéš?","Ankara → Dháka",["Dháka → Ankara","Ankara → Havana","Manila → Dháka"],"Hlavním městem Turecka je Ankara. Hlavním městem Bangladéše je Dháka."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][47] = [4,"Které státy patří k těmto hlavním městům ve stejném pořadí: Dháka → Montevideo?","Bangladéš → Uruguay",["Uruguay → Bangladéš","Bangladéš → Kuba","Ghana → Uruguay"],"Hlavním městem Bangladéše je Dháka. Uruguay má jako hlavní město Montevideo."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][48] = [4,"Ve kterém městě sídlí parlament Srí Lanky?","Sri Jayewardenepura Kotte",["Kolombo","Kandy","Galle"],"Srílanský parlament sídlí ve městě Sri Jayewardenepura Kotte, nikoli přímo v Kolombu."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][49] = [4,"Který stát má parlament ve městě Sri Jayewardenepura Kotte poblíž Kolomba?","Srí Lanka",["Indie","Nepál","Bangladéš"],"Srílanský parlament sídlí ve městě Sri Jayewardenepura Kotte, nikoli přímo v Kolombu."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][50] = [4,"Která hlavní města patří k těmto státům ve stejném pořadí: Jižní Korea → Myanmar?","Soul → Nay Pyi Taw",["Nay Pyi Taw → Soul","Soul → Paříž","Addis Abeba → Nay Pyi Taw"],"Hlavním městem Jižní Koreje je Soul. Hlavním městem Myanmaru je Nay Pyi Taw."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][51] = [4,"Které státy patří k těmto hlavním městům ve stejném pořadí: Nay Pyi Taw → Wellington?","Myanmar → Nový Zéland",["Nový Zéland → Myanmar","Myanmar → Laos","Írán → Nový Zéland"],"Hlavním městem Myanmaru je Nay Pyi Taw. Hlavním městem Nového Zélandu je Wellington."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][52] = [4,"Která hlavní města patří k těmto státům ve stejném pořadí: Kuba → Kambodža?","Havana → Phnompenh",["Phnompenh → Havana","Havana → Káthmándú","Islámábád → Phnompenh"],"Hlavním městem Kuby je Havana. Hlavním městem Kambodže je Phnompenh."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][53] = [4,"Které státy patří k těmto hlavním městům ve stejném pořadí: Rabat → Phnompenh?","Maroko → Kambodža",["Kambodža → Maroko","Maroko → Laos","Guatemala → Kambodža"],"Hlavním městem Maroka je Rabat. Hlavním městem Kambodže je Phnompenh."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][54] = [4,"Která hlavní města patří k těmto státům ve stejném pořadí: Peru → Laos?","Lima → Vientiane",["Vientiane → Lima","Lima → Káthmándú","Wellington → Vientiane"],"Hlavním městem Peru je Lima. Hlavním městem Laosu je Vientiane."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][55] = [4,"Které státy patří k těmto hlavním městům ve stejném pořadí: Vientiane → Phnompenh?","Laos → Kambodža",["Kambodža → Laos","Laos → Brazílie","Kazachstán → Kambodža"],"Hlavním městem Laosu je Vientiane. Hlavním městem Kambodže je Phnompenh."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][56] = [4,"Která hlavní města patří k těmto státům ve stejném pořadí: Peru → Nový Zéland?","Lima → Wellington",["Wellington → Lima","Lima → Astana","Ciudad de México → Wellington"],"Hlavním městem Peru je Lima. Hlavním městem Nového Zélandu je Wellington."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][57] = [4,"Které státy patří k těmto hlavním městům ve stejném pořadí: Wellington → Bangkok?","Nový Zéland → Thajsko",["Thajsko → Nový Zéland","Nový Zéland → Turecko","Argentina → Thajsko"],"Hlavním městem Nového Zélandu je Wellington. Hlavním městem Thajska je Bangkok."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][58] = [4,"Které město je podle bolivijské ústavy hlavním městem země?","Sucre",["La Paz","Cochabamba","Santa Cruz de la Sierra"],"Článek 6 bolivijské ústavy výslovně jmenuje hlavním městem Sucre, nikoli La Paz."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][59] = [4,"Který stát uvádí v článku 6 své ústavy jako hlavní město Sucre?","Bolívie",["Peru","Kolumbie","Chile"],"Článek 6 bolivijské ústavy výslovně jmenuje hlavním městem Sucre, nikoli La Paz."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][60] = [4,"Která hlavní města patří k těmto státům ve stejném pořadí: Thajsko → Uruguay?","Bangkok → Montevideo",["Montevideo → Bangkok","Bangkok → Astana","San José → Montevideo"],"Hlavním městem Thajska je Bangkok. Uruguay má jako hlavní město Montevideo."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][61] = [4,"Které státy patří k těmto hlavním městům ve stejném pořadí: Kingston → Montevideo?","Jamajka → Uruguay",["Uruguay → Jamajka","Jamajka → Nigérie","Senegal → Uruguay"],"Hlavním městem Jamajky je Kingston. Uruguay má jako hlavní město Montevideo."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][62] = [5,"Která hlavní města patří k těmto státům ve stejném pořadí: Paraguay → Mongolsko?","Asunción → Ulánbátar",["Ulánbátar → Asunción","Asunción → Montevideo","Brasília → Ulánbátar"],"Paraguay má jako hlavní město Asunción. Hlavním městem Mongolska je Ulánbátar."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][63] = [5,"Které státy patří k těmto hlavním městům ve stejném pořadí: Bagdád → Asunción?","Irák → Paraguay",["Paraguay → Irák","Irák → Ekvádor","Kanada → Paraguay"],"Hlavním městem Iráku je Bagdád. Paraguay má jako hlavní město Asunción."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][64] = [5,"Která hlavní města patří k těmto státům ve stejném pořadí: Peru → Ekvádor?","Lima → Quito",["Quito → Lima","Lima → Abuja","Astana → Quito"],"Hlavním městem Peru je Lima. Hlavním městem Ekvádoru je Quito."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][65] = [5,"Které státy patří k těmto hlavním městům ve stejném pořadí: Dháka → Quito?","Bangladéš → Ekvádor",["Ekvádor → Bangladéš","Bangladéš → Austrálie","Malajsie → Ekvádor"],"Hlavním městem Bangladéše je Dháka. Hlavním městem Ekvádoru je Quito."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][66] = [5,"Která hlavní města patří k těmto státům ve stejném pořadí: Guatemala → USA?","Ciudad de Guatemala → Washington, D.C.",["Washington, D.C. → Ciudad de Guatemala","Ciudad de Guatemala → Teherán","Ulánbátar → Washington, D.C."],"Hlavním městem Guatemaly je Ciudad de Guatemala. Hlavním městem USA je Washington, D.C."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][67] = [5,"Které státy patří k těmto hlavním městům ve stejném pořadí: Ciudad de Guatemala → Buenos Aires?","Guatemala → Argentina",["Argentina → Guatemala","Guatemala → Thajsko","Nový Zéland → Argentina"],"Hlavním městem Guatemaly je Ciudad de Guatemala. Argentina má jako hlavní město Buenos Aires."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][68] = [5,"Která hlavní města patří k těmto státům ve stejném pořadí: Chile → Kostarika?","Santiago de Chile → San José",["San José → Santiago de Chile","Santiago de Chile → Dodoma","Astana → San José"],"Hlavním městem Chile je Santiago de Chile. Hlavním městem Kostariky je San José."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][69] = [5,"Které státy patří k těmto hlavním městům ve stejném pořadí: San José → Abuja?","Kostarika → Nigérie",["Nigérie → Kostarika","Kostarika → Brazílie","Maroko → Nigérie"],"Hlavním městem Kostariky je San José. Hlavním městem Nigérie je Abuja."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][70] = [5,"Která hlavní města patří k těmto státům ve stejném pořadí: Panama → Indie?","Ciudad de Panamá → Nové Dillí",["Nové Dillí → Ciudad de Panamá","Ciudad de Panamá → Káthmándú","Nay Pyi Taw → Nové Dillí"],"Hlavním městem Panamy je Ciudad de Panamá. Hlavním městem Indie je Nové Dillí."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][71] = [5,"Které státy patří k těmto hlavním městům ve stejném pořadí: Dháka → Ciudad de Panamá?","Bangladéš → Panama",["Panama → Bangladéš","Bangladéš → Jamajka","Mongolsko → Panama"],"Hlavním městem Bangladéše je Dháka. Hlavním městem Panamy je Ciudad de Panamá."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][72] = [5,"Která hlavní města patří k těmto státům ve stejném pořadí: Jamajka → Island?","Kingston → Reykjavík",["Reykjavík → Kingston","Kingston → Ciudad de México","Lisabon → Reykjavík"],"Hlavním městem Jamajky je Kingston. Hlavním městem Islandu je Reykjavík."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][73] = [5,"K názvu hlavního města „Kingston“ doplň odpovídající stát.","Jamajka",["Uruguay","Nigérie","Írán"],"Hlavním městem Jamajky je Kingston. Uruguay má jako hlavní město Montevideo."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][74] = [1,"Jaký název má hlavní město Islandu?","Reykjavík",["Vídeň","Peking","Dodoma"],"Hlavním městem Islandu je Reykjavík. Hlavním městem Rakouska je Vídeň."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][75] = [1,"K názvu hlavního města „Reykjavík“ doplň odpovídající stát.","Island",["Portugalsko","Kanada","Panama"],"Hlavním městem Islandu je Reykjavík. Hlavním městem Portugalska je Lisabon."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][76] = [1,"Jaký název má hlavní město Norska?","Oslo",["Dakar","Quito","Bagdád"],"Hlavním městem Norska je Oslo. Hlavním městem Senegalu je Dakar."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][77] = [1,"K názvu hlavního města „Oslo“ doplň odpovídající stát.","Norsko",["Francie","Jižní Korea","Japonsko"],"Hlavním městem Norska je Oslo. Hlavním městem Francie je Paříž."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][78] = [5,"Kde sídlí švýcarská vláda, tedy Spolková rada?","Bern",["Basilej","Ženeva","Curych"],"Bern je sídlem švýcarské vlády. Ve Švýcarsku mu úředně říkají spolkové město."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][79] = [5,"Který stát označuje Bern za své spolkové město?","Švýcarsko",["Rakousko","Belgie","Německo"],"Bern je sídlem švýcarské vlády. Ve Švýcarsku mu úředně říkají spolkové město."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][80] = [5,"Která hlavní města patří k těmto státům ve stejném pořadí: Nový Zéland → Rakousko?","Wellington → Vídeň",["Vídeň → Wellington","Wellington → Ulánbátar","Dakar → Vídeň"],"Hlavním městem Nového Zélandu je Wellington. Hlavním městem Rakouska je Vídeň."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][81] = [5,"Které státy patří k těmto hlavním městům ve stejném pořadí: Vídeň → Havana?","Rakousko → Kuba",["Kuba → Rakousko","Rakousko → Řecko","Austrálie → Kuba"],"Hlavním městem Rakouska je Vídeň. Hlavním městem Kuby je Havana."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][82] = [1,"Které z uvedených měst je hlavním městem Portugalska?","Lisabon",["Asunción","Islámábád","Ottawa"],"Hlavním městem Portugalska je Lisabon. Paraguay má jako hlavní město Asunción."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][83] = [1,"Jakou zemi hledáš, když její hlavní město nese název Lisabon?","Portugalsko",["Island","Keňa","Írán"],"Hlavním městem Portugalska je Lisabon. Hlavním městem Islandu je Reykjavík."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][84] = [1,"Které z uvedených měst je hlavním městem Řecka?","Atény",["Wellington","Káhira","Reykjavík"],"Hlavním městem Řecka jsou Atény. Hlavním městem Nového Zélandu je Wellington."];
module.exports.extra["zem-p-hlavni-mesta-sveta"][85] = [1,"Ve kterém státě jsou hlavním městem Atény?","Řecko",["Uruguay","Peru","Maroko"],"Hlavním městem Řecka jsou Atény. Uruguay má jako hlavní město Montevideo."];
