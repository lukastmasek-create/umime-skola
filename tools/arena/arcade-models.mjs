// Geometry shared by the voxel GLB exports and arcade sprite sheets.
import * as T from "three";
import { voxelSurface } from "../voxel/surface.mjs";

const ink = "#22223b", cream = "#fff0bd", steel = "#93b6d3";
const glow = "#ecfdff", green = "#53ca8d", mint = "#a8eb8e", emerald = "#248876";
const gold = "#ffc651", coral = "#f36c6f", cobalt = "#578eec", purple = "#a07aea";

function model(name) {
  const group = new T.Group();
  group.name = name;
  return group;
}

function mesh(g, geometry, color, x = 0, y = 0, z = 0) {
  const m = new T.Mesh(geometry, new T.MeshStandardMaterial({
    color, flatShading: true, roughness: 0.85,
  }));
  m.position.set(x, y, z);
  g.add(m);
  return m;
}

function tile(g, w, h, d, color, x = 0, y = 0, z = 0, bevel = 0.07) {
  const b = Math.min(w, h, d) * bevel;
  const shape = new T.Shape();
  shape.moveTo(-w / 2 + b, -h / 2 + b);
  shape.lineTo(w / 2 - b, -h / 2 + b);
  shape.lineTo(w / 2 - b, h / 2 - b);
  shape.lineTo(-w / 2 + b, h / 2 - b);
  shape.closePath();
  const geometry = new T.ExtrudeGeometry(shape, { depth: d - 2 * b, steps: 1, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 1 });
  geometry.translate(0, 0, -d / 2 + b);
  return mesh(g, geometry, color, x, y, z);
}

function poly(g, points, d, color, z = 0) {
  const shape = new T.Shape(points.map(([x, y]) => new T.Vector2(x, y)));
  const geometry = new T.ExtrudeGeometry(shape, { depth: d, bevelEnabled: false });
  geometry.translate(0, 0, -d / 2);
  return mesh(g, geometry, color, 0, 0, z);
}

function facet(g, color, x, y, z, w, h, d, detail = 0) {
  const m = mesh(g, new T.IcosahedronGeometry(1, detail), color, x, y, z);
  m.scale.set(w, h, d);
  return m;
}

function cylinder(g, color, x, y, z, top, bottom, h, segments = 8) {
  return mesh(g, new T.CylinderGeometry(top, bottom, h, segments), color, x, y, z);
}

function disc(g, color, x, y, z, radius, depth, segments = 8) {
  const m = cylinder(g, color, x, y, z, radius, radius, depth, segments);
  m.rotation.x = Math.PI / 2;
  return m;
}

const appleColors = { cervene: coral, fialove: purple, zelene: "#82cc51", zlute: gold };
const brickColors = { cervena: coral, fialova: purple, zelena: green, zluta: gold };
const blockColors = { i: "#5ad9e5", j: cobalt, l: "#ff9b51", o: gold, s: green, t: purple, z: coral, smeti: "#9c9ebb" };
const ghostColors = { cerveny: "#f37794", modry: "#6acbe9", oranzovy: "#ffa866", ruzovy: "#eab3e5", vystraseny: "#7275dc" };

function fruit(name, color, sliced = false) {
  const g = model(name);
  if (sliced) {
    const flesh = { meloun: "#ff7d9a", jablko: cream, pomeranc: "#ffc06d", ananas: "#ffe88b", kiwi: "#b9df69" }[name];
    disc(g, color, 0, 0, 0, 0.72, 0.37, 10);
    disc(g, cream, 0, 0, 0.19, 0.645, 0.03, 12);
    disc(g, flesh, 0, 0, 0.2, 0.59, 0.04, 10);
    disc(g, cream, 0, 0, 0.225, 0.1, 0.02, 8);
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3;
      facet(g, name === "pomeranc" ? cream : "#543248", Math.cos(a) * .32, Math.sin(a) * .32, .23, .042, .067, .018);
    }
    return g;
  }
  if (name === "ananas") {
    cylinder(g, color, 0, -.08, 0, .43, .53, .98);
    for (let i = 0; i < 8; i++) {
      const a = 2 * Math.PI * i / 8;
      for (const y of [-.35, -.04, .26]) {
        facet(g, i % 2 ? "#ffe08b" : "#eb9250", Math.sin(a) * .46, y, Math.cos(a) * .46, .13, .125, .13);
      }
    }
    for (const angle of [-.58, -.25, .25, .58]) {
      facet(g, angle > 0 ? green : emerald, -angle / 2, .56, 0, .13, .43, .12).rotation.z = angle;
    }
    return g;
  }
  facet(g, color, 0, -.03, 0, .65, name === "kiwi" ? .83 : .65, .61, 1);
  // Highlights and surface texture, all inside the fruit's outline.
  facet(g, "#fff4dc", -.24, .2, .5, .11, .09, .07);
  facet(g, "#fffaf0", -.31, .08, .48, .05, .05, .05);
  if (name === "pomeranc") {
    for (const [x, y] of [[.15,.25],[.3,0],[.1,-.2],[-.15,-.32],[.32,-.3],[-.05,.05],[-.38,-.12]]) {
      facet(g, "#e5873a", x, y, Math.sqrt(Math.max(0, .37 - x * x - y * y)) * .95, .04, .04, .03);
    }
  } else if (name === "kiwi") {
    for (const [x, y] of [[.2,.35],[-.1,.45],[.3,-.1],[-.2,-.3],[.1,-.5],[.35,.2],[-.4,-.05],[0,-.1]]) {
      facet(g, "#8a6a49", x, y, Math.sqrt(Math.max(0, .37 - x * x - y * y * .6)) * .92, .035, .035, .03);
    }
  } else if (name === "jablko") {
    facet(g, color, .28, -.25, .44, .14, .12, .06).material.color.multiplyScalar(.82);
    facet(g, "#ff9a8f", .05, .38, .43, .1, .05, .05);
  }
  if (name === "meloun") {
    for (const angle of [-.62, .15, .68]) {
      const stripe = mesh(g, new T.SphereGeometry(1, 3, 8, angle, .12), "#397258");
      stripe.scale.set(.65, .65, .62);
      stripe.position.y = -.03;
    }
  } else if (name !== "kiwi") {
    tile(g, .095, .25, .09, "#794044", 0, .61, 0).rotation.z = -.2;
    facet(g, mint, .17, .68, 0, .23, .10, .12).rotation.z = .42;
  }
  return g;
}

