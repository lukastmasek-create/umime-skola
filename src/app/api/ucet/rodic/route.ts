import { updateParental } from "@/lib/parental-server";
import { withinRateLimit } from "@/lib/rate-limit";
import { sameOriginMutation } from "@/lib/request-origin";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { familySafe, readParental } from "@/lib/parental";

export async function GET() {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return NextResponse.json({ loggedIn: false, enabled: false, minutes: 0, blockShop: false, blockTogether: false });
  try {
    const p = await readParental(userId);
    const v = { enabled: !!p.pin, minutes: p.minutes, blockShop: p.blockShop, blockTogether: p.blockTogether };
    // Dětský bezpečný režim z rodinného tarifu omezuje společné hraní a nákupy bez PINu.
    const safe = await familySafe(userId);
    return NextResponse.json({ loggedIn: true, ...v, familySafe: safe });
  } catch {
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
}

export async function POST(request: Request) {
  if (!sameOriginMutation(request)) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return NextResponse.json({ error: "login" }, { status: 401 });
  if (!(await withinRateLimit(`parental:${userId}`, 20, 900))) {
    return NextResponse.json({ error: "rate" }, { status: 429 });
  }
  const raw = await request.json().catch(() => ({}));
  const body = raw && typeof raw === "object" ? raw as Record<string, unknown> : {};
  try {
    return await updateParental(prisma, userId, body);
  } catch (error) {
    console.error("parental update failed", error);
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
}
