# Voiceover – ElevenLabs (čeština)

Délka videa: **69,9 s**. Každý blok níž má časové okno. Generuj jako **jeden soubor** (celý skript dole) nebo po blocích a vlož na uvedený čas.

## Nastavení ElevenLabs
- Model: **Eleven Multilingual v2** (nebo v3, pokud ho máš)
- Hlas: teplý, přátelský český/slovenský hlas (zkus 2–3 z Voice Library, filtr: Czech)
- Stability **45 %**, Similarity **75 %**, Style **25 %**, Speaker boost **zapnuto**
- Tempo (Speed) **0,95**
- Export MP3 → ulož jako `marketing/ucitele-promo/public/voiceover.mp3`, v `src/Promo.tsx` přepni `HAS_VO = true`, znovu vyrenderuj.

## Bloky s časem

| # | Čas (s) | Okno | Text |
|---|---------|------|------|
| 1 | 0,0 | 5,4 | Učitelé, poslyšte! |
| 2 | 5,4 | 7,3 | Máme pro vás webovku, která vám usnadní přípravy na výuku. A dětem pomůže s přípravou na testy. |
| 3 | 12,7 | 8,2 | Založte třídu za minutu. Žáci se připojí kódem a vy schvalujete, kdo se dostane dovnitř. |
| 4 | 20,9 | 8,2 | Zadejte úkol s termínem. Vyberte kurz nebo test a určete, komu patří: celé třídě, skupině, nebo jednotlivci. |
| 5 | 29,1 | 8,7 | Sledujte výsledky. Hned uvidíte, kdo úkol splnil a u které otázky se třída zasekává. |
| 6 | 37,8 | 9,6 | A děti? Ty se připravují hrou. Kvízy, kurzy ke každému předmětu i příprava na přijímačky. |
| 7 | 47,4 | 8,2 | Pusťte celé třídě živý kvíz. Stačí kód hry, žáci nepotřebují účet a žebříček běží naživo. |
| 8 | 55,6 | 6,4 | Žádné reklamy, rodičovský zámek, a vše pro učitele zdarma. |
| 9 | 62,0 | 7,9 | Učíme se hrou. Objev svět, kde učení baví. Najdete nás na učíme se hrou tečka org. |

## Celý skript (vlož do ElevenLabs jako jeden text)

```
Učitelé, poslyšte! <break time="0.6s" />

Máme pro vás webovku, která vám usnadní přípravy na výuku. <break time="0.3s" /> A dětem pomůže s přípravou na testy. <break time="0.7s" />

Založte třídu za minutu. <break time="0.3s" /> Žáci se připojí kódem a vy schvalujete, kdo se dostane dovnitř. <break time="0.7s" />

Zadejte úkol s termínem. <break time="0.3s" /> Vyberte kurz nebo test a určete, komu patří: celé třídě, skupině, nebo jednotlivci. <break time="0.7s" />

Sledujte výsledky. <break time="0.3s" /> Hned uvidíte, kdo úkol splnil, a u které otázky se třída zasekává. <break time="0.8s" />

A děti? <break time="0.3s" /> Ty se připravují hrou. <break time="0.3s" /> Kvízy, kurzy ke každému předmětu i příprava na přijímačky. <break time="0.8s" />

Pusťte celé třídě živý kvíz. <break time="0.3s" /> Stačí kód hry, žáci nepotřebují účet, a žebříček běží naživo. <break time="0.7s" />

Žádné reklamy, rodičovský zámek, a vše pro učitele zdarma. <break time="0.8s" />

Učíme se hrou. <break time="0.5s" /> Objev svět, kde učení baví. <break time="0.5s" /> Najdete nás na učíme se hrou, tečka, org.
```

Tip: kdyby celek vyšel delší než 70 s, zvyš Speed na 1,0 nebo zkrať blok 4.