function space(name, frame = "") {
  const g = model(name);
  if (name === "lod") {
    poly(g, [[-.76,-.58],[-.68,-.05],[-.35,.03],[0,.83],[.35,.03],[.68,-.05],[.76,-.58],[.3,-.42],[-.3,-.42]], .21, frame === "zasah" ? coral : steel);
    poly(g, [[-.36,-.37],[-.26,.23],[0,.8],[.26,.23],[.36,-.37],[0,-.54]], .28, "#ebe8ff", .05);
    facet(g, "#5077ef", 0, .11, .23, .22, .34, .12);
    facet(g, glow, -.06, .2, .32, .05, .1, .04);
    tile(g, .06, .5, .05, cobalt, 0, -.15, .2);
    for (const side of [-1, 1]) {
      tile(g, .3, .06, .04, frame === "zasah" ? gold : coral, side * .45, -.2, .12);
      for (const x of [.3, .62]) disc(g, "#d8e6f2", side * x, -.44, .12, .025, .03, 6);
      tile(g, .14, .38, .21, cobalt, side * .57, -.28, .12);
      tile(g, .05, .26, .05, glow, side * .6, -.24, .23);
      facet(g, "#6df2da", side * .57, -.51, .11, .08, frame.startsWith("plamen") ? .14 + Number(frame.at(-1)) * .043 : .08, .07);
    }
    if (frame === "vlevo" || frame === "vpravo") g.rotation.y = frame === "vlevo" ? -.5 : .5;
  } else if (name.startsWith("bonus_")) {
    const key = name.slice(6);
    const tint = { stit: "#4bd6c0", rychla_strelba: gold, zpomaleni: purple }[key];
    disc(g, tint, 0, 0, 0, .64, .28, 6);
    disc(g, ink, 0, 0, .16, .49, .08, 6);
    const marks = {
      stit: [[-.27,.22],[0,.32],[.27,.22],[.25,-.04],[0,-.31],[-.25,-.04]],
      rychla_strelba: [[-.12,.34],[.15,.34],[.01,.06],[.21,.06],[-.17,-.35],[-.04,-.06],[-.22,-.06]],
      zpomaleni: [[-.22,.28],[.22,.28],[.07,.04],[.07,-.04],[.22,-.28],[-.22,-.28],[-.07,-.04],[-.07,.04]],
    };
    poly(g, marks[key], .06, glow, .23);
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3 + Math.PI / 6;
      disc(g, "#ffffff", Math.cos(a) * .56, Math.sin(a) * .56, .15, .04, .03, 6);
    }
  } else {
    const type = name.replace("mimozemstan_", "");
    const color = frame.includes("zasah") ? "#ffc9be" : { krab: coral, kyklop: purple, chobotnice: green, ufo: cobalt }[type];
    if (type === "ufo") {
      facet(g, steel, 0, -.19, 0, .82, .26, .32, 1);
      facet(g, color, 0, .12, 0, .43, .44, .37, 1);
      for (const x of [-.6, -.3, 0, .3, .6]) disc(g, x === 0 ? glow : gold, x, -.17, .3 - Math.abs(x) * .06, .06, .05);
      facet(g, glow, -.13, .25, .3, .07, .09, .05);
      tile(g, 1.1, .05, .05, "#6f8fb0", 0, -.05, .26);
    } else {
      facet(g, color, 0, .03, 0, type === "krab" ? .6 : .52, .48, .34, 1);
      for (const side of [-1, 1]) {
        const step = Math.sin((Number(frame.at(-1)) || 0) * Math.PI / 2) * .13;
        if (type === "krab") {
          tile(g, .34, .12, .18, color, side * .56, -.17, .02).rotation.z = side * -.3;
          for (const index of [-1, 1]) facet(g, "#ffab73", side * .72, index * .14 - .05 + step, .13, .21, .13, .12).rotation.z = side * index * .45;
        } else {
          for (const x of type === "chobotnice" ? [.18,.39,.56] : [.3]) {
            tile(g, .15, .33, .19, color, side * x, -.38 + step * side, .03).rotation.z = side * x;
          }
        }
      }
      // Mouth with little teeth, cheek spots and a shine on the body.
      tile(g, .24, .07, .05, ink, 0, -.16, .32);
      for (const x of [-.06, .06]) tile(g, .05, .045, .03, cream, x, -.13, .34);
      for (const side of [-1, 1]) facet(g, "#ffffff", side * .3, -.05, .24, .06, .04, .03).material.color.set(type === "krab" ? "#ffb3a7" : "#e9d6ff");
      facet(g, "#ffffff", -.26, .3, .22, .08, .05, .04);
      for (const [x, y] of [[.28, .3], [.34, .15], [-.36, .1]]) facet(g, color, x, y, .26, .05, .05, .04).material.color.multiplyScalar(.8);
      for (const x of type === "kyklop" ? [0] : [-.2,.2]) {
        disc(g, ink, x, .12, .33, type === "kyklop" ? .22 : .12, .08);
        disc(g, frame.includes("nabijeni") ? gold : glow, x + .018, .13, .39, type === "kyklop" ? .12 : .064, .06);
      }
    }
  }
  return g;
}

