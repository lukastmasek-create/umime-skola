// Stavový automat přátelství. Jeden řádek na dvojici (pairKey), takže protisměrná duplicita nevznikne.
// Stavy: PENDING (žádost čeká), ACCEPTED (přátelé), DECLINED (odmítnuto, drží cooldown proti dotírání).

export const MAX_PENDING_OUT = 20;
export const MAX_PENDING_IN = 100;
export const MAX_FRIENDS = 200;
export const DECLINE_COOLDOWN_MS = 30 * 24 * 60 * 60 * 1000;

export type FriendStatus = "PENDING" | "ACCEPTED" | "DECLINED";
export type FriendRow = { requesterId: string; addresseeId: string; status: FriendStatus; updatedAt: Date };

export function pairKey(a: string, b: string): string {
  return a < b ? `${a}:${b}` : `${b}:${a}`;
}

export type RequestInput = {
  me: string;
  target: string;
  /** Cíl má zapnutý veřejný profil a povolené žádosti (jinak se tváříme, že neexistuje). */
  targetOpen: boolean;
  /** Já mám zapnutý veřejný profil (přítel se zobrazuje jen přes veřejný profil). */
  meEnabled: boolean;
  existing: FriendRow | null;
  myPending: number;
  myFriends: number;
  targetFriends: number;
  targetPendingIn: number;
  now: Date;
};

export type RequestDecision =
  | { kind: "create" }
  | { kind: "recreate" }
  | { kind: "auto-accept" }
  | { kind: "already-pending" }
  | { kind: "already-friends" }
  | { kind: "error"; code: "not-found" | "self" | "enable-profile" | "too-many-pending" | "too-many-friends" | "target-unavailable" | "cooldown" };

/**
 * Rozhodne, co se stane při žádosti. Rozhodnutí o souběhu: když už na mě čeká žádost od cíle,
 * moje žádost ji rovnou přijme (oba si evidentně přejí totéž), místo aby vznikla druhá žádost.
 */
export function decideRequest(i: RequestInput): RequestDecision {
  if (i.me === i.target) return { kind: "error", code: "self" };
  if (!i.targetOpen) return { kind: "error", code: "not-found" };
  if (!i.meEnabled) return { kind: "error", code: "enable-profile" };
  const e = i.existing;
  if (e?.status === "ACCEPTED") return { kind: "already-friends" };
  if (e?.status === "PENDING") {
    if (e.requesterId === i.me) return { kind: "already-pending" };
    if (i.myFriends >= MAX_FRIENDS || i.targetFriends >= MAX_FRIENDS) return { kind: "error", code: "too-many-friends" };
    return { kind: "auto-accept" };
  }
  if (e?.status === "DECLINED") {
    // Kdo odmítl, může sám poslat novou žádost; odmítnutý čeká cooldown.
    const iDeclined = e.addresseeId === i.me;
    const expired = i.now.getTime() - e.updatedAt.getTime() >= DECLINE_COOLDOWN_MS;
    if (!iDeclined && !expired) return { kind: "error", code: "cooldown" };
  }
  if (i.myPending >= MAX_PENDING_OUT) return { kind: "error", code: "too-many-pending" };
  if (i.myFriends >= MAX_FRIENDS) return { kind: "error", code: "too-many-friends" };
  if (i.targetFriends >= MAX_FRIENDS || i.targetPendingIn >= MAX_PENDING_IN) return { kind: "error", code: "target-unavailable" };
  return e ? { kind: "recreate" } : { kind: "create" };
}

export type RespondAction = "accept" | "decline" | "cancel" | "remove";
export type RespondDecision =
  | { kind: "set-accepted" }
  | { kind: "set-declined" }
  | { kind: "delete" }
  | { kind: "error"; code: "not-found" | "forbidden" | "too-many-friends" | "requester-unavailable" };

/** Kdo smí co: přijmout/odmítnout jen adresát čekající žádosti, zrušit jen odesílatel, odebrat kterýkoli přítel. */
export function decideRespond(
  action: RespondAction,
  row: FriendRow | null,
  me: string,
  ctx: { myFriends: number; otherFriends: number; otherPublic: boolean },
): RespondDecision {
  if (!row || (row.requesterId !== me && row.addresseeId !== me)) return { kind: "error", code: "not-found" };
  switch (action) {
    case "accept":
      if (row.status !== "PENDING" || row.addresseeId !== me) return { kind: "error", code: "forbidden" };
      if (!ctx.otherPublic) return { kind: "error", code: "requester-unavailable" };
      if (ctx.myFriends >= MAX_FRIENDS || ctx.otherFriends >= MAX_FRIENDS) return { kind: "error", code: "too-many-friends" };
      return { kind: "set-accepted" };
    case "decline":
      if (row.status !== "PENDING" || row.addresseeId !== me) return { kind: "error", code: "forbidden" };
      return { kind: "set-declined" };
    case "cancel":
      if (row.status !== "PENDING" || row.requesterId !== me) return { kind: "error", code: "forbidden" };
      return { kind: "delete" };
    case "remove":
      if (row.status !== "ACCEPTED") return { kind: "error", code: "forbidden" };
      return { kind: "delete" };
  }
}

export type Relationship = "self" | "none" | "friends" | "outgoing" | "incoming";

/** Vztah diváka k majiteli profilu (DECLINED se navenek tváří jako žádný vztah). */
export function relationshipOf(viewer: string | null, owner: string, row: FriendRow | null): Relationship {
  if (!viewer) return "none";
  if (viewer === owner) return "self";
  if (!row || row.status === "DECLINED") return "none";
  if (row.status === "ACCEPTED") return "friends";
  return row.requesterId === viewer ? "outgoing" : "incoming";
}

export function isRespondAction(v: unknown): v is RespondAction {
  return v === "accept" || v === "decline" || v === "cancel" || v === "remove";
}
