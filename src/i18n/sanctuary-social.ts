import type { Locale } from "@/i18n/config";

export type SocialText = {
  // Veřejný profil
  publicTitle: string;
  publicIntro: string;
  enableLabel: string;
  enableOnWarning: string;
  alwaysVisible: string;
  neverVisible: string;
  showName: string;
  showLevel: string;
  showRank: string;
  showAchievements: string;
  allowFriendRequests: string;
  allowReactions: string;
  shareLink: string;
  copy: string;
  copied: string;
  regenerate: string;
  regenerateConfirm: string;
  regenerateHint: string;
  disabledHint: string;
  saving: string;
  // Přátelé
  friendsTitle: string;
  friendsEmpty: string;
  incomingTitle: string;
  outgoingTitle: string;
  accept: string;
  decline: string;
  cancel: string;
  remove: string;
  removeConfirm: string;
  unavailableFriend: string;
  noName: string;
  openProfile: string;
  needPublic: string;
  // Reakce
  reactionsTitle: string;
  reactionsEmpty: string;
  reactionsOff: string;
  reactionNames: Record<"star" | "clap" | "fire" | "heart", string>;
  // Společné
  loading: string;
  retry: string;
  loadError: string;
  actionError: string;
  // Veřejná stránka
  publicPageTitle: string;
  unavailableTitle: string;
  unavailableBody: string;
  level: string;
  rank: string;
  achievements: string;
  comparisonTitle: string;
  comparisonShared: string;
  comparisonMine: string;
  comparisonTheirs: string;
  addFriend: string;
  requestSent: string;
  alreadyFriends: string;
  respondInSocial: string;
  signIn: string;
  enableOwnFirst: string;
  react: string;
  backHome: string;
  anonymousPlayer: string;
};

const cs: SocialText = {
  publicTitle: "Veřejný profil",
  publicIntro: "Ve výchozím stavu je tvůj profil soukromý. Zapnutím vytvoříš odkaz, který může otevřít kdokoliv, kdo ho dostane. Profil se nikde nevypisuje ani nevyhledává.",
  enableLabel: "Zveřejnit profil odkazem",
  enableOnWarning: "Cizí lidé, kteří odkaz mají, uvidí tvého avatara, rámeček, pozadí a titul a to, co si níže zapneš.",
  alwaysVisible: "Vždy viditelné při zapnutí: avatar, rámeček, pozadí, titul a barvy nasazeného avatara.",
  neverVisible: "Nikdy se nezveřejní: e-mail, škola, body, odemčené věci, série ani historie učení, tým a oblíbené.",
  showName: "Ukázat mé jméno",
  showLevel: "Ukázat mou úroveň",
  showRank: "Ukázat mé pořadí",
  showAchievements: "Ukázat splněné úspěchy",
  allowFriendRequests: "Přijímat žádosti o přátelství",
  allowReactions: "Povolit reakce (počítají se jen součty)",
  shareLink: "Odkaz na profil",
  copy: "Kopírovat",
  copied: "Zkopírováno",
  regenerate: "Vytvořit nový odkaz",
  regenerateConfirm: "Starý odkaz přestane fungovat. Pokračovat?",
  regenerateHint: "Nový odkaz zneplatní ten starý. Přátelé a reakce zůstanou.",
  disabledHint: "Profil je vypnutý, odkaz nic neukazuje.",
  saving: "Ukládám…",
  friendsTitle: "Přátelé",
  friendsEmpty: "Zatím tu nikdo není. Pošli odkaz na svůj profil nebo otevři cizí a pošli žádost.",
  incomingTitle: "Přijaté žádosti",
  outgoingTitle: "Odeslané žádosti",
  accept: "Přijmout",
  decline: "Odmítnout",
  cancel: "Zrušit žádost",
  remove: "Odebrat",
  removeConfirm: "Opravdu odebrat z přátel?",
  unavailableFriend: "Tenhle hráč už profil nezveřejňuje",
  noName: "Hráč",
  openProfile: "Otevřít profil",
  needPublic: "Pro žádosti o přátelství musí být tvůj profil veřejný.",
  reactionsTitle: "Reakce",
  reactionsEmpty: "Zatím žádné reakce.",
  reactionsOff: "Reakce jsou vypnuté. Zapni je výše.",
  reactionNames: { star: "Hvězda", clap: "Potlesk", fire: "Oheň", heart: "Srdce" },
  loading: "Načítám…",
  retry: "Zkusit znovu",
  loadError: "Společenskou část se nepodařilo načíst.",
  actionError: "Akce se nepovedla.",
  publicPageTitle: "Profil hráče",
  unavailableTitle: "Profil není dostupný",
  unavailableBody: "Tenhle odkaz nikam nevede nebo ho majitel nezveřejnil.",
  level: "Úroveň",
  rank: "Pořadí",
  achievements: "Úspěchy",
  comparisonTitle: "Srovnání úspěchů",
  comparisonShared: "Společné",
  comparisonMine: "Jen moje",
  comparisonTheirs: "Jen jeho/její",
  addFriend: "Přidat do přátel",
  requestSent: "Žádost odeslána",
  alreadyFriends: "Jste přátelé",
  respondInSocial: "Žádost čeká na tebe v sekci Přátelé na tvém profilu.",
  signIn: "Přihlas se, abys mohl/a reagovat a přidávat přátele.",
  enableOwnFirst: "Zapni si nejdřív vlastní veřejný profil.",
  react: "Reagovat",
  backHome: "Zpět na web",
  anonymousPlayer: "Hráč",
};