function pacman(name, frame = "") {
  const g = model(name);
  if (name === "pac") {
    const opening = { zavrena: .07, pootevrena: .21, otevrena: .34 }[frame] ?? .22;
    tile(g, .72, 1.17, .44, "#ad580d", -.22);
    tile(g, .65, .94, .08, "#ffb43d", -.23, 0, .23);
    tile(g, .75, .24, .45, gold, .15, .26 + opening);
    tile(g, .75, .23, .45, "#eb8a29", .15, -.26 - opening);
    tile(g, .23, .15, .16, "#63778c", .39, .25 + opening, .24);
    tile(g, .23, .15, .16, "#63778c", .39, -.25 - opening, .24);
    tile(g, .28, .34, .10, ink, -.28, .20, .29);
    tile(g, .12, .17, .07, glow, -.23, .22, .35);
    for (const y of [-.39, .40]) tile(g, .13, .18, .10, cream, -.49, y, .26);
    tile(g, .10, .20, .16, cobalt, -.50, .58);
    return g;
  }
  if (frame !== "jen_oci") {
    const tint = frame === "vystraseny_blik" ? "#f8e5ef" : ghostColors[name.slice(5)];
    const bob = frame.endsWith("2") ? -.08 : .02;
    tile(g, 1.13, .85, .43, tint, 0, .03);
    tile(g, .82, .30, .36, tint, .04, .51);
    tile(g, .25, .18, .25, cream, -.15, .70);
    tile(g, .72, .40, .12, "#424467", 0, .11, .26);
    for (const side of [-1, 1]) {
      tile(g, .20, .33, .28, tint, side * .43, -.45 + bob * side);
      tile(g, .21, .24, .26, tint, side * .60, -.14);
    }
    tile(g, .24, .11, .10, frame === "vystraseny_blik" ? cobalt : glow, 0, -.24, .28);
    for (const side of [-1, 1]) tile(g, .13, .06, .04, "#ff8fae", side * .38, -.08, .25);
    tile(g, .07, .16, .04, "#ffffff", -.3, .22, .24);
    tile(g, .05, .05, .04, "#ffffff", -.3, .36, .24);
    tile(g, .9, .05, .04, tint, 0, -.36, .23).material.color.multiplyScalar(.75);
  }
  for (const x of [-.22,.22]) {
    tile(g, .24, .23, .10, cream, x, .12, .33);
    tile(g, .084, .115, .055, ink, x + .04, .079, .39);
  }
  return g;
}

function snake(name) {
  if (name.startsWith("jablko_")) return fruit("jablko", appleColors[name.slice(7)]);
  const g = model(name);
  if (name === "hlava") {
    facet(g, mint, -.1, 0, 0, .65, .60, .38, 1);
    tile(g, .5, .65, .38, green, .36, 0);
    for (const y of [-.3,.3]) {
      disc(g, cream, -.03, y, .36, .155, .075);
      disc(g, ink, .02, y, .42, .077, .04);
    }
    tile(g, .29, .045, .043, coral, .7, 0, .13);
    for (const y of [-.07, .07]) tile(g, .04, .03, .03, ink, .62, y, .21);
    for (const [x, y] of [[-.35, .18], [-.35, -.18], [-.5, 0], [.2, .2], [.2, -.2]]) facet(g, green, x, y, .22, .06, .06, .04);
    for (const y of [-.3, .3]) disc(g, "#ffffff", -.06, y + .04, .44, .03, .02, 6);
  } else if (name === "zatacka") {
    poly(g, [[-.72,-.29],[.2,-.29],[.35,-.17],[.35,.72],[-.22,.72],[-.22,.34],[-.37,.28],[-.72,.28]], .35, green);
    facet(g, mint, .03, .06, .19, .22, .21, .08);
    g.rotation.z = Math.PI;
  } else if (name === "ocas") {
    poly(g, [[-.7,0],[-.26,-.24],[.72,-.32],[.72,.32],[-.26,.24]], .32, emerald);
    facet(g, green, .22, 0, .16, .29, .17, .065);
    for (const x of [-.1, .5]) facet(g, mint, x, 0, .15, .07, .06, .04);
  } else {
    tile(g, 1.44, .62, .36, green, 0, 0, 0, .23);
    for (const x of [-.43,0,.43]) facet(g, mint, x, 0, .17, .25, .23, .08);
    for (const x of [-.64, -.21, .21, .64]) for (const y of [-.19, .19]) facet(g, emerald, x, y, .17, .07, .06, .04);
  }
  return g;
}

