import { rankingAlias } from "@/lib/ranking-alias";
import Link from "next/link";
import { notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getCommunityText } from "@/i18n/community";
import { isLocale, tr8, type Locale } from "@/i18n/config";
import { Avatar } from "@/components/Avatar";
import { Podium } from "@/components/Podium";
import { LeaderboardStage } from "@/components/LeaderboardStage";
import { RewardImage } from "@/components/RewardImage";
import { TROPHIES } from "@/lib/rewards";
import { getEscapeText } from "@/i18n/escape";
import { getIdleText } from "@/i18n/idle";
import { ROOMS } from "@/lib/escape/rewards";
import { staticPageMetadata } from "@/lib/seo";
import { PageBackdrop } from "@/components/PageBackdrop";

export const revalidate = 0;

type EscapeRow = {
  id: string;
  name: string | null;
  avatar: string | null;
  school: string | null;
  seconds: number;
  stars: number;
};

const mmss = (total: number) => `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;

type Player = { id: string; name: string | null; points: number; avatar: string | null };
type SchoolRow = { id: string; name: string; city: string; total: number; players: number; average: number };

function RankBadge({ position }: { position: number }) {
  const trophy = TROPHIES[position - 1];
  if (trophy) {
    // 1. až 3. místo: pohár z Blenderu, číslo zůstává pro čtečky obrazovky.
    return (
      <span className="flex h-10 w-10 shrink-0 items-center justify-center">
        <RewardImage name={trophy} size={44} />
        <span className="sr-only">{position}</span>
      </span>
    );
  }
  return (
    <span
      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border-2 border-[var(--edge)] bg-[var(--surface-muted)] text-base font-extrabold text-[var(--foreground)]"
    >
      {position}
    </span>
  );
}

const filterNames = {
  room: tr8("Úniková místnost", "Escape room", "Escape-Raum", "Квест-комната", "Квест-кімната", "脱出ルーム", "Sala de escape", "Salle d’évasion"),
  scope: tr8("Rozsah žebříčku", "Ranking scope", "Ranglistenbereich", "Группа в рейтинге", "Група в рейтингу", "ランキングの対象", "Ámbito de la clasificación", "Périmètre du classement"),
  sort: tr8("Řazení škol", "School ranking order", "Schulrangliste sortieren", "Порядок школ", "Порядок шкіл", "学校ランキングの並び順", "Orden de las escuelas", "Ordre des écoles"),
};

function RankingFilter({ href, current, children }: { href: string; current?: "page" | "true"; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={current}
      className={`pill inline-flex items-center gap-2 px-4 py-2 text-sm ${current ? "bg-[var(--brand-fill)] text-white" : "bg-[var(--surface-muted)] text-[var(--muted)] hover:bg-[var(--brand-50)]"}`}
    >
      {current && <span aria-hidden="true" className="shrink-0 font-bold">✓</span>}
      <span className="min-w-0 wrap-anywhere">{children}</span>
    </Link>
  );
}

export const generateMetadata = staticPageMetadata("/zebricky");

export default async function LeaderboardPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ tab?: string; razeni?: string; room?: string; rozsah?: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { tab: tabParam, razeni, room: roomParam, rozsah } = await searchParams;
  const t = getCommunityText(locale as Locale).leaderboards;
  const escapeText = getEscapeText(locale as Locale);
  const idleText = getIdleText(locale as Locale);

  const tab =
    tabParam === "skola" || tabParam === "skoly" || tabParam === "unikovky" || tabParam === "hry"
      ? tabParam
      : "hraci";
  const sortByAverage = razeni === "prumer";
  const roomId = roomParam && roomParam in ROOMS ? roomParam : "lab";
  const schoolScope = rozsah === "skola";
  let escapeRows: EscapeRow[] = [];

  const session = await auth();
  const userId = session?.user?.id;

  let failed = false;
  let top: Player[] = [];
  let myRank: { rank: number; points: number } | null = null;
  let mySchool: { id: string; name: string; city: string } | null = null;
  let schools: SchoolRow[] = [];

  try {
    const me = userId
      ? await prisma.user.findUnique({
          where: { id: userId },
          select: { points: true, school: { select: { id: true, name: true, city: true } } },
        })
      : null;
    mySchool = me?.school ?? null;

    if (tab === "hraci") {
      top = (await prisma.user.findMany({
        where: { points: { gt: 0 } },
        orderBy: [{ points: "desc" }, { createdAt: "asc" }],
        take: 20,
        select: { id: true, name: true, points: true },
      })).map(player => ({ ...player, name: player.name?.trim() || rankingAlias(player.id), avatar: null }));
      if (me) {
        const ahead = await prisma.user.count({ where: { points: { gt: me.points } } });
        myRank = { rank: ahead + 1, points: me.points };
      }
    } else if (tab === "skola" && mySchool) {
      top = (await prisma.user.findMany({
        where: { schoolId: mySchool.id, points: { gt: 0 } },
        orderBy: [{ points: "desc" }, { createdAt: "asc" }],
        take: 20,
        select: { id: true, name: true, points: true },
      })).map(player => ({ ...player, name: player.name?.trim() || rankingAlias(player.id), avatar: null }));
    } else if (tab === "skoly") {
      const grouped = await prisma.user.groupBy({
        by: ["schoolId"],
        where: { schoolId: { not: null } },
        _sum: { points: true },
        _count: { _all: true },
      });
      const ids = grouped.map((g) => g.schoolId).filter((id): id is string => !!id);
      const names = await prisma.school.findMany({
        where: { id: { in: ids } },
        select: { id: true, name: true, city: true },
      });
      schools = grouped
        .map((g) => {
          const school = names.find((s) => s.id === g.schoolId);
          const total = g._sum.points ?? 0;
          const players = g._count._all;
          return school
            ? { ...school, total, players, average: players ? Math.round(total / players) : 0 }
            : null;
        })
        .filter((s): s is SchoolRow => !!s && s.total > 0 && s.players >= 5)
        .sort((a, b) => (sortByAverage ? b.average - a.average : b.total - a.total))
        .slice(0, 20);
    } else if (tab === "unikovky" && (!schoolScope || mySchool)) {
      // Nejlepší čas každého hráče v časovaném režimu.
      const where = {
        room: roomId,
        relaxed: false,
        ...(schoolScope && mySchool ? { user: { schoolId: mySchool.id } } : {}),
      };
      const best = await prisma.escapeRun.groupBy({
        by: ["userId"],
        where,
        _min: { seconds: true },
        orderBy: { _min: { seconds: "asc" } },
        take: 20,
      });
      const ids = best.map((b) => b.userId);
      const [users, runs] = await Promise.all([
        prisma.user.findMany({
          where: { id: { in: ids } },
          select: { id: true, name: true },
        }),
        prisma.escapeRun.findMany({
          where: { room: roomId, relaxed: false, userId: { in: ids } },
          select: { userId: true, seconds: true, stars: true },
        }),
      ]);
      escapeRows = best.flatMap((b) => {
        const user = users.find((u) => u.id === b.userId);
        const seconds = b._min.seconds;
        if (!user || seconds === null) return [];
        const run = runs.find((r) => r.userId === b.userId && r.seconds === seconds);
        return [
          {
            id: user.id,
            name: user.name?.trim() || rankingAlias(user.id),
            avatar: null,
            school: null,
            seconds,
            stars: run?.stars ?? 1,
          },
        ];
      });
    }
  } catch (error) {
    console.error("[zebricky] Načtení žebříčku selhalo:", error);
    failed = true;
  }


  const base = `/${locale}/zebricky`;

  const playerList = (
    <>
      <LeaderboardStage
        entries={top.slice(0, 11).map((p) => ({ id: p.id, name: p.name || t.anonymous, avatar: p.avatar, value: String(p.points) }))}
        highlightId={userId}
        label={t.title}
        fallback={<Podium players={top} anonymous={t.anonymous} highlightId={userId} />}
      />
      <ol className="flex flex-col gap-3">
        {top.map((player, i) => (
          <li
            key={player.id}
            className={`card flex items-center gap-4 px-4 py-3 ${
              player.id === userId ? "outline outline-2 outline-offset-2 outline-[var(--brand-500)]" : ""
            }`}
          >
            <RankBadge position={i + 1} />
            <Avatar id={player.avatar} size={36} />
            <span className="flex-1 truncate font-semibold">{player.name || t.anonymous}</span>
            <span className="font-bold tabular-nums">{player.points}</span>
          </li>
        ))}
      </ol>
    </>
  );

  let content: React.ReactNode;
  if (tab === "hry") {
    content = (
      <div className="grid gap-4 sm:grid-cols-2">
        {idleText.games.map((game, i) => (
          <div key={game.name} className="card flex flex-col gap-2 p-5 opacity-80">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-bold">{game.name}</h2>
              <span className="pill bg-[var(--surface-muted)] px-2.5 py-1">{t.idleSoon}</span>
            </div>
            <p className="text-sm text-[var(--muted)]">
              {t.idleMetric}: <span className="font-semibold">{t.idleMetrics[i]}</span>
            </p>
          </div>
        ))}
      </div>
    );
  } else if (failed) {
    content = <div className="card p-8 text-center text-[var(--muted)]">{t.unavailable}</div>;
  } else if ((tab === "skola" || (tab === "unikovky" && schoolScope)) && !userId) {
    content = <div className="card p-8 text-center text-[var(--muted)]">{t.loginHint}</div>;
  } else if (tab === "unikovky" && !(schoolScope && !mySchool)) {
    content =
      escapeRows.length === 0 ? (
        <div className="card p-8 text-center text-[var(--muted)]">{t.noRuns}</div>
      ) : (
        <>
        <LeaderboardStage
          entries={escapeRows.slice(0, 11).map((r) => ({ id: r.id, name: r.name || t.anonymous, avatar: r.avatar, value: mmss(r.seconds) }))}
          highlightId={userId}
          label={t.title}
          fallback={null}
        />
        <ol className="flex flex-col gap-3">
          {escapeRows.map((row, i) => (
            <li
              key={row.id}
              className={`card flex items-center gap-4 px-4 py-3 ${
                row.id === userId ? "outline outline-2 outline-offset-2 outline-[var(--brand-500)]" : ""
              }`}
            >
              <RankBadge position={i + 1} />
              <Avatar id={row.avatar} size={36} />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">{row.name || t.anonymous}</span>
                {row.school && (
                  <span className="block truncate text-xs text-[var(--faint)]">{row.school}</span>
                )}
              </span>
              <span className="text-lg tracking-widest text-[var(--warning-text)]" aria-label={`${row.stars}/3`}>
                {"★".repeat(row.stars)}
              </span>
              <span className="w-16 text-right font-bold tabular-nums">{mmss(row.seconds)}</span>
            </li>
          ))}
        </ol>
        </>
      );
  } else if ((tab === "skola" || tab === "unikovky") && !mySchool) {
    content = (
      <div className="card p-8 text-center">
        <p className="mb-3 text-[var(--muted)]">{t.noSchool}</p>
        <Link
          href={`/${locale}/nastaveni`}
          className="text-sm font-bold text-[var(--brand-600)] hover:underline"
        >
          {t.chooseSchool}
        </Link>
      </div>
    );
  } else if (tab === "skoly") {
    content =
      schools.length === 0 ? (
        <div className="card p-8 text-center text-[var(--muted)]">{t.schoolsEmpty}</div>
      ) : (
        <ol className="flex flex-col gap-3">
          {schools.map((school, i) => (
            <li
              key={school.id}
              className={`card flex items-center gap-4 px-4 py-3 ${
                school.id === mySchool?.id
                  ? "outline outline-2 outline-offset-2 outline-[var(--brand-500)]"
                  : ""
              }`}
            >
              <RankBadge position={i + 1} />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">{school.name}</span>
                <span className="block truncate text-xs text-[var(--faint)]">
                  {school.city ? `${school.city} · ` : ""}
                  {school.players} {t.players.toLowerCase()}
                  {school.id === mySchool?.id ? ` · ${t.yourSchool}` : ""}
                </span>
              </span>
              <span className="text-right">
                <span className="block font-bold tabular-nums">
                  {sortByAverage ? school.average : school.total}
                </span>
                <span className="block text-xs text-[var(--faint)]">
                  {sortByAverage ? t.average : t.total}
                </span>
              </span>
            </li>
          ))}
        </ol>
      );
  } else if (top.length === 0) {
    content = (
      <div className="card p-8 text-center text-[var(--muted)]">
        {tab === "skola" ? t.mySchoolEmpty : t.empty}
      </div>
    );
  } else {
    content = playerList;
  }

  return (
    <div className="site-page-content mx-auto max-w-4xl">
      <PageBackdrop variant="arcade" />
      <header className="site-page-heading">
        <h1>{t.title}</h1>
        <p>
          {tab === "skoly"
            ? t.schoolsSubtitle
            : tab === "skola" && mySchool
              ? mySchool.name
              : tab === "unikovky"
                ? t.escapeSubtitle
                : tab === "hry"
                  ? t.idleSubtitle
                  : t.subtitle}
        </p>
      </header>

      <nav className="site-page-filters" aria-label={t.title}>
        <RankingFilter href={base} current={tab === "hraci" ? "page" : undefined}>{t.tabPlayers}</RankingFilter>
        <RankingFilter href={`${base}?tab=skola`} current={tab === "skola" ? "page" : undefined}>{t.tabMySchool}</RankingFilter>
        <RankingFilter href={`${base}?tab=skoly`} current={tab === "skoly" ? "page" : undefined}>{t.tabSchools}</RankingFilter>
        <RankingFilter href={`${base}?tab=unikovky`} current={tab === "unikovky" ? "page" : undefined}>{t.tabEscape}</RankingFilter>
        <RankingFilter href={`${base}?tab=hry`} current={tab === "hry" ? "page" : undefined}>{t.tabIdle}</RankingFilter>
      </nav>

      {tab === "unikovky" && (
        <div className="site-page-filters">
          <nav aria-label={filterNames.room[locale]} className="flex min-w-0 flex-wrap gap-[.45rem]">
            {escapeText.list.rooms.filter((r) => r.available).map((r) => (
              <RankingFilter
                key={r.id}
                href={`${base}?tab=unikovky&room=${r.id}${schoolScope ? "&rozsah=skola" : ""}`}
                current={roomId === r.id ? "true" : undefined}
              >
                {r.name}
              </RankingFilter>
            ))}
          </nav>
          <span aria-hidden className="mx-1 hidden w-0.5 self-stretch rounded bg-[var(--border-soft)] sm:block" />
          <nav aria-label={filterNames.scope[locale]} className="flex min-w-0 basis-full flex-wrap gap-[.45rem] sm:basis-auto">
            <RankingFilter href={`${base}?tab=unikovky&room=${roomId}`} current={!schoolScope ? "true" : undefined}>{t.scopeAll}</RankingFilter>
            <RankingFilter href={`${base}?tab=unikovky&room=${roomId}&rozsah=skola`} current={schoolScope ? "true" : undefined}>{t.scopeSchool}</RankingFilter>
          </nav>
        </div>
      )}

      {tab === "skoly" && (
        <nav className="site-page-filters" aria-label={filterNames.sort[locale]}>
          <RankingFilter href={`${base}?tab=skoly`} current={!sortByAverage ? "true" : undefined}>{t.total}</RankingFilter>
          <RankingFilter href={`${base}?tab=skoly&razeni=prumer`} current={sortByAverage ? "true" : undefined}>{t.average}</RankingFilter>
        </nav>
      )}

      {tab === "hraci" &&
        (!userId ? (
          <p className="mb-6 text-sm text-[var(--faint)]">{t.loginHint}</p>
        ) : (
          myRank && (
            <div className="card mb-6 flex flex-wrap items-center justify-between gap-3 p-4">
              <span className="text-sm font-semibold text-[var(--muted)]">{t.yourRank}</span>
              <span className="text-lg font-bold">
                #{myRank.rank} · {myRank.points} {t.points.toLowerCase()}
              </span>
            </div>
          )
        ))}

      {content}
    </div>
  );
}
