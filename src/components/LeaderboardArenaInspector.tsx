"use client";

import { useRef, useState } from "react";
import { ArenaPublicProfile, ArenaOwnAchievements } from "@/components/ArenaPublicProfile";
import { ProfileAvatar } from "@/components/ProfileAvatar";
import { CinematicEffects } from "@/components/sanctuary/CinematicEffects";
import type { CinematicEvent } from "@/lib/character-cinematic";
import type { StageView } from "@/components/stage-view";
import type { StageEntry } from "@/components/LeaderboardStage3D";
import type { Locale } from "@/i18n/config";
import { getAvatar } from "@/lib/avatars";
import { EVOLUTION_CHARACTER_IDS, type EvolutionCharacterId } from "@/lib/voxel-evolution-characters";
import { EVOLUTION_SHOWCASE, evolutionFormSpec, evolutionShowcaseForms } from "@/lib/voxel-evolution-forms";
import { getProfileAvatarForms } from "@/lib/voxel-forms";
import { legacyEvolutionSpec } from "@/lib/voxel-legacy-characters";
import { branchVariantSpec } from "@/lib/voxel-evolution-branches";
import { themedVehicleSpec } from "@/lib/voxel-companion-vehicles";

export function LeaderboardArenaInspector({ entry, locale, compact, onClose, onCue, self = false }: {
  entry: StageEntry | null;
  locale: Locale;
  compact: boolean;
  onClose: () => void;
  onCue: () => void;
  self?: boolean;
}) {
  const [previewId, setPreviewId] = useState<EvolutionCharacterId>(EVOLUTION_CHARACTER_IDS[0]);
  const cs = locale === "cs";
  if (entry?.kind === "emblem") return <section className="arena-inspector">
    <div className="arena-inspector-heading"><div><p className="arena-kicker">{cs ? "Pořadí" : "Standing"}</p><h2>{entry.name}</h2><p className="arena-player-score">{entry.value}</p></div><button type="button" className="arena-control" onClick={onClose}>{cs ? "Zavřít" : "Close"}</button></div>
    <p>{entry.detail ?? (cs ? "Tento znak zastupuje chráněnou identitu; nejde o nasazený avatar." : "This emblem represents a protected identity, not an equipped avatar.")}</p>
  </section>;
  return (
    <section className="arena-inspector" aria-label={cs ? "Prohlídka postavy" : "Character inspection"}>
      <div className="arena-inspector-heading">
        <div>
          <p className="arena-kicker">{entry ? (cs ? "Žebříček • hráč" : "Leaderboard • player") : (cs ? "Galerie • nezávazné náhledy" : "Gallery • preview only")}</p>
          <h2>{entry ? entry.name : (cs ? "Kolekce fantasy postav" : "Fantasy character collection")}</h2>
          {entry && <p className="arena-player-score">{entry.value}</p>}
        </div>
        <button type="button" className="arena-control" onClick={onClose}>{cs ? "Zavřít" : "Close"}</button>
      </div>
      {!entry && (
        <label className="arena-field">{cs ? "Postava" : "Character"}
          <select value={previewId} onChange={(e) => setPreviewId(e.target.value as EvolutionCharacterId)}>
            {EVOLUTION_CHARACTER_IDS.map(id => <option key={id} value={id}>{EVOLUTION_SHOWCASE[id][cs ? "cs" : "name"]}</option>)}
          </select>
        </label>
      )}
      <InspectorView key={entry ? entry.id + ":" + entry.avatar : previewId} entry={entry} previewId={entry ? null : previewId} locale={locale} compact={compact} onCue={onCue} self={self}/>
    </section>
  );
}

