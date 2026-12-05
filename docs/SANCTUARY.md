# Svatyně postavy (/profil): návrh, smlouva mezi částmi a stav

Přepracování `/profil` na temnou fialovo-zlatou „svatyni“. Vzniká na větvi `claude/loving-ramanujan-y8y8jq`, **nesmí se mergovat do `main` bez schválení uživatele**. Tento soubor je smlouva pro paralelní práci a zároveň dokumentace nové persistence a soukromí.

## Co se zachovává (inventář funkcí)

Starý `ProfileView.tsx` nabízel a nové rozhraní musí zachovat:

| Funkce | Kde bylo | Kde bude |
|---|---|---|
| Výběr avatara, titulu, rámečku, pozadí (zamčené s nápovědou, oblíbené ★, filtry) | Sbírka → šatník (`ProfileCollection`) | Šuplík šatníku + sekce Sbírka |
| Barvy částí, vzory, doplňky (`toggles`), craftované doplňky (`worn`), náhodně / reset | Šatník → „Vzhled“ | Šuplík → Barvy a vzory |
| Efekt proměny (`avatarTransition`: auto, spiral, bloom, weave, cascade) | Select pod avatarem | Šuplík → Proměna |
| Klik na avatara cyklí proměny (letadlo, loď, auto, tematické) | `ProfileAvatar` | Beze změny (stejný renderer) |
| Snímek ikony přebarvené postavy (`icon`) | `snapshotRef` při ukládání vzhledu | Při uložení vzhledu |
| Přehled: XP, úroveň, body, pořadí, počet hráčů | Přehled | Karta Postup |
| Nedávno získané, Oblíbené | Přehled | Karty Nedávné, Oblíbené |
| Rychlé odkazy `/kurzy`, `/opakovani`, `/obchod` | Přehled | Karta Procvičuj a opakuj + odkaz Obchod v přepínači |
| Vitrína odměn (`ProfileShowcase`) | Přehled | Sekce Odměny → holografická galerie |
| Odznaky předmětů (`SubjectMedals`) | Sbírka | Sekce Odměny |
| Craftování (`CraftPanel`) | záložka | Sekce Craftování (beze změny) |
| Denní výzvy, týdenní cíle, milníky, úspěchy, série (`DailyChallenges`) | záložka Úkoly | Karta Denní úkoly (rozbalitelná) + sekce Úkoly |
| Tým (`/api/tymy`): můj tým / připojit se | hlavička | Hlavička a menu profilu |
| Úprava profilu a nastavení (`/nastaveni`) | hlavička | Menu profilu |
| Žebříček (`/zebricky`) | dlaždice pořadí | Karta Postup + odkaz v přepínači |
| Hash v adrese `#prehled #sbirka #craftovani #ukoly`, starý `#satnik` → sbírka | `ProfileView` | `SanctuaryProfile` (+ nový `#odmeny`) |
| Host: odkaz na přihlášení | `ProfileView` | `SanctuaryProfile` |
| Degradovaný režim (`degraded`) | oznámení | oznámení |

## Persistence a soukromí

* **Vzhled** se ukládá existujícími POSTy `/api/profil` (jeden požadavek = jedna věc). Šuplík drží *koncept* (`Appearance`, `src/lib/appearance-draft.ts`), na server nic neposílá, dokud hráč nestiskne Uložit. `diffAppearance` vyrobí seznam požadavků, `conflictingFields` zjistí, že se vzhled mezitím změnil jinde.
* Titul server umí jen nastavit, ne zrušit; koncept s `title: null` se bere jako „beze změny“.
* **Barvy po avatarech** už existují (`ProfileStyle.custom[avatarId]` v `IdleState` hra `profile-style`), nová pole nevznikají.
* **Rozložení HUD** (pořadí a skrytí karet): `IdleState` hra `profile-hud`, JSON `{ order: HudCardId[], hidden: HudCardId[] }` (`src/lib/hud-prefs.ts`), čtení v `GET /api/profil` jako `hud`, zápis `POST { hud }`. Ukládají se jen ID karet, žádné souřadnice, takže rozvržení platí na každé šířce. Migrace není potřeba.
* **Kvalita vykreslování** (Nízká / Střední / Vysoká) je vlastnost zařízení: `localStorage` klíč `umime:profile-quality`. Výchozí stupeň odvozuje `defaultQuality` z jader, paměti a typu ukazatele.
* Pohyb: systémové `prefers-reduced-motion` i přepínač webu `html[data-motion="off"]` platí nezávisle na kvalitě (`prefersReducedMotion()` z `src/lib/motion.ts`).

## Rozvržení a třídy

Stránka je `div.profile-page.sx[data-quality]`. Obsah `.sx-content` je kontejner (`container: sx-content / inline-size`), takže šuplík, který dělá místo, mění rozvržení stejně jako šířka okna.

```
.sx-shell
  .sx-content
    .sx-topbar            jméno, titul, úroveň, menu profilu
    .sx-switcher          přepínač částí (role=tablist)
    .sx-main[data-empty]  grid: karty vlevo | scéna | karty vpravo (od 66rem), 2 sloupce od 42rem, jinak 1
      .sx-zone[data-zone=left|right]   display:contents na úzkém, sloupec na širokém
        <karta style={{order}}>        HudFrame
      .sx-stage-slot      <CharacterStage/>
    .sx-section           aktivní část
  .sx-drawer-slot[data-open]   <WardrobeDrawer/>  (vedle obsahu od 1024px, jinak přejíždí zprava)
```

Slovník tříd v `src/app/[locale]/profil/sanctuary.css`: `.sx-frame[data-tone]` + `.sx-frame-body` (panel; vyrábí ho `HudFrame`), `.sx-title`, `.sx-muted`, `.sx-btn[data-variant=primary|ghost]` (min. 44 px, stupňové rohy, focus 3px zlatý), `.sx-chip`, `.sx-meter` + `.sx-meter-fill` (nastav `--v` 0–1), `.sx-skel`, `.sx-notice[data-kind=error]`, `.sx-deco` (dekorace, vypíná se při omezeném pohybu). Tokeny `--sx-*` jsou na kořeni. Animuj jen `transform`, `opacity` a `filter`.

## Sdílené typy a čisté funkce (už hotové, neměnit bez dohody)

`src/components/sanctuary/types.ts` (`SanctuaryProfileData`, `SectionId`, `CelebrationEvent`), `src/lib/hud-prefs.ts`, `src/lib/appearance-draft.ts` (`Appearance`, `SaveOp`, `diffAppearance`, `conflictingFields`, `applyOp`), `src/lib/color-math.ts`. Testy: `npm test` nepouštět celý, stačí `node --experimental-strip-types --import ./tests/ts-resolve.mjs --test src/lib/<soubor>.test.ts`.

## Stav ověření

Nic z UI nebylo zkompilováno ani spuštěno (prostředí nemá `node_modules`, `next build` ani `tsc` se nepouští). Ověřeny jsou jen čisté funkce v `src/lib` testy `node --test`.
