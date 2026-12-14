"use client";

import { memo, useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Asterisk, Check, CircleDot, Coins, Eye, Flame, Heart, Package, Receipt, Shapes, Star, Zap } from "lucide-react";
import { ShopModel } from "@/components/ShopModel";
import { PcardRing, PcardTape } from "@/components/PcardArt";
import { prefersReducedMotion } from "@/lib/motion";
import { Modal, Preview as ShopPreview, type Snapshot } from "@/components/ShopView";
import { MaterialShop, LimitedShop, ProCard } from "@/components/ShopSections";
import { PAYMENTS_ENABLED } from "@/lib/payments";
import { SchoolShopCards } from "@/components/pro/SchoolShopCards";
import {
  DEAL_DISCOUNT,
  SHOP_ITEMS,
  SHOP_KINDS,
  dailyDealIds,
  dayKey,
  getShopItem,
  salePrice,
  type ShopItem,
  type ShopKind,
} from "@/lib/shop";
import { SHOP_BUNDLES } from "@/lib/shop";
import { VOUCHERS } from "@/lib/vouchers";
import { getShopText } from "@/i18n/shop";
import { profileShopText } from "@/i18n/profile-shop";
import { shopBrowseText } from "@/i18n/shop-browse";
import { PROFILE_SHOP_KINDS, profileShopPath } from "@/lib/shop-profile";
import { authEntryHref } from "@/lib/auth-next";
import { getShopExtraText } from "@/i18n/shop-extra";
import { notifyAccountChanged } from "@/lib/account-events";
import type { Locale } from "@/i18n/config";

type CatalogFilter = ShopKind | "all" | "profile";
type ShopDialogTarget = { type: "preview" | "gift"; id: string } | { type: "history" };
type ShopDialog = ShopDialogTarget & { generation: number; opener: HTMLButtonElement };
const Preview = memo(ShopPreview);
const CATALOG_FILTERS: CatalogFilter[] = ["all", "profile", ...SHOP_KINDS];
const PROFILE_KINDS = new Set<ShopKind>(PROFILE_SHOP_KINDS);
const PROFILE_ITEMS = SHOP_ITEMS.filter((item) => PROFILE_KINDS.has(item.kind));
const PROFILE_FILTERS: CatalogFilter[] = ["profile", ...PROFILE_SHOP_KINDS];
const PROFILE_ACCENTS = { avatar: "#ffd883", frame: "#83d6ff", banner: "#c5aaff", title: "#88eac3" };

function profileAccent(kind: CatalogFilter) {
  const accent = kind in PROFILE_ACCENTS ? PROFILE_ACCENTS[kind as keyof typeof PROFILE_ACCENTS] : "#ffe5ae";
  return { ["--profile-shop-accent" as string]: accent };
}

type More = "materialy" | "modely" | "kolo" | "skola" | "pro";
const MORE_TABS: { id: More; label: string }[] = [
  { id: "materialy", label: "Materiály" },
  { id: "modely", label: "Sběratelské modely" },
  { id: "kolo", label: "Kolo štěstí" },
  { id: "skola", label: "Škola" },
  { id: "pro", label: "UčímePRO" },
];

// Barvy a náklon kategorií v obchodě (stejná ruční estetika jako karty na homepage).
const TILE_ACCENTS = ["#ffc933", "#ff8a6b", "#8fd0ff", "#7ee0b0"];
const TILE_TILTS = [-2.5, 2, -1.5, 2.5];
const KIND_MODEL: Record<ShopKind, string> = { avatar: "cat-avatar", title: "cat-title", frame: "cat-frame", banner: "cat-banner", pet: "cat-pet", city: "cat-city" };
const MIN_REVIEWS_SHOWN = 5;
const MIN_PLAYERS_SHOWN = 100;

const MARQUEE = ["Body", "Voucher", "Dárek", "Kolo štěstí", "Materiály", "Sběratelské", "Avatary", "Sady"];
const TOPUP_AMOUNTS = [100, 300, 1000];

const WISHLIST_KEY = "shop-wishlist";
type Review = { average: number; count: number; mine: { stars: number; text: string | null } | null; latest: { stars: number; text: string | null; name: string }[] };
type HistoryRow = { id: string; amount: number; reason: string; createdAt: string };

