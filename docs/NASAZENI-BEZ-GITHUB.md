# Jak dostat změny do produkce bez GitHub Actions

## 1. Data (otázky) — přes databázi

Všechno potřebné je v repu, stačí pustit jeden skript s připojením do DB:

```bash
DATABASE_URL="postgresql://..." node scripts/import-course-sql.cjs
```

Skript sám:
- aplikuje `subject-*.sql` (nové enum hodnoty),
- **smaže placeholder otázky** (ty „(rozšíření N)“),
- vloží/aktualizuje všech 810 kurzů a 46 231 otázek,
- ověří, že počet publikovaných kurzů neklesl (jinakROLLBACK).

SQL je idempotentní, takže opakované spuštění nic nezdvojí.

**Kde vzít connection string:** Neon / Supabase / Cloudflare dashboard → databáze → „Connection string“. Pro tenhle skript je lepší **přímé** připojení (ne pooler), protože skript dělá transakci s advisory lockem.

Bezpečnější varianta nejdřív nasucho:
```bash
DATABASE_URL="..." node scripts/purge-placeholder-questions.cjs --dry-run
```

## 2. Kód (rotace otázek) — přes Cloudflare

Rotace je v kódu, takže ji databáze nespraví. Dvě cesty:

### A) Ruční deploy z vašeho počítače
```bash
git pull
npm ci
npx wrangler login                                  # jednorázově
export PRODUCTION_DATABASE_URL="postgresql://..."   # kvůli kontrole migrací
export CLOUDFLARE_API_TOKEN=...                     # nebo použij wrangler login
npx prisma migrate status                           # musí být „up to date“
npm run deploy                                      # build + wrangler deploy
```
Potřebujete Node 22 (`.nvmrc`) a přístup k účtu Cloudflare.

### B) Cloudflare dashboard → Workers → umime-skola
Nahraje se build, ale připojení z CI/dashboardu **neobsahuje** GitHub secrets — ověřte, že worker má nastavené `AUTH_SECRET`, `TURNSTILE_SECRET_KEY` a `CRON_SECRET` (v Cloudflare jako „Secrets“).

## 3. Odblokovat GitHub Actions (nejjednodušší dlouhodobě)

Billing lock je na účtu GitHubu. Po vyřešení:
- **Actions → Deploy na Cloudflare → Run workflow** udělá build i deploy,
- **Actions → Import course questions → Run workflow** nahraje otázky.

Nic dalšího nastavovat nemusíte, workflow i secrety už existují.

## 4. Odblokování billing locku krok za krokem

Přesná zpráva z GitHubu (anotace u každého spadlého jobu):

> The job was not started because your account is locked due to a billing issue.

Znamená to, že **job vůbec nezačal** — žádný krok workflow neproběhl. Proto
v logu nejsou žádné chyby kódu a `steps` je prázdné. Repozitář je veřejný,
takže nejde o minutos zdarma (ty jsou u public repozitářů neomezené) — lock
visí na **účtu** `lukastmasek-create`, typicky kvůli neúspěšné platbě
u placeného plánu (GitHub Pro/Team) nebo kvůli neuhrazené faktuře.

**Co udělat (v tomto pořadí):**

1. **Zjistit, co přesně visí** — otevřít
   `https://github.com/settings/billing` → sekce *Payment information*
   a *Billing history*. U účtu s lockem tam bývá červený pruh
   „Your account is locked due to a billing issue“ s odkazem na neuhrazenou
   fakturu. Zkontrolovat i *Plans and usage* (jestli je aktivní placený plán).
2. **Uhradit/aktualizovat platební metodu** — *Payment information* →
   *Add payment method* / *Update*. U neúspěšné platby GitHub obvykle
   zkusí strhnout částku znovu do 24 hodin; stav je vidět v *Billing history*.
3. **Zrušit placený plán, pokud ho nepotřebujete** — *Plans and usage* →
   *Cancel plan*. Actions na veřejném repozitáři fungují i bez placeného plánu,
   takže downgrade na Free lock obvykle vyřeší.
4. **Kontaktovat podporu, když platba neprojde** —
   `https://support.github.com/contact/billing` (kategorie *Billing*).
   Přiložit login a text anotace; podpora lock odblokuje ručně.
5. **Ověřit, že je odblokováno**:
   ```bash
   gh api /repos/lukastmasek-create/umime-skola/actions/runs \
     --jq '.workflow_runs[0] | {name, conclusion}'
   gh workflow run "Kontrola" --ref main     # ruční test
   gh run list --workflow=check.yml --limit 3
   ```
   Když job přestane padat do 1 sekundy s prázdnými kroky, lock je pryč.

**Co do té doby nefunguje:** `check.yml` (lint + typy + testy na PR),
`deploy.yml` (nasazení na Cloudflare) a `import-course-questions.yml`
(import otázek do DB). `gh pr merge` funguje i s lockem, protože merge není
workflow — proto se dají PR mergovat dál, jen bez zelené fajfky.

**Co funguje i s lockem:** lokální `npm test`, build SQL
(`prisma/build-courses-sql.cjs`), import do databáze a deploy z vlastního
počítače — viz sekce 1 a 2 výše. Na produkci se tak změny dostanou
i s billing lockem, jen ručně.
