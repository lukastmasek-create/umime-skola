import { MAX_RATE_WINDOW_SECONDS } from "@/lib/rate-limit-cleanup";
import { prisma } from "@/lib/prisma";

// Společný limit počtu požadavků v databázi (funguje napříč Workers instancemi).
// Vrací true, pokud je požadavek v limitu. Při chybě databáze v produkci vrací false (raději odmítnout,
// než pustit neomezené pokusy), při vývoji true, aby lokální web bez tabulky fungoval; chybu zaloguje.
export async function withinRateLimit(key: string, limit: number, windowSec: number): Promise<boolean> {
  if (!Number.isFinite(windowSec) || windowSec <= 0 || windowSec > MAX_RATE_WINDOW_SECONDS) throw new Error("invalid-rate-window");
  try {
    const rows = await prisma.$queryRaw<{ count: number }[]>`
      INSERT INTO "RateLimit" ("key", "count", "windowStart") VALUES (${key}, 1, now())
      ON CONFLICT ("key") DO UPDATE SET
        "count" = CASE WHEN "RateLimit"."windowStart" < now() - make_interval(secs => ${windowSec}::double precision)
                       THEN 1 ELSE "RateLimit"."count" + 1 END,
        "windowStart" = CASE WHEN "RateLimit"."windowStart" < now() - make_interval(secs => ${windowSec}::double precision)
                       THEN now() ELSE "RateLimit"."windowStart" END
      RETURNING "count"`;
    return Number(rows[0]?.count ?? 0) <= limit;
  } catch (error) {
    // Log only the key family (e.g. "reg", "login"), never the email or IP inside it.
    const family = key.split(":")[0];
    const message = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
    console.error(`Limit požadavků selhal (${family}):`, message, error instanceof Error ? error.stack : "");
    return process.env.NODE_ENV !== "production";
  }
}

// IP klienta. Na Cloudflare přichází v cf-connecting-ip (nelze ji podvrhnout přes proxy).
export function clientIp(request: Request): string {
  return (
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown"
  );
}
