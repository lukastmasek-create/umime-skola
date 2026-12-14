import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { eventBonusFor, type EventBonus } from "@/lib/idle/events";
import { challengeBoost } from "@/lib/idle/challenge-server";
import { getXp } from "@/lib/xp";
import { craftEndlessBoost } from "@/lib/craft-server";
import { levelFromXp } from "@/lib/progression";
import {
  OFFLINE_CAP_HOURS,
  buildMany,
  computeCity,
  demolishAt,
  learningBonusFromXp,
  moveItem,
  normalizeCity,
  settleCity,
  startState,
  type CityError,
  type CityState,
} from "@/lib/idle/city";

const GAME = "mesto";
const DAY_MS = 24 * 60 * 60 * 1000;
const MAX_SYNC_ATTEMPTS = 3;

function errorCode(error: unknown): string {
  if (error instanceof Prisma.PrismaClientKnownRequestError) return error.code;
  if (error instanceof Error) return error.name;
  return "unknown";
}

class Conflict extends Error {}
class NotEnoughPoints extends Error {}

// Revize není čas vyúčtování. I dva zápisy v téže milisekundě musejí být odlišitelné.
function nextRevision(previous: Date | undefined, now: number): number {
  return Math.max(now, (previous?.getTime() ?? 0) + 1);
}

function readSave(data: Prisma.JsonValue, now: number) {
  // Starší server při postupném nasazení nesmí normalizací přepsat novější formát.
  if (data && typeof data === "object" && !Array.isArray(data) && typeof data.v === "number" && data.v > 1) {
    throw new Error("unsupported-city-version");
  }
  return normalizeCity(data, now);
}

async function learning(userId: string, now: number) {
  const [sum, xp, boost, crafted] = await Promise.all([
    prisma.xpEvent.aggregate({
      where: { userId, createdAt: { gte: new Date(now - DAY_MS) } },
      _sum: { amount: true },
    }),
    getXp(userId),
    challengeBoost(prisma, userId, "city", now),
    craftEndlessBoost(prisma, userId),
  ]);
  // Boost ze série otázek se přičítá k události, ať se promítne do výnosů beze změn ve výpočtu města.
  const event = eventBonusFor("city", now);
  return { bonus: learningBonusFromXp(sum._sum.amount ?? 0), event: { ...event, total: event.total + boost + crafted }, level: levelFromXp(xp) };
}

function payload(state: CityState, points: number, level: number, bonus: number, event: EventBonus, now: number, owned: string[], revision: number) {
  const stats = computeCity(state, bonus, event.total);
  return {
    state,
    revision,
    points,
    owned,
    level,
    learningBonus: bonus,
    event,
    now,
    offlineCapHours: OFFLINE_CAP_HOURS,
    stats: {
      capacity: stats.capacity,
      population: stats.population,
      jobs: stats.jobs,
      employed: stats.employed,
      unemployed: stats.unemployed,
      happiness: stats.happiness,
      incomePerHour: stats.incomePerHour,
      eduCoverage: stats.eduCoverage,
      stations: stats.stations,
      buildings: stats.buildings,
    },
    // Indexy budov, které nejsou napojené na silnici nebo koleje.
    idle: stats.working.flatMap((ok, i) => (ok ? [] : [i])),
  };
}

