"use client";

import { useCallback, useEffect, useId, useRef, useState, type ReactNode, type CSSProperties } from "react";
import Link from "next/link";
import { authEntryHref } from "@/lib/auth-next";
import { getShopText } from "@/i18n/shop";
import { getShopExtraText } from "@/i18n/shop-extra";
import { shopBrowseText } from "@/i18n/shop-browse";
import { Modal, Preview } from "@/components/ShopView";
import { SHOP_BUNDLES, SHOP_ITEMS, bundlePrice, getShopItem, type ShopBundle, type ShopItem } from "@/lib/shop";
import { getPlayerMarketText } from "@/i18n/player-market";
import { bundleNoMatch, getMarketCatalogText, tradeText } from "@/i18n/market-catalog";
import { siteSearch } from "@/i18n/site-search";
import { notifyAccountChanged } from "@/lib/account-events";
import { CATALOG_WORLDS, averagePrice, itemWorld, priceHistogram, type CatalogWorld } from "@/lib/market-catalog";
import { MARKET_FEE, MARKET_KINDS, MAX_LISTINGS, MIN_PRICE, maxPrice, sellerGets, tradable, type MarketOffer } from "@/lib/player-market";
import type { Locale } from "@/i18n/config";

// Trh hráčů ve vzhledu katalogu: nahoře hledání, záložky a zůstatek, pod nimi kategorie, vlevo filtry
// (cena, štítek, svět, vlastnictví) a vpravo mřížka nabídek. Balíčky jsou sady přímo od obchodu.
type Shop = { owned: string[]; equipped: { avatar: string | null; title: string | null; frame: string | null; banner: string | null }; points: number } | null;
type Tab = "offers" | "mine" | "sell" | "history";
type Cat = "all" | (typeof MARKET_KINDS)[number];
type CatOrBundles = Cat | "bundles";
type Row = { id: string; amount: number; reason: string; createdAt: string };
type Sort = "new" | "low" | "high";
type Method = "all" | "points" | "swap";
type Review = {
  title: string;
  terms: ReactNode;
  confirm: string;
  request: object;
  bundle?: boolean;
  success: string;
};
type TagFilter = "all" | "new" | "popular";
type OwnFilter = "all" | "missing" | "have";
type Draft = { itemId: string; price: number; want: string | null };

const WISHLIST_KEY = "shop-wishlist"; // sdílené s klasickým seznamem zboží
const CATS: Cat[] = ["all", ...MARKET_KINDS];
const WORLD_COLOR: Record<CatalogWorld, string> = { pirate: "#2a78d6", space: "#6250d6", forest: "#1baf7a", castle: "#eda100", sea: "#29a3ff", other: "#8a849f" };
// Výkladní skříně odpovídají světu daného předmětu.
const WORLD_GRAD: Record<CatalogWorld, string> = {
  pirate: "from-[#2a78d6] to-[#0a2a5c]",
  space: "from-[#6250d6] to-[#1a0d4d]",
  forest: "from-[#1baf7a] to-[#0c3b2c]",
  castle: "from-[#eda100] to-[#7a4a0a]",
  sea: "from-[#29a3ff] to-[#0a2b4d]",
  other: "from-[#8a849f] to-[#2a2640]",
};
const gameCard = (world: CatalogWorld) => `pm-window bg-gradient-to-br ${WORLD_GRAD[world]}`;

const ring = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-500)]";
const thumb =
  "[&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-[var(--brand-500)] [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow " +
  "[&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-[var(--brand-500)] [&::-moz-range-thumb]:bg-white";

const ICON = {
  heart: "M12 21s-8-5.3-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.7-8 11-8 11z",
};

