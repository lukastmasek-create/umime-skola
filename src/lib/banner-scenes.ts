// Živá vrstva nad pozadím profilu: kostičkové postavičky (mraky, ptáci, ryby, lodě, netopýři…) a částice
// (hvězdy, sníh, bubliny, světlušky, jiskry, listí, déšť) podle tématu pozadí. Čistá data, kreslí BannerVoxels.

export type ParticleKind = "star" | "snow" | "bubble" | "firefly" | "ember" | "leaf" | "petal" | "sparkle" | "rain" | "confetti" | "sand";
export type SpriteKind = "cloud" | "bird" | "fish" | "boat" | "comet" | "bat" | "balloon" | "ufo" | "jelly" | "butterfly" | "ghost";

export type BannerScene = {
  particles: { kind: ParticleKind; count: number; colors?: string[] }[];
  sprites: { kind: SpriteKind; count: number; colors?: string[] }[];
  lightning?: boolean;
};

// Kostičkové obrázky: každý řádek je řada kostek, písmena jsou barvy z palety skřítka, tečka je prázdno.
// Dvě varianty = dva snímky (mávání křídly, vlnění chapadel).
export const SPRITES: Record<SpriteKind, { frames: string[][]; palette: Record<string, string>; scale: number; speed: number; bob: number; dir?: 1 | -1 }> = {
  cloud: {
    frames: [["...WWW......", ".WWWWWWW.WW.", "WWWWWWWWWWWW", ".SSSSSSSSSS."]],
    palette: { W: "#ffffff", S: "#dfe6f5" }, scale: 1.4, speed: 6, bob: 1,
  },
  bird: {
    frames: [["K...K", ".KKK.", "..K.."], [".....", "KKKKK", "..K.."]],
    palette: { K: "#2a2340" }, scale: 1, speed: 26, bob: 6,
  },
  fish: {
    frames: [["O.OOO.", "OOOOEO", "O.OOO."], [".OOOO.", "OOOOEO", ".OOOO."]],
    palette: { O: "#ff9f43", E: "#16132b" }, scale: 1, speed: 18, bob: 4,
  },
  boat: {
    frames: [["...W...", "...WW..", "...WWW.", "...M...", "BBBBBBB", ".BBBBB."]],
    palette: { W: "#ffffff", M: "#8a5a3c", B: "#a0522d" }, scale: 1.2, speed: 8, bob: 3,
  },
  comet: {
    frames: [["....WY", "..YYYY", "YY..Y."]],
    palette: { W: "#ffffff", Y: "#ffd24d" }, scale: 1, speed: 60, bob: 0,
  },
  bat: {
    frames: [["K.....K", "KK.K.KK", ".KKKKK.", "...K..."], ["...K...", "..KKK..", "KKKKKKK", "K..K..K"]],
    palette: { K: "#1d1830" }, scale: 1, speed: 30, bob: 8,
  },
  balloon: {
    frames: [[".RRR.", "RRWRR", "RRRRR", ".RRR.", "..L..", ".BBB."]],
    palette: { R: "#ff5a5a", W: "#ffd0d0", L: "#5d5a73", B: "#8a5a3c" }, scale: 1.2, speed: 5, bob: 5,
  },
  ufo: {
    frames: [["..GGG..", ".SSSSS.", "SYSYSYS"], ["..GGG..", ".SSSSS.", "SSYSYSS"]],
    palette: { G: "#7fd8ff", S: "#cfc8e4", Y: "#ffd24d" }, scale: 1.1, speed: 22, bob: 6,
  },
  jelly: {
    frames: [[".PPP.", "PPPPP", "P.P.P", "P.P.P"], [".PPP.", "PPPPP", ".P.P.", ".P.P."]],
    palette: { P: "#ff9ee6" }, scale: 1.1, speed: 6, bob: 10,
  },
  butterfly: {
    frames: [["PP.PP", "PPKPP", ".PKP."], [".P.P.", ".PKP.", "..K.."]],
    palette: { P: "#ff9ec7", K: "#2a2340" }, scale: .9, speed: 14, bob: 10,
  },
  ghost: {
    frames: [[".WWW.", "WKWKW", "WWWWW", "W.W.W"], [".WWW.", "WKWKW", "WWWWW", ".W.W."]],
    palette: { W: "#f4f1ea", K: "#16132b" }, scale: 1.1, speed: 10, bob: 8,
  },
};

const P = (kind: ParticleKind, count: number, colors?: string[]) => ({ kind, count, colors });
const S = (kind: SpriteKind, count: number, colors?: string[]) => ({ kind, count, colors });
const NIGHT = [P("star", 46)];