function block(game, name) {
  const g = model(name);
  if (name === "micek") {
    facet(g, "#d7efff", 0, 0, 0, .66, .66, .66, 1);
    facet(g, "#ffffff", -.2, .22, .52, .12, .1, .08);
    facet(g, "#9fc5e6", .22, -.24, .5, .12, .08, .06);
    return g;
  }
  if (name === "palka") {
    tile(g, 2.85, .36, .33, cobalt);
    tile(g, 2.06, .14, .09, glow, 0, .03, .19);
    for (const x of [-.8, -.4, 0, .4, .8]) disc(g, x === 0 ? gold : "#8fd0ff", x, -.1, .19, .04, .04, 6);
    for (const x of [-1.33,1.33]) tile(g, .31, .42, .39, "#efab70", x, 0);
    return g;
  }
  const gems = [cobalt, coral, green, gold];
  if (name.startsWith("drahokam_")) {
    const tint = gems[Number(name.at(-1)) - 1];
    tile(g, .96, .96, .27, ink, 0, 0, 0, .3);
    facet(g, tint, 0, 0, .2, .48, .56, .31).rotation.z = Math.PI / 4;
    facet(g, "#ffffff", -.1, .14, .45, .07, .07, .05);
    for (const [x, y] of [[-.38, -.38], [.38, -.38], [-.38, .38], [.38, .38]]) disc(g, steel, x, y, .14, .04, .03, 6);
    return g;
  }
  const brick = game === "breakout";
  const tint = brick ? brickColors[name.slice(6)] : blockColors[name.slice(7)];
  const w = brick ? 1.8 : 1, h = brick ? .72 : 1;
  tile(g, w, h, .35, tint, 0, 0, 0, .25);
  tile(g, w * .74, h * .65, .095, tint, 0, -.015, .204);
  for (const x of [-1,1]) tile(g, w * .12, h * .095, .038, cream, x * w * .31, h * .29, .243);
  // Shine stripe, rivets in the corners and a few specks of texture.
  tile(g, w * .5, h * .06, .03, "#ffffff", -w * .05, h * .19, .26).material.color.lerp(new T.Color(tint), .45);
  for (const [x, y] of [[-1, -1], [1, -1]]) disc(g, tint, x * w * .36, y * h * .34, .19, .035, .03, 6).material.color.multiplyScalar(.7);
  for (const [x, y] of [[-.18, -.12], [.22, -.05], [.05, -.22]]) tile(g, w * .04, h * .04, .03, tint, x * w, y * h, .26).material.color.multiplyScalar(.82);
  return g;
}

