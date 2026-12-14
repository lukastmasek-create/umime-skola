import Link from "next/link";
import { notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getDictionary } from "@/i18n/dictionaries";
import { isLocale, type Locale } from "@/i18n/config";
import { Wheel } from "@/components/Wheel";
import { BuyPointsCard } from "@/components/BuyPointsCard";
import { PAYMENTS_ENABLED } from "@/lib/payments";
import { Icon } from "@/components/Icon";
import { GammyShop } from "@/components/GammyShop";
import { getPlayerMarketText } from "@/i18n/player-market";
import { getProfileTabsText } from "@/i18n/profile-tabs";
import { profileShopLinks, profileShopText } from "@/i18n/profile-shop";
import { staticPageMetadata } from "@/lib/seo";
import { ShopModel } from "@/components/ShopModel";
import "@/components/account-surfaces.css";
import { PageBackdrop } from "@/components/PageBackdrop";
import { PROFILE_SHOP_MODE } from "@/lib/shop-profile";
import "./profile-shop.css";
import "./shop-structure.css";

export const revalidate = 0;

// image = stánek z public/home/obchod (stanek-<image>.webp); čím větší balíček, tím víc pokladu.
const POINT_PACKAGES = [
  { points: 100, price: "49 Kč", popular: false, image: "mince" },
  { points: 300, price: "99 Kč", popular: true, image: "truhla" },
  { points: 1000, price: "249 Kč", popular: false, image: "poklad" },
];
// Barvy a náklon karet balíčků (stejná paleta jako karty kategorií na homepage).
const PACKAGE_ACCENTS = ["#ffc933", "#ff8a6b", "#8fd0ff"];
const PACKAGE_TILTS = [-2.5, 1.5, -1.5];
// Velká karta vlevo nahoře: vezme balíček označený jako nejoblíbenější.
const FEATURED_PACKAGE = POINT_PACKAGES.find((p) => p.popular) ?? POINT_PACKAGES[0];

export const generateMetadata = staticPageMetadata("/obchod");

const SHOP_PAGE_CLASS = "shop-pcard mx-auto max-w-[96rem] px-3 py-4 sm:px-5 sm:py-6 lg:px-7";

// Two-colour waymarks stay crisp at small sizes, without six more requests.
const WAYMARKS = {
  collection: ["#ffd883", "M3 2h10v1h1v1h1v4H1V4h1V3h1zm-2 7h14v5H1z", "M3 4h10v2H3zm3 3h4v4H6z"],
  points: ["#83d6ff", "M1 3h5v1h1v1h2V4h1V3h5v10H9v1H7v-1H1z", "M2 2h4v1h1v8H6v-1H2zm8 0h4v8h-4v1H9V3h1z"],
  voucher: ["#88eac3", "M1 3h14v4h-2v2h2v4H1V9h2V7H1z", "M5 5h4v1H5zm0 3h3v1H5zm5-5h1v2h-1zm0 4h1v2h-1zm0 4h1v2h-1z"],
  offers: ["#ff987a", "M4 2h8v1h1v2h1v1h1v2H1V6h1V5h1V3h1zM2 9h2v3h8V9h2v5H2z", "M5 2h2v6H4V5h1zm4 0h2v3h1v3H9z"],
  market: ["#c5aaff", "M5 1h1v2h7v3H6v2H5V7H4V6H3V5H2V4h1V3h1V2h1z", "M11 15h-1v-2H3v-3h7V8h1v1h1v1h1v1h1v1h-1v1h-1v1h-1z"],
  reviews: ["#ffc85e", "M7 1h2v2h1v2h5v2h-1v1h-1v1h-1v3h1v2h-2v-1H9v-1H7v1H5v1H3v-2h1V9H3V8H2V7H1V5h5V3h1z", "M7 3h1v3H7v2H6V7H4V6h2V5h1z"],
} as const;

function ShopWaymark({ kind }: { kind: keyof typeof WAYMARKS }) {
  const [color, shape, highlight] = WAYMARKS[kind];
  return (
    <svg aria-hidden="true" focusable="false" width="32" height="32" viewBox="0 0 16 16" shapeRendering="crispEdges">
      <path fill={color} d={shape} />
      <path fill="#fff5ce" d={highlight} />
    </svg>
  );
}

