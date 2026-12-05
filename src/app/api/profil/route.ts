import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getXp } from "@/lib/xp";
import { levelProgress } from "@/lib/progression";
import { AVATARS, DEFAULT_AVATAR, isAvatarUnlocked } from "@/lib/avatars";
import { TITLES, isTitleUnlocked } from "@/lib/titles";
import { MAX_FAVORITES, STYLE_GAME, isBannerId, isFavoriteTarget, isFrameId, normalizeStyle } from "@/lib/cosmetics";
import { normalizeCustom } from "@/lib/avatar-custom";
import { isAvatarTransition } from "@/lib/avatar-transition";
import { avatarIconVersions, isIconData, saveAvatarIcon } from "@/lib/avatar-icon";
import { avatarIconUrl } from "@/lib/avatar-icon-url";
import { normalizeState as normalizePets, levelInfo } from "@/lib/idle/pets";
import { computeCity, normalizeCity } from "@/lib/idle/city";
import { normalizeHudPrefs } from "@/lib/hud-prefs";
import type { Prisma } from "@prisma/client";

// Samostatný záznam odděluje uložení efektu od změn ozdob profilu.
const AVATAR_TRANSITION_GAME = "profile-avatar-transition";
// Pořadí a skrytí karet v HUD profilu (jen ID karet, žádné souřadnice).
const HUD_GAME = "profile-hud";

export async function GET(request: Request) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return NextResponse.json({ loggedIn: false });

  try {
    const summary = new URL(request.url).searchParams.get("summary") === "1";
    const [user, xp, styleRow, iconVersions] = await Promise.all([
      prisma.user.findUnique({
        where: { id: userId },
        select: {
          name: true,
          avatar: true,
          title: true,
          points: true,
          school: { select: { name: true, city: true } },
          // Nejnovější odemčky první (přehled profilu je ukazuje jako poslední získané).
          unlocks: { select: { key: true }, orderBy: { createdAt: "desc" } },
        },
      }),
      getXp(userId),
      prisma.idleState.findUnique({ where: { userId_game: { userId, game: STYLE_GAME } } }),
      avatarIconVersions([userId]),
    ]);
    const style = normalizeStyle(styleRow?.data);
    const profile = {
      loggedIn: true,
      frame: style.frame,
      banner: style.banner,
      custom: style.custom,
      favorites: style.favorites,
      icon: avatarIconUrl(userId, iconVersions[userId]),
      userId,
      name: user?.name ?? session.user.name ?? null,
      avatar: user?.avatar ?? DEFAULT_AVATAR,
      title: user?.title ?? null,
      points: user?.points ?? 0,
      school: user?.school ?? null,
      unlocks: user?.unlocks.map((u) => u.key) ?? [],
      ...levelProgress(xp),
    };
    if (summary) return NextResponse.json(profile);

    // Doplňky profilu: pozice v žebříčku, mazlíčci a město. Když něco selže, prostě chybí.
    const now = Date.now();
    const [ahead, total, petRow, cityRow, transitionRow, hudRow] = await Promise.all([
      prisma.user.count({ where: { points: { gt: user?.points ?? 0 } } }).catch(() => null),
      prisma.user.count().catch(() => null),
      prisma.idleState.findUnique({ where: { userId_game: { userId, game: "mazlicci" } } }).catch(() => null),
      prisma.idleState.findUnique({ where: { userId_game: { userId, game: "mesto" } } }).catch(() => null),
      prisma.idleState.findUnique({
        where: { userId_game: { userId, game: AVATAR_TRANSITION_GAME } },
        select: { data: true },
      }).catch(() => null),
      prisma.idleState.findUnique({ where: { userId_game: { userId, game: HUD_GAME } }, select: { data: true } }).catch(() => null),
    ]);
    let pets: { owned: number; active: string | null; name: string; level: number } | null = null;
    try {
      const ps = normalizePets(petRow?.data, now);
      const act = ps.active ? ps.pets[ps.active] : undefined;
      pets = {
        owned: Object.keys(ps.pets).length,
        active: ps.active,
        name: act?.name ?? "",
        level: act ? levelInfo(act.growth).level : 0,
      };
    } catch {}
    let city: { buildings: number; population: number } | null = null;
    try {
      const stats = computeCity(normalizeCity(cityRow?.data, now), 0);
      city = { buildings: stats.buildings, population: Math.floor(stats.population) };
    } catch {}
    const avatarTransition = transitionRow?.data;
    return NextResponse.json({
      ...profile,
      avatarTransition: isAvatarTransition(avatarTransition) ? avatarTransition : "auto",
      hud: normalizeHudPrefs(hudRow?.data),
      rank: ahead === null ? null : ahead + 1,
      players: total,
      pets,
      city,
    });
  } catch {
    // Databáze je chvíli nedostupná: přihlášení platí, jen nemáme data profilu.
    return NextResponse.json({
      loggedIn: true,
      degraded: true,
      frame: null,
      banner: null,
      custom: {},
      favorites: { avatar: [], title: [], frame: [], banner: [] },
      name: session.user.name ?? null,
      avatar: DEFAULT_AVATAR,
      title: null,
      points: 0,
      school: null,
      unlocks: [],
      ...levelProgress(0),
    });
  }
}

