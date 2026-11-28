# Učíme se hrou

Kurzy, kvízy a hry pro základní a střední školy včetně přípravy na přijímačky a maturitu. Součástí webu jsou živé hry s kódem a nástroje pro zadávání úkolů třídám.

## Tech stack

- **Next.js 16** (App Router, TypeScript)
- **Tailwind CSS 4** — styly
- **Prisma** — ORM pro PostgreSQL
- **NextAuth.js (Auth.js) v5** — přihlašování (email + heslo)

## Struktura

```
prisma/schema.prisma          # datový model PostgreSQL
prisma/migrations/            # jediná podporovaná cesta změn schématu
prisma/sql/                   # obsah kurzů + historické SQL (neinstalovat schéma znovu)
src/proxy.ts                  # přesměrování na jazykovou verzi (/ → /cs)
src/i18n/                     # texty v 8 jazycích (cs, en, de, ru, uk, ja, es, fr)
src/lib/                      # logika (auth, prisma, hry, obchod …) + testy *.test.ts
src/app/[locale]/             # jazykové verze stránek (např. /cs/kurzy)
src/app/api/                  # API (registrace, kontakt, týmy, obchod, cron …)
worker.ts                     # vstup Cloudflare workeru: http→https, www→bez www, plánovač
public/_headers               # cache a bezpečnostní hlavičky statických souborů
docs/                         # návrhy a podklady (3D modely, Blender, ekonomika, UI knihovny)
```

Stránky mají předponu jazyka: `/cs/kurzy`, `/cs/ucitele`, `/cs/zaci`, `/cs/tymy`,
`/cs/prihlaseni`, `/cs/registrace`. API předponu nemá: například `/api/registrace`,
`/api/kontakt` nebo `/api/cron/pripominky`.

## Lokální vývoj

Node 22 (viz `.nvmrc`).

1. Zkopíruj `.env.example` do `.env` a doplň `DATABASE_URL` (PostgreSQL) a `AUTH_SECRET`
   (vygeneruješ pomocí `openssl rand -base64 32`).
2. Nainstaluj závislosti:
   ```bash
   npm ci
   ```
3. Vytvoř databázové tabulky podle schématu:
   ```bash
   npx prisma migrate deploy
   ```
4. Spusť vývojový server:
   ```bash
   npm run dev
   ```

### Kontroly (stejné jako v CI)

```bash
npm run lint        # ESLint
npm run typecheck   # next typegen + tsc
npm test            # všechny src/**/*.test.ts
```

GitHub Actions (`.github/workflows/check.yml`) spouští stejné kontroly u pull requestů
a při pushi do větví mimo `main`. PR kontrola navíc sestaví Cloudflare bundle a spustí smoke testy v Chromiu.
Produkční workflow (`deploy.yml`) běží po pushi do
`main` nebo po ručním spuštění. Nejdřív volá stejnou sadu kontrol; pokud některá selže,
nasazení se nespustí. Před deployem se také ověří stav produkčních migrací
přes secret `PRODUCTION_DATABASE_URL`; bez něj nebo s čekající migrací se deploy zastaví.

### Integrační testy s PostgreSQL

`npm run test:integration` testuje skutečné transakce a souběžné požadavky na herní
odměny, nákupy, rodičovský PIN a školní PRO oprávnění. Použij **samostatnou,
postradatelnou** databázi; název musí končit `_test`. Nikdy nepoužívej produkční URL.

```bash
# Nejprve vytvoř prázdnou databázi umime_test ve svém lokálním PostgreSQL.
DATABASE_URL=postgresql://postgres:test@localhost:5432/umime_test npx prisma migrate deploy
TEST_DATABASE_URL=postgresql://postgres:test@localhost:5432/umime_test npm run test:integration
```

Testy vytvářejí vlastní účty a uklízejí je po doběhnutí. V CI se používá dočasný
PostgreSQL 17 s aplikovanými migracemi. Jednotkové testy `npm test` databázi nepotřebují.

### Smoke testy prohlížeče

