import type { FormModel, Paint } from "./voxel-forms";
import { Grid } from "./voxel-forms";

/**
 * Original Voxel Evolution character families. Uses the site's existing Grid,
 * baked surface mesher, animated parts, lights, and emitters.
 * Coordinates: x = left/right, y = up, z = forward.
 * These are visual character figures; unlocks are deliberately unchanged.
 */
export const EVOLUTION_CHARACTER_IDS = [
  "star-guardian", "moon-spirit", "comet-knight",
  "forest-guardian", "crystal-fox", "mushroom-mage",
  "clockwork-explorer", "arcane-automaton", "neon-drone",
  "coral-knight", "abyssal-spirit", "pearl-guardian",
  "phoenix-warrior", "dragon-sage", "dream-creature",
] as const;
export type EvolutionCharacterId = typeof EVOLUTION_CHARACTER_IDS[number];

const COLORS: Record<string, [Paint, Paint, Paint]> = {
  celestial: ["#344786", "#9d8aff", "#ffe29a"],
  nature: ["#326b4d", "#8ad86c", "#e7c68b"],
  mechanical: ["#46536b", "#6ce8ed", "#f7bf68"],
  ocean: ["#216b89", "#7ee4d9", "#ffb8ad"],
  mythical: ["#763a70", "#ff9565", "#ffdb86"],
};
const FAMILY: Record<EvolutionCharacterId, keyof typeof COLORS> = {
  "star-guardian": "celestial", "moon-spirit": "celestial", "comet-knight": "celestial",
  "forest-guardian": "nature", "crystal-fox": "nature", "mushroom-mage": "nature",
  "clockwork-explorer": "mechanical", "arcane-automaton": "mechanical", "neon-drone": "mechanical",
  "coral-knight": "ocean", "abyssal-spirit": "ocean", "pearl-guardian": "ocean",
  "phoenix-warrior": "mythical", "dragon-sage": "mythical", "dream-creature": "mythical",
};
export function isEvolutionCharacter(id: string | undefined): id is EvolutionCharacterId {
  return id !== undefined && Object.prototype.hasOwnProperty.call(FAMILY, id);
}

