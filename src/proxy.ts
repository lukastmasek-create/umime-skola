import { apiMutationError } from "@/lib/request-origin";
import { NextRequest, NextResponse } from "next/server";
import { defaultLocale, isLocale, locales } from "@/i18n/config";

function detectLocale(request: NextRequest) {
  const cookieLocale = request.cookies.get("NEXT_LOCALE")?.value;
  if (cookieLocale && isLocale(cookieLocale)) return cookieLocale;

  const acceptLanguage = request.headers.get("accept-language");
  if (acceptLanguage) {
    const preferred = acceptLanguage
      .split(",")
      .map((part) => part.split(";")[0].trim().slice(0, 2));
    const match = preferred.find((lang) => isLocale(lang));
    if (match) return match;
  }

  return defaultLocale;
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === "/api" || pathname.startsWith("/api/")) {
    const failure = apiMutationError(request);
    return failure ? NextResponse.json({ error: failure.error }, { status: failure.status }) : NextResponse.next();
  }

  const hasLocale = locales.some(
    (locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`)
  );
  if (hasLocale) return NextResponse.next();

  const locale = detectLocale(request);
  const url = request.nextUrl.clone();
  url.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  // Statické soubory z public/ (rewards/, brand/, avatars-3d/, dolls/, draco/, city/, pets/, cosmetics/, game-sprites/, game-models/, home/, backdrops/, obrázky a videa v auth/, escape/, base/, farm/, room/, shop-models/, ikony/, arena/), ikony a manifest ze src/app
  // a náhled odkazu se na jazykovou verzi nepřesměrovávají. Náhled leží v [locale] a Next ho pro
  // všechny jazyky servíruje pod zástupným segmentem „-“ (/-/opengraph-image.png).
  matcher: [
    "/api/:path*",
    "/((?!api|_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|llms.txt|sw.js|rewards/|brand/|avatars-3d/|dolls/|draco/|city/|pets/|cosmetics/|game-sprites/|game-models/|home/|backdrops/|auth/(?:library-(?:login|register)\\.(?:avif|webp)|harbor-(?:start\\.webp|end\\.webp|walk(?:-rev)?\\.mp4))$|scroll/|mestecko3d/|escape/|base/|farm/|room/|shop-models/|ikony/|arena/|icon.svg|apple-icon.png|manifest.webmanifest|-/).*)",
  ],
};