// A real mole: velvet fur, no outer ears, a long pink star nose, beady eyes, whiskers,
// buck teeth and big spade paws with claws. Frames change the face and the paws.
function mole(frame = "") {
  const g = model("krtek");
  const fur = "#5d4b63", furDark = "#463750", belly = "#8c7790";
  const pink = "#f2a7ab", nose = "#ff7f97", claw = "#fff1d6";
  const rise = { nahoru_1: 0, nahoru_2: .025, nahoru_3: .05, vykukuje: .03 }[frame] ?? 0;
  const twitch = frame === "nahoru_2" ? .08 : frame === "nahoru_3" ? -.06 : 0;
  const wave = frame.startsWith("vitez") ? .16 * Number(frame.at(-1)) : 0;

  // Body, belly and velvet tufts.
  facet(g, fur, 0, -.3, 0, .64, .66, .42, 1);
  facet(g, belly, 0, -.36, .3, .42, .43, .16, 1);
  for (const [x, y] of [[-.22, -.55], [.18, -.62], [.3, -.2], [-.34, -.1]]) facet(g, furDark, x, y, .3, .05, .04, .04);

  // Head without outer ears, with a small fur crest.
  facet(g, fur, 0, .3 + rise, .03, .56, .5, .44, 1);
  for (const x of [-.1, 0, .1]) facet(g, furDark, x, .76 + rise - Math.abs(x) * .4, .05, .07, .07, .06);
  facet(g, "#7a6680", -.2, .52 + rise, .32, .1, .06, .05);

  // Long snout and star nose with little pink feelers.
  const ny = .16 + rise + (frame === "nahoru_3" ? .04 : 0);
  facet(g, furDark, 0, ny + .05, .36, .2, .15, .14);
  facet(g, pink, 0, ny + .01, .5, .13, .1, .17);
  // Star nose: a ring of fleshy feelers around a small dark tip.
  for (let i = 0; i < 10; i++) {
    const a = i * Math.PI / 5 + twitch;
    const m = facet(g, i % 2 ? "#ff8fa8" : nose, Math.cos(a) * .12, ny + Math.sin(a) * .1, .63, .05, .04, .04);
    m.rotation.z = a;
  }
  facet(g, "#ffc2cf", 0, ny, .64, .06, .05, .04);
  facet(g, "#5a2338", 0, ny, .68, .022, .022, .015);

  // Buck teeth and cheeks.
  for (const x of [-.035, .035]) tile(g, .05, .075, .03, claw, x, ny - .15, .52);
  for (const side of [-1, 1]) facet(g, "#c98a9b", side * .27, .17 + rise, .36, .08, .05, .04);

  // Whiskers fan out from the snout and twitch between frames.
  for (const side of [-1, 1]) {
    for (const angle of [-.42, -.08, .26]) {
      const a = angle + twitch * .6;
      const len = .36;
      const w = tile(g, len, .014, .014, claw, side * (.2 + len / 2 * Math.cos(a)), ny - .02 + len / 2 * Math.sin(a), .52);
      w.rotation.z = side * a;
    }
  }

  // Beady eyes; expressions per frame.
  for (const side of [-1, 1]) {
    const ex = side * .17, ey = .38 + rise;
    if (frame === "zasah") {
      for (const r of [-.7, .7]) tile(g, .1, .022, .03, ink, ex, ey, .42).rotation.z = r;
    } else if (frame === "omamen") {
      tile(g, .1, .025, .03, ink, ex, ey, .42);
      facet(g, gold, ex * 1.6, ey + .3, .2, .05, .05, .04);
    } else if (frame.startsWith("vitez")) {
      tile(g, .05, .025, .03, ink, ex - .03, ey - .01, .42).rotation.z = .6;
      tile(g, .05, .025, .03, ink, ex + .03, ey - .01, .42).rotation.z = -.6;
    } else {
      const big = frame === "vykukuje" ? 1.35 : 1;
      facet(g, ink, ex, ey, .045 * big, .05 * big, .04);
      facet(g, "#ffffff", ex - .012, ey + .018, .015 * big, .015 * big, .015).position.z = .45;
    }
  }

  // Arms with big spade paws and long claws.
  for (const side of [-1, 1]) {
    facet(g, fur, side * .55, -.22 + wave * .6, .1, .2, .26, .18);
    facet(g, pink, side * .66, -.38 + wave, .22, .21, .16, .1);
    for (const dx of [-.1, -.035, .035, .1]) {
      tile(g, .04, .12, .04, claw, side * .66 + dx, -.52 + wave, .27).rotation.z = dx * 2.2;
    }
  }
  return g;
}