export async function GET() {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return NextResponse.json({ error: "login-required" }, { status: 401 });

  try {
    const bonuses = learning(userId, Date.now());
    for (let attempt = 0; attempt < MAX_SYNC_ATTEMPTS; attempt++) {
      const [row, user, learn, unlocks] = await Promise.all([
        prisma.idleState.findUnique({ where: { userId_game: { userId, game: GAME } } }),
        prisma.user.findUnique({ where: { id: userId }, select: { points: true } }),
        bonuses,
        prisma.unlock.findMany({ where: { userId, key: { startsWith: "city:" } }, select: { key: true } }),
      ]);
      const now = Date.now();
      const settled = settleCity(row ? readSave(row.data, now) : startState(now), now, learn.bonus, learn.event.total);
      const revision = row ? nextRevision(row.updatedAt, now) : 0;
      if (row) {
        // Výdělek je hned vidět v přehledu. Při souběžné stavbě či odměně
        // načteme aktuální město, nikdy neuložíme zastaralou kopii.
        const saved = await prisma.idleState.updateMany({
          where: { id: row.id, updatedAt: row.updatedAt },
          data: { data: settled as unknown as Prisma.InputJsonValue, updatedAt: new Date(revision) },
        });
        if (saved.count === 0) continue;
      }
      return NextResponse.json(payload(settled, user?.points ?? 0, learn.level, learn.bonus, learn.event, now, unlocks.map((u) => u.key.slice(5)), revision));
    }
    return NextResponse.json({ error: "conflict" }, { status: 409 });
  } catch {
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
}

type Body = {
  action?: unknown;
  items?: unknown;
  tiles?: unknown;
  from?: unknown;
  to?: unknown;
};

function asList<T>(value: unknown, guard: (v: unknown) => v is T): T[] {
  return Array.isArray(value) ? value.filter(guard) : [];
}

const isBuild = (v: unknown): v is { id: string; x: number; y: number; rot?: 0 | 1 } =>
  !!v && typeof v === "object" && typeof (v as { id?: unknown }).id === "string" &&
  typeof (v as { x?: unknown }).x === "number" && typeof (v as { y?: unknown }).y === "number";
const isTile = (v: unknown): v is { x: number; y: number } =>
  !!v && typeof v === "object" && typeof (v as { x?: unknown }).x === "number" && typeof (v as { y?: unknown }).y === "number";
// Neplatné souřadnice pošleme jako -1, pak je pravidla přesunu odmítnou stejně jako cizí místo.
const tileOr = (v: unknown) => (isTile(v) ? { x: v.x, y: v.y } : { x: -1, y: -1 });

export async function POST(request: Request) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return NextResponse.json({ error: "login-required" }, { status: 401 });

  const body = (await request.json().catch(() => ({}))) as Body;
  if (body.action !== "build" && body.action !== "demolish" && body.action !== "move") {
    return NextResponse.json({ error: "unknown-action" }, { status: 400 });
  }

  try {
    const learn = await learning(userId, Date.now());

    const result = await prisma.$transaction(async (tx) => {
      const row = await tx.idleState.findUnique({ where: { userId_game: { userId, game: GAME } } });
      const user = await tx.user.findUnique({ where: { id: userId }, select: { points: true } });
      const points = user?.points ?? 0;
      const owned = (await tx.unlock.findMany({ where: { userId, key: { startsWith: "city:" } }, select: { key: true } })).map((u) => u.key.slice(5));
      const now = Date.now();
      const settled = settleCity(row ? readSave(row.data, now) : startState(now), now, learn.bonus, learn.event.total);

      let nextState: CityState;
      let spent = 0;
      let info: { placed?: number; failed?: number; removed?: number; refund?: number } = {};

      if (body.action === "build") {
        const out = buildMany(settled, asList(body.items, isBuild), { level: learn.level, points, owned });
        if (!out.ok) return { error: out.error as CityError };
        nextState = out.state;
        spent = out.pointsSpent;
        info = { placed: out.placed, failed: out.failed };
      } else if (body.action === "demolish") {
        const out = demolishAt(settled, asList(body.tiles, isTile));
        if (!out.ok) return { error: out.error as CityError };
        nextState = out.state;
        info = { removed: out.removed, refund: out.refund };
      } else {
        const to = body.to && typeof body.to === "object" ? (body.to as { rot?: unknown }) : {};
        const out = moveItem(settled, tileOr(body.from), {
          ...tileOr(body.to),
          rot: to.rot === 1 ? 1 : 0,
        });
        if (!out.ok) return { error: out.error as CityError };
        nextState = out.state;
      }

      if (spent > 0) {
        const paid = await tx.user.updateMany({
          where: { id: userId, points: { gte: spent } },
          data: { points: { decrement: spent } },
        });
        if (paid.count === 0) throw new NotEnoughPoints();
      }

      const data = nextState as unknown as Prisma.InputJsonValue;
      const revision = nextRevision(row?.updatedAt, now);
      const updatedAt = new Date(revision);
      if (row) {
        // Optimistic lock: když mezitím město změnila jiná záložka, akci zahodíme.
        const updated = await tx.idleState.updateMany({ where: { id: row.id, updatedAt: row.updatedAt }, data: { data, updatedAt } });
        if (updated.count === 0) throw new Conflict();
      } else {
        await tx.idleState.create({ data: { userId, game: GAME, data, updatedAt } });
      }
      return { state: nextState, points: points - spent, info, owned, now, revision };
    }, { maxWait: 10_000, timeout: 20_000 });

    if ("error" in result) return NextResponse.json({ error: result.error }, { status: 400 });
    return NextResponse.json({ ...payload(result.state, result.points, learn.level, learn.bonus, learn.event, result.now, result.owned, result.revision), info: result.info });
  } catch (error) {
    if (error instanceof NotEnoughPoints) return NextResponse.json({ error: "not-enough-points" }, { status: 400 });
    if (error instanceof Conflict || (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002")) {
      return NextResponse.json({ error: "conflict" }, { status: 409 });
    }
    console.error("mesto POST failed", error);
    return NextResponse.json({ error: "unavailable", detail: errorCode(error) }, { status: 503 });
  }
}
