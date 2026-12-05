import type { ReactNode } from "react";
import { ReturnNudgeSlot } from "@/components/ReturnNudge";
import type { GameSlug } from "@/lib/games";
import "./game-page-scenery.css";
import "./game-compact.css";

type GameScenery =
  | "maze" | "orbit" | "grove" | "keep" | "blocks" | "sparks"
  | "puzzle" | "plaza" | "city" | "calendar" | "molecules" | "circuits";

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
  children,
}: {
  variant: GameScenery;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={`game-page-scenery ${className}`} data-game-scenery={variant} data-no-reveal>
      <div className="game-page-backdrop" aria-hidden="true">
        <span className="game-page-sparks" />
      </div>
      <ReturnNudgeSlot />
      {children}
    </div>
  );
}
