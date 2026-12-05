import { NextResponse } from "next/server";

// Odpovědi sociálních rout. Vždy no-store: viditelnost se mění okamžitě a nic se nesmí cachovat ve sdílené cache.
const NO_STORE = { "Cache-Control": "no-store" };

export function reply(body: unknown, status = 200): NextResponse {
  return NextResponse.json(body, { status, headers: NO_STORE });
}

/** Jediná odpověď pro „neexistuje“, „je soukromý“ i „vypnutý“: stejný stav, tělo i hlavičky. */
export function notFound(): NextResponse {
  return reply({ error: "Profil nenalezen.", code: "not-found" }, 404);
}

export function unauthorized(): NextResponse {
  return reply({ error: "Nejsi přihlášený/á.", code: "login-required" }, 401);
}

export function tooMany(): NextResponse {
  return reply({ error: "Příliš mnoho požadavků, zkus to za chvíli.", code: "rate-limited" }, 429);
}

export function badRequest(error = "Neplatný požadavek."): NextResponse {
  return reply({ error, code: "bad-request" }, 400);
}

export function unavailable(): NextResponse {
  return reply({ error: "Databáze není dostupná.", code: "unavailable" }, 503);
}

export async function readBody(request: Request): Promise<Record<string, unknown> | null> {
  const body: unknown = await request.json().catch(() => null);
  return body && typeof body === "object" && !Array.isArray(body) ? (body as Record<string, unknown>) : null;
}
