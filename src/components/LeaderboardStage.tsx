"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import dynamic from "next/dynamic";
import type { StageEntry, ArenaActions, ArenaView } from "@/components/LeaderboardStage3D";
import type { Locale } from "@/i18n/config";
import { rankChanges } from "@/lib/leaderboard-snapshot";
import { createArenaAudio } from "@/lib/leaderboard-audio";

const Stage3D = dynamic(() => import("@/components/LeaderboardStage3D"), { ssr: false });
const Inspector = dynamic(() => import("@/components/LeaderboardArenaInspector").then(m => m.LeaderboardArenaInspector), { ssr: false });
const COMPACT_STAGE = "(max-width: 39.99rem)";
function subscribeToStageWidth(callback: () => void) {
  const media = window.matchMedia(COMPACT_STAGE);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}
function compactStage() { return window.matchMedia(COMPACT_STAGE).matches; }

type Props = {
  entries: StageEntry[];
  highlightId?: string;
  label: string;
  transformLabel: string;
  fallback: ReactNode;
  locale: Locale;
};

export function LeaderboardStage(props: Props) {
  const compact = useSyncExternalStore(subscribeToStageWidth, compactStage, () => false);
  const cs = props.locale === "cs";
  const [selection, setSelection] = useState<string | null>(null);
  const [gallery, setGallery] = useState(false);
  const [partner, setPartner] = useState("");
  const [simple, setSimple] = useState(false);
  const [sound, setSound] = useState(false);
  const audio = useRef<ReturnType<typeof createArenaAudio> | null>(null);
  const actions = useRef<ArenaActions | null>(null);
  const view = useRef<ArenaView | null>(null);
  const introSeen = useRef(false);
  const lastAnimated = useRef<string | null>(null);
  const ids = props.entries.map(e => e.id);
  const orderKey = JSON.stringify(ids);
  const [snapshot, setSnapshot] = useState(() => ({ key: orderKey, ids, moves: {} as Record<string, number> }));
  const moves = snapshot.key === orderKey ? snapshot.moves : rankChanges(snapshot.ids, ids);
  if (snapshot.key !== orderKey) setSnapshot({ key: orderKey, ids, moves });
  const selected = props.entries.find(e => e.id === selection) ?? null;
  const visible = props.entries.slice(0, compact ? 3 : 11);
  const visibleKey = JSON.stringify(visible);
  useEffect(() => {
    const instance = createArenaAudio();
    audio.current = instance;
    const onVisibility = () => { if (document.hidden) { instance.mute(); setSound(false); } };
    document.addEventListener("visibilitychange", onVisibility);
    return () => { document.removeEventListener("visibilitychange", onVisibility); instance.dispose(); audio.current = null; };
  }, []);
  const inspect = (id: string) => { setSelection(id); setGallery(false); setPartner(""); audio.current?.cue("select"); };
  const toggleSound = async () => {
    if (sound) { audio.current?.mute(); setSound(false); }
    else setSound(await audio.current?.enable() ?? false);
  };
  const moveCount = Object.keys(moves).length;
  return (
    <>
      <div className="arena-heading-strip">
        <div><p className="arena-kicker">{cs ? "Síň šampionů" : "Hall of champions"}</p><p>{cs ? "Vyber hráče a objev jeho postavu" : "Select a player to explore their character"}</p></div>
        <div className="arena-toolbar">
          <button type="button" className="arena-control" aria-pressed={simple} onClick={() => setSimple(v => !v)}>{simple ? (cs ? "3D aréna" : "3D arena") : (cs ? "Jednoduchý režim" : "Simple mode")}</button>
          <button type="button" className="arena-control" aria-pressed={sound} onClick={() => void toggleSound()}>{sound ? (cs ? "Zvuk zapnut" : "Sound on") : (cs ? "Zvuk vypnut" : "Sound off")}</button>
          <button type="button" className="arena-control" onClick={() => { setSelection(null); setGallery(true); audio.current?.cue("select"); }}>{cs ? "Galerie postav" : "Character gallery"}</button>
        </div>
      </div>
      {simple ? <div className="leaderboard-stage arena-static"><div className="leaderboard-stage-fallback">{props.fallback}</div></div> :
        <LeaderboardScene key={visibleKey + ":" + (props.highlightId ?? "")} {...props} entries={visible} compact={compact}
          actionsRef={actions} viewRef={view} introSeen={introSeen} lastAnimated={lastAnimated} orderKey={orderKey} movements={moves} onSelect={inspect}
          onRankAnimation={(rise) => audio.current?.cue(rise ? "rise" : "fall")}/>}
      <div className="arena-command-bar">
        {!simple && <div className="arena-toolbar">
          <button type="button" className="arena-control" onClick={() => actions.current?.rotate(-Math.PI / 12)} aria-label={cs ? "Otočit arénu doleva" : "Orbit arena left"}>↶</button>
          <button type="button" className="arena-control" onClick={() => actions.current?.rotate(Math.PI / 12)} aria-label={cs ? "Otočit arénu doprava" : "Orbit arena right"}>↷</button>
          <button type="button" className="arena-control" onClick={() => actions.current?.zoom(1.12)} aria-label={cs ? "Oddálit arénu" : "Zoom arena out"}>−</button>
          <button type="button" className="arena-control" onClick={() => actions.current?.zoom(.89)} aria-label={cs ? "Přiblížit arénu" : "Zoom arena in"}>+</button>
          <button type="button" className="arena-control" onClick={() => actions.current?.reset()}>{cs ? "Obnovit kameru" : "Reset camera"}</button>
          <button type="button" className="arena-control" onClick={() => actions.current?.skip()}>{cs ? "Přeskočit animaci" : "Skip animation"}</button>
          {selected && visible.some(e => e.id === selected.id) && <>
            <button type="button" className="arena-control" onClick={() => actions.current?.focus(selected.id)}>{cs ? "Zaměřit postavu" : "Focus character"}</button>
            <button type="button" className="arena-control" onClick={() => { actions.current?.advance(selected.id); audio.current?.cue("transform"); }}>{cs ? "Proměna na pódiu" : "Podium preview"}</button>
            <button type="button" className="arena-control" onClick={() => { actions.current?.cheer(selected.id, partner || undefined); audio.current?.cue("rise"); }}>{cs ? "Místní pozdrav" : "Local greeting"}</button>
          </>}
        </div>}
        <label className="arena-field arena-player-picker">{cs ? "Prohlédnout hráče" : "Inspect a player"}
          <select value={selected?.id ?? ""} onChange={e => e.target.value ? inspect(e.target.value) : setSelection(null)}>
            <option value="">{cs ? "Vyber hráče" : "Select a player"}</option>
            {props.entries.map((entry, i) => <option key={entry.id} value={entry.id}>#{i + 1} · {entry.name} · {entry.value}</option>)}
          </select>
        </label>
        {!simple && selected && visible.some(e => e.id === selected.id) && visible.length > 1 && <label className="arena-field arena-player-picker">{cs ? "Partner pro místní pozdrav" : "Partner for local greeting"}
          <select value={partner} onChange={e => setPartner(e.target.value)}><option value="">{cs ? "Samostatně" : "Solo"}</option>{visible.filter(e => e.id !== selected.id).map(e => <option key={e.id} value={e.id}>{e.name}</option>)}</select>
        </label>}
        {moveCount > 0 && <div className="arena-rank-moves" aria-live="polite">
          {props.entries.filter(e => moves[e.id]).map(e => <span key={e.id} data-direction={moves[e.id] > 0 ? "up" : "down"}>{moves[e.id] > 0 ? "▲" : "▼"} {e.name} · {Math.abs(moves[e.id])}</span>)}
        </div>}
      </div>
      {(selected || gallery) && <Inspector entry={gallery ? null : selected} locale={props.locale} compact={compact} onClose={() => { setSelection(null); setGallery(false); }} onCue={() => audio.current?.cue("transform")}/>}
    </>
  );
}

function LeaderboardScene({ entries, highlightId, label, locale, fallback, compact, actionsRef, viewRef, introSeen, lastAnimated, orderKey, movements, onSelect, onRankAnimation }: Props & {
  compact: boolean;
  actionsRef: { current: ArenaActions | null };
  viewRef: { current: ArenaView | null };
  introSeen: { current: boolean };
  lastAnimated: { current: string | null };
  orderKey: string;
  movements: Record<string, number>;
  onSelect: (id: string) => void;
  onRankAnimation: (rise: boolean) => void;
}) {
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");
  return (
    <div className="leaderboard-stage" data-voxel-loading={status === "loading" ? "" : undefined}>
      {status !== "failed" && (
        <div className={`absolute inset-0 ${status === "loading" ? "invisible" : ""}`}>
          <Stage3D entries={entries} highlightId={highlightId} label={label} transformLabel={locale === "cs" ? "Prohlédnout hráče" : "Inspect player"}
            compact={compact} actionsRef={actionsRef} viewRef={viewRef} introSeen={introSeen} lastAnimated={lastAnimated} orderKey={orderKey} movements={movements}
            onSelect={onSelect} onRankAnimation={onRankAnimation} onReady={() => setStatus("ready")} onError={() => setStatus("failed")}/>
        </div>
      )}
      {status !== "ready" && <div className="leaderboard-stage-fallback">{fallback}</div>}
    </div>
  );
}
