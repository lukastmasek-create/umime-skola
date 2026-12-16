import { glowSprite, seeded } from "@/lib/fx-canvas";

type Brush = CanvasRenderingContext2D;
const ink = "#101b39";
const clamp = (x: number) => Math.min(1, Math.max(0, x));

// Work in whole cells throughout, including the moving sprites.
function pixels(g: Brush) {
  return (x: number, y: number, w: number, h: number, color: string) => {
    g.fillStyle = color;
    g.fillRect(Math.round(x), Math.round(y), w, h);
  };
}

function pine(g: Brush, x: number, base: number, size: number, snow: string) {
  const box = pixels(g);
  box(x - 1, base - size, 3, size, "#283451");
  for (let tier = 0; tier < 4; tier++) {
    const y = base - size + Math.floor(size * tier / 6);
    const depth = Math.ceil(size * (.22 + tier * .06));
    for (let j = 0; j < depth; j++) {
      const r = Math.floor(j * .66);
      box(x - r, y + j, 2 * r + 1, 1, "#122d45");
      box(x - r, y + j, r + 1, 1, "#205069");
      if (j < depth * .65 || j % 6 === 0) {
        box(x - r, y + j, r + 1, 1, snow);
        box(x, y + j, r, 1, "#80a5c8");
      }
    }
  }
}

