"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import Link from "next/link";
import { BookOpen, Coins, LayoutDashboard, ListChecks, Package, ShoppingBag, Sparkles, Target, Trophy, Users } from "lucide-react";
import { getDictionary } from "@/i18n/dictionaries";
import { Avatar } from "@/components/Avatar";
import { LevelBadge } from "@/components/LevelBadge";
import { ProfileCollection } from "@/components/ProfileCollection";
import { ProfileShowcase } from "@/components/ProfileShowcase";
import { SubjectMedals } from "@/components/SubjectMedals";
import { DailyChallenges } from "@/components/DailyChallenges";
import { ProfileAvatar } from "@/components/ProfileAvatar";
import { BannerVoxels } from "@/components/BannerVoxels";
import { getProfileHeroText } from "@/i18n/profile-hero";
import { AVATARS, getAvatar, isAvatarUnlocked } from "@/lib/avatars";
import { TITLES, getTitle, isTitleUnlocked } from "@/lib/titles";
import { BANNERS, EMPTY_FAVORITES, FRAME_IDS, bannerAttrs, bannerCss, bannerLiveAttrs, isFrameId, type FavoriteKind, type Favorites, type FrameId } from "@/lib/cosmetics";
import { unlockHint } from "@/lib/unlock-hints";
import { SHOP_ITEMS } from "@/lib/shop";
import {
  EMPTY_CUSTOM,
  PALETTE,
  PALETTE_ROWS,
  PATTERNS,
  SLOTS,
  TOGGLES,
  ACCESSORIES,
  MAX_WORN,
  isHex,
  normalizeCustom,
  type AvatarCustom,
  type AvatarParts,
  type Slot,
  type Toggle,
} from "@/lib/avatar-custom";
import { fill, getProfileText } from "@/i18n/profile";
import { getCustomText } from "@/i18n/avatar-custom";
import { AVATAR_TRANSITIONS, isAvatarTransition, type AvatarTransition } from "@/lib/avatar-transition";
import { getProfileTabsText } from "@/i18n/profile-tabs";
import { getCraftText } from "@/i18n/craft";
import { RECIPES } from "@/lib/craft";
import { CraftPanel } from "@/components/CraftPanel";
import { notifyAccountChanged } from "@/lib/account-events";
import type { Locale } from "@/i18n/config";

type Profile = {
  loggedIn: boolean;
  degraded?: boolean;
  name?: string | null;
  avatar?: string;
  avatarTransition?: AvatarTransition;
  title?: string | null;
  frame?: string | null;
  banner?: string | null;
  custom?: Record<string, AvatarCustom>;
  icon?: string | null;
  favorites?: Favorites;
  unlocks?: string[];
  points?: number;
  school?: { name: string; city: string } | null;
  level?: number;
  xp?: number;
  intoLevel?: number;
  neededForNext?: number;
  percent?: number;
  rank?: number | null;
  players?: number | null;
  pets?: { owned: number; active: string | null; name: string; level: number } | null;
  city?: { buildings: number; population: number } | null;
};

type Tab = "look" | "avatars" | "titles" | "frames" | "banners";
// Šatník je sloučený do Sbírky (nahoře „Co mám teď na sobě“), proto zůstávají čtyři hlavní záložky.
type MainTab = "overview" | "collection" | "craft" | "tasks";
const MAIN_TABS: MainTab[] = ["overview", "collection", "craft", "tasks"];
const MAIN_TAB_ICONS = { overview: LayoutDashboard, collection: Package, craft: Sparkles, tasks: ListChecks };

const HASH: Record<MainTab, string> = { overview: "prehled", collection: "sbirka", craft: "craftovani", tasks: "ukoly" };

// Staré odkazy na #satnik ukážou Sbírku, kde je Šatník teď.
const LEGACY_HASH: Record<string, MainTab> = { satnik: "collection" };

function navigateProfileTabs(event: KeyboardEvent<HTMLDivElement>) {
  if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
  const tabs = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>("[role='tab']"));
  const current = tabs.indexOf(event.target as HTMLButtonElement);
  if (current < 0) return;

  event.preventDefault();
  const step = event.key === "ArrowLeft" ? -1 : 1;
  const next = event.key === "Home" ? 0 : event.key === "End" ? tabs.length - 1 : (current + step + tabs.length) % tabs.length;
  tabs[next].focus();
  tabs[next].click();
}

// Odemčení z klíče (avatar:, title:, frame:, banner:, pet:, city:, acc:) na lidský název.
function unlockLabel(key: string, locale: Locale): string | null {
  const i = key.indexOf(":");
  if (i < 0) return null;
  const kind = key.slice(0, i);
  const id = key.slice(i + 1);
  if (kind === "acc") return RECIPES.find((r) => r.ref === id && r.category === "avatar-acc")?.names[locale] ?? null;
  if (kind === "avatar") return AVATARS.find((a) => a.id === id)?.names[locale] ?? shopItemName(kind, id, locale);
  if (kind === "title") return TITLES.find((x) => x.id === id)?.names[locale] ?? shopItemName(kind, id, locale);
  return shopItemName(kind, id, locale);
}

const DEFAULT_BANNER = "linear-gradient(135deg, #5a6cff 0%, #7a5cff 55%, #ff6f91 100%)";

