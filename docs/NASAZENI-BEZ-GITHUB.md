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