function arcadeProp(game, name, frame = "") {
  if (name === "krtek") return mole(frame);
  const g = model(name);
  if (name === "cepel" || name === "kladivo") {
    tile(g, .19, .89, .22, "#825571", 0, -.36);
    if (name === "cepel") {
      poly(g, [[-.18,0],[-.03,.8],[.26,1.3],[.22,.53],[.06,0]], .15, steel);
      poly(g, [[.03,.08],[.11,.78],[.26,1.3],[.22,.53],[.06,0]], .05, glow, .08);
      tile(g, .48, .125, .25, gold);
      disc(g, coral, 0, 0, .14, .05, .04, 6);
      for (const y of [-.2, -.45, -.7]) tile(g, .2, .04, .24, "#5d3a52", 0, y);
    } else {
      tile(g, 1.08, .49, .48, "#a0768e", 0, .28, 0);
      for (const x of [-.5,.5]) tile(g, .22, .57, .54, gold, x, .28, 0);
      for (const x of [-.25, 0, .25]) disc(g, "#ffe39a", x, .28, .25, .04, .03, 6);
      for (const y of [-.2, -.5]) tile(g, .21, .04, .24, "#5d3a52", 0, y);
      tile(g, .15, .42, .08, cream, 0, -.42, .115);
    }
  } else if (name === "krtek" || name === "gorila") {
    const mole = name === "krtek";
    const fur = mole ? "#926d91" : "#596079";
    facet(g, fur, 0, -.27, 0, .63, .68, .4, 1);
    facet(g, "#b5929e", 0, -.32, .31, .43, .40, .16, 1);
    facet(g, fur, 0, .36, .02, .59, .52, .42, 1);
    for (const side of [-1,1]) {
      facet(g, fur, side * .45, .64, 0, .24, .21, .14);
      facet(g, "#d9a49c", side * .43, .64, .11, .12, .12, .07);
      facet(g, frame === "zasah" ? gold : ink, side * .207, .43, .39, .077, .085, .067);
      const wave = frame.startsWith("vitez") ? .16 * Number(frame.at(-1)) : 0;
      facet(g, fur, side * .64, -.23 + wave, .12, mole ? .22 : .39, .31, .17);
      facet(g, "#e5b0a4", side * .65, -.37 + wave, .25, .19, .135, .09);
      if (mole) for (const dx of [-.06, 0, .06]) tile(g, .035, .06, .03, cream, side * .65 + dx, -.47 + wave, .3);
    }
    facet(g, "#d9a49c", 0, .23, .39, .27, .16, .145, 1);
    facet(g, "#4e2e49", 0, .29, .51, .14, .09, .064);
    facet(g, "#ffffff", -.03, .32, .56, .04, .03, .02);
    for (const x of [-.05, .05]) tile(g, .07, .09, .04, cream, x, .1, .44);
    for (const side of [-1, 1]) for (const dy of [-.03, .04]) tile(g, .2, .02, .02, "#4e2e49", side * .27, .22 + dy, .44).rotation.z = side * dy * 3;
    facet(g, "#d8bcc2", -.12, -.2, .44, .08, .1, .05);
  } else if (name === "hrac") {
    tile(g, .62, .69, .36, "#258973", 0, -.24);
    tile(g, .55, .5, .44, "#bc7b69", 0, .31);
    tile(g, .67, .24, .52, "#f2ae3c", 0, .60);
    tile(g, .34, .18, .06, "#c8feea", 0, .35, .24);
    tile(g, .26, .26, .09, "#4fbca0", .09, -.20, .22);
    tile(g, .62, .06, .05, "#7c4a2a", 0, -.5, .2);
    tile(g, .08, .08, .04, gold, 0, -.5, .23);
    for (const y of [-.1, -.3]) disc(g, cream, -.15, y, .2, .025, .02, 6);
    for (const side of [-1,1]) {
      tile(g, .25, .33, .30, steel, side * .18, -.69);
      tile(g, .18, .36, .25, cream, side * .43, -.19);
      disc(g, ink, side * .12, .34, .23, .044, .035);
    }
  } else if (name === "sud") {
    cylinder(g, "#a86c52", 0, 0, 0, .47, .47, .83, 10);
    for (const y of [-.3,.3]) cylinder(g, gold, 0, y, 0, .5, .5, .12, 10);
    for (const x of [-.3, -.1, .1, .3]) tile(g, .025, .72, .04, "#7f4c39", x, 0, Math.sqrt(.47 * .47 - x * x));
    for (const x of [-.3, .3]) disc(g, "#fff0bd", x, .3, .5, .025, .02, 6);
  } else if (name === "nosnik") {
    for (const y of [-.24,.24]) tile(g, 2.05, .165, .24, coral, 0, y);
    for (const x of [-.75,-.25,.25,.75]) tile(g, .135, .53, .19, "#a04665", x, 0).rotation.z = -.55;
    for (const x of [-.9, -.5, 0, .5, .9]) for (const y of [-.24, .24]) disc(g, "#ffd0c0", x, y, .13, .025, .02, 6);
  } else if (name === "zebrik") {
    for (const x of [-.31,.31]) tile(g, .135, 1.72, .19, steel, x, 0);
    for (const y of [-.56,-.28,0,.28,.56]) {
      tile(g, .64, .105, .15, gold, 0, y);
      for (const x of [-.31, .31]) disc(g, "#ffffff", x, y, .11, .025, .02, 6);
    }
  } else {
    throw new Error(`Unknown arcade model: ${game}/${name}`);
  }
  return g;
}

// --- Raw voxel cubes: maze tiles, pellets, explosions and dirt clods ---
// These are built directly from unit cubes (no re-voxelizing) so the grid stays chunky and exact.
// `userData.raw` skips voxelSurface, `userData.frame` = [minX, maxX, minY, maxY] fixes the sprite
// extent (maze tiles must meet their neighbours; explosion frames must keep one scale).
const cubeGeo = new T.BoxGeometry(1, 1, 1);
const cubeMats = new Map();
function cube(g, color, x, y, z, s) {
  let mat = cubeMats.get(color);
  if (!mat) cubeMats.set(color, mat = new T.MeshStandardMaterial({ color, flatShading: true }));
  const m = new T.Mesh(cubeGeo, mat);
  m.position.set(x, y, z);
  m.scale.setScalar(s);
  g.add(m);
  return m;
}

function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

function rawModel(name, frame) {
  const g = model(name);
  g.userData.raw = true;
  return g;
}