```bash
npx playwright install --with-deps chromium   # jednorázově
npm run cf:build                            # stejný build jako v PR gate
TEST_DATABASE_URL=postgresql://postgres:test@localhost:5432/umime_test npm run test:browser
```

Použij stejnou migrovanou testovací DB jako pro integrační testy. Playwright sám
spustí produkční Next server na portu 3100; testuje přihlášení, dokončení kvízu,
živou hru, odměnu právě jednou, sandbox a ochranu API proti cizím originům.
Výstupy při selhání jsou v ignorovaném `test-results/`. Potřebuješ volný port 3100.
Dlouhé/náhodné herní simulace běží zvlášť každý týden (`game-simulation.yml`).
Cloudflare build i Google fonty potřebují při běžném sestavení přístup k internetu.

### Proměnné prostředí a tajné klíče

| Název | Kde | K čemu |
|---|---|---|
| `DATABASE_URL` | `.env` (lokálně) | PostgreSQL pro Prisma |
| `AUTH_SECRET` | `.env`, `wrangler secret put` | podpis přihlášení (Auth.js) |
| `TURNSTILE_SECRET_KEY` | `.env`, `wrangler secret put` | ověření „nejsem robot“ u registrace a kontaktu. **V produkci povinné** – bez něj se registrace a kontakt odmítnou. |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | prostředí při sestavení (lokálně `.env`) | veřejný klíč widgetu Turnstile; bez této proměnné se použije výchozí produkční klíč |
| `CRON_SECRET` | `.env` pro lokální ověření, `wrangler secret put` v produkci | sdílený tajný klíč pro plánovač a endpoint `/api/cron/pripominky`; bez něj endpoint požadavek odmítne |
| `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` | GitHub secrets | nasazení z GitHub Actions |
| `PRODUCTION_DATABASE_URL` | GitHub secret | přímé připojení pro ověření stavu migrací před deployem (ne pro browser/Workers) |

Turnstile se používá u registrace a kontaktního formuláře. Pro lokální test ověření nastav
veřejný a odpovídající tajný testovací klíč. Ve vývojovém režimu bez tajného klíče
server kontrolu přeskočí; v produkci bez klíče požadavek odmítne. Tajné klíče nepatří do Gitu.

### Plný přístup (správci)

Plný přístup ke všem PRO tarifům a odemčením má jen účet s rolí `ADMIN` v tabulce `User`.
Role se nastavuje ručně v databázi (`prisma/sql/full-access-admins.sql`), nikdy podle e-mailu.

### Ověřené školní PRO členství — důležité při nasazení

`User.schoolId` je pouze vlastní volba školy pro profil a žebříčky, **nikoli důkaz
členství**. Školní PRO vyžaduje aktivní předplatné `SCHOOL` přiřazené přes
`User.subscriptionId`. Přiřazení školního tarifu smí provést pouze správce po ověření
členství; veřejné API pro výběr školy tento údaj nemění. Změna školy v profilu
nemění ověřené členství.

Před nasazením této změny ověř stávající školní členy a přiřaď jim odpovídající
předplatné přes `User.subscriptionId`. **Nekopíruj automaticky všechny shody
`schoolId`** — právě tato neověřená vazba byla bezpečnostním problémem. Bez ověření
uživatel školní PRO ztratí. Žádná změna schématu ani migrace není potřeba.

Přiřazení přepíše případné dosavadní rodinné/jiné členství (sloupec je jeden).
Správce musí tento konflikt vyřešit předem. Existující rodinné pozvánky i role
`ADMIN` fungují beze změny. Samostatné schvalovací rozhraní pro školy zatím není.

### Školy pro výběr v Nastavení

Žáci si školu mohou přidat sami, ale je lepší naplnit tabulku `School` skutečnými školami
z Rejstříku škol MŠMT (open data) nebo z vlastního CSV (`název;obec`):

```
node prisma/import-schools.cjs vrejcelk.xml
node prisma/import-schools.cjs skoly.csv
```

U XML lze názvy tagů změnit parametry `--record-tag`, `--name-tag` a `--city-tag`. Duplicity se přeskočí.

