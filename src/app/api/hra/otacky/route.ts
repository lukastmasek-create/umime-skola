import { NextResponse } from "next/server";
import { sameOriginMutation } from "@/lib/request-origin";
import { notePlayedRound, optionalUserId, rotationKey } from "@/lib/game-progress";
import { getCategoryBySlug } from "@/lib/taxonomy";

export const dynamic = "force-dynamic";

// Uloží, které otázky se objevily v právě dohraném kole. Díky tomu dostane
// žák při příští hře jiné otázky a kola se neopakují.
//
// Host (bez přihlášení) si rotaci drží v prohlížeči, takže se tu nic neukládá
// a odpovídá se 204 – klient to nemusí řešit.

type Body = {
  category?: unknown;
  course?: unknown;
  difficulty?: unknown;
  ids?: unknown;
};

export async function POST(request: Request) {
  if (!sameOriginMutation(request)) return NextResponse.json({ error: "forbidden" }, { status: 403 });

  const userId = await optionalUserId();
  if (!userId) return new NextResponse(null, { status: 204 });

  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return NextResponse.json({ error: "invalid-json" }, { status: 400 });
  }

  const category = typeof body.category === "string" ? getCategoryBySlug(body.category) : null;
  const course = typeof body.course === "string" ? body.course.trim() : "";
  const difficulty = Math.floor(Number(body.difficulty));
  const ids = Array.isArray(body.ids) ? body.ids : [];

  if (!category || !course || !Number.isInteger(difficulty) || difficulty < 1 || difficulty > 5) {
    return NextResponse.json({ error: "bad-request" }, { status: 400 });
  }
  const clean = ids.filter((id): id is string => typeof id === "string" && id.length > 0).slice(0, 100);
  if (clean.length === 0) return NextResponse.json({ error: "no-ids" }, { status: 400 });

  const rounds = await notePlayedRound(userId, rotationKey(category.value, course, difficulty), clean);
  const seen = new Set(rounds.flat()).size;
  return NextResponse.json({ seen });
}
