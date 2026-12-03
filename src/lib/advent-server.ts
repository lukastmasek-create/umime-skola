import type { PrismaClient } from "@prisma/client";
import { adventPrize, adventSource, adventSourcePrefix, adventWindow, canOpenDoor, duplicateBonus, openedDays } from "@/lib/advent";
import { getShopItem, unlockKey } from "@/lib/shop";

export type AdventState =
  | { active: false }
  | { active: true; year: number; today: number; opened: number[] };

export type AdventOpenResult =
  | { ok: true; day: number; amount: number; items: { id: string; duplicate: boolean }[]; points: number; opened: number[]; today: number }
  | { ok: false; status: 400 | 404 | 409; error: "inactive" | "locked" | "unknown-user" | "already-open" };

async function readOpened(db: Pick<PrismaClient, "xpEvent">, userId: string, year: number) {
  const rows = await db.xpEvent.findMany({
    where: { userId, source: { startsWith: adventSourcePrefix(year) } },
    select: { source: true },
  });
  return openedDays(rows.map((row) => row.source), year);
}

export async function adventState(db: PrismaClient, userId: string, now = new Date()): Promise<AdventState> {
  const window = adventWindow(now);
  if (!window.active) return { active: false };
  return { active: true, year: window.year, today: window.today, opened: await readOpened(db, userId, window.year) };
}

// Otevření okénka sdílí zámek uživatele s kolem štěstí, takže dvojklik ani dvě karty nepřipíšou body dvakrát.
export async function openAdventDoor(db: PrismaClient, userId: string, day: unknown, now = new Date()): Promise<AdventOpenResult> {
  const window = adventWindow(now);
  if (!window.active) return { ok: false, status: 409, error: "inactive" };
  if (!canOpenDoor(day, window.today)) return { ok: false, status: 400, error: "locked" };
  const prize = adventPrize(day);
  const items = (prize?.items ?? []).map((id) => getShopItem(id));
  if (!prize || items.some((item) => !item)) throw new Error(`advent prize ${day} references an unknown shop item`);
  const source = adventSource(window.year, day);

  return db.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT "id" FROM "User" WHERE "id" = ${userId} FOR UPDATE`;
    const user = await tx.user.findUnique({ where: { id: userId }, select: { points: true } });
    if (!user) return { ok: false, status: 404, error: "unknown-user" } as const;

    const already = await tx.xpEvent.findFirst({ where: { userId, source }, select: { id: true } });
    if (already) return { ok: false, status: 409, error: "already-open" } as const;

    // Věc se odemkne jako při koupi; kdo ji už má, dostane místo ní část její ceny v bodech.
    const granted: { id: string; duplicate: boolean }[] = [];
    let amount = prize.points;
    for (const item of items) {
      if (!item) continue;
      const key = unlockKey(item);
      const had = await tx.unlock.findUnique({ where: { userId_key: { userId, key } }, select: { id: true } });
      if (had) {
        amount += duplicateBonus(item.price);
      } else {
        await tx.unlock.create({ data: { userId, key } });
      }
      granted.push({ id: item.id, duplicate: Boolean(had) });
    }

    const updated = await tx.user.update({
      where: { id: userId },
      data: { points: { increment: amount } },
      select: { points: true },
    });
    await tx.pointTransaction.create({ data: { userId, amount, reason: `Adventní kalendář ${window.year}: okénko ${day}` } });
    // XP jen za základní body, ať se úroveň nedá získat opakovanými duplikáty.
    await tx.xpEvent.create({ data: { userId, amount: prize.points, source } });

    return {
      ok: true,
      day,
      amount,
      items: granted,
      points: updated.points,
      opened: await readOpened(tx, userId, window.year),
      today: window.today,
    } as const;
  }, { maxWait: 10_000, timeout: 20_000 });
}
