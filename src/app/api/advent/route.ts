import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { adventState, openAdventDoor } from "@/lib/advent-server";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return NextResponse.json({ loggedIn: false, active: false });
  try {
    return NextResponse.json({ loggedIn: true, ...(await adventState(prisma, userId)) }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("advent state failed", error);
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as { day?: unknown } | null;
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  try {
    const result = await openAdventDoor(prisma, userId, body?.day);
    if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.status });
    return NextResponse.json(result, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("advent open failed", error);
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
}
