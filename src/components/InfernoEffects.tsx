"use client";

import { useEffect, useRef } from "react";
import { glowSprite, runCanvasLoop, seeded } from "@/lib/fx-canvas";

// Coordinates in the original pixel grid in umime-art/scripts/footer_inferno.py.
// Center, lip, pool and half-width. The two sides share the same plumbing.
const FALLS = [
  [124, 92, 182, 11], [278, 111, 160, 6], [376, 98, 171, 8], [424, 123, 154, 4],
] as const;
const BRAZIERS = [[76, 127], [196, 139], [332, 168]] as const;
const BATS = [[200, 57], [320, 36], [666, 46], [780, 68]] as const;

// One wing in four poses, from the top of the upstroke to the bottom.
const WINGS = [
  ["##.....", ".###...", ".####..", "..####.", "..#.###", ".....##"],
  [".......", ".......", "####...", ".#####.", ".##.###", ".#...##"],
  [".......", ".......", ".......", "...###.", ".######", "##...##", "#......"],
  [".......", ".......", ".......", ".......", ".....##", "...####", "..##.##", "..#...#"],
];

function bat(ctx: CanvasRenderingContext2D, x: number, y: number, t: number) {
  const wing = WINGS[Math.round(1.5 + 1.5 * Math.sin(t * 11))];
  ctx.fillStyle = "#200e28";
  ctx.fillRect(x - 1, y + 3, 3, 4);
  for (let row = 0; row < wing.length; row++) {
    for (let col = 0; col < 7; col++) {
      if (wing[row][col] !== "#") continue;
      ctx.fillRect(x - 7 + col, y + row, 1, 1);
      ctx.fillRect(x + 7 - col, y + row, 1, 1);
    }
  }
}

export default function InfernoEffects() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const random = seeded(666);
    const fire = glowSprite("255, 74, 12");
    const spark = glowSprite("255, 137, 30");
    const embers = Array.from({ length: 155 }, () => ({
      x: random() * 1000, y: 170 + random() * 80,
      phase: random(), speed: .09 + random() * .23,
      drift: 6 + random() * 26, size: random() < .18 ? 2 : 1,
    }));
    let frame = -1;

    return runCanvasLoop({
      canvas,
      rootMargin: "0px",
      pixelScale: .65,
      resize() {
        ctx.setTransform(canvas.width / 1000, 0, 0, canvas.height / 270, 0, 0);
        frame = -1;
      },
      draw(_, t, still) {
        // The entire still scene is already painted, including the fires and sparks.
        const next = Math.floor(t * 24);
        if (!still && next === frame) return;
        ctx.clearRect(0, 0, 1000, 270);
        frame = still ? -1 : next;
        if (still) return;

        for (const [i, [x, y]] of BATS.entries()) {
          for (let j = 0; j < 3; j++) {
            const phase = t * .48 + i * 4 + j * .36;
            bat(ctx, Math.round(x + 37 * Math.sin(phase) - j * 7),
              Math.round(y + 9 * Math.sin(phase * 2) + j * 8 + 2 * Math.sin(t * 4 + j)), t + i + j * .7);
          }
        }

        ctx.globalCompositeOperation = "lighter";
        const pulse = .29 + .13 * Math.sin(2.2 * t);
        ctx.globalAlpha = pulse * 2;
        ctx.drawImage(fire, 462, 106, 76, 65);
        for (const side of [-1, 1]) {
          ctx.globalAlpha = pulse;
          ctx.drawImage(fire, 500 + side * 23 - 28, 71, 56, 32);
          for (const [offset, lip, pool, radius] of FALLS) {
            const x = 500 + side * (500 - offset);
            const time = t + side * offset;
            ctx.globalAlpha = .4 + .15 * Math.sin(time * 5);
            ctx.drawImage(fire, x - 33, pool - 13, 66, 26);
            ctx.fillStyle = "#ffb030";
            for (let i = 0; i < radius * 2; i++) {
              const u = time * (.7 + (i % 5) * .17) + i * .618;
              const progress = u - Math.floor(u);
              const y = lip + Math.floor(progress ** 1.6 * (pool - lip - 6));
              ctx.fillRect(x - radius + i, y, 1, 2 + progress * 6);
              // Droplets spread and fall back under gravity at the foot of the cascade.
              const dx = (i % 2 ? 1 : -1) * (radius + progress * (i + 2));
              ctx.fillRect(Math.round(x + dx), Math.round(pool - progress * (1 - progress) * (18 + i * 2)), 1, 2);
            }
          }
          for (const [offset, y] of BRAZIERS) {
            const x = 500 + side * (500 - offset);
            ctx.globalAlpha = .43 + .16 * Math.sin(t * 6 + x) + .1 * Math.sin(t * 13 + y);
            ctx.drawImage(fire, x - 34, y - 40, 68, 61);
            ctx.fillStyle = "#ff6d13";
            for (let i = -7; i <= 7; i++) {
              const h = (9 - Math.abs(i)) * (1.7 + .75 * Math.sin(t * 9 + i + x));
              ctx.fillRect(x + i, y, 1, -Math.round(h));
            }
          }
        }
        ctx.fillStyle = "#ffbd48";
        for (const ember of embers) {
          const age = (t * ember.speed + ember.phase) % 1;
          const x = Math.round(ember.x + ember.drift * Math.sin(t * 1.1 + ember.x) + 35 * age);
          const y = Math.round(ember.y - age * 195);
          ctx.globalAlpha = Math.sin(age * Math.PI) * (.64 + .28 * Math.sin(t * 6 + ember.x));
          if (ember.size === 2) ctx.drawImage(spark, x - 6, y - 6, 14, 14);
          ctx.fillRect(x, y, ember.size, ember.size + 1);
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = "source-over";
      },
    });
  }, []);

  return <canvas ref={ref} />;
}
