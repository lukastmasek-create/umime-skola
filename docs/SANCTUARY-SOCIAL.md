# Svatyně: veřejný profil, přátelé a reakce

Nepovinná sociální vrstva profilu. **Nic z toho nebylo zkompilováno ani spuštěno** (prostředí nemá `node_modules`; nespouštěl se `tsc`, `next build` ani `prisma generate`). Ověřeny jsou jen čisté funkce v `src/lib/social/` testem `node --experimental-strip-types --import ./tests/ts-resolve.mjs --test src/lib/social/social.test.ts` (17 testů). Routy, stránka, `SocialSection` a SQL migrace jsou nevyzkoušené.

## Soukromí (zásady)

* Profil je **ve výchozím stavu soukromý**. Veřejné nastavení vzniká až když ho hráč poprvé uloží; `enabled` je výchozí `false`.
* Odkaz je náhodný `slug` (16 znaků, abeceda `23456789abcdefghjkmnpqrstuvwxyz` bez matoucích znaků, ~79 bitů z `crypto.getRandomValues` s rejection samplingem). Není odvozený z id, jména ani e-mailu, majitel ho může přegenerovat (starý přestane fungovat, přátelé a reakce zůstanou, protože se vážou na hráče, ne na slug). Vypnutí profilu slug zachová, odkaz jen nic neukazuje.
* **Žádný výpis ani vyhledávání** veřejných profilů neexistuje. Slug je jediná cesta; id uživatele se nikde nevrací a není použitelné k dotazu.
* Neexistující slug, špatný tvar slugu, soukromý i vypnutý profil vrací **stejnou odpověď** (`404 { error: "Profil nenalezen.", code: "not-found" }`, `Cache-Control: no-store`). Stejné `404` dostane i žádost o přátelství nebo reakce na profil, který je vypnutý nebo ji nepřijímá. Majitel vlastní vypnutý profil také uvidí jako 404 (nastavení se čtou z `/api/verejny-profil`).
* Veřejně se smí ukázat **jen**: nasazený avatar, rámeček, pozadí, titul, barvy/vzor/doplňky *nasazeného* avatara (ne ostatních); a podle přepínačů jméno, úroveň, pořadí, splněné úspěchy (id + ikona). Skládá to `toPublicView` / `toPublicCard` (`src/lib/social/projection.ts`) pole po poli ze seznamu povolených hodnot; test dokazuje, že e-mail, userId, škola, body, odemčené, série, tým a oblíbené se nikdy neobjeví.
* **Jméno**: ukáže se jen když majitel zapne `showName` (výchozí vypnuto). Jinak se na stránce zobrazí neutrální popisek, název avatara (např. „Robot“).
* **Vlastní ikonka avatara** (`/api/avatar-ikona/<userId>`) se **nezveřejňuje**, její adresa obsahuje userId. Veřejná stránka kreslí statického avatara s rámečkem.
* Reakce jsou jen součty. Nikdo (ani majitel) se nedozví, kdo reagoval.
* Úspěchy se porovnávají jen mezi dvěma přihlášenými hráči, kteří **oba** mají profil zapnutý a **oba** ukazují úspěchy; výsledek jsou jen tři počty (společné, jen moje, jen jeho/její).

## Datový model (`prisma/schema.prisma`, migrace `20261205120000_social_profiles`)

| Tabulka | Účel |
|---|---|
| `PublicProfile` (`userId` PK, `slug` UNIQUE, `enabled`, `showName/Level/Rank/Achievements`, `allowFriendRequests`, `allowReactions`) | nastavení veřejného profilu, `ON DELETE CASCADE` na `User` |
| `Friendship` (`pairKey` UNIQUE, `requesterId`, `addresseeId`, `status` PENDING / ACCEPTED / DECLINED) | jeden řádek na dvojici; `pairKey` je seřazená dvojice id, takže protisměrný duplikát nevznikne; CHECK proti sobě samému; indexy `(requesterId,status)`, `(addresseeId,status)` |
| `ProfileReaction` (`fromUserId`, `toUserId`, `kind`, UNIQUE trojice) | CHECK na `star`,`clap`,`fire`,`heart`; index `(toUserId,kind)` |

Do modelu `User` přibyly jen zpětné relační pole (`publicProfile`, `friendshipsSent/Received`, `reactionsSent/Received`); sloupce `User` se nemění.

## Nasazení

