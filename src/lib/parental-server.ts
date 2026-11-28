import type { Prisma, PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { PARENTAL_GAME, normalizeParental, weeklyReport, type Parental } from "@/lib/parental";

// Rodičovská kontrola. GET: nastavení bez PINu. POST { action: "set" | "verify" | "disable" | "report", pin, newPin?, minutes, blockShop, blockTogether }.
// "report" vrátí týdenní přehled dokončených kurzů; stejně jako "verify" vyžaduje PIN.
const PIN = /^\d{4,8}$/;
// Po 5 chybných PINech se ověřování na 15 minut zamkne (PIN má jen 4–8 číslic, bez limitu by šel uhodnout).
const LOCK_AFTER = 5;
const LOCK_MS = 15 * 60 * 1000;
const view = (p: Parental) => ({ enabled: !!p.pin, minutes: p.minutes, blockShop: p.blockShop, blockTogether: p.blockTogether });

async function save(tx: Prisma.TransactionClient, userId: string, next: Parental) {
  const data = next as unknown as Prisma.InputJsonValue;
  await tx.idleState.upsert({ where: { userId_game: { userId, game: PARENTAL_GAME } }, create: { userId, game: PARENTAL_GAME, data }, update: { data } });
}

export async function updateParental(db: PrismaClient, userId: string, body: Record<string, unknown>) {
  const pin = typeof body.pin === "string" ? body.pin : "";
  return db.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT "id" FROM "User" WHERE "id" = ${userId} FOR UPDATE`;
    const row = await tx.idleState.findUnique({ where: { userId_game: { userId, game: PARENTAL_GAME } } });
    const cur = normalizeParental(row?.data);
    const now = Date.now();
    if (cur.pin && cur.lockedUntil > now) {
      return Response.json({ error: "locked", until: cur.lockedUntil }, { status: 429 });
    }

    const pinOk = cur.pin ? await bcrypt.compare(pin, cur.pin) : true;
    if (!pinOk) {
      const fails = cur.fails + 1;
      const locked = fails >= LOCK_AFTER;
      await save(tx, userId, { ...cur, fails: locked ? 0 : fails, lockedUntil: locked ? now + LOCK_MS : 0 });
      return locked
        ? Response.json({ error: "locked", until: now + LOCK_MS }, { status: 429 })
        : Response.json({ error: "wrong-pin" }, { status: 400 });
    }

    if (body.action === "verify" || body.action === "report") {
      if (!cur.pin) return Response.json({ error: "wrong-pin" }, { status: 400 });
      if (cur.fails || cur.lockedUntil) await save(tx, userId, { ...cur, fails: 0, lockedUntil: 0 });
      if (body.action === "verify") return Response.json({ ok: true });
      return Response.json({ ok: true, ...(await weeklyReport(userId, now)) });
    }

    // Správný PIN resetuje počítadlo chyb; klientská data o zámku se nepřebírají.
    let next: Parental;
    if (body.action === "disable") next = { pin: null, minutes: 0, blockShop: false, blockTogether: false, fails: 0, lockedUntil: 0 };
    else if (body.action === "set") {
      const newPin = typeof body.newPin === "string" && body.newPin ? body.newPin : null;
      if (!cur.pin && !newPin) return Response.json({ error: "need-pin" }, { status: 400 });
      if (newPin && !PIN.test(newPin)) return Response.json({ error: "bad-pin" }, { status: 400 });
      next = normalizeParental({ ...body, pin: newPin ? await bcrypt.hash(newPin, 10) : cur.pin, fails: 0, lockedUntil: 0 });
    } else return Response.json({ error: "invalid" }, { status: 400 });
    await save(tx, userId, next);
    return Response.json({ ok: true, ...view(next) });
  }, { maxWait: 10_000, timeout: 20_000 });
}
