// Bezpečné „kam po přihlášení“: povolí jen cestu uvnitř stejného jazyka (např. /cs/tymy).
export function safeNext(locale: string, raw: string | null | undefined): string | null {
  if (!raw) return null;
  if (!raw.startsWith(`/${locale}/`)) return null;
  if (raw.includes("//", 1) || raw.includes("\\") || /[\r\n]/.test(raw)) return null;
  return raw;
}

// Přečte ?next= z adresy v prohlížeči (volat jen v klientu, např. v obsluze formuláře).
export function readNext(locale: string): string | null {
  if (typeof window === "undefined") return null;
  return safeNext(locale, new URLSearchParams(window.location.search).get("next"));
}

export const AUTH_ROLES = ["student", "teacher", "parent"] as const;
export type AuthRole = (typeof AUTH_ROLES)[number];
export type AuthEntryQuery = { role?: string | string[] | null; next?: string | string[] | null };

export function parseAuthRole(raw: AuthEntryQuery["role"]): AuthRole | null {
  return typeof raw === "string" && (AUTH_ROLES as readonly string[]).includes(raw) ? raw as AuthRole : null;
}

// Returns the same validated href for native navigation and the animated switch.
export function authEntryHref(locale: string, page: "prihlaseni" | "registrace", query: AuthEntryQuery): string {
  const role = parseAuthRole(query.role);
  const next = typeof query.next === "string" ? safeNext(locale, query.next) : null;
  const params = new URLSearchParams();
  if (role) params.set("role", role);
  if (next) params.set("next", next);
  const suffix = params.toString();
  return `/${locale}/${page}${suffix ? `?${suffix}` : ""}`;
}
