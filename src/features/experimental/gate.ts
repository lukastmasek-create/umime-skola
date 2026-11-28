import "server-only";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import { hasFullAccessRole } from "@/lib/full-access";
import { isLocale } from "@/i18n/config";

/**
 * Brána pro experimentální funkce. Nic z toho není veřejné:
 *  - produkce: jen přihlášený účet s rolí ADMIN (kontrola na serveru z JWT, které se při každém
 *    požadavku ověřuje proti databázi v auth.ts),
 *  - vývoj (NODE_ENV !== "production"): s EXPERIMENTAL_OPEN=1 bez přihlášení, jen pro lokální testy.
 * Ostatním se vrací 404, aby cesta nešla objevit.
 */
export async function requireExperimentalAccess(locale: string, opts: { csOnly?: boolean } = {}) {
  const csOnly = opts.csOnly ?? true;
  if (!isLocale(locale) || (csOnly && locale !== "cs")) notFound();
  if (process.env.NODE_ENV !== "production" && process.env.EXPERIMENTAL_OPEN === "1") {
    return { userId: null as string | null, role: "DEV" as string };
  }
  const session = await auth();
  const role = (session?.user as { role?: string } | undefined)?.role;
  const userId = (session?.user as { id?: string } | undefined)?.id ?? null;
  if (!userId || !hasFullAccessRole(role)) notFound();
  return { userId, role: role as string };
}

/** Metadata experimentální stránky: nikdy se neindexuje ani nesleduje. */
export function experimentalMetadata(title: string, description: string): Metadata {
  return {
    title,
    description,
    robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
  };
}