function Stars({ value, size = "text-base" }: { value: number; size?: string }) {
  return (
    <span className={`${size} tracking-tight text-[var(--g-accent)]`} aria-label={`${value.toFixed(1)} z 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} aria-hidden className="inline h-[1em] w-[1em]" fill={n <= Math.round(value) ? "currentColor" : "none"} />
      ))}
    </span>
  );
}

// Hit týdne: stejná věc pro všechny, mění se každé pondělí.
function weeklyHit(): ShopItem {
  const week = Math.floor((Date.now() - 4 * 86400000) / (7 * 86400000));
  const pool = SHOP_ITEMS.filter((i) => i.tag === "popular");
  const list = pool.length ? pool : SHOP_ITEMS;
  return list[week % list.length];
}

const VOUCHER_ERRORS: Record<string, string> = {
  "unknown-code": "Tenhle kód neznáme.",
  used: "Tenhle kód už jsi uplatnil.",
  rate: "Moc pokusů, zkus to za chvíli.",
  parental: "Nákupy má zakázané rodičovská kontrola.",
  "login-required": "Nejdřív se přihlas.",
};

function scrollTo(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: prefersReducedMotion() ? "instant" : "smooth", block: "start" });
}

export function GammyShop({
  locale,
  loggedIn,
  players,
  featured,
  topUp,
  wheel,
  profileFirst = false,
}: {
  locale: Locale;
  loggedIn: boolean;
  players: number | null;
  featured: ReactNode;
  topUp: ReactNode;
  wheel: ReactNode;
  profileFirst?: boolean;
}) {
  const t = getShopText(locale);
  const x = getShopExtraText(locale);
  const pt = profileShopText;
  const firstKind: CatalogFilter = profileFirst ? "profile" : "all";
  const [snap, setSnap] = useState<Snapshot | null>(null);
  const [shopUnavailable, setShopUnavailable] = useState(false);
  const [kind, setKind] = useState<CatalogFilter>(firstKind);
  const [sort, setSort] = useState<"featured" | "lowest" | "highest">("featured");
  const [query, setQuery] = useState("");
  const [more, setMore] = useState<More>("materialy");
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null);
  const [dialog, setDialog] = useState<ShopDialog | null>(null);
  const historyOpen = dialog?.type === "history";
  const [giftEmail, setGiftEmail] = useState("");
  const [code, setCode] = useState("");
  const [shown, setShown] = useState(15);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [onlyFav, setOnlyFav] = useState(false);
  const [history, setHistory] = useState<HistoryRow[] | null>(null);
  const [review, setReview] = useState<Review | null>(null);
  const [myStars, setMyStars] = useState(0);
  const [myText, setMyText] = useState("");
  const [hit, setHit] = useState<ShopItem | null>(null);
  const [amount, setAmount] = useState(300);

  useEffect(() => {
    const id = window.setTimeout(() => {
      try {
        const raw = JSON.parse(window.localStorage.getItem(WISHLIST_KEY) ?? "[]");
        if (Array.isArray(raw) && raw.length) setWishlist(raw.filter((v): v is string => typeof v === "string"));
      } catch {}
      if (!profileFirst) setHit(weeklyHit());
    }, 0);
    return () => window.clearTimeout(id);
  }, [profileFirst]);

  function toggleWish(id: string) {
    const index = profileFirst && onlyFav ? items.findIndex((item) => item.id === id) : -1;
    setWishlist((list) => {
      const next = list.includes(id) ? list.filter((v) => v !== id) : [...list, id];
      try {
        window.localStorage.setItem(WISHLIST_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
    if (index >= 0) {
      // Removing a filtered card also removes its focused heart.
      requestAnimationFrame(() => {
        if (document.activeElement !== document.body) return;
        const remaining = document.querySelectorAll<HTMLButtonElement>("#zbozi .shop-favorite");
        const target = remaining[index] ?? remaining[index - 1] ?? document.querySelector<HTMLButtonElement>("#zbozi .shop-toggle-favorites");
        target?.focus({ preventScroll: true });
        target?.scrollIntoView({ block: "nearest" });
      });
    }
  }

  const loadReview = useCallback(async () => {
    try {
      const res = await fetch("/api/shop/hodnoceni");
      const json = await res.json().catch(() => null);
      if (res.ok && Array.isArray(json?.latest)) {
        setReview(json);
        if (json.mine) {
          setMyStars(json.mine.stars);
          setMyText(json.mine.text ?? "");
        }
      }
    } catch {}
  }, []);

  useEffect(() => {
    if (profileFirst) return;
    const id = window.setTimeout(loadReview, 0);
    return () => window.clearTimeout(id);
  }, [loadReview, profileFirst]);

  async function sendReview() {
    if (!myStars) return toast("Vyber počet hvězdiček.");
    try {
      const res = await fetch("/api/shop/hodnoceni", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ stars: myStars, text: myText }) });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) return toast(json.error === "login-required" ? "Nejdřív se přihlas." : json.error === "rate" ? "Moc pokusů, zkus to později." : "Hodnocení se nepovedlo uložit.");
      toast("Díky za hodnocení!", true);
      void loadReview();
    } catch {
      toast("Hodnocení se nepovedlo uložit.");
    }
  }

  const loadHistory = useCallback(async () => {
    try {
      const res = await fetch("/api/shop?history=1");
      const json = await res.json().catch(() => ({}));
      setHistory(res.ok && Array.isArray(json.history) ? json.history : []);
    } catch {
      setHistory([]);
    }
  }, []);

  useEffect(() => {
    if (!historyOpen) return;
    const id = window.setTimeout(() => void loadHistory(), 0);
    return () => window.clearTimeout(id);
  }, [historyOpen, loadHistory]);

  function historyLine(row: HistoryRow): string {
    const [, k, ref, who] = row.reason.split(":");
    if (k === "voucher") return `Voucher ${ref}`;
    if (k === "bundle") return x.historyBundle.replace("{name}", SHOP_BUNDLES.find((b) => b.id === ref)?.names[locale] ?? x.historyUnknown);
    const name = getShopItem(ref)?.names[locale] ?? x.historyUnknown;
    if (k === "gift") return x.historyGift.replace("{name}", name).replace("{who}", who ?? "?");
    if (k === "received") return x.historyReceived.replace("{name}", name);
    return x.historyBuy.replace("{name}", name);
  }

  const toast = useCallback((text: string, ok = false) => {
    setMsg({ text, ok });
    window.setTimeout(() => setMsg((m) => (m?.text === text ? null : m)), 3500);
  }, []);

  const load = useCallback(async () => {
    if (!loggedIn) return;
    setShopUnavailable(false);
    try {
      const res = await fetch("/api/shop");
      const json = await res.json().catch(() => null);
      if (res.ok && json?.loggedIn && Array.isArray(json.owned) && json.equipped && Number.isFinite(json.points)) {
        setSnap(json);
      } else {
        setShopUnavailable(true);
      }
    } catch {
      setShopUnavailable(true);
    }
  }, [loggedIn]);

  useEffect(() => {
    if (!loggedIn) return;
    const id = window.setTimeout(load, 0);
    return () => window.clearTimeout(id);
  }, [load, loggedIn]);

  const errorText = (c: string | undefined) =>
    (x.errors as Record<string, string>)[c ?? "generic"] ?? (t.errors as Record<string, string>)[c ?? "generic"] ?? t.errors.generic;

  async function post(payload: Record<string, unknown>, okText: string, key: string): Promise<boolean> {
    if (busy) return false;
    setBusy(key);
    try {
      const res = await fetch("/api/shop", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast(errorText(json.error));
        if (json.error === "owned") void load();
        return false;
      }
      setSnap(json);
      notifyAccountChanged();
      toast(okText, true);
      return true;
    } catch {
      toast(t.errors.generic);
      return false;
    } finally {
      setBusy(null);
    }
  }

  async function equip(item: ShopItem, remove: boolean) {
    if (busy || !snap) return;
    const field = item.kind as "avatar" | "title" | "frame" | "banner";
    setBusy(item.id);
    try {
      const res = await fetch("/api/profil", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ [field]: remove ? null : item.ref }) });
      if (!res.ok) return toast(t.errors.generic);
      const value = remove ? null : item.ref;
      setSnap({ ...snap, equipped: { ...snap.equipped, [field]: value } });
      notifyAccountChanged();
    } catch {
      toast(t.errors.generic);
    } finally {
      setBusy(null);
    }
  }

  async function redeem() {
    if (busy || !code.trim()) return;
    setBusy("voucher");
    try {
      const res = await fetch("/api/shop/voucher", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code }) });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) return toast(VOUCHER_ERRORS[json.error] ?? "Uplatnění se nepovedlo.");
      setCode("");
      toast(`${json.label}: +${json.added} bodů`, true);
      setSnap((s) => (s ? { ...s, points: json.points } : s));
      notifyAccountChanged();
    } catch {
      toast("Uplatnění se nepovedlo.");
    } finally {
      setBusy(null);
    }
  }

  const day = snap?.day ?? dayKey();
  const owned = useMemo(() => new Set(snap?.owned ?? []), [snap?.owned]);
  const points = snap?.points ?? 0;
  // Only three prices change daily. Reuse the canonical discounts across
  // every sort comparison, card and modal instead of redrawing deals per item.
  const { deals, dealItems, itemPrice } = useMemo(() => {
    const deals = new Set(dailyDealIds(day));
    const dealItems = [...deals].map((id) => getShopItem(id)).filter((i): i is ShopItem => !!i);
    const discounts = new Map(dealItems.map((item) => [item.id, salePrice(item, day)]));
    return { deals, dealItems, itemPrice: (item: ShopItem) => discounts.get(item.id) ?? item.price };
  }, [day]);
  const favorites = useMemo(() => new Set(wishlist), [wishlist]);
  const favoriteCount = useMemo(() => profileFirst
    ? PROFILE_ITEMS.filter((item) => favorites.has(item.id)).length
    : wishlist.length, [profileFirst, favorites, wishlist.length]);
  const favoriteFilter = onlyFav ? favorites : null;
  const q = query.trim().toLowerCase();
  const browsing = profileFirst && kind === "profile" && !q && !onlyFav && sort === "featured";
  const shelves = useMemo(() => {
    if (!profileFirst) return [];
    const rank = (item: ShopItem) => deals.has(item.id) ? 0 : item.tag === "popular" ? 1 : 2;
    return PROFILE_SHOP_KINDS.map((kind) => ({
      kind,
      items: PROFILE_ITEMS.filter((item) => item.kind === kind).sort((a, b) => rank(a) - rank(b)),
    }));
  }, [profileFirst, deals]);
  const items = useMemo(() => {
    // “See all” keeps the same first items as the shelf it expands.
    const catalog = profileFirst ? shelves.flatMap((shelf) => shelf.items) : kind === "profile" ? PROFILE_ITEMS : SHOP_ITEMS;
    const result = catalog.filter((item) =>
      (kind === "all" || kind === "profile" || item.kind === kind) &&
      (!favoriteFilter || favoriteFilter.has(item.id)) &&
      (!q || item.names[locale].toLowerCase().includes(q))
    );
    if (sort === "lowest") result.sort((a, b) => itemPrice(a) - itemPrice(b));
    if (sort === "highest") result.sort((a, b) => itemPrice(b) - itemPrice(a));
    return result;
  }, [profileFirst, shelves, kind, favoriteFilter, q, locale, sort, itemPrice]);
  const previewItem = dialog?.type === "preview" ? getShopItem(dialog.id) : undefined;
  const giftItem = dialog?.type === "gift" ? getShopItem(dialog.id) : undefined;
  function showDialog(target: ShopDialogTarget, opener: HTMLButtonElement) {
    // A native dialog can finish its exit transition after another open.
    // Key each opening so that the previous teardown cannot close the next one.
    setDialog((current) => ({ ...target, opener, generation: (current?.generation ?? 0) + 1 }));
  }
  function closeDialog() {
    setDialog((current) => current === dialog ? null : current);
    if (!dialog) return;
    const { opener } = dialog;
    // During a gift submit the opener was disabled, so native close can leave
    // focus on the body. Wait for the settled buttons without stealing focus.
    requestAnimationFrame(() => {
      if (document.activeElement !== document.body || document.querySelector("dialog:modal") || !opener.isConnected) return;
      if (!opener.disabled) opener.focus({ preventScroll: true });
      else if (profileFirst) opener.closest("article")?.focus({ preventScroll: true });
    });
  }
  const loginHref = profileFirst
    ? authEntryHref(locale, "prihlaseni", { next: profileShopPath(locale) })
    : `/${locale}/prihlaseni`;

  const card = (item: ShopItem) => {
    const have = owned.has(item.id);
    const price = itemPrice(item);
    const sale = deals.has(item.id);
    const missing = price - points;
    const equippable = PROFILE_KINDS.has(item.kind);
    const on = snap?.equipped[item.kind as keyof Snapshot["equipped"]] === item.ref;
    const removable = item.kind === "frame" || item.kind === "banner";
    const favorite = favorites.has(item.id);
    const name = item.names[locale];
    const priceText = shopBrowseText.points[locale].replace("{n}", String(price));
    const Heading = browsing ? "h4" : "h3";
    const tag = (sale || item.tag) && (
      <span className="shop-item-tag rounded-full accent-fill px-2 py-0.5 text-xs font-bold">
        {sale ? `-${Math.round(DEAL_DISCOUNT * 100)} %` : item.tag === "new" ? t.tagNew : t.tagPopular}
      </span>
    );
    const favoriteButton = (
      <button
        type="button"
        onClick={() => toggleWish(item.id)}
        aria-pressed={favorite}
        aria-label={`${favorite ? x.unfav : x.fav}: ${name}`}
        className="shop-favorite flex items-center justify-center rounded-lg border border-[var(--g-line)] bg-[var(--g-bg)] text-[var(--g-accent)]"
      >
        <Heart aria-hidden className="h-4 w-4" fill={favorite ? "currentColor" : "none"} />
      </button>
    );
    return (
      <article
        key={item.id}
        data-item-kind={item.kind}
        aria-labelledby={`shop-name-${item.id}`}
        tabIndex={profileFirst ? -1 : undefined}
        style={profileFirst ? profileAccent(item.kind) : undefined}
        className="gammy-panel shop-item flex min-w-0 flex-col gap-2 p-2.5 sm:p-3"
      >
        <div className="shop-item-preview">
          <Preview item={item} locale={locale} avatar={item.kind === "frame" ? snap?.equipped.avatar ?? null : null} heightClass="min-h-24 py-1" />
        </div>
        {profileFirst ? (
          <>
            <div className="shop-item-meta">
              <div>
                <Heading id={`shop-name-${item.id}`} className="shop-item-name">{name}</Heading>
                {!browsing && kind === "profile" && <span className="shop-item-kind">{t.tabs[item.kind]}</span>}
              </div>
              {favoriteButton}
            </div>
            <div className="shop-item-info">
              <span className="shop-item-price">
                {!have && sale && <s>{item.price}</s>} {have ? t.owned : priceText}
              </span>
              {!have && tag}
            </div>
          </>
        ) : (
          <>
            <div>
              <h3 id={`shop-name-${item.id}`} className="text-sm font-bold leading-tight">{name}</h3>
              <p className="text-xs text-[var(--muted)]">{t.tabs[item.kind]}</p>
            </div>
            {tag}
          </>
        )}
        <div className="shop-item-footer mt-auto flex flex-col gap-2">
          {have ? (
            equippable ? (
              <button
                type="button"
                disabled={busy !== null || (profileFirst && on && !removable)}
                onClick={() => equip(item, on && removable)}
                aria-describedby={`shop-name-${item.id}`}
                className="shop-item-equip rounded-full border border-[var(--g-accent)] px-3 py-2 text-sm font-bold text-[var(--g-accent)] disabled:opacity-50"
              >
                {on ? (removable ? t.unequip : <><Check aria-hidden className="inline h-4 w-4" /> {t.equipped}</>) : t.equip}
              </button>
            ) : (
              <p className="text-center text-sm font-semibold text-[var(--g-accent)]"><Check aria-hidden className="inline h-4 w-4" /> {t.owned}</p>
            )
          ) : loggedIn ? (
            <button
              type="button"
              disabled={!snap || busy !== null || missing > 0}
              onClick={() => post({ action: "buy", id: item.id }, t.bought.replace("{name}", name), item.id)}
              aria-label={snap && missing > 0 ? undefined : `${t.buy}: ${name}, ${priceText}`}
              className="shop-item-buy rounded-full accent-fill px-3 py-2 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-45"
            >
              {snap && missing > 0 ? t.needPoints.replace("{n}", String(missing)) : profileFirst ? t.buy : <>{sale && <s className="opacity-60">{item.price}</s>} {price} · {t.buy}</>}
            </button>
          ) : (
            <Link href={loginHref} prefetch={false} aria-label={`${t.buy}: ${name}, ${priceText}, ${t.login}`} className="shop-item-buy rounded-full accent-fill px-3 py-2 text-center text-sm font-bold">
              {profileFirst ? t.buy : `${price} · ${t.buy}`}
            </Link>
          )}
          <div className="shop-item-actions flex flex-wrap items-center justify-between gap-x-1 text-xs font-semibold text-[var(--muted)]">
            {!profileFirst && favoriteButton}
            <button type="button" onClick={(event) => showDialog({ type: "preview", id: item.id }, event.currentTarget)} aria-label={`${x.preview}: ${name}`} className="shop-preview-label hover:text-[var(--g-accent)]">
              {!profileFirst && <Eye aria-hidden className="mr-1 inline h-3.5 w-3.5" />}{x.preview}
            </button>
            {loggedIn && !have && (
              <button
                type="button"
                disabled={profileFirst && (!snap || busy !== null || missing > 0)}
                onClick={(event) => {
                  setMsg(null);
                  setGiftEmail("");
                  showDialog({ type: "gift", id: item.id }, event.currentTarget);
                }}
                aria-label={`${x.gift}: ${name}`}
                className="shop-gift hover:text-[var(--g-accent)]"
              >
                {x.gift}
              </button>
            )}
          </div>
        </div>
      </article>
    );
  };

  // Tlačítko koupit pro kartu nahoře a pro Hit týdne (stejná logika jako u karty ve zboží).
  const quickBuy = (item: ShopItem) => {
    if (owned.has(item.id)) {
      return <p className="text-center text-sm font-semibold text-[var(--g-accent)]"><Check aria-hidden className="inline h-4 w-4" /> {t.owned}</p>;
    }
    const price = itemPrice(item);
    if (!loggedIn) {
      return (
        <Link href={loginHref} className="block accent-fill px-2.5 py-2 text-center text-xs font-bold">
          {price} · {t.buy}
        </Link>
      );
    }
    const missing = price - points;
    const sale = deals.has(item.id);
    return (
      <button
        type="button"
        disabled={!snap || busy !== null || missing > 0}
        onClick={() => post({ action: "buy", id: item.id }, t.bought.replace("{name}", item.names[locale]), item.id)}
        className="w-full accent-fill px-2.5 py-2 text-xs font-bold disabled:cursor-not-allowed disabled:opacity-45"
      >
        {snap && missing > 0 ? t.needPoints.replace("{n}", String(missing)) : <>{sale && <s className="opacity-60">{item.price}</s>} {price} · {t.buy}</>}
      </button>
    );
  };

  const dealCard = (item: ShopItem) => (
    <article key={item.id} className="gammy-panel shop-item flex min-w-0 flex-col gap-2 p-3">
      <span className="self-start rounded-full accent-fill px-2 py-0.5 text-xs font-bold">
        -{Math.round(DEAL_DISCOUNT * 100)} %
      </span>
      <div className="flex min-h-16 items-center justify-center">
        <ShopModel id={KIND_MODEL[item.kind]} size={64} />
      </div>
      <div>
        <p className="text-xs text-[var(--muted)]">Tip dne · {t.tabs[item.kind]}</p>
        <h3 className="text-sm font-bold leading-tight">{item.names[locale]}</h3>
      </div>
      <div className="mt-auto">{quickBuy(item)}</div>
    </article>
  );

  const tiles = [
    { label: "Mince", sub: "dobít body", icon: Coins, accent: "#b3a5ff", onPick: () => scrollTo("body") },
    { label: "Materiály", sub: "suroviny", icon: Package, accent: "#ffd36b", onPick: () => { setMore("materialy"); scrollTo("dalsi"); } },
    { label: "Modely", sub: "sběratelské", icon: Shapes, accent: "#7ee0b0", onPick: () => { setMore("modely"); scrollTo("dalsi"); } },
    { label: "Kolo štěstí", sub: "zatoč", icon: CircleDot, accent: "#8fd0ff", onPick: () => { setMore("kolo"); scrollTo("dalsi"); } },
  ];

  const heading = "text-2xl font-bold sm:text-3xl";
  const headingFont = { fontFamily: "var(--font-heading)" };

  function pickKind(next: CatalogFilter) {
    setKind(next);
    setShown(15);
  }

  function openShelf(next: CatalogFilter) {
    pickKind(next);
    document.querySelector<HTMLButtonElement>(`#zbozi [data-shop-filter="${next}"]`)?.focus({ preventScroll: true });
    scrollTo("zbozi");
  }

  function clearFilters() {
    setQuery("");
    setOnlyFav(false);
    setSort("featured");
    openShelf(firstKind);
  }

  function showMore() {
    setShown((n) => n + 15);
    if (!profileFirst) return;
    // Keep keyboard navigation at the newly revealed products, not past them.
    requestAnimationFrame(() => {
      const firstNew = document.querySelectorAll<HTMLElement>("#zbozi .shop-product-grid article")[shown];
      firstNew?.focus({ preventScroll: true });
      firstNew?.scrollIntoView({ block: "nearest" });
    });
  }

  const favoritesLabel = `${pt.favorites[locale]} (${favoriteCount})`;
  const accountFilters = (
    <>
      <button
        type="button"
        aria-pressed={onlyFav}
        aria-label={favoritesLabel}
        title={profileFirst ? favoritesLabel : undefined}
        onClick={() => { setOnlyFav((v) => !v); setShown(15); }}
        className={`shop-toggle-favorites rounded-full px-4 py-1.5 text-sm font-bold ${onlyFav ? "accent-fill" : "border border-[var(--g-line)] text-[var(--muted)]"}`}
      >
        <Heart aria-hidden size={20} className={profileFirst ? undefined : "mr-1 inline h-3.5 w-3.5"} fill={onlyFav || !profileFirst ? "currentColor" : "none"} />
        <span className="shop-tool-name">{favoritesLabel}</span>
      </button>
      {loggedIn && (
        <button
          type="button"
          aria-label={pt.history[locale]}
          title={profileFirst ? pt.history[locale] : undefined}
          onClick={(event) => showDialog({ type: "history" }, event.currentTarget)}
          className="shop-history rounded-full border border-[var(--g-line)] px-4 py-1.5 text-sm font-bold text-[var(--muted)] hover:text-[var(--g-accent)]"
        >
          <Receipt aria-hidden size={20} className={profileFirst ? undefined : "mr-1 inline h-3.5 w-3.5"} />
          <span className="shop-tool-name">{pt.history[locale]}</span>
        </button>
      )}
    </>
  );

  const catalog = (
    <section id="zbozi" tabIndex={-1} aria-labelledby="shop-product-title" className={profileFirst ? "shop-profile-catalog" : undefined}>
      <div className="shop-catalog-head mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 id="shop-product-title" className={heading} style={headingFont}>{pt.catalog[locale]}</h2>
        <input
          type="search"
          value={query}
          onChange={(e) => { setQuery(e.target.value); setShown(15); }}
          placeholder={pt.search[locale]}
          aria-label={pt.search[locale]}
          className="min-h-11 w-full rounded-lg border border-[var(--g-line)] bg-[var(--g-bg)] px-4 py-2 text-sm sm:w-56"
        />
        {profileFirst && (
          <>
            <select
              value={sort}
              aria-label={shopBrowseText.sort[locale]}
              onChange={(event) => {
                setSort(event.target.value as typeof sort);
                setShown(15);
              }}
            >
              <option value="featured">{shopBrowseText.featured[locale]}</option>
              <option value="lowest" aria-label={shopBrowseText.lowest[locale]}>{shopBrowseText.price[locale]} ↑</option>
              <option value="highest" aria-label={shopBrowseText.highest[locale]}>{shopBrowseText.price[locale]} ↓</option>
            </select>
            <span className="shop-tool-group">{accountFilters}</span>
          </>
        )}
      </div>
      <div role="group" aria-labelledby="shop-product-title" className={`shop-filter-bar mb-5${profileFirst ? " profile-shop-categories" : ""}`}>
        {(profileFirst ? PROFILE_FILTERS : CATALOG_FILTERS).map((k) => (
          <button
            key={k}
            type="button"
            data-shop-filter={k}
            aria-pressed={kind === k}
            onClick={() => pickKind(k)}
            style={profileFirst ? profileAccent(k) : undefined}
            className={profileFirst ? "profile-shop-category" : `rounded-full px-4 py-1.5 text-sm font-bold ${kind === k ? "accent-fill" : "border border-[var(--g-line)] text-[var(--muted)] hover:text-[var(--g-accent)]"}`}
          >
            {k === "all" ? t.tabAll : k === "profile" ? (profileFirst ? t.tabAll : pt.title[locale]) : t.tabs[k]}
          </button>
        ))}
        {!profileFirst && accountFilters}
      </div>
      {browsing ? (
        shelves.map((shelf) => (
          <section key={shelf.kind} data-shop-shelf={shelf.kind} aria-labelledby={`shelf-${shelf.kind}`} className="shop-shelf" style={profileAccent(shelf.kind)}>
            <header className="shop-shelf-head">
              <h3 id={`shelf-${shelf.kind}`}>{t.tabs[shelf.kind]}</h3>
              <button
                type="button"
                className="shop-shelf-all"
                onClick={() => openShelf(shelf.kind)}
                aria-describedby={`shelf-${shelf.kind}`}
              >
                <span>{shopBrowseText.seeAll[locale]} ({shelf.items.length})</span>
                <ArrowRight aria-hidden size={18} />
              </button>
            </header>
            <div className="shop-product-grid">{shelf.items.slice(0, 4).map(card)}</div>
          </section>
        ))
      ) : (
        <>
          {(profileFirst || items.length === 0) && (
            <div className="shop-results gammy-panel flex flex-wrap items-center justify-between gap-3 p-4 text-[var(--muted)]">
              <span role="status">{items.length ? `${shopBrowseText.results[locale]}: ${Math.min(items.length, shown)} / ${items.length}` : pt.empty[locale]}</span>
              <button type="button" onClick={clearFilters} className="shop-reset min-h-11 rounded-full border border-[var(--g-line)] px-4 py-2 font-semibold">
                {pt.reset[locale]}
              </button>
            </div>
          )}
          {items.length > 0 && <div className="shop-product-grid">{items.slice(0, shown).map(card)}</div>}
          {items.length > shown && (
            <div className="mt-6 text-center">
              <button type="button" onClick={showMore} className="shop-show-more min-h-11 rounded-full accent-fill px-6 py-2 text-sm font-bold">
                {pt.more[locale]} ({items.length - shown})
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );

  const profileShop = profileFirst && (
    <>
      <section aria-labelledby="profile-shop-title" className="profile-shop-intro">
        <header className="profile-shop-sign">
          <div>
            <h1 id="profile-shop-title" className="type-h2">{pt.shop[locale]}</h1>
            <p>{pt.intro[locale]}</p>
          </div>
          <div className="profile-shop-tools">
            {loggedIn ? (
              <>
                <span className="profile-shop-balance" role="status">
                  {snap ? `${t.yourPoints}: ${new Intl.NumberFormat(locale).format(snap.points)}` : shopUnavailable ? t.unavailable : t.loading}
                </span>
                {!snap && shopUnavailable && (
                  <button type="button" className="profile-shop-sign-in" onClick={() => void load()}>{shopBrowseText.retry[locale]}</button>
                )}
              </>
            ) : (
              <Link href={loginHref} prefetch={false} className="profile-shop-sign-in">{t.login}</Link>
            )}
            <Link href={`/${locale}/obchod`} prefetch={false} className="profile-shop-all">{pt.rest[locale]}</Link>
          </div>
        </header>
      </section>
      {catalog}
    </>
  );

  const fullShop = !profileFirst && (
    <>
      {/* Hlavní rozložení: velká karta vlevo, slevy, dlaždice a kategorie vpravo */}
      <section>
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="mb-2 inline-flex items-center gap-2 rounded-full border border-[var(--g-line)] px-3 py-1 text-xs text-[var(--muted)]">
              <span className="h-2 w-2 rounded-full bg-[var(--g-accent)]" /> Uč se. Sbírej body. Užívej si.
            </p>
            <h1 className="text-3xl font-bold leading-tight sm:text-4xl" style={headingFont}>
              Obchod s <span className="text-[var(--g-accent)]">body</span>
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-sm">
            {/* Hodnocení a počet hráčů se ukazují, až mají vypovídající hodnotu. */}
            {(review?.count ?? 0) >= MIN_REVIEWS_SHOWN && (
            <button type="button" onClick={() => scrollTo("hodnoceni")} className="flex items-center gap-2" aria-label="Hodnocení obchodu">
              <span className="text-2xl font-bold">{review && review.count ? review.average.toFixed(1).replace(".", ",") : "–"}</span>
              <span className="flex flex-col items-start leading-tight">
                <Stars value={review?.average ?? 0} size="text-sm" />
                <span className="text-xs text-[var(--faint)]">{review?.count ?? 0} hodnocení</span>
              </span>
            </button>
            )}
            {players !== null && players >= MIN_PLAYERS_SHOWN && <span className="text-[var(--muted)]">{players.toLocaleString("cs-CZ")} hráčů</span>}
            <span className="text-[var(--muted)]">
              <b className="text-[var(--foreground)]">{SHOP_ITEMS.length}</b> věcí v nabídce
            </span>
            {loggedIn ? (
              <span className="rounded-full bg-[var(--g-panel-2)] px-3 py-1 font-bold text-[var(--g-accent)]">Tvoje body: {points}</span>
            ) : (
              <Link href={loginHref} className="login-prompt-action">
                Přihlásit se
              </Link>
            )}
          </div>
        </div>

        <div className="grid gap-3 sm:gap-4 lg:grid-cols-[minmax(14rem,1fr)_minmax(0,2.7fr)]">
          <div className="min-w-0">{featured}</div>

          <div className="flex min-w-0 flex-col gap-3 sm:gap-4">
            <div className="shop-deal-grid">{dealItems.map(dealCard)}</div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
              {tiles.map((tile) => (
                <button
                  key={tile.label}
                  type="button"
                  onClick={tile.onPick}
                  className="shop-quick-link flex flex-col items-start gap-1.5 p-2.5 text-left sm:p-3"
                  style={{ ["--shop-tile-accent" as string]: tile.accent }}
                >
                  <tile.icon aria-hidden className="h-7 w-7" />
                  <span className="text-base font-bold leading-tight">{tile.label}</span>
                  <span className="text-xs opacity-80">{tile.sub}</span>
                </button>
              ))}
            </div>

            <div className="shop-kind-grid">
              {SHOP_KINDS.map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => { setKind(k); setShown(15); scrollTo("zbozi"); }}
                  className="shop-kind-button flex min-w-0 flex-col items-center gap-1 p-2 text-xs font-semibold text-[var(--muted)]"
                >
                  <ShopModel id={KIND_MODEL[k]} size={44} />
                  {t.tabs[k]}
                </button>
              ))}
            </div>
          </div>

          <article className="gammy-panel flex min-w-0 flex-col gap-3 p-3 sm:p-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-lg font-bold" style={headingFont}>Hit týdne</h3>
              <button
                type="button"
                onClick={() => { setKind("all"); scrollTo("zbozi"); }}
                className="rounded-full border border-[var(--g-line)] px-3 py-1 text-xs font-bold text-[var(--muted)] hover:text-[var(--g-accent)]"
              >
                Vše
              </button>
            </div>
            {hit && (
              <>
                <div className="flex items-center gap-3">
                  <ShopModel id={KIND_MODEL[hit.kind]} size={72} />
                  <div className="min-w-0">
                    <p className="wrap-anywhere font-bold">{hit.names[locale]}</p>
                    <p className="text-xs text-[var(--muted)]">{t.tabs[hit.kind]}</p>
                  </div>
                </div>
                <div className="mt-auto">{quickBuy(hit)}</div>
              </>
            )}
          </article>

          <section aria-labelledby="dobit-body" className="gammy-panel flex min-w-0 flex-col gap-3 p-3 sm:p-4">
            <div>
              <h3 id="dobit-body" className="text-lg font-bold" style={headingFont}>{PAYMENTS_ENABLED ? "Dobít body" : "Promo kód"}</h3>
              <p className="text-sm text-[var(--muted)]">{PAYMENTS_ENABLED ? "Vyber balíček a případně zadej promo kód." : "Body získáš učením. Máš promo kód? Zadej ho tady."}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {PAYMENTS_ENABLED && (
              <div className="flex flex-wrap gap-2">
                {TOPUP_AMOUNTS.map((n) => (
                  <button
                    key={n}
                    type="button"
                    aria-pressed={amount === n}
                    onClick={() => setAmount(n)}
                    className={`rounded-full px-4 py-2 text-sm font-bold transition-colors ${
                      amount === n
                        ? "accent-fill"
                        : "border border-[var(--g-line)] text-[var(--muted)] hover:text-[var(--foreground)]"
                    }`}
                  >
                    {n} b.
                  </button>
                ))}
              </div>
              )}
              <input
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Promo kód"
                maxLength={32}
                aria-label="Promo kód"
                className="min-h-11 min-w-0 flex-[1_1_10rem] rounded-lg border border-[var(--g-line)] bg-[var(--g-bg)] px-3 py-2 text-sm uppercase outline-none focus:border-[var(--g-accent)]"
              />
              <button
                type="button"
                disabled={busy !== null}
                onClick={() => {
                  if (!loggedIn) return toast("Nejdřív se přihlas.");
                  void redeem();
                }}
                className="min-h-11 rounded-lg border border-[var(--g-accent)] px-4 py-2 text-sm font-bold text-[var(--g-accent)] disabled:opacity-50"
              >
                Uplatnit
              </button>
              {PAYMENTS_ENABLED && (
                <button
                  type="button"
                  onClick={() => toast("Platby zatím nejsou spuštěné, brzy.")}
                  className="rounded-full accent-fill px-6 py-2 text-sm font-bold"
                >
                  Zaplatit
                </button>
              )}
            </div>
          </section>
        </div>
      </section>

      <div className="shop-ribbon" aria-hidden="true">
        {MARQUEE.map((word) => (
          <span key={word}>{word} <Asterisk className="h-4 w-4" /></span>
        ))}
      </div>

      {/* Oblíbené kategorie */}
      <section>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className={heading} style={headingFont}>Oblíbené kategorie</h2>
          <button type="button" onClick={() => { setKind("all"); scrollTo("zbozi"); }} className="rounded-full accent-fill px-4 py-1.5 text-xs font-bold">
            Zobrazit vše
          </button>
        </div>
        <div className="shop-category-grid">
          {[
            ...SHOP_KINDS.map((k) => ({
              key: k,
              icon: KIND_MODEL[k],
              label: t.tabs[k],
              sub: `${SHOP_ITEMS.filter((i) => i.kind === k).length} věcí`,
              onPick: () => { setKind(k); setShown(15); scrollTo("zbozi"); },
            })),
            ...MORE_TABS.slice(0, 2).map((m) => ({
              key: m.id,
              icon: m.id === "materialy" ? "cat-materials" : "cat-limited",
              label: m.label,
              sub: "za body",
              onPick: () => { setMore(m.id); scrollTo("dalsi"); },
            })),
          ].map((c, i) => (
            <div key={c.key} className="pcard-slot" style={{ ["--ac" as string]: TILE_ACCENTS[i % TILE_ACCENTS.length], ["--r" as string]: `${TILE_TILTS[i % TILE_TILTS.length]}deg` }}>
              <button type="button" onClick={c.onPick} className="pcard pcard-shop pcard-mini w-full">
                <span className="pcard-in">
                  <span className="pcard-num" aria-hidden>{String(i + 1).padStart(2, "0")}</span>
                  <span className="pcard-iconwrap pcard-mini-well">
                    <PcardRing />
                    <ShopModel id={c.icon} size={52} className="pcard-shop-img" />
                  </span>
                  <span className="pcard-title">{c.label}</span>
                  <span className="pcard-text">{c.sub}</span>
                  <span className="pcard-go" aria-hidden>→</span>
                </span>
                <PcardTape />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Dobíjení bodů a vouchery */}
      <section id="body">
        <h2 className={`${heading} mb-1`} style={headingFont}>{PAYMENTS_ENABLED ? "Dobij si body" : "Jak získat body"}</h2>
        <p className="mb-5 text-sm text-[var(--muted)]">{PAYMENTS_ENABLED ? "Balíčky bodů a vouchery. Body získáš i učením, zdarma." : "Body se získávají učením, kolem štěstí a vouchery. Za skutečné peníze se body koupit nedají."}</p>
        {topUp}
        <div className="gammy-panel grid grid-cols-1 gap-4 p-3 sm:p-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
          <div>
            <h3 className="text-lg font-bold" style={headingFont}>Máš voucher?</h3>
            <p className="mt-1 text-sm text-[var(--muted)]">Zadej kód a body se ti hned připíšou. Každý kód jde použít jednou.</p>
            <form
              className="mt-4 flex flex-wrap gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                if (!loggedIn) return toast("Nejdřív se přihlas.");
                void redeem();
              }}
            >
              <input
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Např. UMIME50"
                maxLength={32}
                aria-label="Kód voucheru"
                className="min-w-0 basis-full rounded-full border border-[var(--g-line)] bg-[var(--g-bg)] px-4 py-2 text-sm uppercase outline-none focus:border-[var(--g-accent)] sm:flex-1"
              />
              <button type="submit" disabled={busy !== null} className="rounded-full accent-fill px-5 py-2 text-sm font-bold disabled:opacity-50">
                Uplatnit
              </button>
            </form>
          </div>
          <div>
            <h3 className="text-lg font-bold" style={headingFont}>Dárek pro kamaráda</h3>
            <p className="mt-1 text-sm text-[var(--muted)]">
              U každé věci níže najdeš tlačítko „{x.gift}“. Zadáš e-mail kamaráda, který u nás má účet, a věc se mu odemkne.
            </p>
            <p className="mt-3 text-xs text-[var(--faint)]">Dostupné vouchery: {VOUCHERS.length} (kódy najdeš u nás na akcích a ve zprávách).</p>
          </div>
        </div>
      </section>

      {/* Proč u nás */}
      <section id="proc">
        <div className="gammy-panel grid items-center gap-4 p-4 md:grid-cols-[auto_minmax(0,1fr)]">
          <div className="hidden size-28 items-center justify-center rounded-xl bg-[var(--g-panel-2)] md:flex">
            <ShopModel id="shop-bag" size={100} />
          </div>
          <div>
            <h2 className={heading} style={headingFont}>Proč nakupovat v Umíme?</h2>
            <p className="mt-2 max-w-xl text-sm text-[var(--muted)]">Žádné skutečné peníze nejsou potřeba. Čím víc se učíš, tím víc si můžeš dovolit.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {["Body za učení", "Tipy dne", "Dárky kamarádům", "Rodičovská kontrola", "Sběratelské edice"].map((f) => (
                <span key={f} className="rounded-full border border-[var(--g-line)] bg-[var(--g-bg)] px-4 py-2 text-xs font-bold">
                  <Check aria-hidden className="mr-1 inline h-3.5 w-3.5 text-[var(--g-accent)]" /> {f}
                </span>
              ))}
            </div>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link href={`/${locale}/kurzy`} className="rounded-full accent-fill px-5 py-2 text-xs font-bold">Vydělat body <ArrowUpRight aria-hidden className="inline h-3.5 w-3.5" /></Link>
              <Link href={`/${locale}/trziste`} className="rounded-full border border-[var(--g-accent)] px-5 py-2 text-xs font-bold text-[var(--g-accent)]">Tržiště hráčů</Link>
            </div>
          </div>
        </div>
      </section>

      {(hit || dealItems.length > 0) && (
        <section aria-label="Tipy na zboží" className="shop-spotlights grid gap-3">
          {hit && (
            <div className="gammy-panel flex flex-col gap-2 p-3">
              <p className="text-xs font-extrabold uppercase tracking-wide text-[var(--g-accent)]"><Flame aria-hidden className="mr-1 inline h-4 w-4" />Hit týdne</p>
              <Preview item={hit} locale={locale} avatar={snap?.equipped.avatar ?? null} />
              <p className="text-sm font-bold">{hit.names[locale]}</p>
              <button type="button" onClick={(event) => showDialog({ type: "preview", id: hit.id }, event.currentTarget)} className="rounded-full accent-fill px-3 py-1.5 text-xs font-bold">
                {itemPrice(hit)} · {x.preview}
              </button>
            </div>
          )}
          {dealItems.length > 0 && (
            <div className="gammy-panel p-3">
              <p className="mb-2 text-xs font-extrabold uppercase tracking-wide text-[var(--g-accent)]"><Zap aria-hidden className="mr-1 inline h-4 w-4" />Tipy dne −{Math.round(DEAL_DISCOUNT * 100)} %</p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {dealItems.map((i) => (
                  <button key={i.id} type="button" onClick={(event) => showDialog({ type: "preview", id: i.id }, event.currentTarget)} className="rounded-xl border border-[var(--g-line)] p-2 text-left text-xs hover:border-[var(--g-accent)]">
                    <span className="block font-bold leading-tight">{i.names[locale]}</span>
                    <span className="text-[var(--muted)]"><s>{i.price}</s> <b className="text-[var(--g-accent)]">{itemPrice(i)}</b></span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {catalog}

      {/* Další: materiály, limitky, kolo, PRO */}
      <section id="dalsi">
        <h2 id="shop-more-title" className={`${heading} mb-4`} style={headingFont}>Další nabídka</h2>
        <div role="group" aria-labelledby="shop-more-title" className="shop-filter-bar mb-5">
          {MORE_TABS.map((m) => (
            <button
              key={m.id}
              type="button"
              aria-pressed={more === m.id}
              onClick={() => setMore(m.id)}
              className={`rounded-full px-4 py-1.5 text-xs font-bold ${more === m.id ? "accent-fill" : "border border-[var(--g-line)] text-[var(--muted)] hover:text-[var(--g-accent)]"}`}
            >
              {m.label}
            </button>
          ))}
        </div>
        {more === "materialy" && <MaterialShop locale={locale} loggedIn={loggedIn} />}
        {more === "modely" && <LimitedShop locale={locale} loggedIn={loggedIn} />}
        {more === "kolo" && wheel}
        {more === "skola" && <SchoolShopCards locale={locale} />}
        {more === "pro" && <ProCard />}
      </section>

      <section id="hodnoceni">
        <h2 className={`${heading} mb-4`} style={headingFont}>Hodnocení obchodu</h2>
        <div className="grid gap-5 md:grid-cols-2">
          <div className="gammy-panel p-5">
            <div className="flex items-center gap-3">
              <span className="text-4xl font-bold">{review && review.count ? review.average.toFixed(1).replace(".", ",") : "–"}</span>
              <div>
                <Stars value={review?.average ?? 0} size="text-xl" />
                <p className="text-xs text-[var(--faint)]">{review?.count ?? 0} hodnocení</p>
              </div>
            </div>
            {loggedIn ? (
              <form
                className="mt-4 flex flex-col gap-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  void sendReview();
                }}
              >
                <p className="text-sm font-semibold">{review?.mine ? "Tvoje hodnocení (můžeš ho změnit)" : "Ohodnoť obchod"}</p>
                <div role="radiogroup" aria-label="Počet hvězdiček" className="flex flex-wrap gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button key={n} type="button" role="radio" aria-checked={myStars === n} aria-label={`${n} z 5`} onClick={() => setMyStars(n)} className="grid size-11 place-items-center rounded-lg border border-transparent text-[var(--g-accent)] hover:border-[var(--g-line)]">
                      <Star aria-hidden className="h-8 w-8" fill={n <= myStars ? "currentColor" : "none"} />
                    </button>
                  ))}
                </div>
                <textarea
                  value={myText}
                  onChange={(e) => setMyText(e.target.value)}
                  maxLength={280}
                  rows={3}
                  placeholder="Napiš, co se ti líbí nebo co chybí (nepovinné)"
                  aria-label="Text hodnocení"
                  className="rounded-2xl border border-[var(--g-line)] bg-[var(--g-bg)] px-4 py-2 text-sm outline-none focus:border-[var(--g-accent)]"
                />
                <button type="submit" className="self-start rounded-full accent-fill px-6 py-2 text-sm font-bold">Odeslat hodnocení</button>
              </form>
            ) : (
              <p className="mt-4 text-sm text-[var(--muted)]">
                Hodnotit můžeš po přihlášení. <Link href={loginHref}>Přihlásit se</Link>
              </p>
            )}
          </div>
          <div className="gammy-panel p-5">
            <h3 className="mb-3 text-sm font-bold">Co říkají hráči</h3>
            {review && review.latest.length > 0 ? (
              <ul className="flex flex-col gap-3">
                {review.latest.map((r, i) => (
                  <li key={i} className="border-b border-[var(--g-line)] pb-3 last:border-0">
                    <Stars value={r.stars} size="text-sm" /> <span className="text-xs font-bold">{r.name}</span>
                    <p className="text-sm text-[var(--muted)]">{r.text}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-[var(--muted)]">Zatím tu nejsou žádné texty. Buď první!</p>
            )}
          </div>
        </div>
      </section>
    </>
  );

  return (
    <div className="gammy overflow-hidden">
      {profileShop}
      {fullShop}
      {msg && !giftItem && (
        <div role="status" className={`fixed inset-x-3 bottom-5 z-50 mx-auto w-fit rounded-xl px-4 py-2 text-center text-sm font-bold shadow-lg ${msg.ok ? "accent-fill" : "bg-[#3a1212] text-[#ffb4b4]"}`}>
          {msg.text}
        </div>
      )}

      {previewItem && (
        <Modal key={dialog?.generation} title={previewItem.names[locale]} onClose={closeDialog} closeLabel={x.close}>
          <div className="shop-item-preview py-2">
            <Preview item={previewItem} locale={locale} avatar={snap?.equipped.avatar ?? null} />
          </div>
          <p className="mt-3 text-xs text-[var(--muted)]">{t.tabs[previewItem.kind]} · {shopBrowseText.points[locale].replace("{n}", String(itemPrice(previewItem)))}</p>
          {x.previewHint && <p className="mt-1 text-xs text-[var(--faint)]">{x.previewHint}</p>}
        </Modal>
      )}

      {historyOpen && (
        <Modal key={dialog?.generation} title={pt.history[locale]} onClose={closeDialog} closeLabel={x.close}>
          {history === null ? (
            <p className="text-sm text-[var(--muted)]">{t.loading}</p>
          ) : history.length === 0 ? (
            <p className="text-sm text-[var(--muted)]">{x.historyEmpty}</p>
          ) : (
            <ul className="flex flex-col gap-2 text-sm">
              {history.map((r) => (
                <li key={r.id} className="flex justify-between gap-2 border-b border-[var(--g-line)] pb-2">
                  <span className="min-w-0 [overflow-wrap:anywhere]">{historyLine(r)}</span>
                  <span className={r.amount > 0 ? "shrink-0 font-bold text-[var(--g-accent)]" : "shrink-0 text-[var(--muted)]"}>{r.amount > 0 ? "+" : ""}{r.amount}</span>
                </li>
              ))}
            </ul>
          )}
        </Modal>
      )}

      {giftItem && (
        <Modal key={dialog?.generation} title={x.giftTitle.replace("{name}", giftItem.names[locale])} onClose={() => { closeDialog(); setMsg((current) => current?.ok ? current : null); }} closeLabel={x.close}>
          <form
            className="flex flex-col gap-3"
            onSubmit={async (e) => {
              e.preventDefault();
              const opened = e.currentTarget.closest("dialog");
              const ok = await post({ action: "gift", id: giftItem.id, email: giftEmail }, x.giftSent.replace("{name}", giftItem.names[locale]), `gift-${giftItem.id}`);
              if (ok && opened?.open) opened.close();
            }}
          >
            <p className="text-sm text-[var(--muted)]">{x.giftHint}</p>
            <input
              type="email"
              required
              value={giftEmail}
              onChange={(e) => setGiftEmail(e.target.value)}
              placeholder={x.giftEmail}
              aria-label={x.giftEmail}
              autoComplete="off"
              className="min-h-11 w-full min-w-0 rounded-full border border-[var(--g-line)] bg-[var(--g-bg)] px-4 py-2 text-sm outline-none focus:border-[var(--g-accent)]"
            />
            {msg && !msg.ok && <p role="alert" className="rounded-lg bg-[#3a1212] px-3 py-2 text-sm text-[#ffb4b4]">{msg.text}</p>}
            <button type="submit" disabled={busy !== null} className="min-h-11 rounded-full accent-fill px-4 py-2 text-sm font-bold disabled:opacity-50">
              {x.giftSend.replace("{n}", String(itemPrice(giftItem)))}
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
}