export function PlayerMarket({ locale, onChange }: { locale: Locale; onChange?: () => void }) {
  const t = getPlayerMarketText(locale);
  const c = getMarketCatalogText(locale);
  const shopText = getShopText(locale);
  const extra = getShopExtraText(locale);
  const points = (value: number) => shopBrowseText.points[locale].replace("{n}", value.toLocaleString(locale));
  const [method, setMethod] = useState<Method>("all");
  const [review, setReview] = useState<Review | null>(null);
  const pending = useRef(false);
  const [loadError, setLoadError] = useState(false);
  const [historyError, setHistoryError] = useState(false);
  const [tab, setTab] = useState<Tab>("offers");
  const [catPick, setCat] = useState<CatOrBundles>("all");
  const [sort, setSort] = useState<Sort>("new");
  const [offers, setOffers] = useState<MarketOffer[]>([]);
  const [shop, setShop] = useState<Shop>(null);
  const [loaded, setLoaded] = useState(false);
  const [loggedIn, setLoggedIn] = useState(true);
  const [busy, setBusy] = useState(false);
  const [rows, setRows] = useState<Row[]>([]);
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null);
  const [sell, setSell] = useState<Draft | null>(null);
  const [query, setQuery] = useState("");
  const [range, setRange] = useState<[number, number] | null>(null);
  const [tag, setTag] = useState<TagFilter>("all");
  const [worlds, setWorlds] = useState<CatalogWorld[]>(CATALOG_WORLDS);
  const [own, setOwn] = useState<OwnFilter>("all");
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [onlyFav, setOnlyFav] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const filtersId = useId();
  const searchRef = useRef<HTMLInputElement>(null);
  const allCategoriesRef = useRef<HTMLButtonElement>(null);
  const draftRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    const [o, s, h] = await Promise.all([
      fetch("/api/trh").then((r) => (r.ok ? r.json() : null)).catch(() => null),
      fetch("/api/shop").then((r) => (r.ok ? r.json() : null)).catch(() => null),
      fetch("/api/shop?history=1").then((r) => (r.ok ? r.json() : null)).catch(() => null),
    ]);
    setLoadError(!o?.offers || !s);
    setHistoryError(!!s?.loggedIn && !h?.history);
    if (o?.offers) setOffers(o.offers);
    if (h?.history) setRows((h.history as Row[]).filter((x) => x.reason.startsWith("shop:market-")));
    if (s) {
      setLoggedIn(!!s.loggedIn);
      setShop(s.loggedIn ? { owned: s.owned, equipped: s.equipped, points: s.points } : null);
    }
    setLoaded(true);
  }, []);
  useEffect(() => {
    void load(); // eslint-disable-line react-hooks/set-state-in-effect
  }, [load]);
  useEffect(() => {
    const id = window.setTimeout(() => {
      try {
        const raw = JSON.parse(window.localStorage.getItem(WISHLIST_KEY) ?? "[]");
        if (Array.isArray(raw)) setWishlist(raw.filter((v): v is string => typeof v === "string"));
      } catch {}
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  function toggleWish(id: string) {
    setWishlist((list) => {
      const next = list.includes(id) ? list.filter((v) => v !== id) : [...list, id];
      try {
        window.localStorage.setItem(WISHLIST_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  }

  function reviewTrade(next: Review) {
    if (pending.current || !shop || loadError) return;
    setMsg(null);
    setReview(next);
  }

  async function confirmTrade() {
    if (!review || msg || pending.current || !shop || loadError) return;
    pending.current = true;
    setBusy(true);
    try {
      const res = await fetch(review.bundle ? "/api/shop" : "/api/trh", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(review.request),
      }).catch(() => null);
      const data = res ? await res.json().catch(() => null) : null;
      if (res?.ok && (review.bundle || data?.ok)) {
        setMsg({ text: review.success, ok: true });
        setSell(null);
        notifyAccountChanged();
        onChange?.();
        await load();
      } else {
        setMsg({ text: t.errors[data?.error] ?? t.errors.x, ok: false });
        if (!res || ["gone", "owned", "login", "not-enough-points", "not-owned"].includes(data?.error)) await load();
      }
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  const mine = offers.filter((o) => o.mine);
  const worn = shop ? Object.values(shop.equipped) : [];
  const sellable = (shop?.owned ?? []).map((id) => tradable(id)).filter((i) => i && !worn.includes(i.ref)) as ShopItem[];
  const avatar = shop?.equipped.avatar ?? null;
  const catalog = SHOP_ITEMS.filter((i) => (MARKET_KINDS as readonly string[]).includes(i.kind));
  const ownedIds = new Set(shop?.owned ?? []);
  // věci, které mohu nabídnout při výměně: vlastním a nenosím
  const canGive = new Set(sellable.map((i) => i.id));

  // Balíčky jsou jen v nabídkách; jinde se bere kategorie „vše“.
  const cat: CatOrBundles = catPick === "bundles" && tab !== "offers" ? "all" : catPick;
  const itemCat: Cat = cat === "bundles" ? "all" : cat;
  const inCat = (itemId: string) => itemCat === "all" || tradable(itemId)?.kind === itemCat;
  const q = query.trim().toLowerCase();
  const matches = (itemId: string, seller = "") => {
    const item = tradable(itemId);
    return !q || !!item && (item.names[locale].toLowerCase().includes(q) || seller.toLowerCase().includes(q));
  };

  // Nabídky ostatních; z nich plyne rozsah cen i počty u filtrů.
  const others = offers.filter((o) => !o.mine);
  const noOffers = loaded && !others.length && cat !== "bundles";
  const pointPrices = others.filter((o) => !o.wantId).map((o) => o.price);
  const minP = pointPrices.length ? Math.min(...pointPrices) : 0;
  const maxP = pointPrices.length ? Math.max(...pointPrices) : 0;
  const lo = Math.min(Math.max(range?.[0] ?? minP, minP), maxP);
  const hi = Math.max(Math.min(range?.[1] ?? maxP, maxP), lo);
  const bars = priceHistogram(pointPrices, minP, maxP);
  const barMax = Math.max(1, ...bars);
  const worldCount = (w: CatalogWorld) => others.filter((o) => itemWorld(o.itemId) === w).length;

  const shownOffers = others
    .filter((o) => {
      const item = tradable(o.itemId)!;
      return (
        (method === "all" || (method === "swap") === !!o.wantId) &&
        inCat(o.itemId) &&
        matches(o.itemId, o.seller) &&
        (o.wantId || (o.price >= lo && o.price <= hi)) &&
        (tag === "all" || item.tag === tag) &&
        worlds.includes(itemWorld(o.itemId)) &&
        (own === "all" || (own === "have") === ownedIds.has(item.id)) &&
        (!onlyFav || wishlist.includes(item.id))
      );
    })
    .sort((a, b) => (sort === "low" ? a.price - b.price : sort === "high" ? b.price - a.price : b.at.localeCompare(a.at)));
  const mineShown = mine.filter((o) => inCat(o.itemId) && matches(o.itemId));
  const sellShown = sellable.filter((i) => (itemCat === "all" || i.kind === itemCat) && matches(i.id));
  const bundlesShown = SHOP_BUNDLES.filter((b) => !q || b.names[locale].toLowerCase().includes(q));
  const draftItem = sell ? tradable(sell.itemId) : null;

  // Počty u kategorií podle toho, co se v záložce zrovna zobrazuje.
  const pool: string[] = tab === "offers" ? others.map((o) => o.itemId) : tab === "mine" ? mine.map((o) => o.itemId) : sellable.map((i) => i.id);
  const countIn = (k: Cat) => pool.filter((id) => k === "all" || tradable(id)?.kind === k).length;
  const activeFilterGroups =
    Number(lo > minP || hi < maxP) +
    Number(tag !== "all") +
    Number(worlds.length !== CATALOG_WORLDS.length) +
    Number(own !== "all");
  const resetFilters = () => {
    setMethod("all");
    setRange(null);
    setTag("all");
    setWorlds(CATALOG_WORLDS);
    setOwn("all");
  };

  const grid = "pm-grid";
  const panel = "pm-panel";
  const heading = "text-sm font-extrabold";
  const pillBtn = "pm-button";
  const empty = (text: string) => <div className="pm-empty">{text}</div>;
  const catLabel = (k: CatOrBundles) => (k === "bundles" ? c.bundles : t.cats[k]);
  const categories: CatOrBundles[] = tab === "offers" ? [...CATS, "bundles"] : CATS;
  const price = (n: number) => <strong className="pm-price">{points(n)}</strong>;
  const exchange = (receive: string, give: string) => (
    <dl className="pm-terms">
      <div><dt>{tradeText.receive[locale]}</dt><dd>{receive}</dd></div>
      <div><dt>{tradeText.give[locale]}</dt><dd>{give}</dd></div>
    </dl>
  );
  const balance = (cost: number) => shop && (
    <p className="pm-balance">{shopText.yourPoints}: {shop.points.toLocaleString(locale)} → {(shop.points - cost).toLocaleString(locale)}</p>
  );
  const sectionTitle = (text: string, action?: ReactNode) => (
    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
      <h3 className={heading}>{text}</h3>
      {action}
    </div>
  );
  const resetLink = (onClick: () => void, show: boolean) =>
    show ? (
      <button type="button" onClick={onClick} className={`min-h-11 rounded px-2 text-sm font-bold text-[var(--brand-500)] ${ring}`}>
        {c.reset}
      </button>
    ) : null;

  const heart = (item: ShopItem) => {
    const on = wishlist.includes(item.id);
    return (
      <button
        type="button"
        aria-pressed={on}
        aria-label={`${on ? c.favRemove : c.favAdd}: ${item.names[locale]}`}
        onClick={() => toggleWish(item.id)}
        className={`ml-auto flex size-[44px] shrink-0 items-center justify-center rounded-full border border-[var(--border-soft)] bg-[var(--surface)] shadow-sm transition-colors ${on ? "text-[var(--brand-500)]" : "text-[var(--muted)] hover:text-[var(--brand-500)]"} ${ring}`}
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill={on ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden>
          <path d={ICON.heart} />
        </svg>
      </button>
    );
  };
  const tabNames: Tab[] = ["offers", "mine", "sell", "history"];
  const viewId = useId();
  function selectView(view: Tab) {
    if (tab === view) return;
    setQuery("");
    setCat("all");
    setTab(view);
    setMsg(null);
  }

  return (
    <div className="pm-layout">
      <header className="pm-heading">
        <h1>{t.title}</h1>
        {shop && !loadError && <strong className="pm-wallet">{shopText.yourPoints}: {shop.points.toLocaleString(locale)}</strong>}
        <div role="tablist" aria-label={t.title} className="pm-tabs">
          {tabNames.map((k) => (
            <button
              key={k}
              type="button"
              role="tab"
              id={`${viewId}-tab-${k}`}
              aria-controls={`${viewId}-panel-${k}`}
              aria-selected={tab === k}
              tabIndex={tab === k ? 0 : -1}
              onClick={() => selectView(k)}
              onKeyDown={(event) => {
                if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
                const index = tabNames.indexOf(k);
                const next =
                  event.key === "ArrowRight" ? tabNames[(index + 1) % tabNames.length] :
                  event.key === "ArrowLeft" ? tabNames[(index - 1 + tabNames.length) % tabNames.length] :
                  event.key === "Home" ? tabNames[0] :
                  event.key === "End" ? tabNames[tabNames.length - 1] : undefined;
                if (!next) return;
                event.preventDefault();
                selectView(next);
                document.getElementById(`${viewId}-tab-${next}`)?.focus();
              }}
              className="pm-button"
            >
              {t.tabs[k]}
              {k === "mine" && shop && !loadError && <span className="pm-capacity">{mine.length}/{MAX_LISTINGS}</span>}
            </button>
          ))}
        </div>
      </header>

      {review && (
        <Modal title={review.title} closeLabel={extra.close} onClose={() => setReview(null)}>
          <div className="pm-review" aria-busy={busy}>
            {msg ? (
              <p role={msg.ok ? "status" : "alert"} className={msg.ok ? "pm-done" : "pm-error"}>{msg.text}</p>
            ) : review.terms}
            <div className="pm-actions">
              <button type="button" className="pm-button" onClick={(event) => event.currentTarget.closest("dialog")?.close()}>
                {msg || busy ? extra.close : extra.cancel}
              </button>
              {!msg && <button type="button" disabled={busy} className="pm-button pm-main" onClick={confirmTrade}>{review.confirm}</button>}
            </div>
          </div>
        </Modal>
      )}
      {!review && msg && <p role={msg.ok ? "status" : "alert"} className={msg.ok ? "pm-done" : "pm-error"}>{msg.text}</p>}
      {!loggedIn && (
        <div className="pm-notice">
          <p>{t.login}</p>
          <Link className="pm-button pm-main" href={authEntryHref(locale, "prihlaseni", { next: `/${locale}/trziste` })}>{shopText.login}</Link>
        </div>
      )}

      {tabNames.map((view) => (
        <div
          key={view}
          id={`${viewId}-panel-${view}`}
          role="tabpanel"
          aria-labelledby={`${viewId}-tab-${view}`}
          hidden={view !== tab}
          tabIndex={view === tab ? 0 : undefined}
          className={view === tab ? `flex flex-col gap-3 rounded-xl ${ring}` : undefined}
        >
          {view === tab && (loadError || (tab === "history" && historyError) ? (
            <div className="pm-notice" role="alert">
              <p>{shopText.unavailable}</p>
              <button type="button" className="pm-button" onClick={() => void load()}>{shopBrowseText.retry[locale]}</button>
            </div>
          ) : !loaded && tab !== "offers" ? (
            <p role="status">{shopText.loading}</p>
          ) : (
            <>
      {tab !== "history" && !(tab === "offers" && noOffers) && (
        <div className="pm-tools">
          <div className="pm-find">
            <input ref={searchRef} type="search" value={query} onChange={(e) => setQuery(e.target.value)}
              placeholder={siteSearch.submit[locale]}
              aria-label={tab === "offers" && cat !== "bundles" ? c.search : siteSearch.submit[locale]} />
            {tab === "offers" && cat !== "bundles" && (
              <button type="button" className="pm-button pm-favorites" aria-label={c.favorites} title={c.favorites}
                aria-pressed={onlyFav} onClick={() => setOnlyFav((v) => !v)}>
                <svg viewBox="0 0 24 24" width="20" height="20" fill={onlyFav ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden>
                  <path d={ICON.heart} />
                </svg>
                <span>{c.favorites}{wishlist.length > 0 && ` · ${wishlist.length}`}</span>
              </button>
            )}
          </div>
          <select className="pm-category" aria-label={siteSearch.browseCategories[locale]} value={cat}
            onChange={(e) => setCat(e.target.value as CatOrBundles)}>
            {categories.map((k) => <option key={k} value={k}>{catLabel(k)}{k !== "bundles" && ` · ${countIn(k)}`}</option>)}
          </select>
          <div className="pm-categories" role="group" aria-label={siteSearch.browseCategories[locale]}>
            {categories.map((k) => (
              <button key={k} ref={k === "all" ? allCategoriesRef : undefined} type="button"
                aria-pressed={cat === k} onClick={() => setCat(k)} className="pm-button">
                {catLabel(k)}{k !== "bundles" && <span>{countIn(k)}</span>}
              </button>
            ))}
          </div>
          {tab === "offers" && cat !== "bundles" && (
            <div className="pm-method" role="group" aria-label={tradeText.method[locale]}>
              {(["all", "points", "swap"] as const).map((key) => (
                <button key={key} type="button" className="pm-button" aria-pressed={key === method} onClick={() => setMethod(key)}>
                  {key === "all" ? t.cats.all : key === "swap" ? t.swap.swap : t.swap.sell}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "offers" && noOffers && (
        <div className="pm-empty">
          <h2>{t.empty}</h2>
          <div className="pm-actions">
            {shop && <button type="button" className="pm-button pm-main" onClick={() => selectView("sell")}>{t.tabs.sell}</button>}
            <button type="button" className="pm-button" onClick={() => setCat("bundles")}>{c.bundles}</button>
          </div>
        </div>
      )}
      {tab === "offers" && !noOffers && (
        <div className={`pm-browse ${cat === "bundles" ? "pm-bundles" : ""}`}>
          {cat !== "bundles" && (
            <aside className="flex flex-col gap-3">
              <button
                type="button"
                aria-expanded={filtersOpen}
                aria-controls={filtersId}
                onClick={() => setFiltersOpen((v) => !v)}
                className="pm-button pm-filter-toggle"
              >
                {c.filters}
                {activeFilterGroups > 0 && (
                  <>
                    {" "}
                    <span className="ml-1 inline-block rounded-full accent-fill px-1.5">
                      ({new Intl.NumberFormat(locale).format(activeFilterGroups)})
                    </span>
                  </>
                )}
              </button>
              <div id={filtersId} className="pm-filters" data-open={filtersOpen}>
                {/* cenové rozpětí */}
                {method !== "swap" && pointPrices.length > 0 && (
                  <section className={panel} aria-label={c.priceRange}>
                    {sectionTitle(c.priceRange, resetLink(() => setRange(null), !!range))}
                    <p className="mb-2 text-xs text-[var(--muted)]">{c.priceAvg.replace("{n}", String(averagePrice(pointPrices)))}</p>
                    <div className="flex h-14 items-end gap-px" aria-hidden>
                      {bars.map((n, i) => {
                        const from = minP + ((maxP - minP) / bars.length) * i;
                        const to = minP + ((maxP - minP) / bars.length) * (i + 1);
                        const inside = to > lo && from <= hi;
                        return <span key={i} className="flex-1 rounded-t-sm" style={{ height: `${Math.max(n ? 12 : 4, (n / barMax) * 100)}%`, background: inside ? "var(--brand-500)" : "var(--border-soft)", opacity: inside ? 0.55 : 1 }} />;
                      })}
                    </div>
                    <div className="relative mt-1 h-5">
                      <div className="absolute left-0 right-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-[color-mix(in_srgb,var(--foreground)_22%,transparent)]" />
                      <div
                        className="absolute top-1/2 h-1 -translate-y-1/2 rounded-full bg-[var(--brand-fill)]"
                        style={{ left: `${maxP > minP ? ((lo - minP) / (maxP - minP)) * 100 : 0}%`, right: `${maxP > minP ? 100 - ((hi - minP) / (maxP - minP)) * 100 : 0}%` }}
                      />
                      {([0, 1] as const).map((side) => (
                        <input
                          key={side}
                          type="range"
                          min={minP}
                          max={maxP}
                          step={1}
                          value={side === 0 ? lo : hi}
                          aria-label={`${c.priceRange} ${side === 0 ? "min" : "max"}`}
                          disabled={maxP === minP}
                          onChange={(e) => {
                            const v = Number(e.target.value);
                            setRange(side === 0 ? [Math.min(v, hi), hi] : [lo, Math.max(v, lo)]);
                          }}
                          className={`pointer-events-none absolute inset-0 h-5 w-full appearance-none bg-transparent! pm-price-thumb ${thumb}`}
                        />
                      ))}
                    </div>
                    <div className="mt-2 flex justify-between text-xs font-extrabold">
                      <span className="rounded-full pm-price-bound bg-[var(--foreground)] px-2 py-0.5 text-[var(--background)]">{lo}</span>
                      <span className="rounded-full pm-price-bound bg-[var(--foreground)] px-2 py-0.5 text-[var(--background)]">{hi}</span>
                    </div>
                  </section>
                )}

                {/* štítek */}
                <section className={panel}>
                  {sectionTitle(c.tag)}
                  <div className="flex flex-wrap gap-1.5">
                    {(["all", "new", "popular"] as TagFilter[]).map((k) => (
                      <button
                        key={k}
                        type="button"
                        aria-pressed={tag === k}
                        onClick={() => setTag(k)}
                        className={`min-h-11 rounded-xl px-3 py-1.5 text-xs font-bold transition-colors ${tag === k ? "bg-[var(--brand-fill)] text-white" : "bg-[var(--surface-muted)] hover:bg-[var(--brand-100)]"} ${ring}`}
                      >
                        {c.tags[k]}
                      </button>
                    ))}
                  </div>
                </section>

                {/* svět */}
                <section className={panel}>
                  {sectionTitle(c.world, resetLink(() => setWorlds(CATALOG_WORLDS), worlds.length !== CATALOG_WORLDS.length))}
                  <ul className="flex flex-col gap-2">
                    {CATALOG_WORLDS.map((w) => {
                      const on = worlds.includes(w);
                      const n = worldCount(w);
                      return (
                        <li key={w}>
                          <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm font-semibold">
                            <input
                              type="checkbox"
                              checked={on}
                              onChange={() => setWorlds((cur) => (cur.includes(w) ? cur.filter((x) => x !== w) : [...cur, w]))}
                              className="peer sr-only"
                            />
                            <span aria-hidden className="h-3 w-3 rounded-full" style={{ background: WORLD_COLOR[w] }} />
                            <span className={`flex-1 ${n === 0 ? "text-[var(--muted)]" : ""}`}>{c.worlds[w]}</span>
                            <span className="text-xs text-[var(--muted)]">{n}</span>
                            <span
                              aria-hidden
                              className={`flex h-5 w-5 items-center justify-center rounded-md border-2 text-xs font-extrabold text-white peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--brand-500)] ${on ? "border-[var(--brand-500)] bg-[var(--brand-fill)]" : "border-[var(--field-border)] bg-[var(--surface)]"}`}
                            >
                              {on ? "✓" : ""}
                            </span>
                          </label>
                        </li>
                      );
                    })}
                  </ul>
                </section>

                {/* vlastnictví */}
                {loggedIn && (
                  <section className={panel}>
                    {sectionTitle(c.ownership)}
                    <div className="flex flex-wrap gap-2 rounded-xl bg-[var(--surface-muted)] p-2">
                      {(["all", "missing", "have"] as OwnFilter[]).map((k) => (
                        <button
                          key={k}
                          type="button"
                          aria-pressed={own === k}
                          onClick={() => setOwn(k)}
                          className={`min-h-11 grow rounded-lg px-3 py-2 text-xs font-bold transition-colors ${own === k ? "bg-[var(--brand-fill)] text-white" : "text-[var(--muted)] hover:text-[var(--foreground)]"} ${ring}`}
                        >
                          {c.own[k]}
                        </button>
                      ))}
                    </div>
                  </section>
                )}
              </div>
            </aside>
          )}

          <div className="flex min-w-0 flex-col gap-3">
            {cat === "bundles" ? (
              <>
                <p className="text-sm text-[var(--muted)]">{c.bundlesHint}</p>
                <div className={bundlesShown.length ? "sr-only" : "flex flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-[var(--edge)] px-4 py-6 text-center text-sm text-[var(--muted)]"}>
                  <p role="status">{bundlesShown.length ? "" : q ? bundleNoMatch[locale] : c.noResults}</p>
                  {!bundlesShown.length && q && (
                    <button
                      type="button"
                      onClick={() => {
                        setQuery("");
                        searchRef.current?.focus();
                      }}
                      className={`${pillBtn} min-h-11`}
                    >
                      {siteSearch.clear[locale]}
                    </button>
                  )}
                </div>
                {bundlesShown.length > 0 && (
                  <div className="pm-grid">
                    {bundlesShown.map((b) => {
                      const { price: p, full, missing } = bundlePrice(b, ownedIds);
                      const done = missing.length === 0;
                      return (
                        <BundleCard
                          key={b.id}
                          bundle={b}
                          locale={locale}
                          owned={ownedIds}
                          done={done}
                          saved={full - p}
                          disabled={busy || !loggedIn || done || (shop?.points ?? 0) < p}
                          onBuy={() => reviewTrade({
                            title: b.names[locale],
                            terms: <>{exchange(missing.map((id) => getShopItem(id)?.names[locale] ?? id).join(", "), points(p))}{balance(p)}</>,
                            confirm: c.bundleBuy,
                            request: { action: "buyBundle", id: b.id },
                            bundle: true,
                            success: c.bundleDone,
                          })}
                          text={c}
                          label={points(p)}
                          pillBtn={pillBtn}
                        />
                      );
                    })}
                  </div>
                )}
              </>
            ) : (
              <>
                <div className="pm-order">
                  <span role="status" aria-atomic="true" className="text-sm font-semibold text-[var(--muted)]">
                    {loaded ? c.results.replace("{n}", String(shownOffers.length)) : ""}
                  </span>
                  <label className="flex min-w-0 max-w-full flex-wrap items-center gap-2">
                    <span className="sr-only">{t.more.sort}</span>
                    <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className={`min-h-11 max-w-full rounded-full border-2 border-[var(--edge)] bg-[var(--surface)] px-3 py-1 text-sm font-semibold ${ring}`}>
                      <option value="new">{t.more.sortNew}</option>
                      <option value="low">{t.more.sortLow}</option>
                      <option value="high">{t.more.sortHigh}</option>
                    </select>
                  </label>
                </div>
                {!loaded ? (
                  <div className={grid} aria-busy>
                    {[0, 1, 2, 3, 4, 5].map((i) => (
                      <div key={i} className="h-60 animate-pulse rounded-2xl bg-[var(--surface)]" />
                    ))}
                  </div>
                ) : shownOffers.length === 0 ? (
                  <div className="flex flex-col items-center gap-3">
                    {empty(others.length === 0 ? t.empty : c.noResults)}
                    {others.length > 0 && (cat !== "all" || method !== "all" || range || activeFilterGroups > 0 || onlyFav || q) && (
                      <button
                        type="button"
                        onClick={() => {
                          resetFilters();
                          setOnlyFav(false);
                          setQuery("");
                          setCat("all");
                          if (allCategoriesRef.current?.offsetWidth) allCategoriesRef.current.focus();
                          else searchRef.current?.focus();
                        }}
                        className={`${pillBtn} min-h-11`}
                      >
                        {c.reset}
                      </button>
                    )}
                  </div>
                ) : (
                  <div className={grid}>
                    {shownOffers.map((o) => {
                      const item = tradable(o.itemId)!;
                      const have = ownedIds.has(item.id);
                      const want = o.wantId ? tradable(o.wantId) : null;
                      const cost = want ? want.names[locale] : points(o.price);
                      const label = have ? t.owned : want ? t.swap.button : t.buy;
                      const reason = !shop || have ? null : want
                        ? canGive.has(want.id) ? null : t.errors[ownedIds.has(want.id) ? "equipped" : "not-owned"]
                        : shop.points < o.price ? shopText.needPoints.replace("{n}", String(o.price - shop.points)) : null;
                      return (
                        <article key={o.id} className={gameCard(itemWorld(item.id))}>
                          <div className="pm-top">
                            {want ? <strong className="pm-swap">{t.swap.swap}</strong> : price(o.price)}
                            {heart(item)}
                          </div>
                          <Preview item={item} locale={locale} avatar={avatar} heightClass="min-h-28" plain />
                          <div className="pm-copy">
                            <h3>{item.names[locale]}</h3>
                            <p>{t.seller.replace("{name}", o.seller)}</p>
                            {want && <strong>{c.wants.replace("{name}", want.names[locale])}</strong>}
                            {reason && <p className="pm-warning">{reason}</p>}
                            <button
                              type="button"
                              disabled={busy || !shop || have || !!reason}
                              aria-label={`${label}: ${item.names[locale]} · ${cost}`}
                              onClick={() => reviewTrade({
                                title: item.names[locale],
                                terms: <>
                                  <p>{t.seller.replace("{name}", o.seller)}</p>
                                  {exchange(item.names[locale], cost)}
                                  {want ? <p>{t.swap.free}</p> : balance(o.price)}
                                </>,
                                confirm: label,
                                request: { action: "buy", id: o.id, seller: o.sellerId },
                                success: want ? t.swap.done : t.done.buy,
                              })}
                              className={`pm-button mt-auto ${want ? "pm-trade" : "pm-main"}`}
                            >{label}</button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {tab === "mine" &&
        (mineShown.length === 0 ? (
          empty(mine.length === 0 ? t.mineEmpty : t.more.emptyCat)
        ) : (
          <div className={grid}>
            {mineShown.map((o) => {
              const item = tradable(o.itemId)!;
              const want = o.wantId ? tradable(o.wantId) : null;
              return (
                <article key={o.id} className={gameCard(itemWorld(item.id))}>
                  <div>
                    <Preview item={item} locale={locale} avatar={avatar} heightClass="min-h-36" plain />
                  </div>
                  <div className="pm-copy">
                    <h3 className="text-lg font-bold leading-snug">{item.names[locale]}</h3>
                    {want ? <span className="text-sm font-bold text-white/90">{c.wants.replace("{name}", want.names[locale])}</span> : <span>{price(o.price)}</span>}
                    <button type="button" disabled={busy} className="pm-button mt-auto" onClick={() => reviewTrade({
                      title: item.names[locale],
                      terms: <p>{want ? t.swap.wants.replace("{name}", want.names[locale]) : `${t.price}: ${points(o.price)}`}</p>,
                      confirm: t.cancel,
                      request: { action: "cancel", id: o.id },
                      success: t.done.cancel,
                    })}>
                      {t.cancel}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        ))}

      {tab === "history" &&
        (rows.length === 0 ? (
          <div className={panel}>
            <p className="text-sm text-[var(--muted)]">{t.hist.empty}</p>
          </div>
        ) : (
          <ul className="flex flex-col gap-1.5">
            {rows.map((x) => {
              const [, kind, a, b] = x.reason.split(":");
              const name = (id?: string) => (id ? (tradable(id)?.names[locale] ?? getShopItem(id)?.names[locale] ?? id) : "?");
              const text =
                kind === "market-buy" ? t.hist.bought.replace("{name}", name(a))
                : kind === "market-sell" ? t.hist.sold.replace("{name}", name(a))
                : kind === "market-swap" ? t.hist.swapped.replace("{got}", name(a)).replace("{gave}", name(b))
                : t.hist.fee.replace("{name}", name(a));
              return (
                <li key={x.id} className="pm-notice">
                  <span className="font-semibold">{text}</span>
                  <span className="text-xs text-[var(--muted)]">
                    {x.amount !== 0 && `${x.amount > 0 ? "+" : ""}${points(x.amount)} · `}
                    {new Date(x.createdAt).toLocaleDateString(locale)}
                  </span>
                </li>
              );
            })}
          </ul>
        ))}

      {tab === "sell" && (
        <>
          <div className="pm-notice">
            <p className="flex-[1_1_16rem]">{t.fee.replace("{p}", String(Math.round(MARKET_FEE * 100)))} {t.limit.replace("{n}", String(MAX_LISTINGS))}</p>
            <span className="pm-capacity">{mine.length} / {MAX_LISTINGS}</span>
          </div>
          {mine.length >= MAX_LISTINGS && (
            <div className="pm-notice">
              <strong>{t.errors["too-many"]}</strong>
              <button type="button" className="pm-button" onClick={() => selectView("mine")}>{t.tabs.mine}</button>
            </div>
          )}
          {draftItem && sell ? (
            <div ref={draftRef} tabIndex={-1} className="pm-draft flex scroll-mt-24 flex-col gap-4 [--radius-btn:6px] rounded-2xl border-2 border-[var(--edge)] bg-[var(--surface)] p-3 shadow-[0_3px_0_var(--shadow-ink)] sm:flex-row">
              <div className="sm:w-44 sm:shrink-0">
                <Preview item={draftItem} locale={locale} avatar={avatar} />
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-3">
                <h3 className="text-base font-extrabold">{draftItem.names[locale]}</h3>
                <div className="flex flex-wrap gap-2 rounded-xl bg-[var(--surface-muted)] p-2">
                  {([false, true] as const).map((isSwap) => (
                    <button
                      key={String(isSwap)}
                      type="button"
                      aria-pressed={!!sell.want === isSwap}
                      onClick={() => setSell({ ...sell, want: isSwap ? sell.want ?? catalog.find((i) => i.id !== draftItem.id)?.id ?? null : null })}
                      className={`min-h-11 grow rounded-lg px-3 py-2 text-sm font-bold ${!!sell.want === isSwap ? "bg-[var(--brand-fill)] text-white" : "text-[var(--muted)]"} ${ring}`}
                    >
                      {isSwap ? t.swap.swap : t.swap.sell}
                    </button>
                  ))}
                </div>
                {sell.want ? (
                  <>
                    <label className="text-xs font-semibold">
                      {t.swap.want}
                      <select value={sell.want} onChange={(e) => setSell({ ...sell, want: e.target.value })} className="mt-2 min-h-11 w-full min-w-0 rounded-xl border-2 border-[var(--edge)] bg-[var(--surface)] px-2 py-2 text-sm">
                        {CATS.filter((k) => k !== "all").map((k) => (
                          <optgroup key={k} label={t.cats[k]}>
                            {catalog
                              .filter((i) => i.kind === k && i.id !== draftItem.id)
                              .map((i) => (
                                <option key={i.id} value={i.id}>
                                  {i.names[locale]}
                                </option>
                              ))}
                          </optgroup>
                        ))}
                      </select>
                    </label>
                    <p className="text-xs text-[var(--muted)]">{t.swap.free}</p>
                  </>
                ) : (
                  <>
                    <label className="text-xs font-semibold">
                      <span className="flex flex-wrap items-center justify-between gap-2">
                        {t.price}
                        {price(sell.price)}
                      </span>
                      <input type="range" min={MIN_PRICE} max={maxPrice(draftItem)} step={5} value={sell.price} onChange={(e) => setSell({ ...sell, price: Number(e.target.value) })} className="mt-2 min-h-11 w-full accent-[var(--brand-500)]" />
                    </label>
                    <p className="text-xs text-[var(--muted)]">{t.youGet.replace("{n}", String(sellerGets(sell.price)))}</p>
                  </>
                )}
                <button
                  type="button"
                  disabled={busy || mine.length >= MAX_LISTINGS}
                  onClick={() => reviewTrade({
                    title: draftItem.names[locale],
                    terms: <>
                      {exchange(sell.want ? tradable(sell.want)!.names[locale] : points(sellerGets(sell.price)), draftItem.names[locale])}
                      <p>{sell.want ? t.swap.free : `${t.price}: ${points(sell.price)} · ${t.fee.replace("{p}", String(Math.round(MARKET_FEE * 100)))}`}</p>
                      <p>{tradeText.listed[locale]}</p>
                    </>,
                    confirm: t.list,
                    request: { action: "list", itemId: draftItem.id, ...(sell.want ? { wantId: sell.want } : { price: sell.price }) },
                    success: t.done.list,
                  })}
                  className="pm-button pm-main mt-auto"
                >
                  {t.list}
                </button>
                <button type="button" className="pm-button" onClick={() => setSell(null)}>{extra.cancel}</button>
              </div>
            </div>
          ) : (
            sellShown.length > 0 && <p className="text-center text-xs text-[var(--muted)]">{t.more.pick}</p>
          )}
          {sellable.length === 0 ? (
            empty(t.sellEmpty)
          ) : sellShown.length === 0 ? (
            empty(t.more.emptyCat)
          ) : (
            <div className={grid}>
              {sellShown.map((item) => {
                const on = sell?.itemId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => {
                      setSell({ itemId: item.id, price: item.price, want: null });
                      requestAnimationFrame(() => {
                        draftRef.current?.focus({ preventScroll: true });
                        draftRef.current?.scrollIntoView({ block: "nearest" });
                      });
                    }}
                    className={`${gameCard(itemWorld(item.id))} text-left`}
                  >
                    <div>
                      <Preview item={item} locale={locale} avatar={avatar} heightClass="min-h-32" plain />
                    </div>
                    <span className="pm-copy text-base font-bold">{item.names[locale]}</span>
                  </button>
                );
              })}
            </div>
          )}

        </>
      )}
            </>
          ))}
        </div>
      ))}

    </div>
  );
}

// Sada od obchodu: barevná hlavička se seznamem věcí a tlačítko s cenou za to, co ještě nemáš.
function BundleCard({
  bundle,
  locale,
  owned,
  done,
  saved,
  label,
  disabled,
  onBuy,
  text,
  pillBtn,
}: {
  bundle: ShopBundle;
  locale: Locale;
  owned: ReadonlySet<string>;
  done: boolean;
  saved: number;
  label: string;
  disabled: boolean;
  onBuy: () => void;
  text: ReturnType<typeof getMarketCatalogText>;
  pillBtn: string;
}) {
  return (
    <article className="pm-bundle">
      <div className="p-2">
        <div className="pm-bundle-label flex min-h-28 items-center justify-center rounded-xl border-2 border-[var(--edge)] p-3 text-center text-lg font-extrabold text-[#16132b]" style={{ "--pm-bundle-tint": bundle.color } as CSSProperties}>
          {bundle.names[locale]}
        </div>
      </div>
      <div className="flex flex-1 flex-col items-center gap-2 px-3 pb-3">
        <ul className="flex flex-wrap justify-center gap-1.5 text-xs">
          {bundle.itemIds.map((id) => (
            <li key={id} className={`rounded-lg border-2 px-2 py-0.5 ${owned.has(id) ? "border-[var(--accent-green)] text-[var(--success-text)]" : "border-[var(--edge)]"}`}>
              {owned.has(id) ? "✓ " : ""}
              {getShopItem(id)?.names[locale] ?? id}
            </li>
          ))}
        </ul>
        {!done && saved > 0 && <p className="text-xs text-[var(--muted)]">{text.bundleSave.replace("{n}", String(saved))}</p>}
        <button type="button" disabled={disabled} onClick={onBuy} className={`${pillBtn} pm-main mt-auto min-h-11`}>
          {done ? text.bundleOwned : `${text.bundleBuy} · ${label}`}
        </button>
      </div>
    </article>
  );
}