// Úroveň jako zlatý prstenec: oblouk se při načtení plynule vyplní na aktuální procento (čisté CSS).
function XpRing({ level, percent, label }: { level: number; percent: number; label: string }) {
  const r = 46;
  const c = 2 * Math.PI * r;
  const off = c * (1 - Math.max(0, Math.min(100, percent)) / 100);
  return (
    <div className="profile-xp-ring">
      <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" aria-hidden>
        <defs>
          <linearGradient id="xpg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffd23a" />
            <stop offset="100%" stopColor="#ff7a3c" />
          </linearGradient>
        </defs>
        <circle cx="60" cy="60" r={r} fill="none" stroke="var(--surface-muted)" strokeWidth="12" />
        <circle
          cx="60"
          cy="60"
          r={r}
          fill="none"
          stroke="url(#xpg)"
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={c}
          className="xp-ring-arc"
          style={{ ["--c" as string]: c, ["--o" as string]: off }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-3xl font-extrabold leading-none" style={{ fontFamily: "var(--font-heading)" }}>
          {level}
        </span>
        <span className="mt-0.5 text-xs font-semibold leading-tight text-[var(--faint)]">{label}</span>
      </div>
    </div>
  );
}

// Výběr barvy: tři řady odstínů (světlé, syté, tmavé), návrat k původní barvě a vlastní barva z kapátka.
function ColorPicker({
  value,
  onPick,
  resetLabel,
  customLabel,
  shades,
  compact = false,
}: {
  value: string | undefined;
  onPick: (hex: string | null) => void;
  resetLabel: string;
  customLabel: string;
  shades: Record<"light" | "bright" | "dark", string>;
  compact?: boolean;
}) {
  const size = compact ? "h-7 w-7" : "h-9 w-9";
  const ring = "outline outline-[3px] outline-offset-2 outline-[var(--brand-500)]";
  const inPalette = !!value && PALETTE.includes(value);
  return (
    <div className="flex flex-col gap-2">
      {PALETTE_ROWS.map((row) => (
        <div key={row.id} className="flex flex-wrap items-center gap-1.5" role="group" aria-label={shades[row.id]}>
          {!compact && <span className="w-14 shrink-0 text-xs font-semibold text-[var(--faint)]">{shades[row.id]}</span>}
          {row.colors.map((hex) => (
            <button
              key={hex}
              type="button"
              onClick={() => onPick(hex)}
              aria-label={hex}
              aria-pressed={value === hex}
              style={{ background: hex }}
              className={`${size} rounded-full border-2 border-[var(--edge)] shadow-sm transition-transform hover:scale-110 ${value === hex ? ring : ""}`}
            />
          ))}
        </div>
      ))}
      <div className="flex flex-wrap items-center gap-2 pt-1">
        <button
          type="button"
          onClick={() => onPick(null)}
          className={`btn-bouncy flex items-center gap-1.5 bg-[var(--surface-muted)] px-3 py-1.5 text-xs font-bold ${!value ? ring : ""}`}
        >
          ↺ {resetLabel}
        </button>
        <label className={`btn-bouncy flex cursor-pointer items-center gap-2 bg-[var(--surface-muted)] px-3 py-1.5 text-xs font-bold ${value && !inPalette ? ring : ""}`}>
          <span aria-hidden className="h-5 w-5 rounded-full border-2 border-[var(--edge)]" style={{ background: value && !inPalette ? value : "conic-gradient(#ff5d73, #ffd24d, #3ddc97, #3fc1ff, #a87bff, #ff5d73)" }} />
          {customLabel}
          <input
            type="color"
            className="sr-only"
            value={value ?? "#ffffff"}
            onChange={(e) => isHex(e.target.value) && onPick(e.target.value.toLowerCase())}
          />
        </label>
      </div>
    </div>
  );
}

function itemName(kind: "frame" | "banner", ref: string, locale: Locale) {
  return SHOP_ITEMS.find((i) => i.kind === kind && i.ref === ref)?.names[locale] ?? ref;
}

function shopItemName(kind: string, ref: string, locale: Locale): string | null {
  return SHOP_ITEMS.find((i) => i.kind === kind && i.ref === ref)?.names[locale] ?? null;
}

export function ProfileView({ locale }: { locale: Locale }) {
  const t = getProfileText(locale);
  const c = getCustomText(locale);
  const pt = getProfileTabsText(locale);
  const [mainTab, setMainTabState] = useState<MainTab>("overview");
  const [slot, setSlot] = useState<Slot | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [error, setError] = useState<"profile" | "avatar-transition" | null>(null);
  const [saving, setSaving] = useState<string | null>(null);
  const [pendingTransition, setPendingTransition] = useState<AvatarTransition | null>(null);
  const [tab, setTab] = useState<Tab>("look");
  const [parts, setParts] = useState<{ avatar: string; parts: AvatarParts } | null>(null);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved">("idle");
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const snapshotRef = useRef<(() => string | null) | null>(null);

  // Záložka se pamatuje v adrese (#satnik apod.), takže na ni jde odkázat a přežije obnovení stránky.
  useEffect(() => {
    const fromHash = () => {
      const h = window.location.hash.replace("#", "");
      const found = LEGACY_HASH[h] ?? MAIN_TABS.find((x) => x === h || HASH[x] === h);
      if (found) setMainTabState(found);
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, []);

  function setMainTab(x: MainTab) {
    setMainTabState(x);
    window.history.replaceState(null, "", `#${HASH[x]}`);
  }

  // Po vyrobení avataru, titulu nebo pozadí v Craftování se profil načte znovu, ať je věc hned v Šatníku.
  const [profileVersion, setProfileVersion] = useState(0);

  // Tým žáka: undefined = ještě se načítá, null = žádný tým. Tlačítko podle toho ukáže můj tým, nebo založit / připojit.
  const [team, setTeam] = useState<{ id: string; name: string } | null | undefined>(undefined);
  const loggedIn = profile?.loggedIn ?? false;
  useEffect(() => {
    if (!loggedIn) return;
    let cancelled = false;
    fetch("/api/tymy")
      .then((res) => (res.ok ? res.json() : null))
      .then((d) => {
        const first = d?.teams?.[0];
        if (!cancelled) setTeam(first ? { id: first.id, name: first.name } : null);
      })
      .catch(() => {
        if (!cancelled) setTeam(null);
      });
    return () => {
      cancelled = true;
    };
  }, [loggedIn]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const res = await fetch("/api/profil");
        const data = await res.json();
        if (!cancelled) setProfile(data);
      } catch {
        if (!cancelled) setProfile({ loggedIn: false });
      }
    }
    load();
    return () => {
      cancelled = true;
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
  }, []);

  useEffect(() => {
    if (profileVersion === 0) return;
    let cancelled = false;
    fetch("/api/profil")
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) setProfile(data);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [profileVersion]);

  async function post(key: string, body: unknown, apply: (p: Profile) => Profile) {
    setError(null);
    setSaving(key);
    try {
      const res = await fetch("/api/profil", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error();
      setProfile((p) => (p ? apply(p) : p));
      notifyAccountChanged();
    } catch {
      setError(key === "avatar-transition" ? "avatar-transition" : "profile");
    }
    setSaving(null);
  }

  async function changeAvatarTransition(value: string) {
    if (!isAvatarTransition(value)) return;
    setPendingTransition(value);
    await post("avatar-transition", { avatarTransition: value }, (p) => ({ ...p, avatarTransition: value }));
    setPendingTransition(null);
  }

  const favorites: Favorites = profile?.favorites ?? EMPTY_FAVORITES;

  // Hvězdička se projeví hned, na server se uloží na pozadí a při chybě se vrátí zpět.
  async function toggleFavorite(kind: FavoriteKind, id: string, on: boolean) {
    setError(null);
    const withList = (p: Profile, list: string[]): Profile => ({ ...p, favorites: { ...(p.favorites ?? EMPTY_FAVORITES), [kind]: list } });
    const before = favorites[kind];
    const optimistic = on ? [...before.filter((x) => x !== id), id] : before.filter((x) => x !== id);
    setProfile((p) => (p ? withList(p, optimistic) : p));
    try {
      const res = await fetch("/api/profil", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ favorite: { kind, id, on } }),
      });
      if (!res.ok) throw new Error();
      const json = await res.json();
      setProfile((p) => (p && json.favorites ? { ...p, favorites: json.favorites } : p));
      notifyAccountChanged();
    } catch {
      setProfile((p) => (p ? withList(p, before) : p));
      setError("profile");
    }
  }

  const avatarId = profile?.avatar ?? "robot";
  const custom = profile?.custom?.[avatarId] ?? EMPTY_CUSTOM;

  // Úpravy vzhledu se ukazují hned a na server se posílají se zpožděním.
  const updateCustom = useCallback(
    (patch: (c: AvatarCustom) => AvatarCustom) => {
      setProfile((p) => {
        if (!p) return p;
        const id = p.avatar ?? "robot";
        const next = normalizeCustom(patch(p.custom?.[id] ?? EMPTY_CUSTOM));
        if (saveTimer.current) clearTimeout(saveTimer.current);
        setSaveState("saving");
        saveTimer.current = setTimeout(async () => {
          try {
            // Malá ikonka přebarvené postavy pro hlavičku a žebříčky; bez úprav se ikonka smaže.
            const changed = Object.keys(next.colors).length > 0 || next.pattern !== "none" || next.hidden.length > 0;
            let icon: string | null = null;
            if (changed) {
              try {
                icon = snapshotRef.current?.() ?? null;
              } catch {
                icon = null;
              }
            }
            const res = await fetch("/api/profil", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ customFor: id, custom: next, ...(changed && !icon ? {} : { icon }) }),
            });
            if (!res.ok) throw new Error();
            setSaveState("saved");
            notifyAccountChanged();
            const fresh = await fetch("/api/profil").then((r) => r.json()).catch(() => null);
            if (fresh && "icon" in fresh) setProfile((p) => (p ? { ...p, icon: fresh.icon } : p));
          } catch {
            setSaveState("idle");
            setError("profile");
          }
        }, 600);
        return { ...p, custom: { ...p.custom, [id]: next } };
      });
    },
    [],
  );

  if (!profile) return null;

  if (!profile.loggedIn) {
    return (
      <section className="profile-frame profile-guest">
        <h1 className="profile-title">{t.title}</h1>
        <p className="max-w-prose login-prompt-text">{t.loginRequired}</p>
        <Link
          href={`/${locale}/prihlaseni?next=${encodeURIComponent(`/${locale}/profil`)}`}
          className="login-prompt-action"
        >
          {getDictionary(locale).nav.login} <span aria-hidden="true">→</span>
        </Link>
      </section>
    );
  }

  const avatarTransition = pendingTransition ?? profile.avatarTransition ?? "auto";
  const transitionError = error === "avatar-transition";
  const level = profile.level ?? 1;
  const unlocks = profile.unlocks ?? [];
  const remaining = (profile.neededForNext ?? 0) - (profile.intoLevel ?? 0);
  const frame: FrameId | null = isFrameId(profile.frame) ? profile.frame : null;
  const ownBanner = !!profile.banner && !!BANNERS[profile.banner];
  const ownedFrames = FRAME_IDS.filter((f) => unlocks.includes(`frame:${f}`));
  const ownedBanners = Object.keys(BANNERS).filter((b) => unlocks.includes(`banner:${b}`));
  const hx = getProfileHeroText(locale);
  const ownedAvatars = AVATARS.filter((a) => isAvatarUnlocked(a, level, unlocks)).length;
  const ownedTitles = TITLES.filter((x) => isTitleUnlocked(x, level, unlocks)).length;
  const currentParts = parts?.avatar === avatarId ? parts.parts : null;
  // Nejnovější odemčky (server je řadí od nejnovějšího), jen ty, které umíme pojmenovat.
  const recentUnlocks = unlocks.map((k) => unlockLabel(k, locale)).filter((x): x is string => !!x).slice(0, 8);
  // Oblíbené: u každého druhu se ukáže náhled, aby se dalo poznat, co je co.
  const favRows: { key: string; name: string; preview: ReactNode }[] = [
    ...favorites.avatar
      .map((id) => AVATARS.find((a) => a.id === id))
      .filter((a): a is (typeof AVATARS)[number] => !!a)
      .map((a) => ({ key: `a-${a.id}`, name: a.names[locale], preview: <Avatar id={a.id} size={56} /> })),
    ...favorites.title
      .map((id) => TITLES.find((x) => x.id === id))
      .filter((x): x is (typeof TITLES)[number] => !!x)
      .map((x) => ({
        key: `t-${x.id}`,
        name: x.names[locale],
        preview: <span className="pill accent-fill px-3 py-1 text-sm">{x.names[locale]}</span>,
      })),
    ...favorites.frame
      .filter((f) => isFrameId(f))
      .map((f) => ({ key: `f-${f}`, name: itemName("frame", f, locale), preview: <Avatar id={avatarId} icon={profile.icon} size={56} frame={f} /> })),
    ...favorites.banner
      .filter((b) => BANNERS[b])
      .map((b) => ({
        key: `b-${b}`,
        name: itemName("banner", b, locale),
        preview: <div className="h-12 w-20 rounded-xl" style={{ background: bannerCss(b) }} />,
      })),
  ];
  const wornNames = (custom.worn ?? [])
    .map((id) => RECIPES.find((r) => r.ref === id && r.category === "avatar-acc")?.names[locale])
    .filter((x): x is string => !!x);
  const collection = [
    { id: "avatars", have: ownedAvatars, total: AVATARS.length, tone: "sky" },
    { id: "titles", have: ownedTitles, total: TITLES.length, tone: "coral" },
    { id: "frames", have: ownedFrames.length, total: FRAME_IDS.length, tone: "mint" },
    { id: "banners", have: ownedBanners.length, total: Object.keys(BANNERS).length, tone: "violet" },
  ] as const;
  const activeSlot: Slot | null = currentParts ? (slot && currentParts.slots.includes(slot) ? slot : (currentParts.slots[0] ?? null)) : null;
  const heading = { fontFamily: "var(--font-heading)" };

  const tabs: { id: Tab; label: string }[] = [
    { id: "look", label: c.tab },
    { id: "avatars", label: t.avatars },
    { id: "titles", label: t.titles },
    { id: "frames", label: t.frames },
    { id: "banners", label: t.banners },
  ];

  function randomize() {
    const pick = () => PALETTE[Math.floor(Math.random() * PALETTE.length)];
    updateCustom((cur) => ({
      ...cur,
      colors: Object.fromEntries((currentParts?.slots ?? []).filter((s) => s !== "eyes").map((s) => [s, pick()])),
      pattern: PATTERNS[Math.floor(Math.random() * PATTERNS.length)],
      patternColor: pick(),
    }));
  }

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      <header className="profile-hero">
        {ownBanner && profile.banner && (
          <div
            aria-hidden="true"
            data-banner={profile.banner}
            className={`profile-cover ${bannerLiveAttrs(profile.banner).className}`}
            style={{ "--profile-banner": bannerCss(profile.banner) } as CSSProperties}
          >
            <BannerVoxels id={profile.banner} />
          </div>
        )}

        <div className="profile-hero-grid">
          <div className="profile-identity">
            <h1 className="profile-title">{profile.name || t.anonymous}</h1>
            {profile.title && getTitle(profile.title) && (
              <span className="pill accent-fill px-3 py-1">{getTitle(profile.title)?.names[locale]}</span>
            )}
            {profile.school ? (
              <p className="text-sm text-[var(--muted)]">{profile.school.name}</p>
            ) : (
              <Link href={`/${locale}/nastaveni`} className="text-sm font-bold text-[var(--brand-600)] hover:underline">
                {t.chooseSchool} <span aria-hidden="true">→</span>
              </Link>
            )}
            <div className="profile-actions">
              <Link href={`/${locale}/nastaveni`} className="btn-bouncy profile-action profile-action-primary">
                <span className="profile-feedback" aria-hidden="true" />
                {hx.editProfile}
              </Link>
              {team !== undefined &&
                (team ? (
                  <Link href={`/${locale}/tymy/${team.id}`} className="btn-bouncy profile-action">
                    <span className="profile-feedback" aria-hidden="true" />
                    {hx.myTeam}: {team.name}
                  </Link>
                ) : (
                  <Link href={`/${locale}/tymy`} className="btn-bouncy profile-action">
                    <span className="profile-feedback" aria-hidden="true" />
                    {hx.joinTeam}
                  </Link>
                ))}
            </div>
          </div>

          <div className="profile-portrait">
            <ProfileAvatar
              id={profile.avatar}
              label={getAvatar(profile.avatar).names[locale]}
              frame={frame}
              custom={custom}
              onParts={(p) => setParts({ avatar: avatarId, parts: p })}
              snapshotRef={snapshotRef}
              transformLabels={{ to: c.transform, back: c.transformBack }}
              morphStyle={avatarTransition === "auto" ? undefined : avatarTransition}
              className="profile-avatar-stage"
              svgSize={108}
            />
            <div className="profile-avatar-transition type-ui">
              <label htmlFor="profile-avatar-transition">{c.transition}</label>
              <select
                id="profile-avatar-transition"
                value={avatarTransition}
                onChange={(event) => changeAvatarTransition(event.currentTarget.value)}
                disabled={saving !== null || profile.degraded}
                aria-busy={saving === "avatar-transition"}
                aria-describedby={transitionError ? "profile-avatar-transition-error" : undefined}
              >
                {AVATAR_TRANSITIONS.map((value) => (
                  <option key={value} value={value}>{c.transitions[value]}</option>
                ))}
              </select>
              {transitionError && (
                <p id="profile-avatar-transition-error" className="text-[var(--danger)]" role="alert">
                  {c.transitionError}
                </p>
              )}
            </div>
          </div>
        </div>
      </header>

      <nav className="profile-frame profile-nav" data-profile-tone="violet" aria-label={t.title}>
        <div className="profile-tabs profile-tabs-main" role="tablist" aria-label={t.title} onKeyDown={navigateProfileTabs}>
          {MAIN_TABS.map((x) => {
            const Icon = MAIN_TAB_ICONS[x];
            return (
              <button
                key={x}
                id={`profile-tab-${x}`}
                type="button"
                role="tab"
                aria-selected={mainTab === x}
                aria-controls="profile-panel"
                tabIndex={mainTab === x ? 0 : -1}
                onClick={() => setMainTab(x)}
                className="btn-bouncy profile-action"
              >
                <span className="profile-feedback" aria-hidden="true" />
                <Icon size={20} aria-hidden="true" />
                <span>{x === "craft" ? getCraftText(locale).tab : pt.tabs[x]}</span>
              </button>
            );
          })}
        </div>
        <Link href={`/${locale}/obchod`} className="btn-bouncy profile-action profile-shop">
          <span className="profile-feedback" aria-hidden="true" />
          <ShoppingBag size={20} aria-hidden="true" />
          {t.shop} <span aria-hidden="true">→</span>
        </Link>
      </nav>

      {profile.degraded && <p className="profile-notice" role="status">{t.degraded}</p>}

      <div id="profile-panel" className="profile-panel flex min-w-0 flex-col gap-6" role="tabpanel" aria-labelledby={`profile-tab-${mainTab}`} tabIndex={0}>
      {mainTab === "overview" && (
        <div className="flex flex-col gap-4 sm:gap-5">
          <section className="profile-frame profile-overview" data-profile-tone="sky">
            <div className="profile-progress">
              <XpRing level={level} percent={profile.percent ?? 0} label={t.level} />
              <div className="flex min-w-0 flex-col gap-2">
                <div
                  className="profile-xp-track"
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(profile.percent ?? 0)}
                  aria-label={t.level}
                >
                  <div
                    className="profile-xp-fill"
                    style={{ width: `${Math.max(0, Math.min(100, profile.percent ?? 0))}%` }}
                  />
                </div>
                <p className="text-sm text-[var(--muted)]">
                  <span className="font-bold text-[var(--foreground)]">
                    {profile.xp ?? 0} {t.xp}
                  </span>{" "}
                  · {fill(hx.xpToNext, remaining)}
                </p>
              </div>
              <div className="profile-level-badge">
                <LevelBadge level={level} locale={locale} size={56} />
              </div>
            </div>

            <div className="profile-stats">
              <div className="profile-tile profile-stat" data-profile-tone="gold">
                <p className="profile-stat-value">
                  <Coins size={20} aria-hidden="true" /> {profile.points ?? 0}
                </p>
                <p>{hx.statPoints}</p>
              </div>
              <Link href={`/${locale}/zebricky`} className="profile-tile profile-stat">
                <span className="profile-feedback" aria-hidden="true" />
                <p className="profile-stat-value">
                  <Trophy size={20} aria-hidden="true" /> {profile.rank != null ? `#${profile.rank}` : "—"}
                </p>
                <p>{hx.statRank} <span aria-hidden="true">→</span></p>
              </Link>
              <div className="profile-tile profile-stat" data-profile-tone="mint">
                <p className="profile-stat-value">
                  <Users size={20} aria-hidden="true" /> {profile.players ?? 0}
                </p>
                <p>{hx.statPlayers}</p>
              </div>
            </div>
          </section>

          <div className="grid gap-4 md:grid-cols-2">
            <section className="card p-5" data-profile-tone="mint">
              <h2 className="text-xl font-bold" style={heading}>
                {hx.recent}
              </h2>
              <p className="mb-4 text-sm text-[var(--muted)]">{hx.recentHint}</p>
              {recentUnlocks.length === 0 ? (
                <p className="text-sm text-[var(--muted)]">{hx.noRecent}</p>
              ) : (
                <ul className="flex flex-wrap gap-2">
                  {recentUnlocks.map((name, i) => (
                    <li key={`${name}-${i}`} className="pill bg-[var(--surface-muted)] px-3 py-1.5 text-sm font-semibold">
                      {name}
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="card p-5" data-profile-tone="coral">
              <h2 className="text-xl font-bold" style={heading}>
                {hx.favorites}
              </h2>
              <p className="mb-4 text-sm text-[var(--muted)]">{hx.favHint}</p>
              {favRows.length === 0 ? (
                <p className="text-sm text-[var(--muted)]">{hx.noFavorites}</p>
              ) : (
                <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {favRows.map((r) => (
                    <li key={r.key} className="flex flex-col items-center gap-2 rounded-2xl bg-[var(--surface-muted)] p-3 text-center">
                      {r.preview}
                      <span className="text-sm font-bold leading-tight">{r.name}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          <section className="card p-5" data-profile-tone="sky">
            <h2 className="mb-3 text-xl font-bold" style={heading}>
              {pt.quick}
            </h2>
            <div className="profile-shortcuts">
              {(
                [
                  ["courses", "/kurzy", BookOpen, "sky"],
                  ["review", "/opakovani", Target, "mint"],
                  ["shop", "/obchod", ShoppingBag, "coral"],
                ] as const
              ).map(([key, href, Icon, tone]) => (
                <Link key={key} href={`/${locale}${href}`} className="profile-tile profile-shortcut" data-profile-tone={tone}>
                  <span className="profile-feedback" aria-hidden="true" />
                  <Icon size={22} aria-hidden="true" />
                  <span>{pt.quickLinks[key]}</span>
                  <span className="ml-auto" aria-hidden="true">→</span>
                </Link>
              ))}
            </div>
          </section>

          <ProfileShowcase
            locale={locale}
            level={level}
            rank={profile.rank ?? null}
            points={profile.points ?? 0}
            avatars={ownedAvatars}
            titles={ownedTitles}
            looks={ownedFrames.length + ownedBanners.length}
          />
        </div>
      )}

      {mainTab === "collection" && (
        <div className="flex flex-col gap-6">
          {/* Co mám teď na sobě: nahoře sloučené Sbírky, odkud se hned dá upravit vzhled */}
          <section className="card flex flex-wrap items-center gap-4 p-5" data-profile-tone="violet">
            <Avatar id={avatarId} icon={profile.icon} size={72} frame={frame} />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold uppercase tracking-wide text-[var(--faint)]">{hx.wornNow}</p>
              <p className="text-lg font-extrabold" style={heading}>
                {getAvatar(profile.avatar).names[locale]}
              </p>
              <div className="mt-1 flex flex-wrap gap-2 text-xs">
                {profile.title && getTitle(profile.title) && (
                  <span className="pill accent-fill px-2 py-0.5">{getTitle(profile.title)?.names[locale]}</span>
                )}
                {frame && <span className="pill bg-[var(--surface-muted)] px-2 py-0.5 font-semibold">{itemName("frame", frame, locale)}</span>}
                {ownBanner && profile.banner && (
                  <span className="pill bg-[var(--surface-muted)] px-2 py-0.5 font-semibold">{itemName("banner", profile.banner, locale)}</span>
                )}
                {wornNames.map((n) => (
                  <span key={n} className="pill bg-[var(--surface-muted)] px-2 py-0.5 font-semibold">
                    {n}
                  </span>
                ))}
                {!(profile.title && getTitle(profile.title)) && !frame && !ownBanner && wornNames.length === 0 && (
                  <span className="text-[var(--faint)]">{hx.noWorn}</span>
                )}
              </div>
            </div>
            <button type="button" onClick={() => setTab("look")} className="btn-bouncy profile-action profile-action-primary">
              <span className="profile-feedback" aria-hidden="true" />
              {hx.editLook}
            </button>
          </section>

          <section className="card p-5" data-profile-tone="sky">
            <h2 className="text-xl font-bold" style={heading}>
              {pt.collectionTitle}
            </h2>
            <p className="mb-4 text-sm text-[var(--muted)]">{pt.collectionHint}</p>
            <div className="profile-collection-grid">
              {collection.map((k) => (
                <button
                  key={k.id}
                  type="button"
                  onClick={() => setTab(k.id)}
                  className="profile-tile profile-collection-stat"
                  data-profile-tone={k.tone}
                >
                  <span className="profile-feedback" aria-hidden="true" />
                  <span className="text-sm font-bold">
                    {pt.kinds[k.id]}
                  </span>
                  <span className="text-2xl font-extrabold tabular-nums" style={heading}>
                    {k.have}
                    <span className="text-base text-[var(--faint)]"> / {k.total}</span>
                  </span>
                  <span className="profile-mini-track" aria-hidden>
                    <span style={{ width: `${Math.round((k.have / Math.max(1, k.total)) * 100)}%` }} />
                  </span>
                </button>
              ))}
            </div>
          </section>
        </div>
      )}

      {mainTab === "tasks" && <DailyChallenges locale={locale} showAchievements variant="tabs" />}

      {mainTab === "craft" && <CraftPanel locale={locale} onUnlocked={() => setProfileVersion((v) => v + 1)} onWardrobe={() => setMainTab("collection")} />}

      {/* Šatník */}
      {mainTab === "collection" && (
      <section>
        <div className="profile-tabs mb-4" role="tablist" aria-label={pt.tabs.collection} onKeyDown={navigateProfileTabs}>
          {tabs.map((x) => (
            <button
              key={x.id}
              id={`profile-wardrobe-tab-${x.id}`}
              type="button"
              role="tab"
              aria-selected={tab === x.id}
              aria-controls="profile-wardrobe-panel"
              tabIndex={tab === x.id ? 0 : -1}
              onClick={() => setTab(x.id)}
              className="btn-bouncy profile-action"
            >
              <span className="profile-feedback" aria-hidden="true" />
              {x.label}
            </button>
          ))}
        </div>

        <div id="profile-wardrobe-panel" role="tabpanel" aria-labelledby={`profile-wardrobe-tab-${tab}`} tabIndex={0}>
        {tab === "look" && (
          <div className="card flex flex-col gap-5 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="max-w-xl text-sm text-[var(--muted)]">{c.hint}</p>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs text-[var(--faint)]">
                  {saveState === "saving" ? c.saving : saveState === "saved" ? `✓ ${c.saved}` : ""}
                </span>
                <button onClick={randomize} className="btn-bouncy bg-[var(--surface-muted)] px-3 py-1.5 text-sm font-bold">
                  {c.random}
                </button>
                <button
                  onClick={() => updateCustom(() => EMPTY_CUSTOM)}
                  className="btn-bouncy bg-[var(--surface-muted)] px-3 py-1.5 text-sm font-bold"
                >
                  ↺ {c.reset}
                </button>
              </div>
            </div>

            {!currentParts && <p className="text-sm text-[var(--faint)]">…</p>}
            {currentParts && currentParts.slots.length === 0 && (
              <p className="text-sm text-[var(--faint)]">{c.noParts}</p>
            )}

            {currentParts && currentParts.slots.length > 0 && (
              <div className="grid gap-5 md:grid-cols-2">
                <div className="flex flex-col gap-4">
                  <h3 className="text-sm font-bold uppercase tracking-wide text-[var(--muted)]">{pt.pickPart}</h3>
                  <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={c.colors}>
                    {SLOTS.filter((s) => currentParts.slots.includes(s)).map((s: Slot) => {
                      const on = activeSlot === s;
                      const color = custom.colors[s];
                      return (
                        <button
                          key={s}
                          type="button"
                          role="radio"
                          aria-checked={on}
                          onClick={() => setSlot(s)}
                          className={`btn-bouncy flex items-center gap-2 border-2 px-3 py-2 text-sm font-bold ${
                            on ? "border-[var(--brand-500)] bg-[var(--brand-50)]" : "border-transparent bg-[var(--surface-muted)]"
                          }`}
                        >
                          <span
                            aria-hidden
                            className="h-5 w-5 rounded-full border-2 border-[var(--edge)]"
                            style={{ background: color ?? "conic-gradient(#ff5d73, #ffd24d, #3ddc97, #3fc1ff, #a87bff, #ff5d73)" }}
                          />
                          {c.slots[s]}
                        </button>
                      );
                    })}
                  </div>
                  {activeSlot && (
                    <>
                      <h3 className="mt-1 text-sm font-bold uppercase tracking-wide text-[var(--muted)]">
                        {pt.pickColor} · {c.slots[activeSlot]}
                      </h3>
                      <ColorPicker
                        value={custom.colors[activeSlot]}
                        resetLabel={c.reset}
                        customLabel={pt.custom}
                        shades={pt.shades}
                        onPick={(hex) =>
                          updateCustom((cur) => {
                            const colors = { ...cur.colors };
                            if (hex) colors[activeSlot] = hex;
                            else delete colors[activeSlot];
                            return { ...cur, colors };
                          })
                        }
                      />
                    </>
                  )}
                </div>

                <div className="flex flex-col gap-4">
                  <h3 className="text-sm font-bold uppercase tracking-wide text-[var(--muted)]">{c.pattern}</h3>
                  <div className="flex flex-wrap gap-2">
                    {PATTERNS.map((p) => (
                      <button
                        key={p}
                        onClick={() => updateCustom((cur) => ({ ...cur, pattern: p }))}
                        className={`btn-bouncy px-3 py-1.5 text-sm font-semibold ${
                          custom.pattern === p ? "bg-[var(--brand-fill)] text-white" : "bg-[var(--surface-muted)]"
                        }`}
                      >
                        {c.patterns[p]}
                      </button>
                    ))}
                  </div>
                  {custom.pattern !== "none" && (
                    <div className="flex flex-col gap-1.5">
                      <span className="text-sm font-semibold">{c.patternColor}</span>
                      <ColorPicker
                        value={custom.patternColor === "#ffffff" ? undefined : custom.patternColor}
                        resetLabel={c.reset}
                        customLabel={pt.custom}
                        shades={pt.shades}
                        compact
                        onPick={(hex) => updateCustom((cur) => ({ ...cur, patternColor: hex ?? "#ffffff" }))}
                      />
                    </div>
                  )}

                  {(() => {
                    const mine = ACCESSORIES.filter((a) => unlocks.includes(`acc:${a.id}`));
                    if (mine.length === 0) return null;
                    const ct = getCraftText(locale);
                    return (
                      <>
                        <h3 className="mt-2 text-sm font-bold uppercase tracking-wide text-[var(--muted)]">{ct.sections["avatar-acc"].title}</h3>
                        <div className="flex flex-wrap gap-2">
                          {mine.map((a) => {
                            const on = custom.worn.includes(a.id);
                            const rec = RECIPES.find((r) => r.ref === a.id && r.category === "avatar-acc");
                            return (
                              <button
                                key={a.id}
                                role="switch"
                                aria-checked={on}
                                onClick={() =>
                                  updateCustom((cur) => ({
                                    ...cur,
                                    worn: on ? cur.worn.filter((w) => w !== a.id) : [...cur.worn, a.id].slice(-MAX_WORN),
                                  }))
                                }
                                className={`btn-bouncy px-3 py-1.5 text-sm font-semibold ${on ? "bg-[var(--brand-fill)] text-white" : "bg-[var(--surface-muted)]"}`}
                              >
                                {rec?.icon} {rec?.names[locale] ?? a.id}
                              </button>
                            );
                          })}
                        </div>
                      </>
                    );
                  })()}

                  {currentParts.toggles.length > 0 && (
                    <>
                      <h3 className="mt-2 text-sm font-bold uppercase tracking-wide text-[var(--muted)]">
                        {c.accessories}
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {TOGGLES.filter((x) => currentParts.toggles.includes(x)).map((tg: Toggle) => {
                          const on = !custom.hidden.includes(tg);
                          return (
                            <button
                              key={tg}
                              role="switch"
                              aria-checked={on}
                              onClick={() =>
                                updateCustom((cur) => ({
                                  ...cur,
                                  hidden: on ? [...cur.hidden, tg] : cur.hidden.filter((h) => h !== tg),
                                }))
                              }
                              className={`btn-bouncy px-3 py-1.5 text-sm font-semibold ${
                                on ? "bg-[var(--brand-fill)] text-white" : "bg-[var(--surface-muted)] line-through opacity-70"
                              }`}
                            >
                              {c.toggles[tg]}
                            </button>
                          );
                        })}
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {tab === "avatars" && (
          <>
            <p className="mb-4 text-sm text-[var(--muted)]">{t.avatarsHint}</p>
            <ProfileCollection
              t={t}
              busy={saving !== null}
              grid="grid-cols-2 sm:grid-cols-3 lg:grid-cols-4"
              favorites={favorites.avatar}
              entries={AVATARS.map((avatar) => {
                const unlocked = isAvatarUnlocked(avatar, level, unlocks);
                return {
                  id: avatar.id,
                  name: avatar.names[locale],
                  unlocked,
                  current: profile.avatar === avatar.id,
                  preview: <Avatar id={avatar.id} size={72} locked={!unlocked} />,
                  hint: unlocked ? null : unlockHint("avatar", avatar.id, locale),
                };
              })}
              onPick={(id) => post(id, { avatar: id }, (p) => ({ ...p, avatar: id }))}
              onToggleFavorite={(id, on) => toggleFavorite("avatar", id, on)}
            />
          </>
        )}

        {tab === "titles" && (
          <>
            <p className="mb-4 text-sm text-[var(--muted)]">{t.titlesHint}</p>
            <ProfileCollection
              t={t}
              busy={saving !== null}
              grid="grid-cols-2 sm:grid-cols-3 lg:grid-cols-4"
              favorites={favorites.title}
              entries={TITLES.map((title) => {
                const unlocked = isTitleUnlocked(title, level, unlocks);
                return {
                  id: title.id,
                  name: title.names[locale],
                  unlocked,
                  current: profile.title === title.id,
                  preview: <span className="pill accent-fill px-3 py-1 text-sm">{title.names[locale]}</span>,
                  hint: unlocked ? null : unlockHint("title", title.id, locale),
                };
              })}
              onPick={(id) => post(id, { title: id }, (p) => ({ ...p, title: id }))}
              onToggleFavorite={(id, on) => toggleFavorite("title", id, on)}
            />
          </>
        )}

        {tab === "frames" && (
          <>
            <p className="mb-4 text-sm text-[var(--muted)]">{t.framesHint}</p>
            <ProfileCollection
              t={t}
              busy={saving !== null}
              grid="grid-cols-2 sm:grid-cols-3 lg:grid-cols-4"
              favorites={favorites.frame}
              leading={
                <button
                  type="button"
                  disabled={saving !== null}
                  onClick={() => post("frame-none", { frame: null }, (p) => ({ ...p, frame: null }))}
                  className={`card card-hover flex flex-col items-center gap-2 p-4 text-center ${
                    !frame ? "outline outline-4 outline-offset-2 outline-[var(--brand-500)]" : ""
                  }`}
                >
                  <Avatar id={avatarId} icon={profile.icon} size={72} />
                  <span className="text-sm font-bold">{t.none}</span>
                </button>
              }
              entries={FRAME_IDS.map((f) => {
                const owned = ownedFrames.includes(f);
                return {
                  id: f,
                  name: itemName("frame", f, locale),
                  unlocked: owned,
                  current: frame === f,
                  preview: <Avatar id={avatarId} icon={profile.icon} size={72} frame={f} locked={!owned} />,
                  hint: owned ? null : unlockHint("frame", f, locale),
                };
              })}
              onPick={(id) => post(`frame-${id}`, { frame: id }, (p) => ({ ...p, frame: id }))}
              onToggleFavorite={(id, on) => toggleFavorite("frame", id, on)}
            />
          </>
        )}

        {tab === "banners" && (
          <>
            <p className="mb-4 text-sm text-[var(--muted)]">{t.bannersHint}</p>
            <ProfileCollection
              t={t}
              busy={saving !== null}
              grid="grid-cols-2 sm:grid-cols-3 lg:grid-cols-4"
              favorites={favorites.banner}
              leading={
                <button
                  type="button"
                  disabled={saving !== null}
                  onClick={() => post("banner-none", { banner: null }, (p) => ({ ...p, banner: null }))}
                  className={`card card-hover flex flex-col gap-2 p-3 text-center ${
                    !profile.banner ? "outline outline-4 outline-offset-2 outline-[var(--brand-500)]" : ""
                  }`}
                >
                  <div className="h-16 rounded-xl" style={{ background: DEFAULT_BANNER }} />
                  <span className="text-sm font-bold">{t.none}</span>
                </button>
              }
              entries={Object.keys(BANNERS).map((b) => {
                const owned = ownedBanners.includes(b);
                return {
                  id: b,
                  name: itemName("banner", b, locale),
                  unlocked: owned,
                  current: profile.banner === b,
                  preview: (
                    <div
                      {...bannerAttrs(b)}
                      className="banner-anim h-16 w-full rounded-xl"
                      style={{ background: bannerCss(b), filter: owned ? undefined : "grayscale(1) opacity(0.5)" }}
                    />
                  ),
                  hint: owned ? null : unlockHint("banner", b, locale),
                };
              })}
              onPick={(id) => post(`banner-${id}`, { banner: id }, (p) => ({ ...p, banner: id }))}
              onToggleFavorite={(id, on) => toggleFavorite("banner", id, on)}
            />
          </>
        )}

        </div>
      </section>
      )}
      {mainTab === "collection" && <SubjectMedals locale={locale} />}
      </div>
      {error === "profile" && <p className="profile-notice text-[var(--danger)]" role="alert">{t.error}</p>}
    </div>
  );
}
