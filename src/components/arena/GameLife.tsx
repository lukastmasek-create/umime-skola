"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { getAvatarStills } from "@/lib/avatars3d";
import type { ArenaTone } from "@/lib/games";
import { prefersReducedMotion } from "@/lib/motion";
import { useAccount } from "@/lib/use-account";
import { onGameAnswer } from "./game-life-bus";
import "./game-life.css";

// Oživení klasických her (stejný pocit jako u akčních her typu Stínový bojovník nebo Matematický běh):
// za hrou se vznášejí voxelové kostičky, dole běží pixelová krajina s kamarádem (avatar hráče, host
// dostane avatar podle hry), který se raduje nebo se lekne. Správná odpověď vystřelí kostičky z místa
// kliknutí a roste kombo, špatná zatřese plochou. Ovládání her se nemění; vrstva jen poslouchá signál
// z game-life-bus. Obě nastavení omezeného pohybu vypnou animace i výbuchy.

const GUEST_BUDDY: Record<ArenaTone, string> = {
  quiz: "owl",
  race: "fox",
  gold: "pirate",
  streak: "robot",
  survival: "knight",
  teams: "astronaut",
};

const CUBE_COLORS = ["#ffc933", "#7ee0b0", "#8fd0ff", "#ff8a6b", "#b49cff", "#fff2d4"];
const DRIFT = Array.from({ length: 14 }, (_, i) => i);
const CHEERS = ["⭐", "💖", "✨"];

type Mood = "idle" | "cheer" | "oops";

export function GameLife({
  tone,
  emoji,
  className = "",
  contentClassName = "",
  children,
}: {
  tone: ArenaTone;
  emoji: string;
  className?: string;
  contentClassName?: string;
  children: ReactNode;
}) {
  const stage = useRef<HTMLDivElement>(null);
  const fx = useRef<HTMLDivElement>(null);
  const lastPoint = useRef<{ x: number; y: number } | null>(null);
  const [mood, setMood] = useState<{ kind: Mood; n: number }>({ kind: "idle", n: 0 });
  const [combo, setCombo] = useState(0);
  const [account] = useAccount();
  const avatarId = account?.loggedIn ? account.avatar : null;
  const portrait = getAvatarStills(avatarId)?.portrait ?? getAvatarStills(GUEST_BUDDY[tone])?.portrait ?? null;

  useEffect(() => {
    const el = stage.current;
    const layer = fx.current;
    if (!el || !layer) return;
    const remember = (e: PointerEvent) => {
      const box = layer.getBoundingClientRect();
      lastPoint.current = { x: e.clientX - box.left, y: e.clientY - box.top };
    };
    // Klávesnice: výbuch vyletí z prvku, který má fokus.
    const rememberKey = () => {
      const target = document.activeElement;
      if (!(target instanceof HTMLElement) || !el.contains(target)) return;
      const box = layer.getBoundingClientRect();
      const t = target.getBoundingClientRect();
      lastPoint.current = { x: t.left + t.width / 2 - box.left, y: t.top + t.height / 2 - box.top };
    };
    el.addEventListener("pointerdown", remember, { passive: true });
    el.addEventListener("keydown", rememberKey);
    return () => {
      el.removeEventListener("pointerdown", remember);
      el.removeEventListener("keydown", rememberKey);
    };
  }, []);

  useEffect(() => {
    let moodTimer = 0;
    const off = onGameAnswer(({ ok }) => {
      setCombo((c) => (ok ? c + 1 : 0));
      setMood((m) => ({ kind: ok ? "cheer" : "oops", n: m.n + 1 }));
      window.clearTimeout(moodTimer);
      moodTimer = window.setTimeout(() => setMood((m) => ({ kind: "idle", n: m.n })), 1300);
      if (prefersReducedMotion()) return;
      const host = stage.current;
      const layer = fx.current;
      if (!host || !layer) return;
      const point = lastPoint.current ?? { x: layer.clientWidth / 2, y: layer.clientHeight / 3 };
      if (ok) burst(layer, point.x, point.y);
      else crack(layer, point.x, point.y);
      host.dataset.flash = ok ? "ok" : "miss";
      // Restart animace i při dvou odpovědích rychle po sobě.
      host.classList.remove("glife-kick");
      void host.offsetWidth;
      host.classList.add("glife-kick");
    });
    return () => {
      off();
      window.clearTimeout(moodTimer);
    };
  }, []);

  return (
    <div ref={stage} className={`arena-stage glife ${className}`} data-arena={tone}>
      <div className="glife-world" aria-hidden="true">
        <span className="glife-glow" />
        <span className="glife-stars" />
        <span className="glife-drift">
          {DRIFT.map((i) => (
            <i
              key={i}
              style={{
                "--i": i,
                "--c": CUBE_COLORS[i % CUBE_COLORS.length],
                "--size": `${10 + ((i * 7) % 14)}px`,
                "--left": `${(i * 37) % 100}%`,
                "--dur": `${14 + ((i * 5) % 11)}s`,
              } as React.CSSProperties}
            />
          ))}
        </span>
        <span className="glife-hills glife-hills-far" />
        <span className="glife-hills glife-hills-near" />
        <span className="glife-ground" />
      </div>

      <div className={`glife-content ${contentClassName}`}>{children}</div>

      <div className="glife-buddy-row" aria-hidden="true">
        <span key={`${mood.kind}-${mood.n}`} className="glife-buddy" data-mood={mood.kind}>
          <span className="glife-buddy-body">
            {portrait ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={portrait} alt="" width={64} height={64} draggable={false} />
            ) : (
              <span className="glife-buddy-emoji">{emoji}</span>
            )}
          </span>
          <span className="glife-buddy-shadow" />
          {mood.kind === "cheer" && (
            <span className="glife-buddy-pops">
              {CHEERS.map((c, i) => (
                <i key={i} style={{ "--i": i } as React.CSSProperties}>{c}</i>
              ))}
            </span>
          )}
          {mood.kind === "oops" && <span className="glife-buddy-sweat">💦</span>}
        </span>
        {combo >= 2 && (
          <span key={combo} className="glife-combo" data-hot={combo >= 5 ? "1" : undefined}>
            <span className="glife-combo-fire">🔥</span>
            <span className="glife-combo-n">×{combo}</span>
          </span>
        )}
      </div>

      <div ref={fx} className="glife-fx" aria-hidden="true" />
    </div>
  );
}

