"use client";

import { deferInitialRead } from "@/lib/defer-initial-read";
import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import Link from "next/link";
import * as Menu from "@radix-ui/react-dropdown-menu";
import {
  Backpack, Check, ClipboardList, Gift, Hammer, House, Image as ImageIcon,
  Menu as MenuIcon, School, Settings2, Shirt, ShoppingBag, Trophy, Users,
} from "lucide-react";
import { getDictionary } from "@/i18n/dictionaries";
import { getProfileText } from "@/i18n/profile";
import { getCustomText } from "@/i18n/avatar-custom";
import { getShellText } from "@/i18n/sanctuary-shell";
import { LevelBadge } from "@/components/LevelBadge";
import {CompanionLoading} from "@/components/CompanionMoments";
import { SubjectMedals } from "@/components/SubjectMedals";
import { DailyChallenges } from "@/components/DailyChallenges";
import { CraftPanel } from "@/components/CraftPanel";
import { getAvatar, DEFAULT_AVATAR } from "@/lib/avatars";
import { getTitle } from "@/lib/titles";
import { EMPTY_FAVORITES, isBannerId, isFrameId, type FavoriteKind, type Favorites } from "@/lib/cosmetics";
import type { AvatarParts, Slot } from "@/lib/avatar-custom";
import { authEntryHref } from "@/lib/auth-next";
import { useExitPresence } from "@/lib/use-exit-presence";
import { notifyAccountChanged } from "@/lib/account-events";
import type { Appearance } from "@/lib/appearance-draft";
import { QUALITY_LEVELS, QUALITY_STORAGE_KEY, defaultQuality, isQuality, type Quality } from "@/lib/hud-prefs";
import { prefersReducedMotion } from "@/lib/motion";
import type { Locale } from "@/i18n/config";
import { HudFrame } from "./HudFrame";
import { CharacterStage } from "./CharacterStage";
import { ProfilePanorama } from "./ProfilePanorama";
import { WardrobeDrawer, type WardrobeTab } from "./WardrobeDrawer";
import { ConfirmUnsaved } from "./ConfirmUnsaved";
import { useAppearanceDraft } from "./useAppearanceDraft";
import { CollectionSection } from "./CollectionSection";
import { ProgressCard } from "./LearningCards";
import HoloGallery from "./HoloGallery";
import { SocialSection } from "./SocialSection";
import { LEGACY_SECTION_HASH, SECTIONS, SECTION_HASH, type SanctuaryProfileData, type SectionId } from "./types";

function toAppearance(p: SanctuaryProfileData): Appearance {
  return {
    avatar: p.avatar ?? DEFAULT_AVATAR,
    title: p.title ?? null,
    frame: isFrameId(p.frame) ? p.frame : null,
    banner: isBannerId(p.banner) ? p.banner : null,
    custom: p.custom ?? {},
    transition: p.avatarTransition ?? "auto",
  };
}

function sectionFromHash(): SectionId | null {
  const h = window.location.hash.replace("#", "");
  if (!h) return "overview";
  if (Object.hasOwn(LEGACY_SECTION_HASH, h)) return LEGACY_SECTION_HASH[h];
  return SECTIONS.find((x) => x === h || SECTION_HASH[x] === h) ?? null;
}

const sectionIcons = {
  overview: House,
  collection: Backpack,
  craft: Hammer,
  tasks: ClipboardList,
  rewards: Gift,
  social: Users,
} as const;

function StageSkeleton({locale}:{locale:Locale}) {
  return (
    <div className="sx-content" aria-busy="true" aria-live="polite">
      <div className="sx-topbar">
        <div className="sx-identity">
          <div className="sx-skel" style={{ width: "min(18rem, 70vw)", height: "2.6rem" }} />
          <div className="sx-skel" style={{ width: "min(11rem, 50vw)", height: "1.4rem" }} />
        </div>
      </div>
      <div className="sx-main">
        <div className="sx-stage-slot"><div className="sx-skel sx-skel-stage grid place-items-center"><CompanionLoading locale={locale}/></div></div>
        <div className="sx-zone">
          <div className="sx-skel sx-skel-card" />
        </div>
      </div>
    </div>
  );
}

