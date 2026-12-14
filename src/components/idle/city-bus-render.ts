// Linka 1 je samostatná mapová vrstva. Trasu dodá hra při změně města;
// náhodný provoz ji nemění a ani vykreslování nehledá cestu po silnicích.
import type { BusPoint, SchoolBusPlan } from "@/lib/idle/city-bus";

type Pixel = readonly [number, number];
type Project = (x: number, y: number) => Pixel;
const INK = "#14283f";
const GOLD = "#ffca37";
const DWELL = 1.8; // sekundy na nástup / výstup

function disc(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

// Značka nad přístřeškem: domek / škola s vlajkou. Čára vede na přesný bod zastávky.
function stopPin(ctx: CanvasRenderingContext2D, [x, y]: Pixel, scale: number, school: boolean) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = INK;
  ctx.fillRect(-1.5 * scale, -35, 3 * scale, 32);
  ctx.translate(0, -31);
  ctx.scale(scale, scale);
  disc(ctx, 0, 0, 10, INK);
  disc(ctx, 0, 0, 8.3, school ? GOLD : "#59ecde");
  ctx.fillStyle = INK;
  ctx.fillRect(-4, -1, 8, 5);
  ctx.fillRect(-3, -2, 6, 1);
  ctx.fillRect(-2, -3, 4, 1);
  ctx.fillRect(-1, -4, 2, 1);
  if (school) {
    ctx.fillRect(0, -6, 1, 3);
    ctx.fillRect(1, -6, 3, 2);
    ctx.fillStyle = GOLD;
    ctx.fillRect(-3, 0, 1, 2);
    ctx.fillRect(2, 0, 1, 2);
  }
  ctx.fillStyle = school ? GOLD : "#59ecde";
  ctx.fillRect(-1, 1, 2, 3);
  ctx.restore();
}

