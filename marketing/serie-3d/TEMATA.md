# Náměty na další videa

Ověřeno je jen to, že modul nebo stránka existují v repu. Konkrétní čísla a pravidla vytáhnu z kódu před psaním každého skriptu, stejně jako u prvních tří.

| # | Téma | Háček (první věta) | Kde to je v repu |
|---|---|---|---|
| 1 | Únikovky | „Zamkli tě v místnosti. Odemkneš ji jen správnými odpověďmi.“ | `src/app/[locale]/unikovky`, `src/lib/escape` |
| 2 | Rodičovský zámek a týdenní přehled | „Co se vlastně učí tvoje dítě?“ (pro rodiče) | `src/app/[locale]/rodina`, `src/lib/review.ts` (týdenní přehled rodiči) |
| 3 | Firma v ekonomické hře | „Vyber si firmu a zkus ji neposlat do krachu.“ | `src/i18n/economy*.ts`, `src/lib/idle/economy.ts`, `marketing/ekonomika` |
| 4 | Město, které rostou tvoje znalosti | „Každá správná odpověď staví tvoje město.“ | `src/lib/idle/city.ts`, `src/app/[locale]/stale-hry` |
| 5 | Mazlíčci | „Kdo se o mazlíčka stará, když ty počítáš zlomky?“ | `src/lib/idle/pets.ts`, `src/i18n/pets.ts` |
| 6 | Avatary a obchod | „Jak vypadá tvůj hrdina?“ | `src/lib/avatars3d.ts`, `src/app/[locale]/obchod` |
| 7 | Encyklopedie 3D | „Otoč si buňku v ruce.“ | `src/app/[locale]/encyklopedie-3d` |
| 8 | Laboratoř a simulace | „Pokus, u kterého nic nevybuchne (jen když chceš).“ | `src/app/[locale]/laborator`, `src/app/[locale]/simulace` |
| 9 | Programování v prohlížeči | „První řádek kódu za minutu.“ | `src/app/[locale]/code`, `src/lib/code-curriculum.ts` |
| 10 | Týmy a aréna | „Tvoje třída proti sousední.“ | `src/app/[locale]/tymy`, `src/lib/arena-seasons.ts` |
| 11 | Trh hráčů | „Prodej, co už nepotřebuješ.“ | `src/app/[locale]/trziste`, `src/lib/market-catalog.ts` |
| 12 | Materiály a výpisky | „Test zítra? Tady je shrnutí.“ | `src/app/[locale]/materialy`, `src/i18n/materials.ts` |

Doporučené pořadí: 1, 2, 4, 3. Únikovky a město se na videu ukazují nejlépe, rodičovský zámek prodává. Už hotové: gamifikace, Vánoce, AI prostor, denní kvíz, opakování chyb; „Kvíz pro celou třídu“ je ve videu `part2-deti`.
