import type { Locale } from "@/i18n/config";
import { getIdleText } from "@/i18n/idle";
import { getRoomText } from "@/i18n/room";
import { guide } from "@/i18n/guide";
import { getHomeLobbyText } from "@/i18n/home-lobby";
import { replies } from "@/i18n/home-guide-answers";
import { npc } from "@/i18n/home-guide";
import { getSubjectText } from "@/i18n/subjects";
import { COURSE_RESULTS_ANCHOR, courseCatalogQuery } from "./course-catalog-state";
import { guideDestination, type Destination, type GuideChoice } from "./guide-choices";
import { SUBJECTS, type CategorySlug } from "./taxonomy";

export type Prompt = "who" | "surprise" | "earn" | "play" | "dress" | "learn" | "secret";
export type Reply = {
  text: string;
  links: GuideChoice[];
  prompts: Prompt[];
  progress?: boolean;
  reaction: "!" | "?" | "♥" | "★";
};
export const openingPrompts: Prompt[] = ["earn", "surprise", "who"];

// Fold Latin accents (including Czech typed without diacritics) without
// removing kana voicing or changing Cyrillic letters.
function fold(value: string) {
  return value.toLowerCase().normalize("NFD").replace(/([a-z])\p{M}+/gu, "$1")
    .normalize("NFC").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

const subjects: Record<string, RegExp> = {
  matematika: /matematik|matik|mathe|\bmath|matematic|rechnen|zlomk|fractions?|математ|数学|算数/,
  cestina: /cestin|cesky jazyk|\bcj\b|vyjmenovan|pravopis/,
  anglictina: /anglict|anglin|\baj\b|english|англ|英語/,
  nemcina: /nemcin|deutsch|german/,
  francouzstina: /francouz|french/,
  spanelstina: /spanelstin|spanish/,
  rustina: /rustin|russian/,
  dejepis: /dejepis|histori|history/,
  prirodopis: /prirod|biolog/,
  zemepis: /zemepis|geograf|geograph/,
  fyzika: /fyzik|physic/,
  chemie: /chemi/,
  literatura: /literatur/,
  hudebka: /hudeb|music/,
  obcanka: /obcan|civics/,
};

const destinations: [Destination, RegExp][] = [
  ["settings", /nastaven|pismo|zvuk|animac|jazyk|theme|language|sound|font|settings|einstellung|настрой|налашту|設定|ajustes|parametre/],
  ["boards", /zebric|poradi|rank|leaderboard|rangliste|рейтинг|ランキング|clasifica|classement/],
  ["review", /opakov|chyby|zopakov|mistake|review|revision|wiederhol|повтор|復習|repas/],
  ["quests", /ukoly|mise|quests?|mission|aufgabe|задани|завдан|クエスト|mision/],
  ["dashboard", /pokrok|prehled|vysledk|statistik|progress|dashboard|fortschritt|прогресс|прогрес|進捗|progreso/],
  ["materials", /material|ucebni|vysvetl|explain|教材|материал|матеріал/],
  ["map", /\bmap|karte|карт|マップ|carte/],
  ["marketplace", /trh|market|markt|рынок|ринок|マーケット|mercado|marche/],
  ["shop", /obchod|koupit|shop|store|kaufen|магазин|ショップ|tienda|boutique/],
  ["teams", /\btym|trid[ayu]|\bteam|classroom|klasse|класс|клас|クラス|equipo|equipe/],
  ["school", /ucitel|pro skol|teacher|lehrer|учител|вчител|先生|profesor|enseignant/],
  ["family", /rodic|rodin|parent|famil|eltern|семь|родител|батьк|家族/],
  ["pro", /ucimepro|\bpro$|plati|zdarma|kolik stoji|predplat|price|cost|free|premium|kosten|цен|цін|料金|precio|prix/],
  ["contact", /kontakt|podpor|nefung|problem|contact|support|bug|broken|помощ|допомог|問い合わせ|hilfe|ayuda|aide/],
  ["privacy", /soukrom|udaje|privacy|datenschutz|конфиден|приват|プライバシー|privacidad|confidentialite/],
  ["cookies", /cookie/],
  ["terms", /podmink|terms|regeln|условия|умови|規約|condicion/],
  ["about", /o nas|co je to|co je ucime|about|what is this|uber uns|о нас|про нас|このサイト|quienes|qui sommes/],
  ["search", /hledat|vyhled|search|such|поиск|пошук|検索|busca|recherch/],
  ["worlds", /\bhr[yua]|hrat|zahrat|svet|games?|play|spiel|игр|гри|грати|ゲーム|jugar|juegos|jouer|jeux/],
];

const trails: Destination[] = ["firstRoom", "daily", "map", "worlds", "quests"];

// Only catalogued paths can leave the dialog. Never put a child's question
// in a URL, a remote request or browser storage.
export function answerGuide(locale: Locale, input: { prompt: Prompt } | { question: string },
  home: GuideChoice[], signedIn: boolean, previous?: Reply): Reply {
  const q = "question" in input ? fold(input.question) : "";
  const lobby = getHomeLobbyText(locale);
  const links = (...keys: Destination[]) => keys.map(key => guideDestination(locale, key));
  const choice = (key: Exclude<keyof typeof guide, "resume">, path: string): GuideChoice =>
    ({ path, name: guide[key][0][locale], description: guide[key][1][locale] });
  const reply = (text: string, actions: GuideChoice[], prompts: Prompt[] = ["learn", "play", "surprise"],
    reaction: Reply["reaction"] = "!"): Reply => ({ text, links: actions, prompts, reaction });
  const found = (actions: GuideChoice[]) => reply(replies.found[locale], actions);
  const matches = (label: string) => locale === "ja" ? q.includes(fold(label)) : (" " + q + " ").includes(" " + fold(label) + " ");

  function respond(prompt: Prompt): Reply {
    switch (prompt) {
      case "who": return reply(replies.who[locale], [], ["secret", "dress", "play"], "♥");
      case "secret": return reply(replies.secret[locale], links("firstRoom", "escape"), ["surprise", "learn"], "★");
      case "play": return reply(replies.play[locale], links("together", "host"), ["earn", "learn", "secret"]);
      case "earn": return {
        ...reply(replies.earn[locale], links("courses", "shop", "daily"), ["dress", "play", "surprise"], "★"),
        progress: signedIn,
      };
      case "dress": return reply(replies.dress[locale], links("profile", "shop"), ["earn", "who"], "♥");
      case "learn": return reply(replies.learn[locale], links("courses", "materials", "review"), ["play", "earn", "surprise"]);
      case "surprise": {
        const choices = links(...trails).filter(item => item.path !== previous?.links[0]?.path);
        const pick = choices[Math.floor(Math.random() * choices.length)];
        return reply(replies.adventure[locale], [pick], ["surprise", "secret", "play"], "★");
      }
    }
  }

  if ("prompt" in input) return respond(input.prompt);
  if (/jak se mas|jak se vede|how are you|wie geht|как дела|як справи|元気|como estas|comment ca va/.test(q))
    return reply(replies.mood[locale], [], ["secret", "who", "surprise"], "♥");
  if (/jak (to|web|stranka) funguje|jak funguje (tenhle|tento|tato|tahle|web|ucime)|^jak funguje$|co (tu|tady) muzu|co je ucime|co je to za|how does (this|the site) work|what (is this|can i do)|wie funktioniert|как это работает|як це працює|このサイトは|como funciona|comment ca marche/.test(q) &&
      !/kviz|kurz|xp|body|hrat|obchod|postav|ucimepro|farma|test|trh|profil/.test(q))
    return reply(replies.site[locale], home, ["learn", "play", "who"]);
  if (/kdo jsi|kdo ses|kdo si|who are you|wer bist|кто ты|хто ти|誰|quien eres|qui es tu/.test(q)) return respond("who");
  if (/taj|secret|geheim|тайн|таєм|秘密|secreto|observator|hvezdarn/.test(q) ||
      ((previous?.text === replies.who[locale] || previous?.text === replies.mood[locale]) && /^(ano|jo|ukaz|yes|sure|ja|да|так|はい|si|oui)$/.test(q))) return respond("secret");
  if (/prekvap|nahod|nudim|surprise|random|bored|uberrasch|удиви|здивуй|おまかせ|sorprend/.test(q)) return respond("surprise");
  if (/spolecn|pripoji|kamarad|kamos|zalozit hru|vytvorit hru|\b(kod|pin|join|host|code|freunde|codigo)\b|\d{6}|multiplayer|friend|together|gemeinsam|beitret|друз|друзя|код|войти в игру|приєднат|友達|参加|amig|partida|rejoindre|entre amis/.test(q)) return respond("play");
  if (/unikov|escape|flucht|квест|脱出|evasion/.test(q)) return respond("secret");
  const room = getRoomText(locale);
  if (/pokoj|my room|bedroom|zimmer|комнат|кімнат|部屋|habitacion|chambre|sbirk|kart[yua]|collection|cards/.test(q) || matches(room.nav)) {
    return reply(room.subtitle, [
      { path: "/pokoj", name: room.roomTab, description: room.subtitle },
      { path: "/pokoj?tab=cards", name: room.cardsTab, description: room.cardsHint },
    ], ["earn", "dress", "surprise"]);
  }
  if (/avatar|postav|vzhled|ramec|oblec|character|outfit|figur|персонаж|геро|キャラ|personaje|personnage/.test(q)) return respond("dress");
  if (/\bxp\b|\bbod(y|u|ik)|uroven|zkusen|level|points?|punkte|балл|бали|очки|レベル|ポイント|puntos/.test(q)) return respond("earn");
  if (/pokrac|posledni kurz|resume|continue|fortsetz|продолж|продовж|続き|continu|reprendre/.test(q)) {
    const resume = home.find(item => item.path.startsWith("/kurzy/"));
    return resume ? found([resume]) : respond("learn");
  }
  if (/prihlas|registr|ucet|heslo|sign in|log ?in|register|account|password|anmeld|konto|войти|акаунт|аккаунт|ログイン|登録|cuenta|iniciar sesion|compte|connecter/.test(q)) {
    return signedIn ? found(links("profile", "settings")) : reply(replies.account[locale],
      [choice("register", "/registrace"), choice("login", "/prihlaseni"), ...links("contact")]);
  }
  if (/kviz|^denni$|quiz|^daily$|викторин|вікторин|クイズ|cuestionario/.test(q) || matches(lobby.games.daily.name))
    return reply(lobby.promoText, links("daily", "boards"), ["earn", "play", "surprise"]);

  const category: CategorySlug | undefined = /maturit|final exam|abitur/.test(q) ? "maturita"
    : /prijim|entrance exam/.test(q) ? "prijimacky" : /stredni|high school/.test(q) ? "stredni"
    : /zakladni|primary school/.test(q) ? "zakladni" : undefined;
  const labels = getSubjectText(locale).labels;
  const subject = SUBJECTS.find(({ value, slug }) => matches(labels[value]) || subjects[slug]?.test(q));
  if (subject || category) {
    const grade = q.match(/\b([1-9]) (?:trid|rocnik)|\b(?:grade|year) ([1-9])\b/);
    const year = Number(grade?.[1] ?? grade?.[2]);
    const school = category ?? "zakladni";
    const filter = courseCatalogQuery(subject?.slug, year && (school === "zakladni" || (school === "stredni" && year <= 4)) ? year : undefined);
    const course = choice(school, "/kurzy/" + school + filter + "#" + COURSE_RESULTS_ANCHOR);
    if (subject) course.description = labels[subject.value];
    return found([course, ...links("courses")]);
  }

  const idle = getIdleText(locale);
  const slugs = ["zakladna", "mazlicci", "farma", "mesto", "ekonomika"];
  const world = idle.games.findIndex(({ name }, i) => matches(name) || q.includes(slugs[i].slice(0, -1)));
  if (world !== -1) {
    const { name, description } = idle.games[world];
    return reply(description, [{
      name, path: "/stale-hry/" + slugs[world], description: signedIn ? idle.savedProgress : idle.accountRequired,
    }, ...links("worlds")], ["earn", "surprise", "play"]);
  }
  if (/ucitel|teachers?/.test(q)) return found(links("school", "teams", "host"));
  if (/profil/.test(q)) return found(links("profile", "settings"));
  if (/kurz|ucit|procvi|predmet|test|course|learn|practi[sc]|study|lernen|kurs|учить|курс|вчити|勉強|コース|curso|aprender|cours|apprendre/.test(q)) return respond("learn");
  for (const [key, pattern] of destinations) {
    const target = guideDestination(locale, key);
    if (pattern.test(q) || matches(target.name)) {
      if (key === "worlds") return reply(idle.subtitle, links("worlds", "escape", "quests"), ["play", "surprise", "earn"]);
      if (key === "shop") return reply(replies.earn[locale], links("shop", "marketplace"), ["dress", "earn"]);
      return reply(replies.found[locale] + " " + target.description, [target]);
    }
  }
  if (/dik|dekuj|thanks?|danke|спасибо|дякую|ありがと|gracias|merci/.test(q))
    return reply(replies.thanks[locale], home, openingPrompts, "♥");
  if (/^(ahoj|cau|zdar|cauky|dobry den|hi|hello|hey|hallo|привет|привіт|こんにちは|hola|bonjour|salut|kde zacit|where do i start|help|pomoc)$/.test(q))
    return reply(npc.welcome[locale] + " " + npc.greeting[locale], home, openingPrompts);
  return reply(replies.lost[locale], links("search"), ["learn", "play", "who"], "?");
}
