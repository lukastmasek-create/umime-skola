import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { INTERACTIVE_WORLD_COUNT } from "@/lib/home-worlds";

// Veřejné souhrnné počty pro úvodní stránku. Když databáze neodpoví, číslo chybí (null),
// stránka pak ukáže pomlčku místo vymyšlené hodnoty.
export async function GET() {
  // Klient databáze může selhat už při vytvoření (chybí připojení), proto i synchronní chyby.
  const safe = async (run: () => Promise<number>) => {
    try {
      return await run();
    } catch {
      return null;
    }
  };
  const [users, courses, questions] = await Promise.all([
    safe(() => prisma.user.count()),
    safe(() => prisma.course.count({ where: { published: true } })),
    safe(() => prisma.question.count({ where: { course: { published: true } } })),
  ]);
  const ok = users !== null && courses !== null && questions !== null;
  return NextResponse.json(
    { users, courses, questions, worlds: INTERACTIVE_WORLD_COUNT },
    { headers: { "Cache-Control": ok ? "public, s-maxage=600, stale-while-revalidate=3600" : "no-store" } },
  );
}
