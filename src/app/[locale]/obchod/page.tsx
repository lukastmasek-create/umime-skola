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
import { staticPageMetadata } from "@/lib/seo";
import { ShopModel } from "@/components/ShopModel";
import "@/components/account-surfaces.css";
import { PageBackdrop } from "@/components/PageBackdrop";
import { PROFILE_SHOP_MODE } from "@/lib/shop-profile";
import "./profile-shop.css";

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

export default async function ShopPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ sekce?: string | string[] }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale as Locale);
  const profileFirst = (await searchParams).sekce === PROFILE_SHOP_MODE;

  const pm = getPlayerMarketText(locale as Locale);
  const session = await auth();
  const userId = session?.user?.id;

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
    <div className="shop-pcard mx-auto max-w-[96rem] px-3 py-4 sm:px-5 sm:py-6 lg:px-7">
      <PageBackdrop variant="arcade" />
      <GammyShop
        key={profileFirst ? "profile" : "all"}
        profileFirst={profileFirst}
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