// Maze wall tile, seen from straight above: a 10×10 grid, arms 4 cubes wide that run to the tile edge.
// Base orientations match drawMazeSprites: roh = east+south, t = all but north, konec = arm to the east.
function mazeTile(frame) {
  const g = rawModel(`zed_${frame}`);
  const N = 10, s = 1 / N, lo = 3, hi = 6;
  const arms = { rovne: "ew", roh: "es", t: "esw", krizovatka: "nesw", konec: "e" }[frame];
  const on = (i, j) => {
    if (i < 0 || j < 0 || i >= N || j >= N) return null;
    const midI = i >= lo && i <= hi, midJ = j >= lo && j <= hi;
    if (midI && midJ) {
      // Round the outer corners of bends and dead ends.
      const ci = i === lo ? "w" : i === hi ? "e" : "", cj = j === lo ? "n" : j === hi ? "s" : "";
      if (ci && cj && !arms.includes(ci) && !arms.includes(cj)) return false;
      return true;
    }
    if (midJ && i > hi) return arms.includes("e");
    if (midJ && i < lo) return arms.includes("w");
    if (midI && j > hi) return arms.includes("s");
    if (midI && j < lo) return arms.includes("n");
    return false;
  };
  const r = rng(frame.length * 97 + 13);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    if (!on(i, j)) continue;
    // Off-grid neighbours count as wall, so the rim never draws across a joint between tiles.
    const edge = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([di, dj]) => on(i + di, j + dj) === false);
    const color = edge ? (r() < .25 ? "#a9b2ff" : "#8f9bff") : r() < .22 ? "#3f4fd2" : r() < .3 ? "#6371f4" : "#5262e9";
    cube(g, color, (i + .5) * s - .5, .5 - (j + .5) * s, 0, s);
  }
  g.userData.frame = [-.5, .5, -.5, .5];
  return g;
}

// Pellets in the same chunky style; bigger cubes read better at 12–17 px.
function pellet(frame) {
  const g = rawModel(`tecka_${frame}`);
  const ball = (cx, cy, rad, s, colors, seed) => {
    const r = rng(seed);
    const n = Math.ceil(rad / s);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
      const x = i * s, y = j * s;
      if (x * x + y * y > rad * rad) continue;
      const lit = x - y < -rad * .5;
      const shade = x - y > rad * .7;
      cube(g, lit ? colors[0] : shade ? colors[2] : r() < .2 ? colors[0] : colors[1], cx + x, cy + y, 0, s);
    }
  };
  if (frame === "tecka") ball(0, 0, .16, .08, ["#fffbe6", "#ffe9a8", "#e8b85c"], 3);
  else if (frame === "energie") {
    ball(0, 0, .42, .1, ["#fffbe6", "#ffe07a", "#e89c2a"], 7);
    cube(g, "#ffffff", -.18, .18, .05, .1);
    cube(g, "#ffffff", -.08, .25, .05, .1);
  } else {
    for (const [x, y] of [[-.22, -.18], [.2, -.1]]) {
      ball(x, y, .2, .07, ["#ff9aa0", "#e23d4f", "#9c1f33"], 11 + x * 100);
      cube(g, "#ffffff", x - .08, y + .08, .05, .07);
    }
    for (let k = 0; k < 7; k++) {
      cube(g, "#3e9b4f", -.2 + k * .045, .02 + k * .06, -.05, .06);
      cube(g, "#3e9b4f", .18 - k * .015, .1 + k * .045, -.05, .06);
    }
    for (let k = 0; k < 4; k++) cube(g, k % 2 ? "#5cc463" : "#7ee07a", .1 + k * .07, .42 - k * .015, -.05, .08);
  }
  g.userData.frame = [-.5, .5, -.5, .5];
  return g;
}

const fireRamp = ["#ffffff", "#fff4b8", "#ffd34d", "#ff9a3c", "#f05a3a", "#9b3a52", "#5a4466", "#3d3550"];
// Cube explosion, 8 frames: hot core swells, breaks into chunks and fades to smoke, with debris flying out.
// Tilted so every cube shows three faces.
function explosion(frame) {
  const k = Number(frame.split("_").at(-1)) - 1;
  const t = k / 7;
  const g = rawModel(`vybuch_${frame}`);
  const body = new T.Group();
  g.add(body);
  const r = rng(4242 + k * 17);
  const s = .17;
  const R = .18 + .62 * Math.sin(Math.min(1, t * 1.7) * Math.PI / 2);
  const n = Math.ceil(R / s);
  const keep = 1 - Math.max(0, t - .35) * 1.15;
  for (let a = -n; a <= n; a++) for (let b = -n; b <= n; b++) for (let c = -n; c <= n; c++) {
    const d = Math.hypot(a, b, c) * s;
    if (d > R + r() * s * .8 - s * .4) continue;
    if (r() > keep) continue;
    const heat = d / Math.max(R, 1e-3) * .55 + t * 5.2 + r() * .9;
    const color = fireRamp[Math.min(fireRamp.length - 1, Math.floor(heat))];
    const size = s * (t > .55 ? .7 + r() * .3 : 1);
    body.add(cube(g, color, a * s, b * s, c * s, size));
  }
  // Debris cubes along fixed directions, so frames read as one motion.
  const dr = rng(99);
  for (let i = 0; i < 12; i++) {
    const ang = i / 12 * Math.PI * 2 + dr() * .4;
    const el = (dr() - .5) * 1.2;
    const dist = .25 + 1.05 * Math.sin(t * Math.PI / 2) + dr() * .1;
    if (k === 0 && i % 2) continue;
    const color = fireRamp[Math.min(7, 1 + Math.floor(t * 5 + dr() * 1.5))];
    body.add(cube(g, color, Math.cos(ang) * dist, Math.sin(ang) * dist, el * dist * .4, s * (.9 - t * .45)));
  }
  body.rotation.set(-.55, .65, 0);
  g.userData.frame = [-1.35, 1.35, -1.35, 1.35];
  return g;
}