export default async function ShopPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ sekce?: string | string[] }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const profileFirst = (await searchParams).sekce === PROFILE_SHOP_MODE;

  const pm = getPlayerMarketText(locale as Locale);
  const session = await auth();
  const userId = session?.user?.id;

  // The profile catalogue reads its balance and owned items together from
  // /api/shop. Do not fetch spin state, count players or serialize the full
  // dictionary and wheel into this view just to reach the other departments.
  if (profileFirst) {
    return (
      <div className={SHOP_PAGE_CLASS} data-profile-store="">
        <PageBackdrop variant="arcade" />
        <GammyShop
          key="profile"
          profileFirst
          locale={locale}
          loggedIn={!!userId}
          players={null}
          featured={null}
          topUp={null}
          wheel={null}
        />
        <nav className="profile-shop-links" aria-label={profileShopText.shop[locale]}>
          <Link prefetch={false} href={`/${locale}/profil#sbirka`}>
            <ShopWaymark kind="collection" />
            <span>{getProfileTabsText(locale).collectionTitle}</span>
          </Link>
          <Link prefetch={false} href={`/${locale}/kurzy`}>
            <ShopWaymark kind="points" />
            <span>{profileShopLinks.points[locale]}</span>
          </Link>
          <Link prefetch={false} href={`/${locale}/obchod#body`}>
            <ShopWaymark kind="voucher" />
            <span>{profileShopLinks.vouchers[locale]}</span>
          </Link>
          <Link prefetch={false} href={`/${locale}/obchod#dalsi`}>
            <ShopWaymark kind="offers" />
            <span>{profileShopLinks.offers[locale]}</span>
          </Link>
          <Link prefetch={false} href={`/${locale}/trziste`}>
            <ShopWaymark kind="market" />
            <span>{pm.title}</span>
          </Link>
          <Link prefetch={false} href={`/${locale}/obchod#hodnoceni`}>
            <ShopWaymark kind="reviews" />
            <span>{profileShopLinks.reviews[locale]}</span>
          </Link>
        </nav>
      </div>
    );
  }

  const dict = getDictionary(locale);
  let points = 0;
  let nextSpinAt: string | null = null;
  if (userId) {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { points: true, lastWheelSpinAt: true },
      });
      points = user?.points ?? 0;
      if (user?.lastWheelSpinAt) {
        nextSpinAt = new Date(user.lastWheelSpinAt.getTime() + 24 * 60 * 60 * 1000).toISOString();
      }
    } catch {
      points = 0;
    }
  }

  let players: number | null = null;
  try {
    players = await prisma.user.count();
  } catch {
    players = null;
  }

  return (
    <div className={SHOP_PAGE_CLASS}>
      <PageBackdrop variant="arcade" />
      <GammyShop
        key="all"
        locale={locale as Locale}
        loggedIn={!!userId}
        players={players}
        featured={
          <article className="gammy-panel flex h-full flex-col gap-3 p-3 sm:p-4">
            <div className="flex flex-wrap gap-2">
              <span className="rounded-full accent-fill px-3 py-1 text-xs font-bold">Poklad</span>
              <span className="rounded-full border border-[var(--g-line)] px-3 py-1 text-xs font-bold text-[var(--muted)]">{FEATURED_PACKAGE.points} bodů</span>
            </div>
            <div className="shop-feature-art">
              <Icon name={`balicek-${FEATURED_PACKAGE.image}`} fluid />
            </div>
            <div>
              <h2 className="text-xl font-bold" style={{ fontFamily: "var(--font-heading)" }}>
                Truhla s {FEATURED_PACKAGE.points} body
              </h2>
              <p className="mt-2 text-sm text-[var(--muted)]">
                Body získáš učením i kolem štěstí. Za ně si koupíš avatary, mazlíčky nebo budovy do města.
              </p>
            </div>
            {PAYMENTS_ENABLED ? (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-2xl font-bold">{FEATURED_PACKAGE.price}</p>
                <a href="#body" className="rounded-full accent-fill px-5 py-2 text-sm font-bold">
                  Vybrat
                </a>
              </div>
            ) : (
              <a href={`/${locale}/kurzy`} className="self-start rounded-full accent-fill px-5 py-2 text-sm font-bold">
                Získat body učením
              </a>
            )}
          </article>
        }
        topUp={
          PAYMENTS_ENABLED ? (
            <div className="pcard-shelf mb-4 grid gap-6 sm:grid-cols-3">
              {POINT_PACKAGES.map((pkg, i) => (
                <BuyPointsCard key={pkg.points} pkg={pkg} dict={dict} accent={PACKAGE_ACCENTS[i]} tilt={PACKAGE_TILTS[i]} num={String(i + 1).padStart(2, "0")} />
              ))}
            </div>
          ) : null
        }
        wheel={
          <Wheel
            locale={locale as Locale}
            dict={dict}
            loggedIn={!!userId}
            initialPoints={points}
            initialNextSpinAt={nextSpinAt}
          />
        }
      />

      <a
        href={`/${locale}/trziste`}
        className="shop-market mt-4 p-3 sm:mt-6 sm:p-4"
      >
        <span aria-hidden="true" className="shop-market-art"><ShopModel id="shop-bag" size={48} /></span>
        <span>
          <span className="block text-xl font-bold" style={{ fontFamily: "var(--font-heading)" }}>{pm.title}</span>
          <span className="block text-sm text-[var(--muted)]">{pm.intro}</span>
        </span>
        <span className="shop-market-action accent-fill px-4 py-2 text-sm font-semibold">{pm.open}</span>
      </a>
    </div>
  );
}