const en: SocialText = {
  publicTitle: "Public profile",
  publicIntro: "Your profile is private by default. Turning this on creates a link that anyone who has it can open. The profile is never listed or searchable.",
  enableLabel: "Share my profile by link",
  enableOnWarning: "People who have the link will see your avatar, frame, banner and title, plus whatever you switch on below.",
  alwaysVisible: "Always visible when on: avatar, frame, banner, title and the colors of your equipped avatar.",
  neverVisible: "Never shared: email, school, points, unlocked items, streak or learning history, team and favorites.",
  showName: "Show my name",
  showLevel: "Show my level",
  showRank: "Show my rank",
  showAchievements: "Show completed achievements",
  allowFriendRequests: "Accept friend requests",
  allowReactions: "Allow reactions (only totals are counted)",
  shareLink: "Profile link",
  copy: "Copy",
  copied: "Copied",
  regenerate: "Create a new link",
  regenerateConfirm: "The old link will stop working. Continue?",
  regenerateHint: "A new link invalidates the old one. Friends and reactions stay.",
  disabledHint: "Your profile is off, so the link shows nothing.",
  saving: "Saving…",
  friendsTitle: "Friends",
  friendsEmpty: "Nobody here yet. Share your profile link, or open someone else's and send a request.",
  incomingTitle: "Incoming requests",
  outgoingTitle: "Sent requests",
  accept: "Accept",
  decline: "Decline",
  cancel: "Cancel request",
  remove: "Remove",
  removeConfirm: "Really remove this friend?",
  unavailableFriend: "This player no longer shares a profile",
  noName: "Player",
  openProfile: "Open profile",
  needPublic: "Your profile must be public to use friend requests.",
  reactionsTitle: "Reactions",
  reactionsEmpty: "No reactions yet.",
  reactionsOff: "Reactions are off. Turn them on above.",
  reactionNames: { star: "Star", clap: "Clap", fire: "Fire", heart: "Heart" },
  loading: "Loading…",
  retry: "Try again",
  loadError: "Could not load the social section.",
  actionError: "That did not work.",
  publicPageTitle: "Player profile",
  unavailableTitle: "Profile unavailable",
  unavailableBody: "This link leads nowhere, or the owner has not shared it.",
  level: "Level",
  rank: "Rank",
  achievements: "Achievements",
  comparisonTitle: "Achievement comparison",
  comparisonShared: "Both",
  comparisonMine: "Only mine",
  comparisonTheirs: "Only theirs",
  addFriend: "Add friend",
  requestSent: "Request sent",
  alreadyFriends: "You are friends",
  respondInSocial: "This request is waiting for you in the Friends section of your profile.",
  signIn: "Sign in to react and add friends.",
  enableOwnFirst: "Turn on your own public profile first.",
  react: "React",
  backHome: "Back to the site",
  anonymousPlayer: "Player",
};

const T: Record<Locale, SocialText> = { cs, en, de: en, ru: en, uk: en, ja: en, es: en, fr: en };

export function getSocialText(locale: Locale): SocialText {
  return T[locale] ?? en;
}
