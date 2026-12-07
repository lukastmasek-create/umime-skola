# Série 3D: svislá videa Učíme se hrou (1080×1920, 30 fps)

Nový styl oproti `gamifikace` / `vanoce` / `ai-prostor`: čisté tmavě modré pozadí (jen jemný přechod a barevné světlo podle záběru), karty mají tloušťku (22 vrstev hrany), kamera pomalu krouží, nápisy jsou plastické a vystupují před kartu. Prvky na kartě (odpovědi, čipy, kuličky) se zvedají nad její povrch. Žádná konfeta bez důvodu: efekt se spustí jen tehdy, když se na obrazovce něco opravdu stane.

## Efekty a proč tam jsou

| Efekt | Důvod |
|---|---|
| Pomalé kroužení kamery, lesk přejíždějící po kartě, viditelná hrana | Čte se hloubka, karta působí jako předmět. |
| Odjezd a dojezd kamery na každém střihu, starý záběr vyletí kamerou v pauze před další větou | Střih má váhu a nezakrývá text. |
| Poskok kamery + jiskry jen při odhalení správné odpovědi, série, bonusu | Zpětná vazba k tomu, co se děje. |
| Postavy z Blenderu (three.js) skáčou, otáčejí se a při správné odpovědi vyhodí hvězdy | Reakce na výsledek; smutní při špatné odpovědi. |
| Barva světla za scénou se mění podle záběru | Každá myšlenka má svou barvu bez přebarvování celého videa. |
| Odpočet 20 s v časovém kvízu, čísla, která se načítají | Ukazuje skutečné pravidlo, ne jen ozdobu. |

## Postavy (bpy + three.js)

Modely vznikají skriptem `blender/modely.py` (modul `bpy` 5.3.0, Python 3.13) a exportují se jako GLB do `public/modely/`: `voxy` (robot), `kote` (kotě), `hvezda`, `kniha` (s brýlemi), `trofej`. Každý je skeletálně rozdělený na kloubové uzly (`Head`, `ArmL/R`, `EarL/R`, `Antenna`, `Tail0..7`, `Bell`, `Ribbon`, `HandleL/R`, `WhiskerL/R`, `SparkleA/B`) s pivoty v kloubech a se stejným obličejovým rigem: oči s odlesky, víčka, obočí, ^ ^ oči, tři ústa (úsměv, smutek, otevřená s jazykem). Detaily: švy, šrouby a LED na robotovi, hlazená srst, vousy, obojek se zvonečkem a pruhovaný ocas u kotěte, lesklá vnitřní hvězda, rohy a hřbet knihy, jmenovka a vavřín u poháru.

```
python3.13 -m venv .venv && .venv/bin/pip install bpy==5.3.0
.venv/bin/python blender/modely.py
```

Do videa je vkládá jediná průhledná vrstva WebGL (`@remotion/three`, `src/three/Pets.tsx`), jejíž kamera kopíruje CSS kameru. Materiály se za běhu převedou na toon a každý díl dostane tmavý obrys (invertovaný plášť). Nesmí se obalovat do vlastního `Suspense`, jinak Remotion nepočká na načtení modelu.

### Jak postavy reagují (vše je čistá funkce času, takže render je deterministický)

- **Pohled:** hlava a oči sledují cíl. U kvízu se dívají na otázku, pak na odhalenou odpověď, pak do kamery (`src/three/behaviour.ts`, `sceneLook`).
- **Ťuknutí:** při každém, co naskočí na kartu (odpověď, kuličky série, řádek, čip, bublina), se pet krátce ukloní a hupne (`sceneTaps`).
- **Hlas:** když existuje `public/<id>.mp3`, otevírají se ústa podle hlasitosti hlasu (`@remotion/media-utils`, konstanta `VOICE_GAIN` v `src/Video.tsx` je odhad a je potřeba ji naladit na skutečný hlas Katty). Bez hlasu se ústa neotvírají.
- **Nálady:** `cheer` (příprava dřepem, skok, otočka, dopad, ^ ^ oči, mávání, vrtění ocasem, jiskry), `sad` (svěšené uši, ocas a obočí, pokles hlavy, zatřesení), `think` (kývání hlavou, zvednuté obočí, pohled do strany), `idle` (dýchání, mrkání, cukání uší).
- **Doznívání:** uši, ocas (vlna po článcích), anténa, zvonek, vousy a stuha zaostávají za pohybem těla, protože jsou řízené zpožděnými kopiemi stejného signálu.
- **Galerie:** `npm run studio`, skladba `modely-test`, nálada a hlasitost se nastavují v props.