## Deploy (Cloudflare Workers, doména ucimesehrou.org)

Aplikace běží na Cloudflare Workers přes OpenNext (`@opennextjs/cloudflare`), databáze PostgreSQL zůstává externí a připojuje se přes Hyperdrive.

1. Jednorázově vytvoř Hyperdrive konfiguraci nad Postgresem (výstup obsahuje `id`):
   ```bash
   npx wrangler hyperdrive create ucimesehrou --connection-string="postgresql://USER:PASS@HOST:5432/DB"
   ```
   Vlož `id` do `wrangler.jsonc` (pole `hyperdrive[0].id`).
2. Nastav tajné klíče pro přihlašování, Turnstile a plánované e-mailové připomínky:
   ```bash
   npx wrangler secret put AUTH_SECRET
   npx wrangler secret put TURNSTILE_SECRET_KEY
   npx wrangler secret put CRON_SECRET
   ```
3. Zóna `ucimesehrou.org` musí být přidána do účtu Cloudflare. Vlastní domény (`ucimesehrou.org` i `www.ucimesehrou.org`)
   se nastavují v `routes` ve `wrangler.jsonc`; DNS záznam pro `www` vytvoří Cloudflare při nasazení.
4. **Před nasazením** aplikuj databázové migrace (po záloze a kontrole cílové DB):
   ```bash
   npx prisma migrate deploy
   npx prisma migrate status
   ```
   Pro existující databázi bez historie migrací nejprve porovnej její strukturu
   s `0_init`; teprve pokud odpovídá, jednorázově spusť
   `npx prisma migrate resolve --applied 0_init` a potom `migrate deploy`.
   Neoznačuj neověřenou/neúplnou databázi jako migrovanou.
5. Nasazení:
   ```bash
   npm run deploy      # build přes OpenNext + wrangler deploy
   npm run preview     # lokální náhled v prostředí Workers
   ```
   GitHub workflow vyžaduje `PRODUCTION_DATABASE_URL` (přímé administrátorské
   připojení pro `prisma migrate status`). Migrace se neaplikují automaticky.
   Stejnou kontrolu proveď i při ručním deployi nebo nasazování z Cloudflare dashboardu,
   které mohou GitHub workflow obejít.
6. Nové změny schématu: `npm run db:migrate`, zkontroluj a commitni vzniklou migraci.
   `prisma/sql/*` skripty vytvářející tabulky/enumy jsou historické podklady,
   nikoli další instalační kroky. Obsahové importy jsou oddělené od migrací.

Podrobný rollout, kontrola duplicit e-mailů a údržba: [docs/OPERATIONS.md](docs/OPERATIONS.md).

Lokálně se Prisma připojuje přes `DATABASE_URL` z `.env`. Na Workers se použije binding `HYPERDRIVE`.

## Další kroky

- Přidat administrační rozhraní pro vytváření kurzů a lekcí.
- Napojit zápis studenta do kurzu (`Enrollment`) a sledování postupu (`LessonProgress`).
- Případně doplnit přihlášení přes Google/GitHub OAuth v `src/lib/auth.ts`.

## Hrát společně (živé hry)

Stránka `/cs/hrat-spolecne`: hru z kurzu lze založit na `/cs/hrat-spolecne/nova`; vlastní sady vyžadují přihlášení. Ostatní se připojí kódem, jako hosté jen s přezdívkou. Stav hry se pravidelně načítá z API.

- Tabulky živých her jsou součástí migrací; historický `prisma/sql/live-games.sql` znovu nespouštěj.
- Tabulka `EconomyEvent` pro oznámení Ekonomiky je také součástí migrací.
- Herní logika (body, pořadí, truhly) je v `src/lib/live/logic.ts`, testy: `npm test`.
- Server: `src/lib/live/service.ts` a `src/app/api/live/`, obrazovky: `src/components/live/`, texty: `src/i18n/live.ts`.

## Nové kurzy a předmět Fyzika

