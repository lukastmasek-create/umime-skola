# Experimentální funkce

Pravidla (platí pro každou novou funkci):
- Vlastní trasa `src/app/[locale]/<trasa>/page.tsx`, kód ve `src/features/<funkce>/`.
- Každá stránka volá `requireExperimentalAccess(locale)` a exportuje `experimentalMetadata(...)` (noindex).
- Žádné odkazy z existujících stránek, žádná změna navigace, sitemapy ani existujících her.
- Těžké knihovny (three) jen přes `next/dynamic` uvnitř funkce, nikdy ve sdílených komponentách.
- Texty česky v `src/features/<funkce>/text.ts`; žádné dotazy mimo vlastní API pod `/api/exp/<funkce>`.
- Databáze: jen aditivní migrace, nejdřív zdokumentovat v `docs/EXPERIMENTAL.md`, na produkci neaplikovat.
