import { CITY_SIZE } from "@/lib/idle/city";
import { park, type ParkTrial } from "@/lib/idle/city-park";

type Project = (x: number, y: number) => readonly [number, number];
type Ctx = CanvasRenderingContext2D;

function oval(ctx: Ctx, x: number, y: number, w: number, h: number, fill: string) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
  ctx.fill();
}

// Small permanent details fit into the two clearings of the 3×3 park.
// Keep time supplied by the city loop so both motion settings freeze the water.
export function paintParkGarden(ctx: Ctx, x: number, y: number, time: number, night: number) {
  ctx.save();
  ctx.translate(x, y);
  // Raised stone drinking fountain to the left of the central tree.
  oval(ctx, -39, 3, 17, 7, "#19483966");
  oval(ctx, -41, 1, 15, 7.5, "#657484");
  oval(ctx, -41, -2, 15, 7.5, "#f9e3b2");
  oval(ctx, -41, -2, 12, 5.5, "#167f9a");
  oval(ctx, -41, -1, 11, 4.2, "#5bcdd8");
  ctx.fillStyle = "#498fa2";
  ctx.fillRect(-43, -11, 4, 10);
  oval(ctx, -41, -11, 4, 2, "#f8dcaa");
  for (let i = 0; i < 6; i++) {
    const t = (time * .76 + (i % 3) / 3) % 1;
    const dx = i < 3 ? -1 : 1;
    oval(ctx, -41 + dx * t * 9, -11 - Math.sin(t * Math.PI) * 7 + t * 10, 1.15, 1.65, "#e5ffff");
  }
  for (let side = -1; side <= 1; side += 2) {
    // Layered flower boxes flank the front path.
    for (let i = 0; i < 5; i++) {
      const fx = side * (21 + 4 * i), fy = 28 - 2 * i;
      oval(ctx, fx, fy + 1, 5, 3, "#236646");
      oval(ctx, fx - 1, fy - 1.7, 4, 2.3, "#5bb348");
      oval(ctx, fx, fy - 3.2, 2.1, 1.8, i % 2 ? "#fff3c6" : side < 0 ? "#fd7286" : "#ffd45c");
    }
  }
  // Brass lantern beside the bench.
  ctx.fillStyle = "#293945";
  ctx.fillRect(44, -15, 2.5, 22);
  ctx.fillRect(42, -20, 7, 8);
  ctx.fillRect(41, -21, 9, 2);
  ctx.fillStyle = "#ffe99d";
  ctx.fillRect(43, -19, 5, 5);
  if (night > .05) {
    ctx.globalAlpha *= night * .45;
    oval(ctx, 45, -17, 9, 9, "#ffcb5c");
  }
  ctx.restore();
}

// Front elevation of the two Blender home sprites. Geometry is in intrinsic
// sprite coordinates; do not paint doors over the differently shaped fallback.
export function paintHouseDoor(ctx: Ctx, x: number, y: number, width: number, small: boolean, night: number) {
  ctx.save();
  const unit = width / (small ? 128 : 256);
  ctx.translate(x + (small ? 37 : 68) * unit, y + (small ? 87 : 156) * unit);
  ctx.transform(unit, .5 * unit, 0, unit, 0, 0);
  ctx.fillStyle = "#51383a";
  ctx.fillRect(-11, -21, 23, 21);
  ctx.fillStyle = "#99543b";
  ctx.fillRect(-8, -18, 17, 18);
  ctx.fillStyle = night > .4 ? "#ffdb80" : "#b4e9ec";
  ctx.fillRect(-6, -16, 5, 6);
  ctx.fillRect(1, -16, 5, 6);
  ctx.fillStyle = "#ffda79";
  ctx.fillRect(5, -7, 3, 3);
  ctx.fillStyle = "#6e3932";
  ctx.fillRect(-14, -25, 28, 5);
  ctx.fillStyle = "#ee8052";
  ctx.fillRect(-14, -25, 28, 2);
  ctx.fillStyle = "#d2baa0";
  ctx.fillRect(-14, 0, 28, 3);
  if (!small) {
    for (const fx of [-40, 35]) {
      ctx.fillStyle = "#954934";
      ctx.fillRect(fx - 10, -8, 24, 6);
      for (let i = 0; i < 4; i++) {
        oval(ctx, fx - 7 + i * 6, -10, 5, 4, "#387e48");
        oval(ctx, fx - 6 + i * 6, -13, 2.4, 2.4, i % 2 ? "#fff4b6" : "#ff7166");
      }
    }
  }
  ctx.restore();
}