function drawBus(ctx: CanvasRenderingContext2D, [x, y]: Pixel, alongX: boolean, forward: boolean, loaded: boolean, scale: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(alongX ? scale : -scale, scale);
  // Izometrické boky, střecha a kola v měřítku silniční dlaždice 64 × 32.
  ctx.fillStyle = "rgba(10,22,44,.48)";
  ctx.beginPath();
  ctx.ellipse(0, 0, 17, 7, .31, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.transform(1, .5, 0, 1, -17, -4);
  ctx.fillStyle = INK;
  ctx.fillRect(-.65, -15.6, 25.3, 14.6);
  ctx.fillStyle = GOLD;
  ctx.fillRect(0, -15, 24, 13);
  ctx.fillStyle = INK;
  ctx.fillRect(0, -7, 24, 1.4);
  for (const i of [1, 7, 13, 19]) {
    ctx.fillStyle = "#183456";
    ctx.fillRect(i, -13.6, 4.5, 5.5);
    ctx.fillStyle = "#74cfe5";
    ctx.fillRect(i, -13.6, 4.5, 1.4);
    if (loaded && (i === 7 || i === 13)) disc(ctx, i + 2.2, -10.2, 1.45, "#ffd2a0");
  }
  for (const k of [4, 20]) {
    disc(ctx, k, -2, 2.8, INK);
    disc(ctx, k, -2, 1.25, "#c2dae8");
  }
  ctx.restore();
  ctx.save();
  ctx.transform(1, -.5, 0, 1, 7, 8);
  ctx.fillStyle = INK;
  ctx.fillRect(-.6, -15.6, 11.2, 14.6);
  ctx.fillStyle = "#f79321";
  ctx.fillRect(0, -15, 10, 13);
  ctx.fillStyle = forward ? "#39688a" : "#244662";
  ctx.fillRect(1, -13.5, 8, forward ? 6.4 : 4.5);
  ctx.fillStyle = forward ? "#ffffc9" : "#d33842";
  ctx.fillRect(1, -5.7, 2, 2);
  ctx.fillRect(7, -5.7, 2, 2);
  ctx.restore();
  ctx.beginPath();
  ctx.moveTo(-17, -19);
  ctx.lineTo(-7, -24);
  ctx.lineTo(17, -12);
  ctx.lineTo(7, -7);
  ctx.closePath();
  ctx.fillStyle = "#ffde67";
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
}

function passengers(ctx: CanvasRenderingContext2D, from: Pixel, to: Pixel, progress: number, scale: number) {
  for (let i = 0; i < 2; i++) {
    const t = (progress - .2 * i) / .8;
    if (t <= 0 || t >= 1) continue;
    ctx.save();
    ctx.translate(from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t);
    const s = scale * Math.min(1, t * 7, (1 - t) * 7);
    ctx.scale(s, s);
    ctx.fillStyle = INK;
    ctx.fillRect(-2.8, -6, 5.6, 6);
    ctx.fillStyle = i ? "#64fff5" : "#fa709d";
    ctx.fillRect(-2, -6, 4, 4);
    disc(ctx, 0, -7.5, 3, INK);
    disc(ctx, 0, -7.2, 2, "#ffcb91");
    ctx.restore();
  }
}

export function drawSchoolBus(
  ctx: CanvasRenderingContext2D,
  plan: SchoolBusPlan,
  project: Project,
  zoom: number,
  seconds: number,
  reducedMotion = false,
) {
  const { path, origin, destination, gap } = plan;
  const at = (p: BusPoint) => project(p.x + .5, p.y + .5);
  // I při oddálení mají značky zůstat odlišitelné, ale nesmějí zakrýt sousední zastávku.
  const scale = Math.min(1.7, Math.max(.85, 1 / zoom));
  if (plan.status === "running" && path.length) {
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(...at(path[0]));
    for (let i = 1; i < path.length; i++) ctx.lineTo(...at(path[i]));
    ctx.lineWidth = 6 * scale;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.lineWidth = 3.2 * scale;
    ctx.strokeStyle = "#62ffec";
    ctx.stroke();
    const last = path.length - 1;
    for (const point of [path[0], path[last]]) {
      const [x, y] = at(point);
      disc(ctx, x, y, 5 * scale, INK);
      disc(ctx, x, y, 3.2 * scale, GOLD);
    }
    const leg = DWELL + Math.max(1, last * .55);
    const phase = reducedMotion ? 0 : seconds % (2 * leg);
    const outbound = phase < leg;
    const elapsed = phase % leg;
    const travelled = Math.max(0, elapsed - DWELL) / (leg - DWELL);
    const position = last * (outbound ? travelled : 1 - travelled);
    const i = Math.max(0, Math.min(last - 1, Math.floor(position)));
    const a = path[i], b = path[i + 1] ?? a;
    const dx = b.x - a.x, dy = b.y - a.y;
    const xy = project(a.x + .5 + dx * (position - i), a.y + .5 + dy * (position - i));
    const forward = outbound ? dx + dy >= 0 : dx + dy < 0;
    const loaded = outbound ? elapsed > DWELL / 2 : elapsed < DWELL / 2;
    drawBus(ctx, xy, dy === 0, forward, loaded, Math.min(1.32, scale));
    if (!reducedMotion && elapsed < DWELL && origin && destination) {
      passengers(ctx, outbound ? at(origin) : xy, outbound ? xy : at(destination), elapsed / DWELL, scale);
    }
  }
  if (origin) stopPin(ctx, at(origin), scale, false);
  if (destination) stopPin(ctx, at(destination), scale, true);
  if (plan.status === "disconnected" && gap) {
    const [x, y] = at(gap);
    ctx.beginPath();
    ctx.moveTo(...project(gap.x, gap.y));
    ctx.lineTo(...project(gap.x + 1, gap.y));
    ctx.lineTo(...project(gap.x + 1, gap.y + 1));
    ctx.lineTo(...project(gap.x, gap.y + 1));
    ctx.closePath();
    ctx.fillStyle = "rgba(252,75,60,.60)";
    ctx.fill();
    ctx.strokeStyle = "#fff4d8";
    ctx.lineWidth = 2 * scale;
    ctx.stroke();
    disc(ctx, x, y, 8 * scale, "#811f37");
    ctx.fillStyle = "#fff";
    ctx.fillRect(x - scale, y - 5 * scale, 2 * scale, 6 * scale);
    ctx.fillRect(x - scale, y + 3 * scale, 2 * scale, 2 * scale);
  }
}
