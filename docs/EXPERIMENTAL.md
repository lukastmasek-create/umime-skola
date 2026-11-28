# Experimentální funkce – plán a stav

Větev: `claude/affectionate-gates-mukfv3`. Nic není nalinkované, nic není ve sitemapě, vše je za bránou
`requireExperimentalAccess` (role ADMIN, jinak 404) a `noindex`. Nic se nenasazuje ani nemerguje bez schválení.

## Audit (shrnutí)
- Next 16 (App Router, `src/proxy.ts` místo middleware), React 19, Tailwind 4, Prisma 6 + Postgres, next-auth v5 (JWT, `session.user.role`),
  Cloudflare Workers (OpenNext). Lokalizace: `src/app/[locale]`, 8 jazyků, slovníky v `src/i18n`.
- Již nainstalováno: three 0.169, recharts, zustand, motion, @dnd-kit, howler, react-markdown. Nové závislosti se nepřidávají.
- Layout `[locale]/layout.tsx` přidává hlavičku/patičku; nové trasy ho dědí beze změn. `[locale]/[...rest]` je catch‑all (404).
- Kolize tras: žádná z navržených tras neexistuje (ověřeno `ls src/app/[locale]`).
- Sitemap (`src/app/sitemap.ts`) je výčtová, nové trasy se do ní nepřidávají.

## Pořadí
1. Laboratoř  2. Simulace (8)  3. 3D encyklopedie  4. Konstelace  5+. zbytek (zatím plánováno).

## Stav
Viz tabulka dole (aktualizuje se po každé funkci).

| Funkce | Trasa | Stav |
|---|---|---|