export async function POST(request: Request) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) {
    return NextResponse.json({ error: "Nejsi přihlášený/á." }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));

  try {
    const avatarTransition = body?.avatarTransition;
    if (avatarTransition !== undefined) {
      if (!isAvatarTransition(avatarTransition)) {
        return NextResponse.json({ error: "Neznámý efekt proměny." }, { status: 400 });
      }
      const game = AVATAR_TRANSITION_GAME;
      await prisma.idleState.upsert({
        where: { userId_game: { userId, game } },
        create: { userId, game, data: avatarTransition },
        update: { data: avatarTransition },
      });
      return NextResponse.json({ avatarTransition });
    }

    if (body?.hud !== undefined) {
      if (!body.hud || typeof body.hud !== "object") return NextResponse.json({ error: "Neplatný požadavek." }, { status: 400 });
      const hud = normalizeHudPrefs(body.hud);
      const data = hud as unknown as Prisma.InputJsonValue;
      await prisma.idleState.upsert({
        where: { userId_game: { userId, game: HUD_GAME } },
        create: { userId, game: HUD_GAME, data },
        update: { data },
      });
      return NextResponse.json({ hud });
    }

    const level = levelProgress(await getXp(userId)).level;
    const unlocks = (
      await prisma.unlock.findMany({ where: { userId }, select: { key: true } })
    ).map((u) => u.key);

    if (typeof body?.avatar === "string") {
      const avatar = AVATARS.find((a) => a.id === body.avatar);
      if (!avatar) return NextResponse.json({ error: "Neznámý avatar." }, { status: 400 });
      if (!isAvatarUnlocked(avatar, level, unlocks)) {
        return NextResponse.json({ error: "Tenhle avatar ještě není odemčený." }, { status: 403 });
      }
      await prisma.user.update({ where: { id: userId }, data: { avatar: avatar.id } });
      return NextResponse.json({ avatar: avatar.id });
    }

    if (typeof body?.title === "string") {
      const title = TITLES.find((t) => t.id === body.title);
      if (!title) return NextResponse.json({ error: "Neznámý titul." }, { status: 400 });
      if (!isTitleUnlocked(title, level, unlocks)) {
        return NextResponse.json({ error: "Tenhle titul ještě není odemčený." }, { status: 403 });
      }
      await prisma.user.update({ where: { id: userId }, data: { title: title.id } });
      return NextResponse.json({ title: title.id });
    }

    if (body?.favorite && typeof body.favorite === "object") {
      const { kind, id, on } = body.favorite as { kind?: unknown; id?: unknown; on?: unknown };
      if (!isFavoriteTarget(kind, id) || typeof on !== "boolean") {
        return NextResponse.json({ error: "Neplatný požadavek." }, { status: 400 });
      }
      const row = await prisma.idleState.findUnique({ where: { userId_game: { userId, game: STYLE_GAME } } });
      const prev = normalizeStyle(row?.data);
      const current = prev.favorites[kind];
      if (on && !current.includes(id as string) && current.length >= MAX_FAVORITES) {
        return NextResponse.json({ error: "Oblíbených je moc." }, { status: 400 });
      }
      const list = on ? (current.includes(id as string) ? current : [...current, id as string]) : current.filter((x) => x !== id);
      const next = { ...prev, favorites: { ...prev.favorites, [kind]: list } };
      const data = next as unknown as Prisma.InputJsonValue;
      await prisma.idleState.upsert({
        where: { userId_game: { userId, game: STYLE_GAME } },
        create: { userId, game: STYLE_GAME, data },
        update: { data },
      });
      return NextResponse.json({ favorites: next.favorites });
    }

    if (typeof body?.custom === "object" && body.custom && typeof body?.customFor === "string") {
      if (!AVATARS.some((a) => a.id === body.customFor)) {
        return NextResponse.json({ error: "Neznámý avatar." }, { status: 400 });
      }
      const row = await prisma.idleState.findUnique({ where: { userId_game: { userId, game: STYLE_GAME } } });
      const prev = normalizeStyle(row?.data);
      const parsed = normalizeCustom(body.custom);
      // Nasadit jde jen vyrobený doplněk (Unlock "acc:<id>").
      const custom = { ...parsed, worn: parsed.worn.filter((id) => unlocks.includes(`acc:${id}`)) };
      const next = { ...prev, custom: { ...prev.custom, [body.customFor]: custom } };
      // Snímek přebarvené postavy pro malé ikonky (null = původní vzhled, ikonka se smaže).
      if (body.icon === null || isIconData(body.icon)) await saveAvatarIcon(userId, body.customFor, body.icon ?? null);
      const data = next as unknown as Prisma.InputJsonValue;
      await prisma.idleState.upsert({
        where: { userId_game: { userId, game: STYLE_GAME } },
        create: { userId, game: STYLE_GAME, data },
        update: { data },
      });
      return NextResponse.json({ custom });
    }

    if ("frame" in body || "banner" in body) {
      const key = "frame" in body ? "frame" : "banner";
      const value = body[key];
      if (value !== null) {
        const known = key === "frame" ? isFrameId(value) : isBannerId(value);
        if (!known) return NextResponse.json({ error: "Neznámá ozdoba." }, { status: 400 });
        if (!unlocks.includes(`${key}:${value}`)) {
          return NextResponse.json({ error: "Tuhle ozdobu ještě nemáš." }, { status: 403 });
        }
      }
      const row = await prisma.idleState.findUnique({ where: { userId_game: { userId, game: STYLE_GAME } } });
      const next = { ...normalizeStyle(row?.data), [key]: value };
      const data = next as unknown as Prisma.InputJsonValue;
      await prisma.idleState.upsert({
        where: { userId_game: { userId, game: STYLE_GAME } },
        create: { userId, game: STYLE_GAME, data },
        update: { data },
      });
      return NextResponse.json({ [key]: value });
    }

    if (typeof body?.name === "string") {
      // Zobrazované jméno: bez úvodních/koncových mezer, 1–40 znaků, nemusí být unikátní.
      const name = body.name.replace(/\s+/g, " ").trim();
      if (name.length < 1 || name.length > 40) {
        return NextResponse.json({ error: "bad-name" }, { status: 400 });
      }
      await prisma.user.update({ where: { id: userId }, data: { name } });
      return NextResponse.json({ name });
    }

    return NextResponse.json({ error: "Neplatný požadavek." }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Databáze není dostupná." }, { status: 503 });
  }
}
