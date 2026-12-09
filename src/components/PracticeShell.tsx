import type { ReactNode } from "react";
import { Icon } from "@/components/Icon";
import { GamePageScenery } from "@/components/arena/GamePageScenery";
import "./practice-page.css";

export function PracticeShell({
  activity,
  title,
  subtitle,
  children,
}: {
  activity: "daily" | "review";
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <GamePageScenery variant={activity === "daily" ? "calendar" : "puzzle"} className="practice-page">
      <div className="practice-shell" data-activity={activity}>
        <header className="practice-hero">
          <span className="practice-emblem"><Icon name={activity} fluid /></span>
          <div>
            <h1 className="type-display">{title}</h1>
            <p className="type-lead">{subtitle}</p>
          </div>
        </header>
        {children}
      </div>
    </GamePageScenery>
  );
}