Obsah kurzů je v `prisma/content/*.cjs`, SQL se generuje příkazem `node prisma/build-courses-sql.cjs`.
Enum `Subject` včetně `FYZIKA` vytvářejí migrace. `subject-fyzika.sql` je historický
skript, ne další krok po `migrate deploy`. Následně můžeš importovat obsah přes
`courses-fyzika-6-9.sql`, `courses-cestina-mezery.sql`, `courses-matematika-mezery.sql`,
`courses-fyzika-stredni.sql` a `courses-matematika-stredni.sql` (kurzy a otázky;
opakované spuštění nic nezdvojí).

## Výzvy ve stálých hrách

Farma, Město a Základna mají panel Výzvy (`src/components/idle/ChallengePanel.tsx`, API `src/app/api/stale-hry/vyzvy/route.ts`,
logika `src/lib/idle/challenge.ts`, testy v `challenge.test.ts`). Stav je v `IdleState` pod klíčem `vyzvy`, nové tabulky nejsou potřeba.

## Kontakt

Stránka `/cs/kontakt` (odkaz v menu Nastavení, v patičce a u výběru školy): formulář s kategoriemi Podpora (chyba v učivu, chyba ve stránce, chyba s účtem), Partnerství (partnerská škola, influenceři, učebnice pro materiály) a Přidání školy. Odkaz `/cs/kontakt?tema=add-school` (nebo jiné ID tématu či kategorie) formulář rovnou předvyplní.

- Tabulka `ContactMessage` je součástí migrací; historický `prisma/sql/contact.sql` znovu nespouštěj.
- Zprávy se ukládají do `ContactMessage` (stav `new`), čtou se zatím přímo v databázi (např. `npm run db:studio`).
- Každá nová zpráva se zároveň pošle e-mailem týmu podpory přes Cloudflare Email Service (binding `EMAIL`, `src/lib/contact-mail.ts`). Adresa odesílatele je v Reply-To, takže se dá odpovědět přímo z e-mailu. Nastavení je ve `wrangler.jsonc`: `CONTACT_EMAIL_TO` (`ucimesehrou@seznam.cz`), `CONTACT_EMAIL_FROM` (`kontakt@ucimesehrou.org`) a `send_email` binding s povoleným příjemcem. Doména `ucimesehrou.org` musí být onboardovaná v Cloudflare → Compute → Email Service → Email Sending. Odesílání z workeru vyžaduje plán Workers Paid. Když něco chybí, e-mail se přeskočí a zpráva se uloží tak jako dřív.
- Témata a kontrola dat: `src/lib/contact.ts` (testy v `npm test`), e-maily: `src/lib/contact-mail-format.ts`, API: `src/app/api/kontakt/`, texty: `src/i18n/contact.ts`.

## Craftování

Záložka **Craftování** v profilu (`/cs/profil#craftovani`): Bonusy, Avatary, Doplňky a Materiály.

- 24 materiálů: 6 světů (obecné, vesmír, moře, les, hrad, kouzla) × 4 vzácnosti (běžný, neobvyklý, vzácný, epický). Věc se vyrábí jen z materiálů svého světa, bonusy z obecných.
- Materiály se získávají učením (každých 10 XP, kromě kola štěstí; světové padají do zvoleného světa), za vybrané odměny ve stálých hrách, nákupem za body (jen běžné a neobvyklé, 10 denně) a zušlechtěním 3 → 1.
- Bonusy: XP navíc (strop +50 %), zrychlení stálých her (strop +50 %), body, otočka kola, štít série v kvízech.
- Avatary, tituly a pozadí jsou jen z craftování a fungují hned. Doplňky (avatar, mazlíčci, pokoj) jsou zatím jen pojmenované a čekají na 3D modely (`docs/CRAFT_ASSETS.md`).
- Logika a recepty: `src/lib/craft.ts` (testy v `npm test`), server: `src/lib/craft-server.ts`, `src/app/api/craft/`, obrazovka: `src/components/CraftPanel.tsx`, texty: `src/i18n/craft.ts`. Stav je v `IdleState` (hra `craft`), takže není potřeba měnit databázi.