function eyes(g: Grid, glow: Paint) {
  for (const x of [-2, 2]) {
    g.box(x, x + 1, 15, 17, 5, 6, glow);
    g.fine(x + .25, 17.25, 6.25, "#ffffff");
  }
  g.box(-1, 1, 12, 12, 5, 6, "#30243d");
}
function humanoid(g: Grid, base: Paint, trim: Paint, glow: Paint) {
  g.part("left-leg", { pivot: [-2, 5, 0], anim: { kind: "swing", axis: "x", amp: .12, speed: 2 } }, () => {
    g.ellipsoid(-2, 3, 0, 2, 4, 2, base);
    g.box(-4, -1, 0, 1, 0, 3, trim);
  });
  g.part("right-leg", { pivot: [2, 5, 0], anim: { kind: "swing", axis: "x", amp: .12, speed: 2, phase: Math.PI } }, () => {
    g.ellipsoid(2, 3, 0, 2, 4, 2, base);
    g.box(1, 4, 0, 1, 0, 3, trim);
  });
  g.ellipsoid(0, 9, 0, 5, 6, 3, base);
  g.box(-2, 2, 7, 11, 3, 4, trim);
  g.box(-1, 1, 8, 10, 5, 5, glow);
  for (const side of [-1, 1]) {
    g.part(side < 0 ? "left-arm" : "right-arm", {
      pivot: [side * 5, 12, 0], anim: { kind: "swing", axis: "z", amp: .14, speed: 2.2, phase: side < 0 ? 0 : Math.PI },
    }, () => {
      g.ellipsoid(side * 7, 9, 0, 2, 4, 2, base);
      g.ellipsoid(side * 6, 12, 0, 3, 2, 3, trim);
      g.ellipsoid(side * 7, 5, 0, 2, 2, 2, glow);
    });
  }
  g.part("head", { pivot: [0, 15, 0], anim: { kind: "swing", axis: "y", amp: .06, speed: 1.2 } }, () => {
    g.ellipsoid(0, 17, 0, 5, 5, 5, base);
    eyes(g, glow);
  });
}
function wings(g: Grid, color: Paint, label = "wing") {
  for (const side of [-1, 1]) g.part(`${label}-${side}`, {
    pivot: [side * 3, 11, -3],
    anim: { kind: "swing", axis: "y", amp: .28, speed: 3.2, phase: side < 0 ? 0 : Math.PI },
    glow: true, halo: .75,
  }, () => {
    for (let x = 4; x <= 11; x++) {
      const height = Math.max(2, 9 - Math.abs(x - 7));
      g.box(side * x, side * x, 11 - Math.floor(height / 2), 11 + Math.floor(height / 2), -4, -4, color);
    }
  });
}
function tail(g: Grid, color: Paint) {
  g.part("tail", { pivot: [0, 6, -2], anim: { kind: "swing", axis: "y", amp: .28, speed: 2.1 } }, () => {
    for (let i = 0; i < 9; i++) g.ellipsoid(0, 6 + Math.floor(i / 3), -4 - i, Math.max(1, 3 - Math.floor(i / 4)), 2, 2, color);
  });
}
function crown(g: Grid, trim: Paint, glow: Paint) {
  g.part("crown", { pivot: [0, 23, 0], anim: { kind: "float", amp: .5, speed: 1.8 }, glow: true, halo: 1.1 }, () => {
    g.ringY(0, 0, 4, 24, trim);
    for (const x of [-4, 0, 4]) g.box(x, x, 24, x === 0 ? 28 : 26, 0, 0, glow);
  });
}
function quadruped(g: Grid, base: Paint, accent: Paint, glow: Paint) {
  g.ellipsoid(0, 9, -1, 7, 4, 4, base);
  g.part("head", { pivot: [0, 10, 4], anim: { kind: "swing", axis: "y", amp: .09, speed: 1.4 } }, () => {
    g.ellipsoid(0, 12, 5, 4, 4, 4, base);
    g.box(-2, -1, 13, 14, 8, 9, glow);
    g.box(1, 2, 13, 14, 8, 9, glow);
    g.ellipsoid(0, 10, 9, 2, 2, 2, accent);
    for (const side of [-1, 1]) g.ellipsoid(side * 3, 17, 5, 2, 4, 2, accent);
  });
  for (const x of [-5, 5]) for (const z of [-4, 3]) {
    g.part(`paw-${x}-${z}`, { pivot: [x, 7, z], anim: { kind: "swing", axis: "x", amp: .13, speed: 2, phase: x * z > 0 ? 0 : Math.PI } }, () => {
      g.ellipsoid(x, 4, z, 2, 4, 2, base);
      g.box(x - 2, x + 2, 0, 1, z, z + 3, accent);
    });
  }
  tail(g, accent);
}
function hovering(g: Grid, base: Paint, trim: Paint, glow: Paint) {
  g.part("hover-body", { pivot: [0, 11, 0], anim: { kind: "float", amp: .65, speed: 1.8 } }, () => {
    g.ellipsoid(0, 11, 0, 7, 4, 5, base);
    g.ellipsoid(0, 12, 4, 4, 2, 2, glow);
    g.ringY(0, 0, 7, 10, trim);
    for (const side of [-1, 1]) {
      g.box(side * 8, side * 11, 10, 12, -2, 2, trim);
      g.box(side * 10, side * 10, 9, 13, -1, 1, glow);
    }
  });
  g.part("rotor", { pivot: [0, 16, 0], anim: { kind: "spin", axis: "y", speed: 3.4 }, glow: true }, () => {
    g.ringY(0, 0, 4, 16, glow);
  });
}
function decorate(id: EvolutionCharacterId, g: Grid, base: Paint, trim: Paint, glow: Paint) {
  switch (id) {
    case "star-guardian":
      crown(g, trim, glow); wings(g, glow);
      g.light({ at: [0, 10, 6], color: glow, intensity: 1.6, range: 9, part: "head" }); break;
    case "moon-spirit":
      g.part("moon-halo", { pivot: [0, 22, -1], anim: { kind: "spin", axis: "z", speed: .3 }, glow: true }, () => {
        g.ringY(0, -1, 7, 23, trim);
        g.box(-7, -6, 22, 26, -1, -1, glow);
      }); break;
    case "comet-knight":
      crown(g, trim, glow); tail(g, glow);
      g.box(-4, 4, 10, 11, 4, 5, trim); break;
    case "forest-guardian":
      g.part("branches", { pivot: [0, 20, 0], anim: { kind: "swing", axis: "z", amp: .08, speed: 1.3 } }, () => {
        for (const side of [-1, 1]) {
          g.line([side * 2, 20, 0], [side * 8, 27, 0], trim);
          g.ellipsoid(side * 8, 27, 0, 4, 3, 3, glow);
        }
      }); break;
    case "mushroom-mage":
      g.disc(0, 0, 8, 21, 22, trim); g.ellipsoid(0, 24, 0, 6, 4, 6, base);
      for (const x of [-4, 0, 4]) g.ellipsoid(x, 26, 4, 1, 1, 1, glow); break;
    case "clockwork-explorer":
      g.part("clock-dial", { pivot: [0, 9, 5], anim: { kind: "spin", axis: "z", speed: .4 } }, () => {
        g.ringY(0, 5, 3, 9, trim); g.box(0, 0, 9, 12, 5, 5, glow);
      }); break;
    case "arcane-automaton":
      g.box(-5, 5, 15, 21, 4, 5, trim);
      g.box(-3, 3, 16, 18, 6, 6, glow);
      g.light({ at: [0, 9, 5], color: glow, intensity: 1.7, range: 8 }); break;
    case "coral-knight":
      for (const side of [-1, 1]) {
        g.line([side * 3, 21, 0], [side * 8, 28, 0], trim);
        g.line([side * 6, 25, 0], [side * 10, 25, 0], glow);
      } break;
    case "pearl-guardian":
      crown(g, trim, glow);
      g.ellipsoid(0, 9, 6, 3, 3, 2, "#fff5db"); break;
    case "phoenix-warrior":
      wings(g, trim, "flame");
      g.part("crest", { pivot: [0, 21, 0], anim: { kind: "swing", axis: "z", amp: .13, speed: 2.4 }, glow: true }, () => {
        for (let i = 0; i < 5; i++) g.ellipsoid(i - 2, 24 + i % 3, 0, 1, 3, 2, i % 2 ? trim : glow);
      }); break;
    case "dragon-sage":
      wings(g, trim); tail(g, glow);
      for (const side of [-1, 1]) g.line([side * 3, 20, 0], [side * 6, 26, 0], glow); break;
    case "abyssal-spirit":
      for (const side of [-1, 1]) g.part(`tentacle-${side}`, {
        pivot: [side * 3, 7, 0], anim: { kind: "swing", axis: "z", amp: .2, speed: 2 },
      }, () => g.line([side * 3, 7, 0], [side * 6, 0, 2], trim));
      g.emit({ at: [0, 5, 0], area: [8, 8, 8], dir: [0, 1, 0], rate: 3, life: 1.5, size: .4, colors: [glow, trim] }); break;
    case "dream-creature":
      crown(g, trim, glow); wings(g, trim);
      g.emit({ at: [0, 13, 0], area: [10, 10, 10], dir: [0, .6, 0], rate: 4, life: 1.5, size: .3, colors: [glow, "#ffffff"], glow: true }); break;
  }
}
export function buildEvolutionCharacter(id: EvolutionCharacterId): FormModel {
  const g = new Grid();
  const [base, trim, glow] = COLORS[FAMILY[id]];
  if (id === "crystal-fox") {
    quadruped(g, base, trim, glow);
    for (const side of [-1, 1]) g.ellipsoid(side * 3, 17, 5, 2, 4, 2, glow);
  } else if (id === "neon-drone") {
    hovering(g, base, trim, glow);
  } else if (id === "abyssal-spirit" || id === "dream-creature") {
    g.part("floating-body", { pivot: [0, 11, 0], anim: { kind: "float", amp: .6, speed: 1.6 } }, () => {
      g.ellipsoid(0, 12, 0, 6, 8, 5, base);
      eyes(g, glow);
    });
  } else {
    humanoid(g, base, trim, glow);
  }
  decorate(id, g, base, trim, glow);
  return g.model(true);
}