Render s WebGL vyžaduje `--gl=angle`.

## Písmo

- Nadpisy: **Baloo 2 ExtraBold**, text v kartách: **Onest** (stejný jako web). Obě mají plnou českou diakritiku, ověřeno čtením glyfů z `@fontsource` woff2 (ěščřžýáíéúůďťňó, velká písmena, „ “ – ×). Chybí jen → a ✓, ty se v kódu kreslí jinak.
- Vybíral jsem podle ověřené české diakritiky, ne podle původu autora; u autorů jsem nezjišťoval, jestli jde o českou písmolijnu. Chceš-li konkrétní českou licencovanou rodinu, stačí vyměnit dvě konstanty `DISPLAY` a `UI` v `src/theme.ts` a přidat soubor písma.

## Jak vznikne video

1. Skript je v `skripty/<id>.txt`, čistý text s emocemi pro ElevenLabs v3. Jeden řádek = jeden záběr, každý řádek kromě prvního začíná `[short pause]`.
2. Namluv ho (Katty, v3) a ulož jako `public/<id>.mp3`.
3. Zarovnání záběrů na hlas: `npm run align -- <id>` zapíše `public/<id>.json` (hranice záběrů jsou nejdelší pauzy ve zvuku). Vypíše časy i první slova každého záběru, zkontroluj poslechem. Když najde málo pauz, ohlásí FALLBACK a rozdělí podle délky textu.
4. Náhled: `npm run studio`. Render: `npm run render -- <id> out/<id>.mp4 --gl=angle`.
5. Bez hlasu a bez `.json` se video renderuje tichý, s odhadnutými časy (`dur` u každého záběru v `src/videos/<id>.ts`).

## Nové video

Přidej `src/videos/<id>.ts` (seznam záběrů, typy scén jsou v `src/kit/scenes.tsx`: notebook, quiz, pips, rows, steps, chat, chips, badge, end), zaregistruj ho v `src/videos/index.ts` a napiš `skripty/<id>.txt` se stejným počtem řádků jako záběrů. Nad každým souborem je komentář, ze kterého zdrojového souboru webu jsou fakta.

## Videa

| id | Fakta z | Skript |
|---|---|---|
| `denni-kviz` | `src/lib/daily-quiz.ts`, `src/lib/daily-quiz-board.ts` | `skripty/denni-kviz.txt` |
| `opakovani` | `src/lib/review.ts`, `src/app/api/opakovani/route.ts` | `skripty/opakovani.txt` |
| `ai-prostor` | `src/i18n/ai-space.ts` | `skripty/ai-prostor.txt` |

Otázky, jména a skóre na obrazovce jsou ukázkové. Čísla v textu (10 otázek, 20 s, ×1,5, série až +4, bezchybně +10 bodů a +10 XP, krabičky 1/2/4/8/16 dní, dávka 10) jsou z kódu k datu vzniku.

## Stav

Nezkontrolováno typovou kontrolou. Ověřeno: stilly všech tří videí a krátké MP4 výřezy (s postavami) se vyrenderovaly v Chromiu v kontejneru, modely se vyexportovaly z `bpy` 5.3.0; `align.mjs` prošel testem na syntetickém zvuku. Neověřeno: reálný hlas Katty (synchronizace úst byla zkoušená jen na syntetickém zvuku), zarovnání na něj, celý render, sluch a pocit z pohybu.
