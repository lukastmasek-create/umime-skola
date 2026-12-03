# Video: AI prostor UčímePRO (20 s, 9:16, 1080×1920)

Inspirace: video „cena“ (20 s, 10 záběrů po ~2 s, jedna myšlenka na záběr, velký text nahoře, jeden 3D objekt uprostřed, závěrečná karta s logem a doménou).
Texty tlačítek a režimů jsou převzaté z `src/i18n/ai-space.ts`.

## Jak ho uděláme čistší než předlohu

- Jeden objekt na záběr. Žádné konfety, žádné poletující mince a tvary, žádné světelné paprsky.
- Pozadí: jedna plynulá tmavě modrá plocha s jemnou vinětou, stejná po celou dobu.
- Maximálně dvě barvy na záběr: krémová pro text a jeden akcent (žlutá, mátová, korálová nebo modrá z `docs/DESIGN_LANGUAGE.md`).
- Text nahoře, max. 4 slova na řádek, max. 2 řádky. Zbytek plochy je prázdný.
- Jeden pohyb na záběr (objekt vjede, text naskočí). Přechod mezi záběry je krátký posun nebo prolnutí, nikdy ne zoom s bliknutím.
- Písmo jako v předloze (zaoblené, tučné), tenký tmavý obrys pod světlým textem.
- Titulky vždy v bezpečné zóně (nahoře 220 px a dole 380 px nechat volné kvůli rozhraní TikToku / Reels / Shorts).

## Scénář

| Čas | Na obrazovce (text) | Objekt a pohyb | Hlas (volitelně) |
|---|---|---|---|
| 0–2 s | **Zasekl ses na úkolu?** | Sešit s příkladem `2/3 + 3/4 = ?`, lehce se zachvěje. | „Zasekl ses na úkolu?“ |
| 2–4 s | **Vyfoť ho.** | Telefon se přiblíží k sešitu, cvakne spoušť, fotka vlétne do chatu. (Funkce „Přiložit fotku“.) | „Stačí ho vyfotit.“ |
| 4–6 s | **AI ti ho vysvětlí. Krok po kroku.** | Chatová bublina, jeden po druhém naskočí tři řádky: `8/12 + 9/12`, `= 17/12`, `= 1 5/12`. (Režim Doučovač.) | „AI tě provede krok za krokem.“ |
| 6–8 s | **Nebo to řekni nahlas.** | Mikrofon s jednoduchou vlnou. (Funkce „Diktovat“.) | „Nebo se zeptej hlasem.“ |
| 8–11 s | **8 režimů. Jeden prostor.** | Mřížka 2×4 čipů, naskakují po jednom: Doučovač, Vysvětli jednoduše, Zkoušej mě, Oprav můj text, Výpisky, Plán učení, Konverzace, Nápady. | „Doučování, zkoušení, výpisky, plán učení…“ |
| 11–13 s | **Zkoušej mě.** | Kartička s otázkou, vedle ní skóre `4/5` s jednou zaškrtnutou odpovědí. (Režim Zkoušej mě, „otázky jedna po druhé se skóre“.) | „Zeptá se tě a spočítá skóre.“ |
| 13–15 s | **Pro tvůj ročník.** | Čipy `1. třída … 9. třída, Střední škola` se posunou a zvýrazní se jeden; pod nimi menší čipy předmětů. | „Přizpůsobí se tvému ročníku i předmětu.“ |
| 15–17 s | **AI se může splést. Ověř si to.** | Jednoduchá ikona štítu nebo vykřičníku, text jako drobná poznámka pod hlavním řádkem. | „A když si nejsi jistý, ověř si to v učebnici.“ |
| 17–20 s | **AI prostor** · UčímePRO · ucimesehrou.org | Logo UčímePRO / „učíme se hrou“, pod ním tagline „Objev svět, kde učení baví“ z předlohy. | „AI prostor v UčímePRO.“ |

## Hudba a zvuk

Lehká, rytmická, bez zpěvu, pod hlasem tišší. Jemné cvaknutí u fotky, „pop“ u každého čipu v osmém až jedenáctém vteřině, nic dalšího.

## Co je potvrzené a co ne

- Potvrzené z kódu: názvy všech 8 režimů, tlačítka „Přiložit fotku“, „Diktovat“, „Přečíst nahlas“, výběr ročníku od 1. třídy po střední školu, upozornění „AI se může splést“.
- Z videa-předlohy: struktura a časování (viděl jsem jen obraz, zvuk jsem nepřepisoval).
- Neuvedeno záměrně: žádná cena a žádný limit zpráv, protože pro AI prostor nemám potvrzené číslo.
- Chybí: odkaz přímo na AI prostor (použit je jen kořen `ucimesehrou.org` z předlohy), schválení hlasového textu.
