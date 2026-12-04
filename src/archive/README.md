# Archiv

Sem patří stránky vyřazené z webu. Složka není v `src/app`, takže se nesmí routovat, a je vyloučená z `tsconfig.json`.
Obnovení: přesuň složku zpět do `src/app/[locale]/` a vrať odkazy.

- `app/mestecko/` — 3D městečko (`/mestecko`) je smazané i se svými komponentami (`components/town3d`, `TownHub`, `TownMini*`, `TownNpcPanel`, `TownStory`), API `/api/mestecko/*` a mapou `public/home/mesto/hub*.webp`. Je v historii gitu (prosinec 2026). `lib/town*` zůstalo, používají ho XP, obchod, tržiště a pokoj.
- Sekce „Co tu najdeš“ na homepage (`IslandHub`, `TechBoard`) — komponenty smazány, jsou v historii gitu (před commitem s auditem webu, listopad 2026).
