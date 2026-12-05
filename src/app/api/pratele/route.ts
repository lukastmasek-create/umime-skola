import { prisma } from "@/lib/prisma";
import { STYLE_GAME, normalizeStyle } from "@/lib/cosmetics";
import { parseSlug } from "@/lib/social/slug";
import { settingsFromRow } from "@/lib/social/settings";
import { toPublicCard, type PublicCard } from "@/lib/social/projection";
import {
  MAX_FRIENDS, MAX_PENDING_IN, MAX_PENDING_OUT, decideRequest, decideRespond, isRespondAction, pairKey, type FriendRow, type FriendStatus,
} from "@/lib/social/friendship";
import { badRequest, notFound, readBody, reply, tooMany, unauthorized, unavailable } from "@/lib/social/http";
import { countFriends, currentUserId } from "@/lib/social/server";
import { userAllowed } from "@/lib/social/rate";

export const dynamic = "force-dynamic";

const ID_RE = /^[A-Za-z0-9_-]{8,64}$/;

type Row = FriendRow & { id: string; createdAt: Date };

const ROW_SELECT = { id: true, requesterId: true, addresseeId: true, status: true, createdAt: true, updatedAt: true } as const;

// Karty druhé strany: jen veřejně bezpečná pole a jen u těch, kdo mají profil stále zapnutý (jinak null = anonymní zástupce).
async function loadCards(ids: string[]): Promise<Map<string, PublicCard | null>> {
  const out = new Map<string, PublicCard | null>();
  if (ids.length === 0) return out;
  const [profiles, users, styles] = await Promise.all([
    prisma.publicProfile.findMany({ where: { userId: { in: ids } } }),
    prisma.user.findMany({ where: { id: { in: ids } }, select: { id: true, name: true, avatar: true, title: true } }),
    prisma.idleState.findMany({ where: { userId: { in: ids }, game: STYLE_GAME }, select: { userId: true, data: true } }),
  ]);
  for (const id of ids) {
    const p = profiles.find((x) => x.userId === id);
    const u = users.find((x) => x.id === id);
    if (!p || !p.enabled || !u) {
      out.set(id, null);
      continue;
    }
    const style = normalizeStyle(styles.find((s) => s.userId === id)?.data);
    out.set(id, toPublicCard(p.slug, { name: u.name, avatar: u.avatar, title: u.title, frame: style.frame }, settingsFromRow(p)));
  }
  return out;
}

// Seznam přátel a žádostí. Odmítnuté žádosti (cooldown) se nevracejí. Bez userId: položky se označují id přátelství.
export async function GET() {
  const userId = await currentUserId();
  if (!userId) return unauthorized();
  try {
    if (!(await userAllowed("friendList", userId))) return tooMany();
    const rows = (await prisma.friendship.findMany({
      where: { status: { in: ["PENDING", "ACCEPTED"] }, OR: [{ requesterId: userId }, { addresseeId: userId }] },
      select: ROW_SELECT,
      orderBy: { updatedAt: "desc" },
      take: MAX_FRIENDS + MAX_PENDING_IN + MAX_PENDING_OUT,
    })) as Row[];
    const otherOf = (r: Row) => (r.requesterId === userId ? r.addresseeId : r.requesterId);
    const cards = await loadCards([...new Set(rows.map(otherOf))]);
    const item = (r: Row) => ({ id: r.id, since: r.updatedAt.toISOString(), card: cards.get(otherOf(r)) ?? null });
    return reply({
      friends: rows.filter((r) => r.status === "ACCEPTED").map(item),
      incoming: rows.filter((r) => r.status === "PENDING" && r.addresseeId === userId).map(item),
      outgoing: rows.filter((r) => r.status === "PENDING" && r.requesterId === userId).map(item),
      limits: { friends: MAX_FRIENDS, outgoing: MAX_PENDING_OUT },
    });
  } catch {
    return unavailable();
  }
}

const MESSAGES: Record<string, [number, string]> = {
  self: [400, "Sám sobě žádost poslat nejde."],
  "enable-profile": [403, "Nejdřív zapni veřejný profil."],
  "too-many-pending": [429, "Máš příliš mnoho odeslaných žádostí. Počkej, až je někdo vyřídí."],
  "too-many-friends": [409, "Seznam přátel je plný."],
  "target-unavailable": [409, "Tomuhle hráči teď žádost poslat nejde."],
  cooldown: [429, "Tomuhle hráči teď žádost poslat nejde."],
  forbidden: [403, "Tohle nemůžeš udělat."],
  "requester-unavailable": [409, "Žádost už nejde přijmout."],
  conflict: [409, "Mezitím se něco změnilo, zkus to znovu."],
};

function fail(code: string) {
  if (code === "not-found") return notFound();
  const [status, error] = MESSAGES[code] ?? [400, "Neplatný požadavek."];
  return reply({ error, code }, status);
}

