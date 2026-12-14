import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { FURNITURE, ROOM_PERKS, ROOM_SLOTS, normalizeRoom, type RoomState } from "@/lib/room";
import { dayKey } from "@/lib/shop";
import { normalizeCards } from "@/lib/collection";
import { shopBlocked } from "@/lib/parental";

const GAME = "room";
type Db = Prisma.TransactionClient;

async function readRoom(userId: string, db: Db) {
  // Nábytek z craftování je vlastněný, když má hráč Unlock "room:<id>".
  const [row, crafted] = await Promise.all([
    db.idleState.findUnique({ where: { userId_game: { userId, game: GAME } } }),
    db.unlock.findMany({ where: { userId, key: { startsWith: "room:" } }, select: { key: true } }),
  ]);
  return normalizeRoom(row?.data, crafted.map((r) => r.key.slice(5)));
}

async function snapshot(userId: string, db: Db = prisma, current?: RoomState) {
  const [user, room, cardsRow] = await Promise.all([
    db.user.findUnique({ where: { id: userId }, select: { points: true } }),
    current ?? readRoom(userId, db),
    db.idleState.findUnique({ where: { userId_game: { userId, game: "cards" } } }),
  ]);
  return {
    loggedIn: true as const,
    points: user?.points ?? 0,
    room,
    day: dayKey(),
    cards: normalizeCards(cardsRow?.data).owned,
  };
}

export async function GET() {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return NextResponse.json({ loggedIn: false });
  try {
    return NextResponse.json(await snapshot(userId));
  } catch {
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
}

export async function POST(request: Request) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return NextResponse.json({ error: "login-required" }, { status: 401 });

  const body = await request.json().catch(() => null);
  const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });
  const { action, id, slot: rawSlot, expected, otherId } = (body ?? {}) as Record<string, unknown>;
  if (action !== "buy" && action !== "place" && action !== "swap" && action !== "use") return fail("unknown-action");

  try {
    if (action === "buy" && await shopBlocked(userId)) return fail("parental", 403);
    return await prisma.$transaction(async (tx) => {
      // Read after locking for every writer: a concurrent reward or purchase also saves the whole room.
      await tx.$executeRaw`select pg_advisory_xact_lock(hashtext(${userId}))`;
      const room = await readRoom(userId, tx);
      let gained: number | undefined;

      if (action === "buy") {
        const item = FURNITURE.find((f) => f.id === id);
        if (!item) return fail("unknown-item");
        if (room.owned.includes(item.id)) return fail("owned", 409);
        const paid = await tx.user.updateMany({
          where: { id: userId, points: { gte: item.price } },
          data: { points: { decrement: item.price } },
        });
        if (paid.count === 0) return fail("not-enough-points", 409);
        room.owned.push(item.id);
        const free = room.placed.indexOf(null);
        if (free >= 0) room.placed[free] = item.id;
      } else if (action === "use") {
        const reward = typeof id === "string" ? ROOM_PERKS[id]?.daily : undefined;
        if (!reward || typeof id !== "string" || !room.placed.includes(id)) return fail("not-placed");
        const day = dayKey();
        if (room.used[id] === day) return fail("used-today", 409);
        await tx.user.update({ where: { id: userId }, data: { points: { increment: reward } } });
        await tx.pointTransaction.create({ data: { userId, amount: reward, reason: `Pokoj: ${id} ${day}` } });
        room.used[id] = day;
        gained = reward;
      } else {
        // Old clients send place without expected. New edits compare all slots, including both swap endpoints.
        const guarded = action === "swap" || expected !== undefined;
        const slot = guarded ? rawSlot : Math.floor(Number(rawSlot));
        if (typeof slot !== "number" || !Number.isInteger(slot) || slot < 0 || slot >= ROOM_SLOTS) return fail("invalid-slot");
        if (id !== null && (typeof id !== "string" || !room.owned.includes(id))) return fail("not-owned");
        if (guarded) {
          if (!Array.isArray(expected) || expected.length !== ROOM_SLOTS) return fail("invalid-layout");
          if (room.placed.some((value, index) => value !== expected[index])) {
            return NextResponse.json({ ...await snapshot(userId, tx, room), error: "layout-changed" }, { status: 409 });
          }
        }
        const from = id === null ? -1 : room.placed.indexOf(id);
        const target = room.placed[slot];
        if (action === "swap") {
          if (from < 0 || from === slot || !target || target !== otherId) return fail("invalid-swap");
          room.placed[from] = target;
        } else {
          if (guarded && id !== null && target !== null) return fail("occupied", 409);
          if (from >= 0) room.placed[from] = null;
        }
        room.placed[slot] = id;
      }

      const data = room as unknown as Prisma.InputJsonValue;
      await tx.idleState.upsert({
        where: { userId_game: { userId, game: GAME } },
        create: { userId, game: GAME, data },
        update: { data },
      });
      // Return the committed layout for this operation, not a second tab's later edit.
      return NextResponse.json({ ...await snapshot(userId, tx, room), gained });
    });
  } catch {
    return fail("unavailable", 503);
  }
}
