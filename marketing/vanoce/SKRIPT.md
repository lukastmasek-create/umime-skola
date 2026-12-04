# Video: Vánoce ve hře (47,5 s, 9:16, 1080×1920)

Stejný styl jako `marketing/gamifikace`. Všechny obrázky jsou nakreslené v kódu (`video/src/icons.tsx`), ze stránky se nepoužilo nic.
Hlas: ElevenLabs (Katty), `video/public/voice.mp3`. Časy slov v `video/src/words.json` (přepis Whisperem, orientační).

Fakta jsou z kódu: `src/lib/advent.ts` (24 okének, body na každém, věci z obchodu na 10 okénkách, 24. = 100 bodů + Vánoční vesnička + Skřítek, zmeškané jde otevřít později),
`src/lib/idle/events.ts` (Vánoční trhy celý prosinec: Město +25 %, Mazlíčci +10 %; meteory 12.–15. 12.: Základna +25 %), `src/lib/idle/city.ts` (vánoční strom, vánoční trh).

## Text s tagy pro ElevenLabs

```
[excited] Pozor! [short pause] S Vánocemi do hry přichází spousta odměn!
[short pause] [cheerful] Adventní kalendář. Čtyřiadvacet okének, každý den jedno.
[short pause] [curious] Uvnitř jsou body, avatary, rámečky, tituly i pozadí profilu.
[short pause] [reassuring] Zmeškané okénko? Otevřeš ho později.
[short pause] [excited] A na Štědrý den? [short pause] Sto bodů, vánoční vesnička a skřítek!
[short pause] [warm] Celý prosinec jsou ve hře Vánoční trhy. Město vydělává o dvacet pět procent víc, mazlíčci o deset.
[short pause] [amazed] A od dvanáctého do patnáctého prosince padají meteory! Základna vydělává o dvacet pět procent víc.
[short pause] [playful] Do města si postavíš vánoční strom i trh.
[short pause] [confident] Přihlas se a otevři první okénko. [short pause] [cheerful] Učímesehrou. [short pause] [warm] Objev svět, kde učení baví.
```

## Render

```
cd video && npm install && npx remotion render src/index.ts Vanoce out/vanoce.mp4
```

## Stav hlasu

`public/voice-trim.mp3` je původní nahrávka oříznutá v 43,1 s (před starým koncem „Učíme PRO“). Poslední věta (Učímesehrou. Objev svět, kde učení baví.) se ještě musí namluvit; po dodání se zarovná závěrečná karta v `scenes.tsx` (`at(8, 43.15)`) a `SCENE_SEC` v `theme.ts`.
