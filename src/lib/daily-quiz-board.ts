import type { PrismaClient } from "@prisma/client";
import { rankingAlias } from "@/lib/ranking-alias";

export async function dailyQuizBoard(db: PrismaClient, date: string, userId: string | null) {
  return db.$transaction(async (tx) => {
    const [top, players, me] = await Promise.all([
      tx.dailyQuizResult.findMany({
        where: { date }, take: 10,
        orderBy: [{ points: "desc" }, { score: "desc" }, { seconds: "asc" }, { userId: "asc" }],
        include: { user: { select: { name: true } } },
      }),
      tx.dailyQuizResult.count({ where: { date } }),
      userId ? tx.dailyQuizResult.findUnique({ where: { userId_date: { userId, date } } }) : null,
    ]);
    const ahead = me ? await tx.dailyQuizResult.count({ where: { date, OR: [
      { points: { gt: me.points } },
      { points: me.points, score: { gt: me.score } },
      { points: me.points, score: me.score, seconds: { lt: me.seconds } },
      { points: me.points, score: me.score, seconds: me.seconds, userId: { lt: me.userId } },
    ] } }) : null;
    return {
      top: top.map((r) => ({ name: r.user.name?.trim() || rankingAlias(r.userId), score: r.score, points: r.points, difficulty: r.difficulty, seconds: r.seconds, you: r.userId === userId })),
      rank: ahead === null ? null : ahead + 1,
      players,
    };
  }, { isolationLevel: "RepeatableRead" });
}

// Only the read is optional. The result write belongs to the reward transaction.
export async function optionalDailyQuizBoard(db: PrismaClient, date: string, userId: string | null) {
  try {
    return await dailyQuizBoard(db, date, userId);
  } catch {
    console.warn("daily-quiz: leaderboard read unavailable");
    return { top: [], players: null, rank: null, boardUnavailable: true };
  }
}
