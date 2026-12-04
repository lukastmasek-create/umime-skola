import type { CSSProperties, ReactNode } from "react";
import type { GameSlug } from "@/lib/games";
import "./game-page-scenery.css";
import "./game-compact.css";

type GameScenery =
  | "maze" | "orbit" | "grove" | "keep" | "blocks" | "sparks"
  | "puzzle" | "plaza" | "city" | "calendar" | "molecules" | "circuits";

type IdleWorld = "zakladna" | "mazlicci" | "farma" | "mesto" | "ekonomika";

const VOXEL_ROWS = 6;
const VOXEL_COLUMNS = 12;
const VOXEL_WIPE = Array.from({ length: VOXEL_ROWS * VOXEL_COLUMNS }, (_, i) => {
  const x = i % VOXEL_COLUMNS;
  const y = Math.floor(i / VOXEL_COLUMNS);
  return { delay: x * 24 + y * 35 + (i * 13 % 47), face: 20 + (i * 19 % 39) };
});

const GAME_SCENERY = {
  "space-invaders": "orbit",
  "pac-man": "maze",
  snake: "grove",
  breakout: "keep",
  tetris: "blocks",
  mole: "grove",
  ninja: "sparks",
  minesweeper: "blocks",
  runner: "grove",
  osmismerka: "puzzle",
  spojovani: "puzzle",
  pexeso: "blocks",
  sibenice: "puzzle",
  trideni: "blocks",
  doplnovani: "puzzle",
  milionar: "keep",
  presmycky: "puzzle",
  blesk: "sparks",
  poklad: "keep",
  oblekani: "plaza",
  obrana: "keep",
  krizovka: "puzzle",
  pravda: "puzzle",
  piskvorky: "blocks",
  bingo: "plaza",
  razeni: "blocks",
} satisfies Record<GameSlug, GameScenery>;

export function getGameScenery(game: GameSlug): GameScenery {
  return GAME_SCENERY[game];
}

export function GamePageScenery({
  variant,
  className = "",
  idleWorld,
  children,
}: {
  variant: GameScenery;
  className?: string;
  idleWorld?: IdleWorld;
  children: ReactNode;
}) {
  return (
    <div className={`game-page-scenery ${className}`} data-game-scenery={variant} data-no-reveal>
      <div
        className="game-page-backdrop"
        data-idle-world={idleWorld}
        style={idleWorld ? { "--idle-scenery": `url(/arena/idle-${idleWorld}.webp)` } as CSSProperties : undefined}
        aria-hidden="true"
      >
        <span className="game-page-sparks" />
        {idleWorld && (
          <span className="game-page-voxel-wipe">
            {VOXEL_WIPE.map(({ delay, face }, index) => (
              <i
                key={index}
                style={{ "--voxel-delay": `${delay}ms`, "--voxel-face": `${face}%` } as CSSProperties}
              />
            ))}
          </span>
        )}
      </div>
      {children}
    </div>
  );
}