export const BANNER_SCENES: Record<string, BannerScene> = {
  sunset: { particles: [P("sparkle", 10, ["#fff3c4"])], sprites: [S("cloud", 3, ["#ffd0e0", "#ffb2c8"]), S("bird", 4)] },
  ocean: { particles: [P("bubble", 22)], sprites: [S("fish", 4), S("boat", 1)] },
  forest: { particles: [P("leaf", 18)], sprites: [S("butterfly", 3), S("bird", 3)] },
  galaxy: { particles: [...NIGHT, P("sparkle", 12, ["#b8c1ff", "#ff9ee6"])], sprites: [S("comet", 1), S("ufo", 1)] },
  candy: { particles: [P("confetti", 34)], sprites: [S("balloon", 3, ["#ff7ab8", "#ffd0e8"]), S("balloon", 2, ["#7ad0ff", "#d0f0ff"])] },
  "night-city": { particles: [...NIGHT, P("sparkle", 14, ["#ffd24d", "#ff9ec7"])], sprites: [S("ufo", 1), S("comet", 1)] },
  "treasure-map": { particles: [P("sparkle", 22, ["#ffd24d", "#fff3c4"])], sprites: [S("bird", 2, ["#e0362c"]), S("boat", 1)] },
  "pirate-night": { particles: [...NIGHT, P("firefly", 8)], sprites: [S("boat", 1), S("bat", 3)] },
  storm: { particles: [P("rain", 80)], sprites: [S("cloud", 4, ["#7a86a8", "#5a6688"])], lightning: true },
  "forest-glade": { particles: [P("firefly", 18), P("leaf", 8)], sprites: [S("butterfly", 4)] },
  "castle-day": { particles: [P("sparkle", 6, ["#fff4c0"])], sprites: [S("cloud", 3), S("bird", 4), S("balloon", 1)] },
  "castle-night": { particles: [...NIGHT, P("firefly", 10)], sprites: [S("bat", 4), S("ghost", 1)] },
  "deep-sea": { particles: [P("bubble", 30)], sprites: [S("fish", 5, ["#5ab8ff"]), S("jelly", 2)] },
  jellyfish: { particles: [P("bubble", 20), P("sparkle", 10, ["#78f0ff", "#ff96e6"])], sprites: [S("jelly", 5), S("jelly", 3, ["#78f0ff"])] },
  snow: { particles: [P("snow", 70)], sprites: [S("cloud", 3)] },
  "town-space": { particles: [...NIGHT], sprites: [S("ufo", 2), S("comet", 1)] },
  "town-pirate": { particles: [P("sparkle", 8, ["#ffffff"])], sprites: [S("cloud", 3), S("boat", 2), S("bird", 3)] },
  "town-forest": { particles: [P("firefly", 20)], sprites: [S("butterfly", 3, ["#ff6fd8"])] },
  "town-castle": { particles: [P("petal", 10)], sprites: [S("cloud", 3), S("balloon", 2), S("bird", 3)] },
  "town-sea": { particles: [P("bubble", 18)], sprites: [S("fish", 4), S("boat", 1)] },
  spring: { particles: [P("petal", 30)], sprites: [S("butterfly", 4), S("bird", 2)] },
  summer: { particles: [P("sparkle", 14, ["#ffffff"])], sprites: [S("cloud", 2), S("boat", 2), S("bird", 3)] },
  autumn: { particles: [P("leaf", 34)], sprites: [S("bird", 4), S("cloud", 2)] },
  christmas: { particles: [P("snow", 60), ...NIGHT.map((p) => ({ ...p, count: 20 }))], sprites: [S("cloud", 2)] },
  halloween: { particles: [P("star", 20), P("ember", 10)], sprites: [S("bat", 5), S("ghost", 2)] },
  volcano: { particles: [P("ember", 46)], sprites: [S("cloud", 3, ["#5a4a5a", "#3a2a3a"])] },
  desert: { particles: [P("sand", 40)], sprites: [S("cloud", 2), S("bird", 2)] },
  aurora: { particles: [...NIGHT, P("sparkle", 18, ["#3dff9a", "#b06bff"])], sprites: [S("comet", 1)] },
  dino: { particles: [P("leaf", 10)], sprites: [S("cloud", 3), S("bird", 3, ["#7a4a3a"])] },
  rainbow: { particles: [P("confetti", 26), P("sparkle", 12)], sprites: [S("cloud", 3), S("balloon", 2)] },
  "craft-nebula": { particles: [...NIGHT, P("sparkle", 20, ["#ff6ad5", "#50aaff"])], sprites: [S("comet", 2)] },
  "craft-reef": { particles: [P("bubble", 24)], sprites: [S("fish", 6), S("jelly", 1)] },
  "craft-grove": { particles: [P("firefly", 22), P("leaf", 10)], sprites: [S("butterfly", 3)] },
  "craft-forge": { particles: [P("ember", 50)], sprites: [] },
  "craft-moonlight": { particles: [...NIGHT, P("firefly", 12)], sprites: [S("bat", 3)] },
  "craft-comet-trail": { particles: [...NIGHT], sprites: [S("comet", 3)] },
  "craft-lagoon": { particles: [P("bubble", 18), P("sparkle", 14, ["#ffffff"])], sprites: [S("fish", 4)] },
  "craft-amber-forest": { particles: [P("leaf", 30, ["#ffbe46", "#ff9a28", "#e07a1a"]), P("firefly", 10)], sprites: [S("butterfly", 2, ["#ffbe46"])] },
  "craft-throne": { particles: [P("sparkle", 30, ["#ffe68c", "#ffffff"]), P("confetti", 16, ["#ffd24d", "#ffe68c"])], sprites: [] },
  "craft-dragon-lair": { particles: [P("ember", 40)], sprites: [S("bat", 4)] },
};

export function getBannerScene(id: string | null | undefined): BannerScene {
  return (id && BANNER_SCENES[id]) || { particles: [P("sparkle", 16)], sprites: [S("cloud", 2)] };
}