function InspectorView({ entry, previewId, locale, compact, onCue, self }: {
  entry: StageEntry | null;
  previewId: EvolutionCharacterId | null;
  locale: Locale;
  compact: boolean;
  onCue: () => void;
  self: boolean;
}) {
  const cs = locale === "cs";
  const avatar = getAvatar(entry?.avatar);
  const title = previewId ? EVOLUTION_SHOWCASE[previewId][cs ? "cs" : "name"] : avatar.names[locale];
  const forms = previewId ? evolutionShowcaseForms(previewId) : getProfileAvatarForms(avatar.id);
  const viewRef = useRef<StageView | null>(null);
  const [formIndex, setFormIndex] = useState(-1);
  const [cinematic, setCinematic] = useState<CinematicEvent | null>(null);
  const [zoom, setZoom] = useState(1);
  const [mood, setMood] = useState<"happy" | undefined>(undefined);
  const [emoteKey, setEmoteKey] = useState(0);
  const select = (index: number) => {
    if (!viewRef.current?.selectForm) return;
    viewRef.current.selectForm(index);
    onCue();
  };
  const adjust = (delta: number) => {
    const next = Math.max(.7, Math.min(1.6, zoom + delta));
    setZoom(next); viewRef.current?.setZoom(next);
  };
  return (
    <>
      <div className="arena-inspector-model" data-emote={mood ? emoteKey : undefined}>
        <ProfileAvatar id={entry?.avatar ?? undefined} label={title} custom={entry?.custom} frame={entry?.frame} previewId={previewId}
          className="absolute inset-0 w-full h-full" maxPixelRatio={compact ? 1 : 1.5} showcaseStage cinematicAudio={false} mood={mood}
          transformLabels={{ to: cs ? "Proměnit" : "Transform", back: cs ? "Vrátit" : "Return" }}
          viewRef={viewRef} onFormChange={(state) => setFormIndex(state.on ? state.index ?? 0 : -1)}
          onCinematic={(event) => setCinematic(event.phase === "idle" ? null : event)}/>
        <CinematicEffects event={cinematic} quality={compact ? "low" : "high"} cs={cs}/>
      </div>
      <p className="arena-inspector-note">{previewId ? (cs ? "Ukázková postava. Náhled nic neodemyká." : "Showcase character. Previewing does not unlock anything.") : (cs ? "Výchozí nasazený avatar. Ostatní podoby jsou pouze místní náhledy." : "Equipped avatar at rest. Other forms are local previews only.")}</p>
      <label className="arena-field">{cs ? "Náhled proměny" : "Preview transformation"}
        <select value={formIndex} onChange={e => select(Number(e.target.value))}>
          <option value={-1}>{cs ? "Základní podoba" : "Base form"} · {title}</option>
          {forms.map((form, index) => {
            const spec = legacyEvolutionSpec(form) ?? branchVariantSpec(form) ?? themedVehicleSpec(form) ?? evolutionFormSpec(form.kind);
            return <option key={index} value={index}>{spec?.[cs ? "cs" : "name"] ?? form.kind.replaceAll("-", " ")}</option>;
          })}
        </select>
      </label>
      <div className="arena-toolbar">
        <button type="button" className="arena-control" onClick={() => viewRef.current?.rotateBy(-Math.PI / 8)} aria-label={cs ? "Otočit doleva" : "Rotate left"}>↶</button>
        <button type="button" className="arena-control" onClick={() => viewRef.current?.rotateBy(Math.PI / 8)} aria-label={cs ? "Otočit doprava" : "Rotate right"}>↷</button>
        <button type="button" className="arena-control" onClick={() => adjust(-.15)} aria-label={cs ? "Oddálit" : "Zoom out"}>−</button>
        <button type="button" className="arena-control" onClick={() => adjust(.15)} aria-label={cs ? "Přiblížit" : "Zoom in"}>+</button>
        <button type="button" className="arena-control" onClick={() => { viewRef.current?.reset(); setZoom(1); }}>{cs ? "Obnovit pohled" : "Reset view"}</button>
        <button type="button" className="arena-control" onClick={() => viewRef.current?.skipTransformation?.()}>{cs ? "Přeskočit proměnu" : "Skip transformation"}</button>
        <button type="button" className="arena-control" onClick={() => { setMood(mood ? undefined : "happy"); setEmoteKey(k => k + 1); onCue(); }}>{cs ? "Místní oslava" : "Local cheer"}</button>
      </div>
      {self && entry && <ArenaOwnAchievements locale={locale}/>}
      {entry?.profileSlug && <ArenaPublicProfile key={entry.profileSlug} slug={entry.profileSlug} locale={locale} onReaction={onCue} hideAchievements={self}/> }
    </>
  );
}
