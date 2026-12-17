import type { Locale } from "@/i18n/config";
import { guide } from "@/i18n/guide";
import { getHomeLobbyText } from "@/i18n/home-lobby";
import { authEntryHref } from "./auth-next";
import { COURSE_RESULTS_ANCHOR, courseCatalogQuery, readCourseCatalogState } from "./course-catalog-state";
import { lastCoursePath, type LastCourse } from "./last-course";
import { CATEGORIES, getCategoryBySlug, getSubjectBySlug } from "./taxonomy";

// Paths are locale-relative, or fragments on the current document. Fragments
// keep search filters intact and don't restart a game to reach a section.
export type GuideChoice = { path: string; name: string; description: string };

const paths = {
  courses: "/kurzy", materials: "/materialy", search: "/hledat", map: "/mapa",
  daily: "/denni-kviz", review: "/opakovani", boards: "/zebricky",
  worlds: "/stale-hry", quests: "/stale-hry#quests",
  escape: "/unikovky", firstRoom: "/unikovky/observatory",
  together: "/hrat-spolecne", host: "/hrat-spolecne/nova", sets: "/hrat-spolecne/sady",
  teams: "/tymy", dashboard: "/prehled", profile: "/profil", settings: "/nastaveni",
  shop: "/obchod", marketplace: "/trziste",
  family: "/rodina", school: "/skola", pro: "/pro",
  contact: "/kontakt", about: "/o-nas", terms: "/podminky", privacy: "/ochrana-soukromi", cookies: "/zasady-cookies",
};
export type Destination = keyof typeof paths;
type Label = Exclude<keyof typeof guide, "resume">;

export function guideDestination(locale: Locale, key: Destination): GuideChoice {
  if (key in guide) {
    const [name, description] = guide[key as Label];
    return { path: paths[key], name: name[locale], description: description[locale] };
  }
  const { name, tag } = getHomeLobbyText(locale).games[key];
  return { path: paths[key], name, description: tag };
}