export function paintParkTrial(ctx: Ctx, trial: ParkTrial, project: Project, zoom: number) {
  const { x, y, roads, gains, valid } = trial;
  const [w, h] = park.size;
  const [cx, cy] = project(x + w / 2, y + h / 2);
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(...project(0, 0));
  ctx.lineTo(...project(CITY_SIZE, 0));
  ctx.lineTo(...project(CITY_SIZE, CITY_SIZE));
  ctx.lineTo(...project(0, CITY_SIZE));
  ctx.closePath();
  ctx.clip();
  // Draw only the actual edge-connected road graph, never a diagonal link.
  ctx.beginPath();
  for (const cell of roads) {
    const u = cell % CITY_SIZE, v = Math.floor(cell / CITY_SIZE);
    const origin = project(u + .5, v + .5);
    ctx.moveTo(...origin);
    ctx.lineTo(origin[0] + .1, origin[1]);
    if (u + 1 < CITY_SIZE && roads.has(cell + 1)) {
      ctx.moveTo(...origin);
      ctx.lineTo(...project(u + 1.5, v + .5));
    }
    if (roads.has(cell + CITY_SIZE)) {
      ctx.moveTo(...origin);
      ctx.lineTo(...project(u + .5, v + 1.5));
    }
  }
  ctx.lineCap = "round";
  ctx.strokeStyle = "#113555d9";
  ctx.lineWidth = 5 / zoom;
  ctx.stroke();
  ctx.strokeStyle = "#66dbff";
  ctx.lineWidth = 2.7 / zoom;
  ctx.stroke();
  if (valid) {
    // A Euclidean radius becomes an ellipse under the isometric projection.
    const delta = (park.radius! + 1) / Math.SQRT2;
    const rx = project(delta, -delta)[0], ry = project(delta, delta)[1];
    oval(ctx, cx, cy, rx, ry, "#39e7a421");
    ctx.lineWidth = 4 / zoom;
    ctx.strokeStyle = "#124b47c9";
    ctx.stroke();
    ctx.setLineDash([6 / zoom, 6 / zoom]);
    ctx.strokeStyle = "#a3ffb0";
    ctx.lineWidth = 2.6 / zoom;
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.beginPath();
  ctx.moveTo(...project(x, y));
  ctx.lineTo(...project(x + w, y));
  ctx.lineTo(...project(x + w, y + h));
  ctx.lineTo(...project(x, y + h));
  ctx.closePath();
  ctx.strokeStyle = "#173347";
  ctx.lineWidth = 5 / zoom;
  ctx.stroke();
  ctx.strokeStyle = valid ? "#efffb6" : "#ff8067";
  ctx.lineWidth = 2.5 / zoom;
  ctx.stroke();
  if (!valid) {
    ctx.fillStyle = "#ec4f4555";
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx - 8 / zoom, cy - 8 / zoom);
    ctx.lineTo(cx + 8 / zoom, cy + 8 / zoom);
    ctx.moveTo(cx + 8 / zoom, cy - 8 / zoom);
    ctx.lineTo(cx - 8 / zoom, cy + 8 / zoom);
    ctx.stroke();
  }
  ctx.restore();

  ctx.save();
  ctx.font = "bold 15px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (const g of gains) {
    const [gx, gy] = project(g.x, g.y);
    ctx.save();
    ctx.translate(gx, gy);
    ctx.scale(1 / zoom, 1 / zoom);
    oval(ctx, 0, 0, 10, 10, "#153943");
    oval(ctx, 0, 0, 8.5, 8.5, g.connected ? "#a3ffad" : "#ffda76");
    ctx.fillStyle = "#143540";
    ctx.fillText(g.connected ? "+" : "!", 0, 0);
    ctx.restore();
  }
  ctx.restore();
}
