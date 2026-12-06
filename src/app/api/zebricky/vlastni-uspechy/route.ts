import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { loadAchievementIds } from "@/lib/social/server";
import { knownAchievements, ACHIEVEMENT_TOTAL } from "@/lib/social/achievements";

export const dynamic = "force-dynamic";
const headers = { "Cache-Control": "private, no-store" };

/** No user selector is accepted. Private achievements are visible only to the signed-in owner. */
export async function GET() {
  try {
    const session = await auth();
    const id = session?.user?.id;
    if (!id) return NextResponse.json({ error: "login-required" }, { status: 401, headers });
    return NextResponse.json({ achievements: knownAchievements(await loadAchievementIds(id)), achievementTotal: ACHIEVEMENT_TOTAL }, { headers });
  } catch {
    return NextResponse.json({ error: "unavailable" }, { status: 503, headers });
  }
}
