import { rankingAlias } from "@/lib/ranking-alias";
import Link from "next/link";
import { notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import { authEntryHref } from "@/lib/auth-next";
import { getDictionary } from "@/i18n/dictionaries";
import { schoolRankingLinks } from "@/lib/school-ranking-navigation";
import { prisma } from "@/lib/prisma";
import { getCommunityText } from "@/i18n/community";
import { isLocale, tr8, type Locale } from "@/i18n/config";
import { Podium } from "@/components/Podium";
import { LeaderboardStage } from "@/components/LeaderboardStage";
import type { StageEntry } from "@/components/LeaderboardStage3D";
import { RewardImage } from "@/components/RewardImage";
import { TROPHIES } from "@/lib/rewards";
import { getEscapeText } from "@/i18n/escape";
import { getIdleText } from "@/i18n/idle";
import { ROOMS } from "@/lib/escape/rewards";
import { staticPageMetadata } from "@/lib/seo";
import { PageBackdrop } from "@/components/PageBackdrop";
import { getCustomText } from "@/i18n/avatar-custom";
import { DEFAULT_AVATAR, getAvatar } from "@/lib/avatars";
import { arenaAppearances } from "@/lib/arena-appearance";
import { ArenaEmblemFallback } from "@/components/LeaderboardRankList";
import { getSocialText } from "@/i18n/social";
import { LeaderboardLeague } from "@/components/LeaderboardLeague";
import { LeaderboardRefresh } from "@/components/LeaderboardRefresh";
import { LeaderboardSeasons } from "@/components/LeaderboardSeasons";
import "./leaderboard.css";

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

function rankingPlayer<T extends Omit<Player, "points">>(player: T) {
  const alias = rankingAlias(player.id);
  return { ...player, name: player.name?.trim() || alias, avatar: player.avatar ? getAvatar(player.avatar).id : DEFAULT_AVATAR };
}

async function enrichArenaEntries(entries: StageEntry[], viewerId?: string): Promise<StageEntry[]> {
  const appearances = await arenaAppearances(entries.filter(e => e.kind !== "emblem"), viewerId);
  return entries.map(e => {
    const appearance = appearances.get(e.id);
    return appearance ? { ...e, ...appearance } : e;
  });
}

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

const seasonText = {
  title: tr8("Sezónní turnaje", "Seasonal tournaments", "Saisonturniere", "Сезонные турниры", "Сезонні турніри", "シーズントーナメント", "Torneos de temporada", "Tournois saisonniers"),
  subtitle: tr8("Soutěž o ověřené XP v samostatných turnajích.", "Compete for verified XP in separate tournaments.", "Wetteifere um bestätigte XP in eigenen Turnieren.", "Соревнуйся за подтверждённые XP в отдельных турнирах.", "Змагайся за підтверджені XP в окремих турнірах.", "独立した大会で認証済みXPを競おう。", "Compite por XP verificada en torneos independientes.", "Affronte les autres pour des XP vérifiés dans des tournois distincts."),
};

const filterNames = {
  room: tr8("Úniková místnost", "Escape room", "Escape-Raum", "Квест-комната", "Квест-кімната", "脱出ルーム", "Sala de escape", "Salle d’évasion"),
  scope: tr8("Rozsah žebříčku", "Ranking scope", "Ranglistenbereich", "Группа в рейтинге", "Група в рейтингу", "ランキングの対象", "Ámbito de la clasificación", "Périmètre du classement"),
  sort: tr8("Řazení škol", "School ranking order", "Schulrangliste sortieren", "Порядок школ", "Порядок шкіл", "学校ランキングの並び順", "Orden de las escuelas", "Ordre des écoles"),
};

const schoolRecoveryText = {
  login: tr8("Přihlas se, pokud chceš vidět výsledky své školy.", "Log in to see results for your school.", "Melde dich an, um die Ergebnisse deiner Schule zu sehen.", "Войди, чтобы увидеть результаты своей школы.", "Увійди, щоб побачити результати своєї школи.", "自分の学校の結果を見るにはログインしてください。", "Inicia sesión para ver los resultados de tu colegio.", "Connecte-toi pour voir les résultats de ton école."),
  schools: tr8("Zobrazit všechny školy", "See all schools", "Alle Schulen ansehen", "Посмотреть все школы", "Переглянути всі школи", "すべての学校を見る", "Ver todos los colegios", "Voir toutes les écoles"),
  players: tr8("Zobrazit všechny hráče", "See all players", "Alle Spielenden ansehen", "Посмотреть всех игроков", "Переглянути всіх гравців", "すべてのプレイヤーを見る", "Ver todos los jugadores", "Voir tous les joueurs"),
};

function RankingFilter({ href, current, children }: { href: string; current?: "page" | "true"; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={current}
      className="leaderboard-filter"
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
    tabParam === "skola" || tabParam === "skoly" || tabParam === "unikovky" || tabParam === "hry" || tabParam === "liga" || tabParam === "sezony"
      ? tabParam
      : "hraci";
  const sortByAverage = razeni === "prumer";
  const roomId = typeof roomParam === "string" && Object.hasOwn(ROOMS, roomParam) ? roomParam : "lab";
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
        select: { id: true, name: true, points: true, avatar: true },
      })).map(rankingPlayer);
      if (me) {
        const ahead = await prisma.user.count({ where: { points: { gt: me.points } } });
        myRank = { rank: ahead + 1, points: me.points };
      }
    } else if (tab === "skola" && mySchool) {
      top = (await prisma.user.findMany({
        where: { schoolId: mySchool.id, points: { gt: 0 } },
        orderBy: [{ points: "desc" }, { createdAt: "asc" }],
        take: 20,
        select: { id: true, name: true, points: true, avatar: true },
      })).map(rankingPlayer);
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
          select: { id: true, name: true, avatar: true },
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
            ...rankingPlayer(user),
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

  const schoolRanking = tab === "skola" ? { tab } as const
    : tab === "unikovky" && schoolScope ? { tab, room: roomId } as const : null;
  const needsSchool = schoolRanking !== null && (!userId || !mySchool);
  let stageEntries: StageEntry[] = [];
  let content: React.ReactNode;
  if (tab === "sezony") {
    content = <LeaderboardSeasons locale={locale} admin={(session?.user as { role?: string } | undefined)?.role === "ADMIN"}/>;
  } else if (tab === "liga") {
    content = <LeaderboardLeague locale={locale}/>;
  } else if (tab === "hry") {
    content = (
      <div className="grid gap-4 sm:grid-cols-2">
        {idleText.games.map((game, i) => (
          <div key={game.name} className="card flex flex-col gap-2 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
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
  } else if (needsSchool && schoolRanking) {
    const links = schoolRankingLinks(locale, schoolRanking);
    const primary = userId ? links.settings : authEntryHref(locale, "prihlaseni", { next: links.current });
    content = (
      <section className="card leaderboard-school-recovery" aria-labelledby="school-ranking-recovery">
        <h2 id="school-ranking-recovery">{t.tabMySchool}</h2>
        <p>{userId ? t.noSchool : schoolRecoveryText.login[locale]}</p>
        <div className="leaderboard-school-actions">
          <Link href={primary} className="leaderboard-school-action" data-primary>
            {userId ? t.chooseSchool : getDictionary(locale).nav.login}
          </Link>
          <Link href={links.public} className="leaderboard-school-action">
            {schoolRecoveryText[tab === "unikovky" ? "players" : "schools"][locale]}
          </Link>
        </div>
      </section>
    );
  } else if (tab === "unikovky") {
    stageEntries = escapeRows.map((row) => ({
      id: row.id,
      name: row.name || t.anonymous,
      avatar: row.avatar,
      value: mmss(row.seconds),
      stars: row.stars,
    }));
    content = escapeRows.length === 0 ? <div className="card p-8 text-center text-[var(--muted)]">{t.noRuns}</div> : null;
  } else if (tab === "skoly") {
    stageEntries = schools.map(school => ({ id: school.id, name: school.name, avatar: null, kind: "emblem" as const, value: String(sortByAverage ? school.average : school.total), detail: [school.city, school.players + " " + t.players.toLowerCase(), sortByAverage ? t.average : t.total].filter(Boolean).join(" · ") }));
    content =
      schools.length === 0 ? (
        <div className="card p-8 text-center text-[var(--muted)]">{t.schoolsEmpty}</div>
      ) : (
        <ol className="flex flex-col gap-3">
          {schools.map((school, i) => (
            <li
              key={school.id}
              className={`leaderboard-school card flex items-center gap-4 px-4 py-3 ${
                school.id === mySchool?.id
                  ? "outline outline-2 outline-offset-2 outline-[var(--brand-500)]"
                  : ""
              }`}
            >
              <RankBadge position={i + 1} />
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{school.name}</span>
                <span className="block text-xs text-[var(--faint)]">
                  {school.city ? `${school.city} · ` : ""}
                  {school.players} {t.players.toLowerCase()}
                  {school.id === mySchool?.id ? ` · ${t.yourSchool}` : ""}
                </span>
              </span>
              <span className="max-w-[35%] text-end">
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
    stageEntries = top.map((player) => ({
      id: player.id,
      name: player.name || t.anonymous,
      avatar: player.avatar,
      value: String(player.points),
    }));
    content = null;
  }

  stageEntries = await enrichArenaEntries(stageEntries, userId);
  const hasStage = stageEntries.length > 0;
  const scopeKey = JSON.stringify([tab, roomId, schoolScope, sortByAverage, mySchool?.id ?? null]);
  return (
    <div className="leaderboard-page" data-no-reveal>
      <PageBackdrop variant="arcade" />
      <div className="leaderboard-hero" data-has-stage={hasStage ? "" : undefined}>
        <div className="leaderboard-controls">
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
                      : tab === "liga" ? getSocialText(locale).leagueHint : tab === "sezony" ? seasonText.subtitle[locale] : t.subtitle}
            </p>
          </header>

          <nav className="site-page-filters leaderboard-main-filters" aria-label={t.title}>
            <RankingFilter href={base} current={tab === "hraci" ? "page" : undefined}>{t.tabPlayers}</RankingFilter>
            <RankingFilter href={`${base}?tab=skola`} current={tab === "skola" ? "page" : undefined}>{t.tabMySchool}</RankingFilter>
            <RankingFilter href={`${base}?tab=skoly`} current={tab === "skoly" ? "page" : undefined}>{t.tabSchools}</RankingFilter>
            <RankingFilter href={`${base}?tab=unikovky`} current={tab === "unikovky" ? "page" : undefined}>{t.tabEscape}</RankingFilter>
            <RankingFilter href={`${base}?tab=hry`} current={tab === "hry" ? "page" : undefined}>{t.tabIdle}</RankingFilter>
            <RankingFilter href={`${base}?tab=liga`} current={tab === "liga" ? "page" : undefined}>{getSocialText(locale).league}</RankingFilter>
            <RankingFilter href={`${base}?tab=sezony`} current={tab === "sezony" ? "page" : undefined}>{seasonText.title[locale]}</RankingFilter>
          </nav>

          {tab === "unikovky" && (
            <div className="site-page-filters leaderboard-escape-filters">
              <nav aria-label={filterNames.room[locale]}>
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
              <nav aria-label={filterNames.scope[locale]}>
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

          {tab !== "hry" && tab !== "liga" && tab !== "sezony" && (!needsSchool || failed) && <LeaderboardRefresh key={scopeKey} locale={locale}/>}

          {tab === "hraci" &&
            (!userId ? (
              <p className="login-prompt-text">{t.loginHint}</p>
            ) : (
              myRank && (
                <div className="card flex flex-wrap items-center justify-between gap-3 p-4">
                  <span className="text-sm font-semibold text-[var(--muted)]">{t.yourRank}</span>
                  <span className="text-lg font-bold">
                    #{myRank.rank} · {myRank.points} {t.points.toLowerCase()}
                  </span>
                </div>
              )
            ))}
        </div>
        {hasStage && (
          <LeaderboardStage
            key={scopeKey}
            locale={locale}
            entries={stageEntries}
            highlightId={tab === "skoly" ? mySchool?.id : userId}
            label={t.title}
            transformLabel={getCustomText(locale).transform}
            showRankList={tab === "hraci" || tab === "skola" || tab === "unikovky"}
            fallback={tab === "skoly" ? <ArenaEmblemFallback entries={stageEntries}/> : <Podium players={stageEntries} anonymous={t.anonymous} highlightId={userId} />}
          />
        )}
      </div>
      {content && <div className="leaderboard-results">{content}</div>}
    </div>
  );
}
