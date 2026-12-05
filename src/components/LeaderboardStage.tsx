"use client";

import { useState, useSyncExternalStore, type ReactNode } from "react";
import dynamic from "next/dynamic";
import type { StageEntry } from "@/components/LeaderboardStage3D";

// three.js se stahuje až u žebříčku; do načtení (a bez WebGL) zůstává statické podium.
const Stage3D = dynamic(() => import("@/components/LeaderboardStage3D"), { ssr: false });

const COMPACT_STAGE = "(max-width: 39.99rem)";

function subscribeToStageWidth(callback: () => void) {
  const media = window.matchMedia(COMPACT_STAGE);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

function compactStage() {
  return window.matchMedia(COMPACT_STAGE).matches;
}

type Props = {
  entries: StageEntry[];
  highlightId?: string;
  label: string;
  transformLabel: string;
  fallback: ReactNode;
};

function LeaderboardScene({
  entries,
  highlightId,
  label,
  transformLabel,
  fallback,
}: Props) {
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");
  return (
    <div className="leaderboard-stage" data-voxel-loading={status === "loading" ? "" : undefined}>
      {status !== "failed" && (
        <div className={`absolute inset-0 ${status === "loading" ? "invisible" : ""}`}>
          <Stage3D
            entries={entries}
            highlightId={highlightId}
            label={label}
            transformLabel={transformLabel}
            onReady={() => setStatus("ready")}
            onError={() => setStatus("failed")}
          />
        </div>
      )}
      {status !== "ready" && <div className="absolute inset-0 grid place-items-center px-4">{fallback}</div>}
    </div>
  );
}

export function LeaderboardStage(props: Props) {
  const compact = useSyncExternalStore(subscribeToStageWidth, compactStage, () => false);
  const entries = compact ? props.entries.slice(0, 3) : props.entries;
  return <LeaderboardScene key={JSON.stringify([entries, props.highlightId])} {...props} entries={entries} />;
}
