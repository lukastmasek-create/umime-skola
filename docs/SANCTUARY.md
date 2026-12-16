# Svatyně postavy (/profil): návrh, smlouva mezi částmi a stav

Svatyně na `/profil` používá tmavý fialovo-zlatý vzhled. Tento dokument popisuje zachované funkce, ukládání a soukromí. Úprava z 14. prosince má vlastní commit, který lze vrátit bez změn nápovědy a patičky.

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
| Nedávno získané, Oblíbené | Přehled | Sbírka a šatník, bez samostatných karet na přehledu |
| Rychlé odkazy `/kurzy`, `/opakovani`, `/obchod` | Přehled | Kurzy a opakování mimo přehled profilu, Obchod v Postupu a menu profilu |
| Vitrína odměn (`ProfileShowcase`) | Přehled | Sekce Odměny → holografická galerie |
| Odznaky předmětů (`SubjectMedals`) | Sbírka | Sekce Odměny |
| Craftování (`CraftPanel`) | záložka | Sekce Craftování (beze změny) |
| Denní výzvy, týdenní cíle, milníky, úspěchy, série (`DailyChallenges`) | záložka Úkoly | Samostatná sekce Úkoly |
| Tým (`/api/tymy`): můj tým / připojit se | hlavička | Hlavička a menu profilu |
| Úprava profilu a nastavení (`/nastaveni`) | hlavička | Menu profilu |
| Žebříček (`/zebricky`) | dlaždice pořadí | Karta Postup + menu profilu |
| Hash v adrese `#prehled #sbirka #craftovani #ukoly`, starý `#satnik` → sbírka | `ProfileView` | `SanctuaryProfile` (+ nový `#odmeny`) |
| Host: odkaz na přihlášení | `ProfileView` | `SanctuaryProfile` |
| Degradovaný režim (`degraded`) | oznámení | oznámení |

## Persistence a soukromí

* **Vzhled** se ukládá existujícími POSTy `/api/profil` (jeden požadavek = jedna věc). Šuplík drží *koncept* (`Appearance`, `src/lib/appearance-draft.ts`), na server nic neposílá, dokud hráč nestiskne Uložit. `diffAppearance` vyrobí seznam požadavků, `conflictingFields` zjistí, že se vzhled mezitím změnil jinde.
* Titul server umí jen nastavit, ne zrušit; koncept s `title: null` se bere jako „beze změny“.
* **Barvy po avatarech** už existují (`ProfileStyle.custom[avatarId]` v `IdleState` hra `profile-style`), nová pole nevznikají.
* **Rozložení HUD**: přehled má vždy jedinou kartu Postup. Starší předvolby `profile-hud` zůstávají na serveru kvůli kompatibilitě, ale přehled jimi neřídí viditelnost a nic do nich nezapisuje.
* **Kvalita vykreslování** (Nízká / Střední / Vysoká) je vlastnost zařízení: `localStorage` klíč `umime:profile-quality`. Výchozí stupeň odvozuje `defaultQuality` z jader, paměti a typu ukazatele.
* Pohyb: systémové `prefers-reduced-motion` i přepínač webu `html[data-motion="off"]` platí nezávisle na kvalitě (`prefersReducedMotion()` z `src/lib/motion.ts`).

## Rozvržení a třídy

Stránka je `div.profile-page.sx[data-quality]`. Obsah `.sx-content` je kontejner (`container: sx-content / inline-size`), takže šuplík, který dělá místo, mění rozvržení stejně jako šířka okna.

```
.sx-shell
  .sx-content
    .sx-topbar            uprostřed jméno a úroveň, pod nimi případný titul a škola, pak akce
    .sx-switcher          šest pojmenovaných částí (role=tablist)
    .sx-tab-content       jediný panel svázaný s aktivním tlačítkem
      .sx-main            v ostatních sekcích skrytá, dokud není potřeba pro šatník nebo panorama
        .sx-stage-slot    <CharacterStage/> (při přepínání se neodpojuje)
        .sx-zone          Postup, jen v přehledu mimo panorama
      .sx-section         obsah aktivní záložky (v přehledu samotná .sx-zone)
  .sx-drawer-slot[data-open]   <WardrobeDrawer/> (vedle obsahu na široké ploše, jinak modální)
```

Slovník tříd v `src/app/[locale]/profil/sanctuary.css`: `.sx-frame[data-tone]` + `.sx-frame-body` (panel; vyrábí ho `HudFrame`), `.sx-title`, `.sx-muted`, `.sx-btn[data-variant=primary|ghost]` (min. 44 px, stupňové rohy, focus 3px zlatý), `.sx-chip`, `.sx-meter` + `.sx-meter-fill` (nastav `--v` 0–1), `.sx-skel`, `.sx-notice[data-kind=error]`, `.sx-deco` (dekorace, vypíná se při omezeném pohybu). Tokeny `--sx-*` jsou na kořeni. Animuj jen `transform`, `opacity` a `filter`.

## Sdílené typy a čisté funkce (už hotové, neměnit bez dohody)

`src/components/sanctuary/types.ts` (`SanctuaryProfileData`, `SectionId`, `CelebrationEvent`), `src/lib/hud-prefs.ts`, `src/lib/appearance-draft.ts` (`Appearance`, `SaveOp`, `diffAppearance`, `conflictingFields`, `applyOp`), `src/lib/color-math.ts`. Testy: `npm test` nepouštět celý, stačí `node --experimental-strip-types --import ./tests/ts-resolve.mjs --test src/lib/<soubor>.test.ts`.

## Stav ověření

Ověřuj změny v prohlížeči s testovacím účtem nebo náhradními odpověďmi API. Testy rozhraní nikdy nesmí měnit vzhled nebo sociální nastavení skutečného profilu.
