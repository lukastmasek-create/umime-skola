import type { PrismaClient } from "@prisma/client";
import { WHEEL_EXTRA_PER_DAY, WHEEL_EXTRA_PRICE, WHEEL_EXTRA_REASON, WHEEL_PRIZES, WHEEL_SPIN_COOLDOWN_MS, pickWheelPrizeIndex } from "@/lib/wheel";

// Eligibility and rewards must share the lock, including the first ever spin.
export async function spinWheel(db: PrismaClient, userId: string, extra: boolean) {
  return db.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT "id" FROM "User" WHERE "id" = ${userId} FOR UPDATE`;
    const user = await tx.user.findUnique({
      where: { id: userId },
      select: { points: true, lastWheelSpinAt: true },
    });
    if (!user) {
      return Response.json({ error: "Uživatel nenalezen." }, { status: 404 });
    }

    const now = new Date();
    let extraSpin = false;
    if (user.lastWheelSpinAt) {
      const nextSpinAt = new Date(user.lastWheelSpinAt.getTime() + WHEEL_SPIN_COOLDOWN_MS);
      if (nextSpinAt > now && extra) {
        extraSpin = true;
      } else if (nextSpinAt > now) {
        return Response.json(
          { error: "Kolo dnes už bylo roztočeno.", nextSpinAt: nextSpinAt.toISOString() },
          { status: 429 }
        );
      }
    }

    // Extra točení: platí se body, nejvýš WHEEL_EXTRA_PER_DAY za den (UTC), bezplatné točení se tím nemění.
    if (extraSpin) {
      const dayStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
      const used = await tx.pointTransaction.count({ where: { userId, reason: WHEEL_EXTRA_REASON, createdAt: { gte: dayStart } } });
      if (used >= WHEEL_EXTRA_PER_DAY) {
        return Response.json({ error: "Dnešní extra točení jsou vyčerpaná." }, { status: 429 });
      }
      if (user.points < WHEEL_EXTRA_PRICE) {
        return Response.json({ error: `Na extra točení potřebuješ ${WHEEL_EXTRA_PRICE} bodů.` }, { status: 400 });
      }
    }

    const prizeIndex = pickWheelPrizeIndex();
    const prize = WHEEL_PRIZES[prizeIndex];
    let amount = prize.amount;
    let wonItem: string | null = null;

    if (prize.item) {
      const key = `${prize.item.kind}:${prize.item.ref}`;
      const had = await tx.unlock.findUnique({ where: { userId_key: { userId, key } } });
      if (!had) {
        await tx.unlock.create({ data: { userId, key } });
        wonItem = prize.item.name;
        amount = 0;
      }
    }
    if (extraSpin) {
      const paid = await tx.user.updateMany({ where: { id: userId, points: { gte: WHEEL_EXTRA_PRICE } }, data: { points: { decrement: WHEEL_EXTRA_PRICE } } });
      if (paid.count === 0) throw new Error("not-enough-points");
      await tx.pointTransaction.create({ data: { userId, amount: -WHEEL_EXTRA_PRICE, reason: WHEEL_EXTRA_REASON } });
    }
    const updated = await tx.user.update({
      where: { id: userId },
      // U extra točení zůstává čas bezplatného točení beze změny.
      data: extraSpin ? { points: { increment: amount } } : { points: { increment: amount }, lastWheelSpinAt: now },
      select: { points: true },
    });
    await tx.pointTransaction.create({
      data: { userId, amount, reason: wonItem ? `Kolo štěstí: ${wonItem}` : "Kolo štěstí" },
    });
    // XP jen za bezplatné točení, ať se úroveň nedá koupit za body.
    if (!extraSpin) await tx.xpEvent.create({ data: { userId, amount: amount || prize.amount, source: "wheel" } });

    return Response.json({
      prizeIndex,
      amount,
      item: wonItem,
      points: updated.points,
      nextSpinAt: extraSpin
        ? new Date(user.lastWheelSpinAt!.getTime() + WHEEL_SPIN_COOLDOWN_MS).toISOString()
        : new Date(now.getTime() + WHEEL_SPIN_COOLDOWN_MS).toISOString(),
    });
  }, { maxWait: 10_000, timeout: 20_000 });
}
