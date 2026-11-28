import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { spinWheel } from "@/lib/wheel-server";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as { extra?: unknown };
  const extra = body.extra === true;
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) {
    return NextResponse.json({ error: "Nejsi přihlášený/á." }, { status: 401 });
  }

  try {
    return await spinWheel(prisma, userId, extra);
  } catch (error) {
    console.error("wheel spin failed", error);
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
}