export function paintTown(g: Brush, stop: number, now: Date) {
  const box = pixels(g);
  const { width: w, height: h } = g.canvas;
  const random = seeded(193);
  const hour = now.getHours() + now.getMinutes() / 60;
  const daylight = clamp(Math.min(hour - 6, 18 - hour) / 2);
  const twilight = 1 - Math.abs(2 * daylight - 1);
  function tint(night: number, day: number, dusk: number) {
    const channels = [16, 8, 0].map(shift => {
      const channel = (color: number) => (color >> shift) & 255;
      const base = channel(night) * (1 - daylight) + channel(day) * daylight;
      return Math.round(base * (1 - twilight) + channel(dusk) * twilight);
    });
    return `rgb(${channels.join(",")})`;
  }
  const snow = tint(0xb7d4ff, 0xf6fdff, 0xffe6dc);
  const ice = tint(0x5674ad, 0x92c4e3, 0x9ca1ce);
  const ridge = tint(0x273766, 0x4c79a9, 0x625986);
  const far = tint(0x374b80, 0x8db6de, 0xab86a2);
  const sky = g.createLinearGradient(0, 0, 0, h * .69);
  sky.addColorStop(0, tint(0x08102b, 0x28689e, 0x33396d));
  sky.addColorStop(.55, tint(0x22366c, 0x70c0e8, 0xcc7796));
  sky.addColorStop(1, tint(0x875a87, 0xffedcd, 0xffc778));
  g.fillStyle = sky;
  g.fillRect(0, 0, w, h);
  g.globalAlpha = 1 - daylight;
  for (let i = 0; i < w / 3; i++) {
    const x = random() * w;
    const y = random() * h * .5;
    box(x, y, 1, 1, snow);
    if (i % 12 === 0) {
      box(x - 1, y, 3, 1, "#a9c5ef");
      box(x, y - 1, 1, 3, "#e1faff");
    }
  }
  g.globalAlpha = 1;
  const arc = ((hour + 6) % 12) / 12;
  const sunX = Math.floor(w * (.1 + .8 * arc));
  const sunY = Math.round(h * (.33 - Math.sin(Math.PI * arc) * .24));
  const radius = Math.max(6, Math.min(15, Math.round(w / 28)));
  const light = daylight > .3 ? "255,210,130" : "165,221,255";
  g.drawImage(glowSprite(light), sunX - 4 * radius, sunY - 4 * radius, 8 * radius, 8 * radius);
  for (let i = -radius; i <= radius; i++) {
    const r = Math.round(Math.sqrt(radius ** 2 - i ** 2));
    box(sunX - r, sunY + i, 2 * r + 1, 1, daylight > .3 ? "#fff6b8" : "#e4faff");
  }
  g.globalAlpha = .24;
  for (let i = 0; i < w / 17; i++) {
    const x = random() * w;
    const y = random() * h * .4;
    box(x - 16, y, 48, 1, snow);
    box(x - 4, y - 2, 28, 2, snow);
    box(x + 3, y - 4, 14, 2, snow);
  }
  g.globalAlpha = 1;

  // Layer two chains of irregular, split-lit peaks around a lower central valley.
  const street = h - 24;
  for (const distant of [true, false]) {
    const span = Math.max(36, Math.floor(w / (distant ? 6 : 4)));
    for (let summit = Math.floor(span * .4); summit < w + span; summit += span) {
      const tip = Math.round(h * ((distant ? .24 : .38) + random() * .1 + .16 * Math.sin(summit / w * Math.PI)));
      let noise = 0;
      for (let x = summit - span; x <= summit + span; x++) {
        noise = noise * .87 + random() * 2.4 - 1.2;
        const distance = Math.abs(x - summit);
        const y = Math.round(tip + distance * h * .34 / span + noise);
        const shadow = x > summit;
        box(x, y, 1, h, distant ? far : shadow ? ridge : ice);
        const cap = Math.floor(.13 * h * (1 - distance / span * 2.5) + 3 * Math.sin(x * .5) + noise);
        if (cap > 0) {
          box(x, y, 1, cap, shadow ? ice : snow);
          if (x % 7 < 2) box(x, y + cap, 1, 3, shadow ? ice : snow);
        }
      }
    }
  }
  for (let x = 0; x < w; x += 2) {
    const y = Math.floor(h * .66 + Math.sin(x * .06) * 4 + random() * 5);
    box(x, y, 2, h, ridge);
    box(x, y - 3, 1, 4, ridge);
  }
  // The town recedes behind a row of snow-capped gables.
  for (let x = -6; x < w;) {
    const width = 8 + Math.floor(random() * 12);
    const top = street - Math.floor(h * (.12 + .12 * random()));
    box(x, top, width, h, "#354971");
    box(x, top, width, 2, ice);
    box(x + 2, top - 3, 3, 3, ridge);
    for (let y = top + 5; y < street; y += 5) {
      for (let i = 2; i < width - 2; i += 4) {
        box(x + i, y, 2, 2, random() > .35 + daylight * .4 ? "#ffc482" : "#516690");
      }
    }
    x += width + 1;
  }
  const tower = Math.round(.16 * w);
  const clock = street - Math.round(h * .24);
  box(tower - 7, clock - 8, 15, h, "#664563");
  box(tower - 5, clock - 7, 11, h, "#bb766b");
  box(tower - 8, clock - 9, 17, 2, snow);
  for (let i = 0; i < 10; i++) {
    box(tower - i, clock - 29 + i * 2, 2 * i + 1, 2, ink);
    box(tower - i, clock - 29 + i * 2, 2, 2, ice);
  }
  box(tower, clock - 33, 1, 5, "#ffcb81");
  box(tower - 4, clock - 3, 9, 7, "#ffda8b");
  box(tower - 3, clock - 4, 7, 9, "#fff3c5");
  box(tower, clock - 3, 1, 4, ink);
  box(tower, clock, 3, 1, ink);
  for (let x = -10; x < w;) {
    const half = Math.floor(9 + random() * 9);
    const top = street - 13 - Math.floor(random() * 14);
    const wall = ["#885470", "#35597d", "#a05b54", "#336576"][Math.floor(random() * 4)];
    box(x, top, half * 2, h, wall);
    box(x, top, 3, h, "#263555");
    box(x + 5, top - half, 3, half, ink);
    for (let i = 0; i <= half; i++) {
      box(x + half - i, top - half + i, 2 * i + 1, 1, "#263555");
      box(x + half - i, top - half + i, 4, 1, snow);
      box(x + half + i - 2, top - half + i, 4, 1, ice);
    }
    box(x - 1, top, half * 2 + 3, 2, snow);
    for (let y = top + 4; y < street - 5; y += 9) {
      for (let k = x + 4; k < x + half * 2 - 4; k += 7) {
        box(k, y, 5, 6, ink);
        if (random() > .16 + daylight * .45) {
          box(k + 1, y + 1, 3, 4, "#ffa355");
          box(k + 1, y + 1, 3, 2, "#fff3ac");
        }
        box(k, y + 6, 5, 1, ice);
      }
    }
    x += half * 2 + 2;
  }
  for (const x of [3, w * .27, w * .53, w - 5]) {
    pine(g, Math.floor(x), street, Math.round(h * (x === 3 ? .35 : .22)), snow);
  }
  box(0, street - 3, w, 9, snow);
  box(0, street + 3, w, 3, ice);
  box(0, street + 6, w, 18, "#293854");
  box(0, street + 7, w, 1, "#455678");
  for (let x = 0; x < w; x += 19) box(x, h - 8, 10, 1, "#e5cb9a");
  box(0, h - 3, w, 3, ice);
  for (let x = 0; x < w; x += 3) box(x, h - 2 - random() * 2, 3, 2, snow);

  // Sheltered stop and the warm pools of light on the pavement.
  box(stop - 4, street - 14, 26, 15, "#345575");
  box(stop - 2, street - 12, 22, 10, "#80b2ca");
  box(stop + 8, street - 14, 1, 14, ink);
  box(stop - 6, street - 16, 30, 3, ink);
  box(stop - 5, street - 17, 28, 2, snow);
  box(stop + 25, street - 17, 1, 18, ink);
  box(stop + 22, street - 20, 7, 7, "#2976b7");
  box(stop + 23, street - 18, 5, 3, "#fff7e2");
  for (const x of [Math.floor(w * .09), stop - 11, w - 9]) {
    box(x, street - 22, 2, 24, ink);
    box(x - 2, street - 27, 6, 7, ink);
    box(x - 1, street - 26, 4, 5, "#ffe8a2");
    box(x - 3, street - 28, 8, 2, snow);
    g.globalAlpha = .96 - daylight * .63;
    g.drawImage(glowSprite("255,181,86"), x - 14, street - 39, 30, 30);
    g.globalAlpha = 1;
  }
}

