"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import Link from "next/link";
import * as Menu from "@radix-ui/react-dropdown-menu";
import { DndContext, KeyboardSensor, PointerSensor, TouchSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { SortableContext, rectSortingStrategy, sortableKeyboardCoordinates, useSortable } from "@dnd-kit/sortable";
import { ArrowDown, ArrowUp, Check, Eye, EyeOff, GripVertical, LayoutDashboard, Menu as MenuIcon, RotateCcw, Settings2, ShoppingBag, Trophy, Users } from "lucide-react";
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
import {
  DEFAULT_HUD_PREFS, QUALITY_LEVELS, QUALITY_STORAGE_KEY, defaultQuality, isQuality, moveCard, normalizeHudPrefs, reorderVisible, samePrefs, setHidden, splitZones, visibleCards,
  type HudCardId, type HudPrefs, type Quality,
} from "@/lib/hud-prefs";
import type { Locale } from "@/i18n/config";
import { HudFrame } from "./HudFrame";
import { CharacterStage } from "./CharacterStage";
import { ProfilePanorama } from "./ProfilePanorama";
import { WardrobeDrawer, type WardrobeTab } from "./WardrobeDrawer";
import { ConfirmUnsaved } from "./ConfirmUnsaved";
import { useAppearanceDraft } from "./useAppearanceDraft";
import { CollectionSection } from "./CollectionSection";
import { DailyCard, FavoritesCard, PracticeCard, ProgressCard, RecentCard } from "./LearningCards";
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

// Karta HUD v obalu, který umí přetažení (jen v režimu úprav) a ruční přesun pro klávesnici a dotyk.
function CardSlot({
  id, order, editing, label, onMove, onHide, canUp, canDown, text, children,
}: {
  id: HudCardId; order: number; editing: boolean; label: string;
  onMove: (dir: -1 | 1) => void; onHide: () => void; canUp: boolean; canDown: boolean;
  text: { moveUp: string; moveDown: string; hideCard: string; dragCard: string };
  children: ReactNode;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id, disabled: !editing });
  const style = {
    order,
    transform: transform ? `translate3d(${Math.round(transform.x)}px, ${Math.round(transform.y)}px, 0)` : undefined,
    transition,
    zIndex: isDragging ? 5 : undefined,
    opacity: isDragging ? 0.85 : undefined,
  };
  return (
    <div ref={setNodeRef} style={style} className="sx-card-slot" data-editing={editing || undefined} data-card={id}>
      {editing && (
        <div className="sx-card-tools" role="group" aria-label={label}>
          <button type="button" className="sx-btn" data-variant="ghost" aria-label={`${text.dragCard}: ${label}`} style={{ touchAction: "none" }} {...attributes} {...listeners}>
            <GripVertical size={18} aria-hidden="true" />
          </button>
          <button type="button" className="sx-btn" data-variant="ghost" onClick={() => onMove(-1)} disabled={!canUp} aria-label={`${text.moveUp}: ${label}`}>
            <ArrowUp size={18} aria-hidden="true" />
          </button>
          <button type="button" className="sx-btn" data-variant="ghost" onClick={() => onMove(1)} disabled={!canDown} aria-label={`${text.moveDown}: ${label}`}>
            <ArrowDown size={18} aria-hidden="true" />
          </button>
          <button type="button" className="sx-btn" data-variant="ghost" onClick={onHide} aria-label={`${text.hideCard}: ${label}`}>
            <EyeOff size={18} aria-hidden="true" />
          </button>
        </div>
      )}
      {children}
    </div>
  );
}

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
        <div className="sx-zone" data-zone="left">
          <div className="sx-skel sx-skel-card" />
          <div className="sx-skel sx-skel-card" />
        </div>
        <div className="sx-stage-slot"><div className="sx-skel sx-skel-stage grid place-items-center"><CompanionLoading locale={locale}/></div></div>
        <div className="sx-zone" data-zone="right">
          <div className="sx-skel sx-skel-card" />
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
  useEffect(() => {
    void load(true);
  }, [load]);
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
  const [editingLayout, setEditingLayout] = useState(false);
  const selectSection = useCallback((next: SectionId) => {
    if (next !== "overview") setEditingLayout(false);
    setSectionState(next);
  }, []);
  useEffect(() => {
    const fromHash = () => {
      const found = sectionFromHash();
      if (found) selectSection(found);
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, [selectSection]);
  const setSection = useCallback((next: SectionId) => {
    selectSection(next);
    window.history.replaceState(null, "", `#${SECTION_HASH[next]}`);
  }, [selectSection]);
  const openCollection = () => {
    setSection("collection");
    document.getElementById("sx-tab-collection")?.focus();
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
    tabs[next].focus();
    tabs[next].click();
  };

  // ---- quality (per device) ----
  const [quality, setQualityState] = useState<Quality>("medium");
  useEffect(() => {
    let stored: string | null = null;
    try {
      stored = window.localStorage.getItem(QUALITY_STORAGE_KEY);
    } catch {}
    const nav = navigator as Navigator & { deviceMemory?: number };
    setQualityState(isQuality(stored) ? stored : defaultQuality(nav.hardwareConcurrency, nav.deviceMemory, window.matchMedia("(pointer: coarse)").matches));
  }, []);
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

  // ---- HUD layout (per account) ----
  const [hudLocal, setHudLocal] = useState<HudPrefs | null>(null);
  const [layoutError, setLayoutError] = useState(false);
  const hud = hudLocal ?? normalizeHudPrefs(profile?.hud);
  const hudTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hudPending = useRef<HudPrefs | null>(null);
  const flushHud = useCallback(async (keepalive = false) => {
    const next = hudPending.current;
    if (!next) return;
    hudPending.current = null;
    try {
      const res = await fetch("/api/profil", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ hud: next }), keepalive });
      if (!res.ok) throw new Error();
      setLayoutError(false);
    } catch {
      setLayoutError(true);
    }
  }, []);
  const changeHud = (next: HudPrefs) => {
    setHudLocal(next);
    hudPending.current = next;
    if (hudTimer.current) clearTimeout(hudTimer.current);
    hudTimer.current = setTimeout(() => void flushHud(), 500);
  };
  useEffect(() => {
    const onHide = () => void flushHud(true);
    window.addEventListener("pagehide", onHide);
    return () => {
      window.removeEventListener("pagehide", onHide);
      if (hudTimer.current) clearTimeout(hudTimer.current);
      void flushHud(true);
    };
  }, [flushHud]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 160, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const onDragEnd = (e: DragEndEvent) => {
    if (!e.over || e.active.id === e.over.id) return;
    changeHud(reorderVisible(hud, e.active.id as HudCardId, e.over.id as HudCardId));
  };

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
  }, []);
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
  const shown = visibleCards(hud);
  const zones = splitZones(shown);
  const orderOf = (id: HudCardId) => shown.indexOf(id);
  const cardText = { moveUp: sh.moveUp, moveDown: sh.moveDown, hideCard: sh.hideCard, dragCard: sh.dragCard };
  const unlocks = profile.unlocks ?? [];

  const cardBody = (id: HudCardId, i: number): ReactNode => {
    const delay = 120 + i * 90;
    switch (id) {
      case "practice": return <PracticeCard locale={locale} delay={delay} />;
      case "progress": return <ProgressCard locale={locale} profile={profile} celebration={celebration} delay={delay} />;
      case "daily": return <DailyCard locale={locale} onClaimed={onClaimed} delay={delay} />;
      case "recent": return <RecentCard locale={locale} unlocks={unlocks} delay={delay} />;
      case "favorites": return <FavoritesCard locale={locale} profile={profile} delay={delay} onOpenCollection={openCollection} />;
    }
  };
  const slot = (id: HudCardId) => {
    const i = orderOf(id);
    return (
      <CardSlot
        key={id}
        id={id}
        order={i}
        editing={editingLayout}
        label={sh.cardNames[id]}
        text={cardText}
        canUp={i > 0}
        canDown={i < shown.length - 1}
        onMove={(dir) => changeHud(moveCard(hud, id, dir))}
        onHide={() => changeHud(setHidden(hud, id, true))}
      >
        {cardBody(id, i)}
      </CardSlot>
    );
  };

  const hiddenCards = hud.hidden;
  const layoutIsDefault = samePrefs(hud, DEFAULT_HUD_PREFS);
  const stat = (key: string, label: string, value: ReactNode, href?: string) => {
    const body = (
      <>
        <p className="sx-stat-value">{value}</p>
        <p className="sx-muted">{label}</p>
      </>
    );
    return (
      <HudFrame key={key} tone="violet" className="sx-stat">
        {href ? <Link href={href} className="sx-stat-link">{body}</Link> : body}
      </HudFrame>
    );
  };

  return (
    <div ref={shellRef} className="sx-shell" data-quality={quality} data-drawer={drawerOpen ? "open" : "closed"} data-scenic={scenic || undefined}>
      <ProfilePanorama banner={look.banner} avatar={look.avatar} quality={quality} scenic={scenic}/>
      <div className="sx-content">
        <div className="sx-topbar">
          <div className="sx-identity">
            <h1 className="sx-name">{profile.name || t.anonymous}</h1>
            <div className="sx-subline">
              {titleName && <span className="sx-chip">{titleName}</span>}
              <div className="sx-chip" data-kind="level">
                <LevelBadge level={level} locale={locale} size={28} />
                <span>{sh.levelWord} {level}</span>
              </div>
              {profile.school ? (
                <span className="sx-school-plate">{profile.school.name}</span>
              ) : (
                <Link href={`/${locale}/nastaveni`} className="sx-link sx-school-plate">{t.chooseSchool} <span aria-hidden="true">→</span></Link>
              )}
            </div>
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
              {sh.editLook}
            </button>
            <Menu.Root open={profileMenuOpen} onOpenChange={setProfileMenuOpen}>
              <Menu.Trigger className="sx-btn sx-profile-menu" aria-label={sh.menu}>
                <MenuIcon size={20} aria-hidden="true" /> <span className="sx-hide-narrow">{sh.menu}</span>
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
                  <Menu.Item className="sx-menu-item" onSelect={() => {
                    setScenic(false);
                    if (!overview) setSection("overview");
                    setEditingLayout((v) => !v);
                  }}>
                    <LayoutDashboard size={18} aria-hidden="true" /> {editingLayout ? sh.doneLayout : sh.customizeLayout}
                  </Menu.Item>
                  {!layoutIsDefault && (
                    <Menu.Item className="sx-menu-item" onSelect={() => changeHud(DEFAULT_HUD_PREFS)}><RotateCcw size={18} aria-hidden="true" /> {sh.resetLayout}</Menu.Item>
                  )}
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
              {scenic ? sh.showProfile : sh.panorama}
            </button>
          </div>
        </div>

        {profile.degraded && <p className="sx-notice" role="status">{t.degraded}</p>}
        {(error || layoutError) && <p className="sx-notice" data-kind="error" role="alert">{error ?? sh.layoutSaveFailed}</p>}

        {editingLayout && (
          <HudFrame tone="gold" className="sx-layout-bar">
            <div className="sx-layout-row">
              <p className="sx-title">{sh.customizeLayout}</p>
              <div className="sx-layout-actions">
                {!layoutIsDefault && <button type="button" className="sx-btn" onClick={() => changeHud(DEFAULT_HUD_PREFS)}><RotateCcw size={18} aria-hidden="true" /> {sh.resetLayout}</button>}
                <button type="button" className="sx-btn" data-variant="primary" onClick={() => setEditingLayout(false)}><Check size={18} aria-hidden="true" /> {sh.doneLayout}</button>
              </div>
            </div>
            <p className="sx-muted sx-layout-caption">{sh.hiddenCards}</p>
            {hiddenCards.length === 0 ? (
              <p className="sx-muted sx-layout-caption">{sh.noHiddenCards}</p>
            ) : (
              <ul className="sx-hidden-list">
                {hiddenCards.map((id) => (
                  <li key={id}>
                    <button type="button" className="sx-btn" onClick={() => changeHud(setHidden(hud, id, false))}><Eye size={18} aria-hidden="true" /> {sh.restoreCard}: {sh.cardNames[id]}</button>
                  </li>
                ))}
              </ul>
            )}
          </HudFrame>
        )}

        <nav className="sx-switcher" aria-label={sh.sectionsLabel}>
          <div role="tablist" aria-label={sh.sectionsLabel} onKeyDown={onTabKeys}>
            {SECTIONS.map((x) => (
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
                <span>{sh.sections[x]}</span>
              </button>
            ))}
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
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
            <SortableContext items={shown} strategy={rectSortingStrategy}>
              {/* Keep the same stage mounted for wardrobe previews and saved snapshots. */}
              <div className="sx-main" hidden={!overview && !scenic && !drawerOpen} data-empty={!overview || shown.length === 0 || undefined}>
                <div className="sx-zone" data-zone="left">{overview && zones.left.map(slot)}</div>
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
                <div className="sx-zone" data-zone="right">{overview && zones.right.map(slot)}</div>
              </div>
            </SortableContext>
          </DndContext>
          {overview && !scenic && shown.length === 0 && (
            <p className="sx-notice" role="status">
              {sh.allHidden}{" "}
              <button type="button" className="sx-btn" onClick={() => changeHud(DEFAULT_HUD_PREFS)}><RotateCcw size={18} aria-hidden="true" /> {sh.resetLayout}</button>
            </p>
          )}

          <div key={section} className="sx-section" data-anim>
            {overview && (
              <section aria-labelledby="sx-overview-title">
                <h2 id="sx-overview-title" className="sx-title">{sh.overviewTitle}</h2>
                <div className="sx-stats">
                  {stat("points", sh.statPoints, profile.points ?? "—")}
                  {stat("rank", sh.statRank, profile.rank != null ? `#${profile.rank}` : "—", `/${locale}/zebricky`)}
                  {stat("players", sh.statPlayers, profile.players ?? "—")}
                  {profile.pets && stat("pets", sh.statPets, profile.pets.owned, `/${locale}/stale-hry/mazlicci`)}
                  {profile.city && stat("city", sh.statCity, profile.city.buildings, `/${locale}/stale-hry/mesto`)}
                </div>
                <div className="sx-overview-actions">
                  <Link href={`/${locale}/zebricky`} className="sx-btn">{sh.leaderboard}</Link>
                  <Link href={`/${locale}/obchod`} className="sx-btn">{sh.shop}</Link>
                </div>
              </section>
            )}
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