// POST { action: "request", slug } | { action: "accept" | "decline" | "cancel" | "remove", id }
export async function POST(request: Request) {
  const userId = await currentUserId();
  if (!userId) return unauthorized();
  const body = await readBody(request);
  if (!body) return badRequest();
  const action = body.action;

  try {
    if (action === "request") {
      if (Object.keys(body).some((k) => k !== "action" && k !== "slug")) return badRequest();
      const slug = parseSlug(body.slug);
      if (!(await userAllowed("friendRequest", userId))) return tooMany();
      if (!slug) return notFound();
      const [target, mine] = await Promise.all([
        prisma.publicProfile.findUnique({ where: { slug } }),
        prisma.publicProfile.findUnique({ where: { userId }, select: { enabled: true } }),
      ]);
      // Soukromý, vypnutý nebo žádosti nepřijímající profil je pro volajícího „nenalezen“.
      const open = !!target && target.enabled && target.allowFriendRequests;
      const targetId = target?.userId ?? "";
      const existingRow = open ? await prisma.friendship.findUnique({ where: { pairKey: pairKey(userId, targetId) }, select: ROW_SELECT }) : null;
      const [myPending, myFriends, targetFriends, targetPendingIn] = open
        ? await Promise.all([
            prisma.friendship.count({ where: { requesterId: userId, status: "PENDING" } }),
            countFriends(userId),
            countFriends(targetId),
            prisma.friendship.count({ where: { addresseeId: targetId, status: "PENDING" } }),
          ])
        : [0, 0, 0, 0];
      const decision = decideRequest({
        me: userId, target: targetId, targetOpen: open, meEnabled: mine?.enabled === true,
        existing: existingRow as FriendRow | null, myPending, myFriends, targetFriends, targetPendingIn, now: new Date(),
      });
      switch (decision.kind) {
        case "error":
          return fail(decision.code);
        case "already-pending":
        case "already-friends":
          return reply({ ok: true, state: decision.kind === "already-friends" ? "friends" : "outgoing", id: existingRow?.id ?? null });
        case "auto-accept": {
          const res = await prisma.friendship.updateMany({ where: { id: existingRow!.id, status: "PENDING", addresseeId: userId }, data: { status: "ACCEPTED" } });
          return res.count === 1 ? reply({ ok: true, state: "friends", id: existingRow!.id }) : fail("conflict");
        }
        case "recreate": {
          const res = await prisma.friendship.updateMany({
            where: { id: existingRow!.id, status: "DECLINED" },
            data: { status: "PENDING", requesterId: userId, addresseeId: targetId },
          });
          return res.count === 1 ? reply({ ok: true, state: "outgoing", id: existingRow!.id }) : fail("conflict");
        }
        case "create":
          try {
            const created = await prisma.friendship.create({
              data: { pairKey: pairKey(userId, targetId), requesterId: userId, addresseeId: targetId, status: "PENDING" },
              select: { id: true },
            });
            return reply({ ok: true, state: "outgoing", id: created.id });
          } catch (error) {
            // Souběh (třeba obě strany naráz): unikátní pairKey drží jeden řádek, klient si stav načte znovu.
            if ((error as { code?: string }).code === "P2002") return fail("conflict");
            throw error;
          }
      }
    }

    if (isRespondAction(action)) {
      if (Object.keys(body).some((k) => k !== "action" && k !== "id")) return badRequest();
      if (typeof body.id !== "string" || !ID_RE.test(body.id)) return badRequest();
      if (!(await userAllowed("friendRespond", userId))) return tooMany();
      const row = (await prisma.friendship.findUnique({ where: { id: body.id }, select: ROW_SELECT })) as Row | null;
      const mine = row && (row.requesterId === userId || row.addresseeId === userId);
      const otherId = row ? (row.requesterId === userId ? row.addresseeId : row.requesterId) : "";
      const [otherProfile, myFriends, otherFriends] = mine
        ? await Promise.all([prisma.publicProfile.findUnique({ where: { userId: otherId }, select: { enabled: true } }), countFriends(userId), countFriends(otherId)])
        : [null, 0, 0];
      const decision = decideRespond(action, mine ? row : null, userId, { myFriends, otherFriends, otherPublic: otherProfile?.enabled === true });
      if (decision.kind === "error") return fail(decision.code);
      const expected: FriendStatus = action === "remove" ? "ACCEPTED" : "PENDING";
      const guard = { id: row!.id, status: expected };
      const res =
        decision.kind === "delete"
          ? await prisma.friendship.deleteMany({ where: guard })
          : await prisma.friendship.updateMany({ where: guard, data: { status: decision.kind === "set-accepted" ? "ACCEPTED" : "DECLINED" } });
      return res.count === 1 ? reply({ ok: true }) : fail("conflict");
    }

    return badRequest();
  } catch {
    return unavailable();
  }
}