export function SanctuaryProfile({ locale }: { locale: Locale }) {
  const t = getProfileText(locale);
  const c = getCustomText(locale);
  const sh = getShellText(locale);

  // ---- data ----
  const [profile, setProfile] = useState<SanctuaryProfileData | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const loadSeq = useRef(0);
  const load = useCallback(async (initial: boolean) => {
    const seq = ++loadSeq.current;
    if (initial) setLoadFailed(false);
    try {
      const res = await fetch("/api/profil");
      if (!res.ok) throw new Error(String(res.status));
      const data = (await res.json()) as SanctuaryProfileData;
      if (seq === loadSeq.current) setProfile(data);
    } catch {
      if (seq === loadSeq.current && initial) setLoadFailed(true);
    }
  }, []);
  useEffect(() => deferInitialRead(() => load(true)), [load]);
  const reload = useCallback(() => load(false), [load]);

  const loggedIn = profile?.loggedIn ?? false;
  const [team, setTeam] = useState<{ id: string; name: string } | null | undefined>(undefined);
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

  // ---- section (hash) ----
  const [section, setSectionState] = useState<SectionId>("overview");
  const switcherRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const fromHash = () => {
      const found = sectionFromHash();
      if (found) setSectionState(found);
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, []);
  const setSection = (next: SectionId) => {
    setSectionState(next);
    window.history.replaceState(null, "", `#${SECTION_HASH[next]}`);
    // Scroll after React has swapped the panel, keeping all tabs below the site header.
    requestAnimationFrame(() => switcherRef.current?.scrollIntoView({
      block: "start",
      behavior: prefersReducedMotion() ? "instant" : "smooth",
    }));
  };
  const openCollection = () => {
    setSection("collection");
    document.getElementById("sx-tab-collection")?.focus({ preventScroll: true });
  };
  const onTabKeys = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const tabs = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>("[role='tab']"));
    const current = tabs.indexOf(event.target as HTMLButtonElement);
    if (current < 0) return;
    let next: number;
    switch (event.key) {
      case "Home": next = 0; break;
      case "End": next = tabs.length - 1; break;
      case "ArrowLeft": next = (current + tabs.length - 1) % tabs.length; break;
      case "ArrowRight": next = (current + 1) % tabs.length; break;
      case "ArrowUp":
      case "ArrowDown": {
        // Follow the rendered grid, including a layout narrowed by the wardrobe.
        const columns = tabs.findIndex((tab) => tab.offsetTop !== tabs[0].offsetTop);
        if (columns < 1) return;
        const step = event.key === "ArrowUp" ? -columns : columns;
        next = (current + step + tabs.length) % tabs.length;
        break;
      }
      default: return;
    }
    event.preventDefault();
    tabs[next].focus({ preventScroll: true });
    tabs[next].click();
  };

  // ---- quality (per device) ----
  const [quality, setQualityState] = useState<Quality>("medium");
  useEffect(() => deferInitialRead(() => {
    let stored: string | null = null;
    try {
      stored = window.localStorage.getItem(QUALITY_STORAGE_KEY);
    } catch {}
    const nav = navigator as Navigator & { deviceMemory?: number };
    setQualityState(isQuality(stored) ? stored : defaultQuality(nav.hardwareConcurrency, nav.deviceMemory, window.matchMedia("(pointer: coarse)").matches));
  }), []);
  const setQuality = (q: Quality) => {
    setQualityState(q);
    try {
      window.localStorage.setItem(QUALITY_STORAGE_KEY, q);
    } catch {}
  };

  // Výška hlavičky webu pro lepicí scénu a šuplík (jako --dash-top na přehledu).
  const shellRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const header = document.querySelector<HTMLElement>(".site-header");
    const shell = shellRef.current;
    if (!header || !shell) return;
    const set = () => shell.style.setProperty("--sx-header-h", `${Math.round(header.getBoundingClientRect().height)}px`);
    set();
    const ro = new ResizeObserver(set);
    ro.observe(header);
    return () => ro.disconnect();
  }, [loggedIn]);

  // ---- appearance draft + wardrobe ----
  const snapshotRef = useRef<(() => string | null) | null>(null);
  const persisted = useMemo(() => (profile?.loggedIn ? toAppearance(profile) : null), [profile]);
  const api = useAppearanceDraft({ persisted, snapshotRef, onSaved: reload });
  const effective = api.effective ?? persisted;
  const [drawerOpen, setDrawerOpen] = useState(false);
  const drawer = useExitPresence(drawerOpen ? true : null);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [scenic, setScenic] = useState(false);
  useEffect(() => {
    if (!scenic) return;
    const close = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape" && !e.defaultPrevented) setScenic(false);
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [scenic]);
  const [drawerTab, setDrawerTab] = useState<WardrobeTab>("avatars");
  const [highlightSlot, setHighlightSlot] = useState<Slot | null>(null);
  const [parts, setParts] = useState<{ avatar: string; parts: AvatarParts } | null>(null);
  const openWardrobe = useCallback((tab?: WardrobeTab) => {
    setScenic(false);
    if (tab) setDrawerTab(tab);
    setDrawerOpen(true);
  }, []);
  const closeWardrobe = useCallback(() => {
    setDrawerOpen(false);
    setHighlightSlot(null);
  }, [setHighlightSlot]);
  const requestCloseFromScrim = () => window.dispatchEvent(new CustomEvent("sx:drawer-request-close"));

  // ---- favorites (optimistic, rolled back on failure) ----
  const [error, setError] = useState<string | null>(null);
  const favorites: Favorites = profile?.favorites ?? EMPTY_FAVORITES;
  const toggleFavorite = useCallback(
    async (kind: FavoriteKind, id: string, on: boolean) => {
      setError(null);
      const withList = (p: SanctuaryProfileData, list: string[]): SanctuaryProfileData => ({ ...p, favorites: { ...(p.favorites ?? EMPTY_FAVORITES), [kind]: list } });
      const before = favorites[kind];
      const optimistic = on ? [...before.filter((x) => x !== id), id] : before.filter((x) => x !== id);
      setProfile((p) => (p ? withList(p, optimistic) : p));
      try {
        const res = await fetch("/api/profil", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ favorite: { kind, id, on } }) });
        if (!res.ok) throw new Error();
        const json = await res.json();
        setProfile((p) => (p && json.favorites ? { ...p, favorites: json.favorites } : p));
        notifyAccountChanged();
      } catch {
        setProfile((p) => (p ? withList(p, before) : p));
        setError(t.error);
      }
    },
    [favorites, t.error],
  );

  // ---- celebration: starts only after the server confirmed a claim ----
  const [celebration, setCelebration] = useState<{ id: number; xp: number } | null>(null);
  const celebrationSeq = useRef(0);
  const onClaimed = useCallback(
    (r: { id: string; gained: number }) => {
      setCelebration({ id: ++celebrationSeq.current, xp: r.gained });
      notifyAccountChanged();
      void reload();
    },
    [reload],
  );

  // ---------------------------------------------------------------- render
  if (loadFailed) {
    return (
      <div className="sx-content">
        <ProfilePanorama quality="low" />
        <HudFrame tone="coral" className="sx-guest">
          <h1 className="sx-name">{t.title}</h1>
          <p className="sx-notice" data-kind="error" role="alert">{sh.loadFailed}</p>
          <button type="button" className="sx-btn" data-variant="primary" onClick={() => void load(true)}>{sh.retry}</button>
        </HudFrame>
      </div>
    );
  }
  if (!profile) return <><ProfilePanorama quality="low"/><StageSkeleton locale={locale}/></>;

  if (!profile.loggedIn) {
    const { nav } = getDictionary(locale);
    const next = `/${locale}/profil${section === "overview" ? "" : `#${SECTION_HASH[section]}`}`;
    return (
      <div className="sx-content">
        <ProfilePanorama quality="low"/>
        <HudFrame tone="gold" className="sx-guest">
          <h1 className="sx-name">{t.title}</h1>
          <p className="sx-muted sx-guest-copy">{sh.signInHint}</p>
          <div className="sx-guest-actions">
            <Link href={authEntryHref(locale, "prihlaseni", { next })} className="sx-btn" data-variant="primary">
              {nav.login}
            </Link>
            <Link href={authEntryHref(locale, "registrace", { next })} className="sx-btn">
              {nav.register}
            </Link>
          </div>
        </HudFrame>
      </div>
    );
  }

  const look = effective ?? toAppearance(profile);
  const level = profile.level ?? 1;
  const titleName = look.title ? getTitle(look.title)?.names[locale] : null;
  const overview = section === "overview";
  return (
    <div ref={shellRef} className="sx-shell" data-quality={quality} data-drawer={drawerOpen ? "open" : "closed"} data-scenic={scenic || undefined}>
      <ProfilePanorama banner={look.banner} avatar={look.avatar} quality={quality} scenic={scenic}/>
      <div className="sx-content">
        <div className="sx-topbar">
          <div className="sx-identity">
            <h1 className="sx-name">{profile.name || t.anonymous}</h1>
            <div className="sx-chip" data-kind="level">
              <LevelBadge level={level} locale={locale} size={28} />
              <span>{sh.levelWord} {level}</span>
            </div>
            {(titleName || profile.school) && (
              <div className="sx-subline">
                {titleName && <span className="sx-chip">{titleName}</span>}
                {profile.school && <span className="sx-school-plate">{profile.school.name}</span>}
              </div>
            )}
          </div>
          <div className="sx-topbar-actions">
            <button
              type="button"
              className="sx-btn sx-edit-look"
              data-variant="primary"
              onClick={() => drawerOpen ? requestCloseFromScrim() : openWardrobe()}
              aria-controls="sx-wardrobe"
              aria-expanded={drawerOpen}
            >
              <Shirt size={19} aria-hidden="true" /> <span>{sh.editLook}</span>
            </button>
            <Menu.Root open={profileMenuOpen} onOpenChange={setProfileMenuOpen}>
              <Menu.Trigger className="sx-btn sx-profile-menu" aria-label={sh.menu}>
                <MenuIcon size={20} aria-hidden="true" /> <span>{sh.menu}</span>
              </Menu.Trigger>
              <Menu.Portal>
                <Menu.Content className="sx-menu" align="end" sideOffset={8} collisionPadding={12} inert={!profileMenuOpen} aria-hidden={!profileMenuOpen}>
                  <Menu.Item asChild className="sx-menu-item"><Link href={`/${locale}/nastaveni`}><Settings2 size={18} aria-hidden="true" /> {sh.editProfile}</Link></Menu.Item>
                  {team !== undefined && (
                    <Menu.Item asChild className="sx-menu-item">
                      {team ? <Link href={`/${locale}/tymy/${team.id}`}><Users size={18} aria-hidden="true" /> {team.name}</Link> : <Link href={`/${locale}/tymy`}><Users size={18} aria-hidden="true" /> {sh.teams}</Link>}
                    </Menu.Item>
                  )}
                  <Menu.Item asChild className="sx-menu-item"><Link href={`/${locale}/zebricky`}><Trophy size={18} aria-hidden="true" /> {sh.leaderboard}</Link></Menu.Item>
                  <Menu.Item asChild className="sx-menu-item"><Link href={`/${locale}/obchod`}><ShoppingBag size={18} aria-hidden="true" /> {sh.shop}</Link></Menu.Item>
                  <Menu.Separator className="sx-menu-sep" />
                  <Menu.Label className="sx-menu-label">{sh.quality}</Menu.Label>
                  <Menu.RadioGroup value={quality} onValueChange={(v) => isQuality(v) && setQuality(v)}>
                    {QUALITY_LEVELS.map((q) => (
                      <Menu.RadioItem key={q} value={q} className="sx-menu-item">
                        <span className="sx-menu-check" aria-hidden="true"><Menu.ItemIndicator><Check size={16} /></Menu.ItemIndicator></span>
                        {sh.qualityLevels[q]}
                      </Menu.RadioItem>
                    ))}
                  </Menu.RadioGroup>
                </Menu.Content>
              </Menu.Portal>
            </Menu.Root>
            <button
              type="button"
              className="sx-btn sx-panorama-toggle"
              aria-pressed={scenic}
              disabled={drawerOpen}
              onClick={() => setScenic((v) => !v)}
            >
              <ImageIcon size={19} aria-hidden="true" /> <span>{scenic ? sh.showProfile : sh.panorama}</span>
            </button>
            {!profile.school && (
              <Link href={`/${locale}/nastaveni`} className="sx-btn">
                <School size={19} aria-hidden="true" /> <span>{t.chooseSchool}</span>
              </Link>
            )}
          </div>
        </div>

        {profile.degraded && <p className="sx-notice" role="status">{t.degraded}</p>}
        {error && <p className="sx-notice" data-kind="error" role="alert">{error}</p>}

        <nav ref={switcherRef} className="sx-switcher" aria-label={sh.sectionsLabel} data-motion-reveal>
          <div role="tablist" aria-label={sh.sectionsLabel} onKeyDown={onTabKeys}>
            {SECTIONS.map((x) => {
              const Icon = sectionIcons[x];
              return (
                <button
                  key={x}
                  id={`sx-tab-${x}`}
                  type="button"
                  role="tab"
                  className="sx-btn"
                  aria-selected={section === x}
                  aria-controls="sx-panel"
                  tabIndex={section === x ? 0 : -1}
                  onClick={() => setSection(x)}
                >
                  <Icon size={18} aria-hidden="true" />
                  <span>{sh.sections[x]}</span>
                </button>
              );
            })}
          </div>
        </nav>

        <div
          id="sx-panel"
          className="sx-tab-content"
          role={scenic ? "region" : "tabpanel"}
          aria-labelledby={scenic ? undefined : `sx-tab-${section}`}
          aria-label={scenic ? sh.stageLabel : undefined}
          tabIndex={0}
        >
          {/* Keep the same stage mounted for wardrobe previews and saved snapshots. */}
          <div className="sx-main" hidden={!overview && !scenic && !drawerOpen} data-solo={!overview || scenic || undefined}>
            <div className="sx-stage-slot">
              <CharacterStage
                locale={locale}
                appearance={look}
                avatarLabel={getAvatar(look.avatar).names[locale]}
                icon={profile.icon}
                quality={quality}
                snapshotRef={snapshotRef}
                onParts={(p) => setParts({ avatar: look.avatar, parts: p })}
                transformLabels={{ to: c.transform, back: c.transformBack }}
                highlightSlot={drawerOpen ? highlightSlot : null}
                wardrobeOpen={drawerOpen}
                floatingEnabled={overview && !drawerOpen && !scenic}
              />
            </div>
            {overview && !scenic && (
              <div className="sx-zone sx-section" data-anim>
                <ProgressCard locale={locale} profile={profile} celebration={celebration}>
                  <div className="sx-overview-actions">
                    <Link href={`/${locale}/zebricky`} className="sx-btn"><Trophy size={18} aria-hidden="true" /> {sh.leaderboard}</Link>
                    <Link href={`/${locale}/obchod`} className="sx-btn"><ShoppingBag size={18} aria-hidden="true" /> {sh.shop}</Link>
                    {profile.pets && <Link href={`/${locale}/stale-hry/mazlicci`} className="sx-btn">{sh.statPets}: {profile.pets.owned}</Link>}
                    {profile.city && <Link href={`/${locale}/stale-hry/mesto`} className="sx-btn">{sh.statCity}: {profile.city.buildings}</Link>}
                  </div>
                </ProgressCard>
              </div>
            )}
          </div>

          {!overview && (
            <div key={section} className="sx-section" data-anim>
              {section === "collection" && (
                <CollectionSection locale={locale} profile={profile} api={api} onOpenWardrobe={openWardrobe} onToggleFavorite={toggleFavorite} />
              )}
              {section === "craft" && <CraftPanel locale={locale} onUnlocked={() => void reload()} onWardrobe={openCollection} />}
              {section === "tasks" && <DailyChallenges locale={locale} showAchievements variant="tabs" onClaimed={onClaimed} />}
              {section === "rewards" && (
                <div className="sx-stack">
                  <HoloGallery locale={locale} profile={profile} />
                  <SubjectMedals locale={locale} />
                </div>
              )}
              {section === "social" && <SocialSection locale={locale} />}
            </div>
          )}
        </div>
      </div>

      <div className="sx-drawer-scrim" data-open={drawerOpen} onClick={requestCloseFromScrim} aria-hidden="true" />
      <div
        id="sx-wardrobe"
        className="sx-drawer-slot"
        data-open={drawerOpen}
        data-closing={drawer.closing || undefined}
        inert={!drawerOpen}
        aria-hidden={!drawerOpen}
      >
        <WardrobeDrawer
          open={drawerOpen}
          locale={locale}
          profile={profile}
          api={api}
          parts={parts && parts.avatar === look.avatar ? parts.parts : null}
          initialTab={drawerTab}
          onClose={closeWardrobe}
          onHighlightSlot={setHighlightSlot}
          onToggleFavorite={toggleFavorite}
        />
      </div>
      <ConfirmUnsaved
        open={api.pendingNavigation !== null}
        locale={locale}
        busy={api.status === "saving"}
        message={api.status === "error" || api.status === "conflict" ? sh.saveFailed : null}
        onSave={() => void api.save().then((r) => r.ok && api.confirmNavigation())}
        onDiscard={() => {
          api.discard();
          api.confirmNavigation();
        }}
        onContinue={api.cancelNavigation}
      />
    </div>
  );
}
