import type { ReactNode } from "react";
import { GamePageScenery } from "@/components/arena/GamePageScenery";
import { FullscreenFrame } from "@/components/FullscreenFrame";
import type { Locale } from "@/i18n/config";
import { getIdleText } from "@/i18n/idle";
import "./persistent-games.css";
import "./persistent-shell.css";

const scenery = { base: "orbit", pet: "grove", farm: "grove", city: "city", economy: "city" } as const;

export function PersistentGameShell({
  locale, world, children,
}: {
  locale: Locale;
  world: keyof typeof scenery;
  children: ReactNode;
}) {
  return (
    <GamePageScenery variant={scenery[world]} className={`persistent-game ${world}-page`}>
      <div className="game-shell">
        <FullscreenFrame locale={locale} backHref={`/${locale}/stale-hry`} backLabel={getIdleText(locale).nav}>
          <div className="idle-game-body">{children}</div>
        </FullscreenFrame>
      </div>
    </GamePageScenery>
  );
}