function spawn(layer: HTMLElement, el: HTMLElement, life: number) {
  layer.appendChild(el);
  const done = () => el.remove();
  el.addEventListener("animationend", done, { once: true });
  window.setTimeout(done, life + 200);
}

// Voxelové konfety: kostičky vyletí, chvíli visí a spadnou, k tomu čtvercová rázová vlna a „+1“.
function burst(layer: HTMLElement, x: number, y: number) {
  const n = 16;
  for (let k = 0; k < n; k++) {
    const cube = document.createElement("i");
    cube.className = "glife-cube";
    const a = (k / n) * Math.PI * 2 + Math.random() * 0.4;
    const d = 46 + Math.random() * 62;
    cube.style.setProperty("--x", `${x}px`);
    cube.style.setProperty("--y", `${y}px`);
    cube.style.setProperty("--dx", `${Math.cos(a) * d}px`);
    cube.style.setProperty("--dy", `${Math.sin(a) * d * 0.8 - 34}px`);
    cube.style.setProperty("--r", `${Math.round((Math.random() - 0.5) * 540)}deg`);
    cube.style.setProperty("--s", `${7 + Math.round(Math.random() * 7)}px`);
    cube.style.setProperty("--c", CUBE_COLORS[k % CUBE_COLORS.length]);
    spawn(layer, cube, 900);
  }
  const ring = document.createElement("i");
  ring.className = "glife-ring";
  ring.style.setProperty("--x", `${x}px`);
  ring.style.setProperty("--y", `${y}px`);
  spawn(layer, ring, 520);
  const plus = document.createElement("b");
  plus.className = "glife-plus";
  plus.textContent = "+1";
  plus.style.setProperty("--x", `${x}px`);
  plus.style.setProperty("--y", `${y}px`);
  spawn(layer, plus, 900);
}

// Špatná odpověď: krátké rudé „prasknutí“ z kostiček, které se rozsypou dolů.
function crack(layer: HTMLElement, x: number, y: number) {
  for (let k = 0; k < 8; k++) {
    const cube = document.createElement("i");
    cube.className = "glife-cube glife-cube-miss";
    const a = Math.PI * (0.15 + 0.7 * (k / 7));
    cube.style.setProperty("--x", `${x}px`);
    cube.style.setProperty("--y", `${y}px`);
    cube.style.setProperty("--dx", `${Math.cos(a) * (26 + Math.random() * 20)}px`);
    cube.style.setProperty("--dy", `${Math.sin(a) * 30 + 20}px`);
    cube.style.setProperty("--r", `${Math.round((Math.random() - 0.5) * 200)}deg`);
    cube.style.setProperty("--s", `${6 + Math.round(Math.random() * 4)}px`);
    cube.style.setProperty("--c", k % 2 ? "#ff6b7d" : "#7a2b44");
    spawn(layer, cube, 700);
  }
}
