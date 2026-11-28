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