export function getGuideChoices(locale: Locale, route: string, last: LastCourse | null, loggedIn: boolean): GuideChoice[] {
  const [pathname, query] = route.split("#", 1)[0].split(/\?(.+)/);
  const parts = pathname.split("/").filter(Boolean);
  if (parts[0] === locale) parts.shift();
  const [page, section, item, mode, level, game] = parts;
  const current = "/" + parts.join("/");
  const params = new URLSearchParams(query);
  const lobby = getHomeLobbyText(locale).games;

  function choice(key: Label, path: string): GuideChoice {
    const [name, description] = guide[key];
    return { path, name: name[locale], description: description[locale] };
  }
  function links(...keys: Destination[]): GuideChoice[] {
    return keys.filter(key => paths[key] !== current).map(key => guideDestination(locale, key));
  }
  function account(action: "login" | "register", next?: string): GuideChoice {
    const target = action === "login" ? "prihlaseni" : "registrace";
    const href = authEntryHref(locale, target, next
      ? { next: `/${locale}${next}` }
      : { role: params.get("role"), next: params.get("next") });
    return choice(action, href.slice(locale.length + 1));
  }
  function resume(): GuideChoice[] {
    if (!last || !getCategoryBySlug(last.category)) return [];
    const path = lastCoursePath(last);
    if (path === current) return [];
    return [{ path, name: guide.resume[locale], description: last.title }];
  }

  switch (page) {
    case undefined:
      return [...resume(), ...links("courses", "daily", "together")];
    case "kurzy": {
      if (!section) return [...resume(), ...CATEGORIES.map(({ slug }) => choice(slug, `/kurzy/${slug}`))];
      const category = getCategoryBySlug(section);
      if (!category) return links("courses", "materials", "search");
      const { subject, grade, query: term } = readCourseCatalogState(category.slug, {
        predmet: params.get("predmet") ?? undefined, trida: params.get("trida") ?? undefined, q: params.get("q") ?? undefined,
      });
      const catalog = `/kurzy/${category.slug}`;
      const filters = courseCatalogQuery(subject?.slug, grade, term);
      // Spanish has courses but no materials yet. Never send a learner to an empty shelf.
      const materials = subject && subject.slug !== "spanelstina" ? `/materialy/${subject.slug}` : paths.materials;
      if (!item) return [
        choice("results", `#${COURSE_RESULTS_ANCHOR}`),
        choice("materials", materials),
        ...links("courses"),
      ];
      if (!/^[\w-]+$/.test(item)) return links("courses", "materials", "search");
      const course = `${catalog}/${item}`;
      const more = choice(category.slug, filters ? `${catalog}${filters}#${COURSE_RESULTS_ANCHOR}` : catalog);
      if (!mode) return [
        ...(last?.category === section && last.course === item ? resume() : []),
        choice("games", "#kurzy-kurzu"), choice("tests", "#testy-kurzu"), more, choice("materials", materials),
      ];
      return [
        ...(mode === "kurz" && game === "hra" && /^[1-5]$/.test(level)
          ? [choice("another", `${course}/kurz/${level}`)] : []),
        choice("overview", course), choice(mode === "test" ? "games" : "tests", course + (mode === "test" ? "#kurzy-kurzu" : "#testy-kurzu")), more,
      ];
    }
    case "materialy": {
      if (!section) return links("search", "courses", "map");
      const subject = getSubjectBySlug(section);
      const practice = subject
        ? choice("practice", "/kurzy/zakladni" + courseCatalogQuery(subject.slug))
        : links("courses")[0];
      if (!item) return [practice, ...links("materials", "search")];
      return [
        choice("contents", "#obsah-tematu"), practice,
        choice("materials", subject || section === "informatika" || section === "vytvarka" ? `/materialy/${section}` : paths.materials),
      ];
    }
    case "hledat":
      return links("courses", "materials", "worlds");
    case "stale-hry": {
      if (!section) return [choice("worlds", "#game-worlds"), choice("quests", "#quests"), ...links("daily")];
      const world = ["zakladna", "mazlicci", "farma", "mesto", "ekonomika"].includes(section);
      return [
        ...(!loggedIn && world ? [account("login", `/stale-hry/${section}`)] : []),
        ...links("quests", "worlds", "daily"),
      ];
    }
    case "unikovky":
      return section ? links("escape", "materials", "worlds") : links("firstRoom", "worlds", "together");
    case "hrat-spolecne":
      if (!section) return [
        choice("join", "#live-pin"), ...links("host"), choice("modes", "#mode-title"),
        ...(loggedIn ? links("sets") : []),
      ];
      if (section === "sady") {
        if (!loggedIn) return [account("login", paths.sets), ...links("together", "courses")];
        if (mode === "hra" && /^[\w-]+$/.test(item)) return [choice("another", `${paths.sets}/${item}`), ...links("sets", "host")];
        return links("sets", "host", "together", "teams");
      }
      if (section === "nova") return [choice("modes", "/hrat-spolecne#mode-title"), ...links(loggedIn ? "sets" : "courses", "together")];
      return links("together", "host", "daily");
    case "denni-kviz":
      return links("boards", loggedIn ? "review" : "courses", "together");
    case "prehled":
      return [...resume(), ...links("courses", loggedIn ? "review" : "materials", "worlds")];
    case "prihlaseni":
    case "registrace":
      return [
        ...(loggedIn ? links("dashboard") : [account(page === "prihlaseni" ? "register" : "login")]),
        ...links(page === "registrace" ? "terms" : "contact", "privacy"),
      ];
    case "nastaveni":
    case "profil":
    case "pokoj":
      return loggedIn ? links("profile", "settings", "dashboard", "shop")
        : [account("login", `/${page}`), ...links("settings", "privacy", "contact")];
    case "tymy":
    case "ucitele":
    case "pracovni-listy":
    case "tabule":
      return loggedIn ? links("teams", "sets", "host", "school") : [account("login", paths.teams), ...links("together", "school")];
    case "zaci":
      return links("courses", "together", loggedIn ? "teams" : "materials");
    case "zebricky":
    case "hrac":
    case "parta":
    case "raidy":
      return links("boards", "daily", "together", loggedIn ? "profile" : "worlds");
    case "obchod":
      return [{ path: "#zbozi", name: lobby.shop.name, description: lobby.shop.tag }, ...links("marketplace", loggedIn ? "profile" : "courses")];
    case "trziste":
      return links("shop", loggedIn ? "profile" : "courses", "contact");
    case "pro":
    case "rodina":
    case "skola":
    case "platba":
      return links("pro", "family", "school", "contact");
    case "kontakt":
      return links("about", "privacy", "terms");
    case "o-nas":
      return links("courses", "together", "contact");
    case "ochrana-soukromi":
    case "podminky":
    case "zasady-cookies":
      return links("privacy", "terms", "cookies", "contact");
    case "mapa":
    case "opakovani":
    case "konstelace":
    case "zaznam-uceni":
    case "kalendar-uceni":
    case "karty-uspechu":
    case "rok-v-kostce":
    case "strom-znalosti":
      return [...resume(), ...links("courses", loggedIn ? "review" : "materials", "dashboard")];
    case "uhni":
    case "lukostrelba":
    case "zavod-promen":
    case "exp":
    case "pribehy":
    case "tvurce-her":
      return links("worlds", "escape", "together");
    default:
      // Also useful for experiments, study tools and an unknown or missing URL.
      return links("search", "materials", "courses");
  }
}