1. Záloha DB. `npx prisma migrate deploy` s produkčním `DATABASE_URL` (jen přidává tři tabulky, nic nemění ani nezamyká existující). Postup je v `docs/OPERATIONS.md`; `prisma/sql/` se nespouští.
2. `npx prisma generate` (build ho spouští sám) a nasadit kód. Kód předtím, než migrace proběhne, rozbije `/api/verejny-profil*` a `/api/pratele` (503), ostatní stránky ne.
3. Vrácení: revert commitem; tabulky mohou zůstat (aditivní).

## Koncové body

| Metoda a cesta | Přihlášení | Tělo → odpověď |
|---|---|---|
| `GET /api/verejny-profil` | ano | → `{ slug\|null, settings, reactions: {star,clap,fire,heart}, friends, incoming }` |
| `POST /api/verejny-profil` | ano | `{ enabled?, allowFriendRequests?, allowReactions?, show?: {name?,level?,rank?,achievements?} }` nebo `{ action: "regenerate-slug" }` → `{ slug, settings }`; neznámé klíče a ne-booleany = 400 |
| `GET /api/verejny-profil/[slug]` | ne (volitelně) | → `{ profile, reactions\|null, viewer: {signedIn,isOwner,relationship,friendshipId,needsOwnProfile,canRequestFriend,canReact,myReactions}, comparison\|null }` nebo 404 |
| `POST /api/verejny-profil/[slug]/reakce` | ano | `{ kind }` → `{ active, reactions }` (přepíná) |
| `GET /api/pratele` | ano | → `{ friends[], incoming[], outgoing[], limits }`, položka `{ id (id přátelství), since, card: {slug,name,avatar,title,frame}\|null }` (`null` = hráč profil vypnul, anonymní zástupce) |
| `POST /api/pratele` | ano | `{ action: "request", slug }` nebo `{ action: "accept"\|"decline"\|"cancel"\|"remove", id }` → `{ ok, state?, id? }` |

Mutace mají po stránce protokolu `application/json` a kontrolu původu z proxy (viz OPERATIONS.md).

## Přátelství: pravidla

* Žádost jde jen na profil s `enabled && allowFriendRequests`, jinak stejné 404 jako u neexistujícího. Odesílatel musí mít sám zapnutý veřejný profil (jinak by druhá strana viděla jen zástupce).
* Žádost sám sobě je zamítnuta. Duplicitní čekající žádost je no-op.
* **Protisměrná čekající žádost se rovnou přijme** (oba chtějí totéž), druhý řádek nevznikne.
* Limity: max 20 odeslaných čekajících žádostí, max 200 přátel na stranu, max 100 čekajících přijatých u jednoho hráče (konstanty v `friendship.ts`; počítá se bez zámku, při současných požadavcích je to „best effort“).
* **Odmítnutí** nastaví `DECLINED` a drží 30 denní cooldown pro odmítnutého; odmítnutý to v seznamu nevidí. Ten, kdo odmítl, může žádost poslat sám.
* Přijmout lze jen žádost od hráče, který má profil stále zapnutý. Přítel, který profil vypne, se v seznamu ukáže jen jako anonymní zástupce („už profil nezveřejňuje“), dá se odebrat. Při zapnutí se zase objeví.

## Omezení četnosti

Používá se sdílený `withinRateLimit` (tabulka `RateLimit`, `src/lib/rate-limit.ts`), takže limit platí napříč Workers instancemi. Chování při výpadku DB: v produkci požadavek odmítne (fail closed), ve vývoji pustí. Limity (`rate-config.ts`): nastavení 60/10 min na uživatele; žádosti o přátelství 30/h; odpovědi na žádosti 120/h; seznam přátel 120/10 min; reakce 60/h; veřejné čtení 120/10 min na IP (brání hádání slugů; IP z `cf-connecting-ip`). Každá akce vyžaduje přihlášení a kontrolu vlastnictví (adresát/odesílatel řádku); cizí id přátelství dává 404.

## Známé mezery

* Úspěchy se počítají v `src/lib/social/server.ts` ze stejných `ACHIEVEMENTS`, `computeStreak` a vstupů jako `snapshot()` v `/api/denni-vyzvy`, ale ten snímek není exportovaný, takže dotazy jsou zopakované (bez zápisu ochrany série). Při změně pravidel úspěchů ověřit oba.
* Reakce lze nafouknout účty na jedno použití; brání jen limit 60/h na uživatele a to, že se ukazují součty.
* Žádné blokování hráčů a žádné hlášení profilů; jen vypnutí profilu, odmítnutí a cooldown.