// Hammer hit star made of cubes: yellow spikes, white core, orange rim. Spun at runtime.
function hitStar() {
  const g = rawModel("bum");
  const body = new T.Group();
  g.add(body);
  const s = .085, n = 12;
  for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
    const x = i * s, y = j * s, d = Math.hypot(x, y), a = Math.atan2(y, x);
    const spike = Math.pow(Math.abs(Math.cos(a * 6.5)), 3);
    const outer = .5 + .5 * spike;
    if (d > outer) continue;
    const inner = .22 + .2 * Math.pow(Math.abs(Math.cos(a * 4)), 3);
    const color = d < inner ? "#ffffff" : d < inner + .08 ? "#fff4b8" : d > outer - .09 ? "#ff9a3c" : "#ffc933";
    const z = d < inner ? .08 : 0;
    body.add(cube(g, color, x, y, z, s));
    if (d < outer - .15) body.add(cube(g, "#e89c2a", x, y, -s, s));
  }
  body.rotation.set(-.32, .32, 0);
  g.userData.frame = [-1.08, 1.08, -1.08, 1.08];
  return g;
}

// Dirt clods: lumpy cube clusters in three earth tones, one with a grass tuft, one with a pebble.
function clod(frame) {
  const k = Number(frame.split("_").at(-1));
  const g = rawModel(`hlina_${frame}`);
  const body = new T.Group();
  g.add(body);
  const r = rng(k * 313);
  const s = .16;
  const earth = ["#c98a52", "#a86d3c", "#8a5530", "#e0a76a"];
  const sx = [.62, .5, .7][k - 1], sy = [.5, .66, .48][k - 1];
  for (let a = -5; a <= 5; a++) for (let b = -5; b <= 5; b++) for (let c = -3; c <= 3; c++) {
    const x = a * s, y = b * s, z = c * s;
    const lump = 1 + (r() - .5) * .35;
    if ((x / sx) ** 2 + (y / sy) ** 2 + (z / .4) ** 2 > lump) continue;
    const top = y > sy * .45;
    body.add(cube(g, top ? earth[3] : earth[Math.floor(r() * 3)], x, y, z, s));
  }
  if (k === 1) for (const [x, h] of [[-.1, 3], [0, 4], [.1, 2]]) for (let i = 0; i < h; i++) body.add(cube(g, i === h - 1 ? "#8fe07a" : "#4fb35a", x, sy + i * .1, .1, .1));
  if (k === 3) body.add(cube(g, "#b8b2c4", .32, .05, .35, .2));
  body.rotation.set(-.5, .55, .2 * k);
  g.userData.frame = [-1, 1, -1, 1];
  return g;
}

function rawShape(game, name, frame) {
  if (name === "zed") return mazeTile(frame);
  if (name === "tecka") return pellet(frame);
  if (name === "vybuch") return explosion(frame);
  if (name === "bum") return hitStar();
  if (name === "hlina") return clod(frame);
  return null;
}

function shapeModel(game, name, frame) {
  const raw = rawShape(game, name, frame);
  if (raw) return raw;
  if (game === "space") return space(name, frame);
  if (game === "pacman") return pacman(name, frame);
  if (game === "snake") return snake(name);
  if (game === "breakout" || game === "tetris") return block(game, name);
  if (game === "ninja" && name !== "cepel") {
    return fruit(name, { jablko: coral, meloun: green, ananas: gold, kiwi: "#b08b62", pomeranc: "#fca04d" }[name], frame === "pulky");
  }
  return arcadeProp(game, name, frame);
}


export function makeModel(game, name, frame = "") {
  const shape = shapeModel(game, name, frame);
  shape.updateMatrixWorld(true);
  if (shape.userData.raw) return shape;
  const extent = new T.Box3().setFromObject(shape).getSize(new T.Vector3());
  const spacing = Math.max(extent.x, extent.y, extent.z) / 88;
  const result = model(name);
  shape.traverse((part) => {
    if (!part.isMesh) return;
    const source = part.geometry.getAttribute("position");
    const point = new T.Vector3();
    const positions = new Float32Array(source.count * 3);
    for (let i = 0; i < source.count; i++) {
      point.fromBufferAttribute(source, i).applyMatrix4(part.matrixWorld).toArray(positions, i * 3);
    }
    const voxel = voxelSurface(positions, part.geometry.index?.array, spacing);
    if (!voxel) return;
    const geometry = new T.BufferGeometry();
    geometry.setAttribute("position", new T.Float32BufferAttribute(voxel.attributes.POSITION, 3));
    geometry.setAttribute("normal", new T.Float32BufferAttribute(voxel.attributes.NORMAL, 3));
    geometry.setAttribute("color", new T.Float32BufferAttribute(voxel.attributes.COLOR_0, 3));
    geometry.setIndex(voxel.indices);
    const material = part.material;
    material.vertexColors = true;
    const block = new T.Mesh(geometry, material);
    result.add(block);
    part.geometry.dispose();
  });
  return result;
}
