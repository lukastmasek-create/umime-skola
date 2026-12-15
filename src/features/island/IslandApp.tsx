"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useExitPresence } from "@/lib/use-exit-presence";
import { getQuests } from "./engine";
import { getIslandQuestion, SUBJECTS } from "./questions";
import { IslandActivity, LOCATION_ICONS, ResourceAmount } from "./IslandActivities";
import { IslandDialog } from "./IslandDialog";
import { IslandIcon } from "./IslandIcon";
import { IslandWorld } from "./IslandWorld";
import { useIslandSession } from "./useIslandSession";
import type { IslandAction, LocationId, Resource } from "./types";
import { UI } from "./ui-text";
import "./island.css";

function useIslandAudio() {
  const [enabled, setEnabled] = useState(false);
  const audio = useRef<AudioContext | null>(null);

  useEffect(() => () => { const context = audio.current; audio.current = null; if (context && context.state !== "closed") void context.close().catch(() => undefined); }, []);

  const play = useCallback((kind: "reward" | "complete" | "tap") => {
    const context = audio.current;
    if (!enabled || !context || context.state !== "running") return;
    const notes = kind === "complete" ? [523.25, 659.25, 783.99, 1046.5] : kind === "reward" ? [659.25, 880] : [392];
    notes.forEach((frequency, index) => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const start = context.currentTime + index * .09;
      oscillator.type = "sine";
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(.055, start + .015);
      gain.gain.exponentialRampToValueAtTime(.001, start + .23);
      oscillator.connect(gain); gain.connect(context.destination);
      oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
      oscillator.start(start); oscillator.stop(start + .25);
    });
  }, [enabled]);

  async function toggle() {
    if (enabled) { setEnabled(false); return; }
    try {
      const context = audio.current ?? new AudioContext();
      audio.current = context;
      await context.resume();
      if (audio.current === context && context.state === "running") setEnabled(true);
    } catch { setEnabled(false); }
  }

  return { enabled, toggle, play };
}

