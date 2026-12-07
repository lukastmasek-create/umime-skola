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

Modely vznikají skriptem `blender/modely.py` (modul `bpy` 5.3.0, Python 3.13) a exportují se jako GLB do `public/modely/`: `voxy` (kulatý robot), `kote` (kotě), `hvezda`, `kniha`, `trofej`. Všechny mají velké oči s odlesky, tváře a zaoblené tvary.

```
python3.13 -m venv .venv && .venv/bin/pip install bpy==5.3.0
.venv/bin/python blender/modely.py
```

Do videa je vkládá jediná průhledná vrstva WebGL (`@remotion/three`, `src/three/Pets.tsx`), jejíž kamera kopíruje CSS kameru (vzdálenost 1700 px, stejné kroužení, odjezd i náklon), takže se postavy hýbou s kartami. Za běhu se materiály převedou na toon a každému dílu se přidá tmavý obrys (invertovaný plášť). Oči `EyeL`/`EyeR` mrkají. U každého záběru je v `src/videos/<id>.ts` pole `pet: { model, side, mood }`, nálada je `idle`, `cheer` (skoky a hvězdy v časech `kicks`), `sad` nebo `think`.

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

Nezkontrolováno typovou kontrolou. Ověřeno: stilly všech tří videí a krátké MP4 výřezy (s postavami) se vyrenderovaly v Chromiu v kontejneru, modely se vyexportovaly z `bpy` 5.3.0; `align.mjs` prošel testem na syntetickém zvuku. Neověřeno: reálný hlas Katty, zarovnání na něj, celý render, sluch a pocit z pohybu.