function walker(g: Brush, x: number, y: number, coat: string, stride: number, facing = 1) {
  const box = pixels(g);
  const step = Math.round(Math.sin(stride) * 1.4);
  box(x - 1 - step, y - 2, 2, 3, ink);
  box(x + 1 + step, y - 2, 2, 3, ink);
  box(x - 2, y - 7, 5, 5, coat);
  box(x - 3 * facing, y - 6, 2, 4, "#433861");
  box(x - 2, y - 10, 4, 3, "#ffcb99");
  box(x + facing, y - 10, 1, 1, ink);
  box(x - 2, y - 12, 4, 2, coat);
  box(x - 3, y - 11, 6, 1, "#fff1c6");
  box(x - 1, y - 13, 2, 1, "#fff1c6");
  box(x - 2, y - 7, 5, 1, "#fff1c6");
}

const coats = ["#fc6756", "#66dfd4", "#e692ff"];

function bus(g: Brush, door: number, street: number, opening: number, aboard: number) {
  const box = pixels(g);
  const x = door - 37;
  const y = street - 10;
  box(x, y + 1, 48, 18, ink);
  box(x + 1, y, 45, 18, "#ec823e");
  box(x + 1, y + 2, 46, 12, "#ffd066");
  box(x + 3, y - 1, 39, 2, "#f5faff");
  box(x + 2, y + 3, 32, 8, "#23385b");
  for (let i = 0; i < 4; i++) {
    const left = x + 3 + i * 8;
    box(left, y + 4, 6, 6, "#96e3f5");
    box(left, y + 4, 6, 2, "#e4faff");
    if (i < aboard) {
      box(left + 2, y + 6, 3, 3, "#80555b");
      box(left + 1, y + 9, 5, 1, coats[i]);
    }
  }
  box(x + 42, y + 3, 5, 8, ink);
  box(x + 43, y + 4, 4, 6, "#91cee6");
  box(x + 46, y + 14, 3, 2, "#fff6b0");
  box(x, y + 13, 2, 2, "#ed433c");
  box(door - 3, y + 3, 7, 15, ink);
  const pane = 2 - Math.round(2 * opening);
  box(door - 2, y + 4, pane, 11, "#8bc7df");
  box(door + 3 - pane, y + 4, pane, 11, "#8bc7df");
  box(door - 2, y + 16, 5, 1, "#fff0a3");
  for (const offset of [7, 29]) {
    box(x + offset, y + 16, 7, 5, ink);
    box(x + offset + 1, y + 15, 5, 7, ink);
    box(x + offset + 2, y + 17, 3, 3, "#8aa1bb");
  }
  g.drawImage(glowSprite("255,218,122"), x + 41, y + 9, 14, 12);
}

export function drawStreet(g: Brush, stop: number, t: number) {
  const { width, height } = g.canvas;
  const street = height - 24;
  const phase = t % 15;
  const approach = 1 - clamp(phase / 4);
  const leave = clamp((phase - 9) / 3);
  const door = Math.round(stop - (stop + 15) * approach ** 2 + (width - stop + 44) * leave ** 2);
  const opening = clamp(Math.min(phase - 4, 9 - phase) * 3);
  const aboard = Math.floor(clamp((phase - 4.5) / 3.9) * 3);
  walker(g, (t * 7 + width * .27) % (width + 8) - 4, street - 2, "#ffbc51", t * 9);
  bus(g, door, street, opening, aboard);

  // The door stays open until the third rider has climbed the last step.
  for (let i = aboard; i < coats.length; i++) {
    const progress = clamp((phase - 4.5) / 1.3 - i);
    const queue = Math.max(0, i - Math.max(0, (phase - 4.5) / 1.3));
    const enter = (1 - clamp((phase + .3 - i * .35) / 3.5)) * (width - stop);
    const x = stop + 7 * (1 - progress) + queue * 7 + enter;
    const y = street + 1 + 6 * clamp(progress * 1.5) - 3 * clamp((progress - .7) / .3);
    walker(g, x, y, coats[i], enter > 0 || phase > 4.5 ? t * 10 : 0, -1);
  }
}