export default function IslandApp({ userKey, serverPersistence }: { userKey: string; serverPersistence: boolean }) {
  const session = useIslandSession(userKey, serverPersistence);
  const { state, ready, busy, status, error, dispatch, retry } = session;
  const [activeLocation, setActiveLocation] = useState<LocationId | null>(null);
  const { value: shownLocation } = useExitPresence(activeLocation);
  const audio = useIslandAudio();
  const blocked = busy || status === "loading" || status === "offline" || status === "error";

  async function act(action: IslandAction) {
    const rightAnswer = action.type === "answer" && state && getIslandQuestion(state).correctIndex === action.option;
    const accepted = await dispatch(action);
    if (accepted && (rightAnswer || action.type === "harvest" || action.type === "craft" || action.type === "solve")) audio.play("reward");
    else if (accepted && action.type === "beacon") audio.play("complete");
    else if (accepted && action.type !== "visit") audio.play("tap");
    return accepted;
  }

  function visit(location: LocationId) {
    setActiveLocation(location);
  }

  // A location can change while a prior save is in flight. Record the current
  // location once that save finishes rather than losing the discovery.
  useEffect(() => {
    if (activeLocation && state && !blocked && !state.visited.includes(activeLocation)) {
      void dispatch({ type: "visit", location: activeLocation });
    }
  }, [activeLocation, state, blocked, dispatch]);

  if (!state) return <div className="island-app island-loading"><div className="island-loading-mark"><IslandIcon name="beacon" size={64} /></div><h1>{UI.title}</h1><p role="status">{ready ? UI.loadError : UI.loading}</p>{error && <p className="island-error">{error}</p>}{ready && <button className="island-button" type="button" onClick={retry}>{UI.retry}</button>}</div>;

  const quests = getQuests(state);
  const completed = quests.filter((quest) => quest.current >= quest.target).length;
  const nextQuest = quests.find((quest) => quest.current < quest.target);
  const learned = Object.values(state.mastery).reduce((sum, record) => sum + record.attempts, 0);

  return <section className={`island-app${state.beaconLit ? " island-restored" : ""}`} aria-label="Lucerna, ostrov poznání">
    <header className="island-heading">
      <div><p className="island-eyebrow"><span />{UI.eyebrow}</p><h1>{UI.title}<span>{UI.subtitle}</span></h1><p className="island-description">{state.beaconLit ? UI.completeDescription : UI.description}</p></div>
      <div className="island-heading-actions"><span className="island-private"><IslandIcon name="shield" size={15} />{UI.private}</span><div className="island-top-actions"><button className="island-icon-button" type="button" aria-label={audio.enabled ? UI.soundsOn : UI.soundsOff} aria-pressed={audio.enabled} onClick={() => void audio.toggle()}><IslandIcon name={audio.enabled ? "sound" : "muted"} /></button><button className="island-icon-button" type="button" aria-label="Průvodce výpravou" onClick={() => visit("camp")}><IslandIcon name="compass" /></button></div></div>
    </header>

    <div className="island-toolbar">
      <div className="island-supplies" aria-label={UI.yourResources}>{(Object.keys(UI.resourceNames) as Resource[]).map((resource) => <div key={resource} className={`island-supply is-${resource}`}><ResourceAmount resource={resource} value={state.resources[resource]} /><span>{UI.resourceNames[resource]}</span></div>)}</div>
      <div className="island-save" data-status={status} aria-live="polite"><i />{UI.saveStatus[status]}{(status === "offline" || status === "error") && <button type="button" onClick={retry}>{UI.retry}</button>}</div>
    </div>
    {error && <div className="island-error" role="alert">{error}{status === "conflict" && <span> Pokračuj posledním tahem ještě jednou.</span>}</div>}

    <div className="island-main-layout">
      <div className="island-world-column">
        <div className="island-world-frame"><div className="island-world-heading"><span><IslandIcon name="compass" size={17} />{state.beaconLit ? "Ostrov znovu svítí" : "Za světlem Lucerny"}</span><span>{state.visited.length}/8 míst</span></div><IslandWorld state={state} activeLocation={activeLocation} paused={false} onVisit={visit} /></div>
        <div className="island-world-message" role="status"><IslandIcon name={state.beaconLit ? "beacon" : "spark"} size={19} /><p>{state.message || "Vydej se po cestičce. Každé místo má svůj malý příběh."}</p></div>
        <div className="island-travel-note"><div className="island-travel-art"><IslandIcon name={state.beaconLit ? "beacon" : "camp"} size={36} /></div><div><h2>{state.beaconLit ? "Tvůj příběh pokračuje" : "Všechno začíná malým objevem"}</h2><p>{state.beaconLit ? "Pěstuj dál, objevuj nové otázky a vyzkoušej jinou taktiku." : "V knihovně získáš jiskry. V zahradě z nich vyroste něco, co si můžeš odnést do dílny."}</p></div><button type="button" className="island-text-button" onClick={() => visit(state.beaconLit ? "beacon" : "camp")}>{state.beaconLit ? "Můj maják" : "Průvodce"}<IslandIcon name="arrow" size={17} /></button></div>
      </div>

      <aside className="island-journal" aria-label={UI.journal}>
        <div className="island-journal-header"><div className="island-journal-icon"><IslandIcon name="book" size={25} /></div><div><h2>{UI.journal}</h2><p>{UI.journalDescription}</p></div></div>
        <div className="island-quest-progress"><span>{state.beaconLit ? "Výprava dokončena" : "Cesta k majáku"}<strong>{completed}/{quests.length}</strong></span><progress max={quests.length} value={completed} aria-label="Dokončené úkoly výpravy" /></div>
        <ol className="island-quests">{quests.map((quest, index) => {
          const done = quest.current >= quest.target;
          return <li key={quest.id} className={`${done ? "is-done" : ""} ${nextQuest?.id === quest.id ? "is-next" : ""}`}><button type="button" onClick={() => visit(quest.location)} aria-label={`${quest.title}, ${Math.min(quest.current, quest.target)} z ${quest.target}. Otevřít ${UI.locationNames[quest.location]}.`}><span className="island-quest-marker">{done ? <IslandIcon name="check" size={15} /> : index + 1}</span><span className="island-quest-text"><strong>{quest.title}</strong><small>{quest.description}</small></span><span className="island-quest-count">{Math.min(quest.current, quest.target)}/{quest.target}</span></button></li>;
        })}</ol>
        <div className="island-mastery"><h3>{UI.mastery}<span>{state.stats.correct} objevů</span></h3>{learned === 0 ? <p>{UI.masteryEmpty}</p> : SUBJECTS.map((subject) => {
          const record = state.mastery[subject.id];
          return <div className="island-mastery-row" key={subject.id}><span>{subject.title}</span><div className="island-mastery-track" aria-hidden="true"><i style={{ width: `${record.attempts ? record.correct / record.attempts * 100 : 0}%` }} /></div><small>{record.correct}/{record.attempts}</small></div>;
        })}</div>
        <div className="island-journal-foot"><IslandIcon name="bag" size={18} /><span>{state.inventory.focus ? "Amulet soustředění" : "Místo pro tvůj první amulet"}</span>{state.inventory.focus && <IslandIcon name="check" size={16} />}</div>
      </aside>
    </div>

    {shownLocation && <IslandDialog open={Boolean(activeLocation)} title={UI.locationNames[shownLocation]} icon={LOCATION_ICONS[shownLocation]} onClose={() => setActiveLocation(null)}><div className="island-dialog-supplies" aria-label={UI.yourResources}>{(Object.keys(UI.resourceNames) as Resource[]).map((resource) => <ResourceAmount key={resource} resource={resource} value={state.resources[resource]} />)}</div>{error && <div className="island-error" role="alert">{error}{(status === "offline" || status === "error") && <button type="button" className="island-text-button" onClick={retry}>{UI.retry}</button>}</div>}<IslandActivity key={shownLocation} location={shownLocation} state={state} busy={blocked} act={act} onTravel={visit} onClose={() => setActiveLocation(null)} /><p className="island-dialog-status" aria-live="polite">{busy ? UI.saveStatus.saving : state.message}</p></IslandDialog>}
  </section>;
}
