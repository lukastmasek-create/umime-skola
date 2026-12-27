"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Avatar } from "@/components/Avatar";
import { AvatarFrame } from "@/components/AvatarFrame";
import { getAvatarModel } from "@/lib/avatars3d";
import { getAvatar } from "@/lib/avatars";
import type { FrameId } from "@/lib/cosmetics";
import { isLegacyCharacter } from "@/lib/voxel-legacy-characters";
import { withEvolvedCosmetics } from "@/lib/voxel-evolved-cosmetics";
import { getProfileAvatarForms } from "@/lib/voxel-forms";
import type { EvolutionCharacterId } from "@/lib/voxel-evolution-characters";
import { evolutionPreviewTraits, evolutionShowcaseForms } from "@/lib/voxel-evolution-forms";
import type { FormState } from "@/components/Avatar3D";
import type { AvatarCustom, AvatarParts, Slot } from "@/lib/avatar-custom";
import type { StageView } from "@/components/stage-view";
import type { VoxelMorphStyle } from "@/lib/avatar-transition";
import type {CinematicEvent} from "@/lib/character-cinematic";

// three.js se stáhne jen tehdy, když má zvolený avatar 3D model.
const Avatar3D = dynamic(() => import("@/components/Avatar3D"), { ssr: false });
// Avatary jen s SVG dostanou v profilu postavičku z kostek, aby se také mohly proměnit.
const VoxelAvatar3D = dynamic(() => import("@/components/VoxelAvatar3D"), { ssr: false });

// Avatar v hlavičce profilu: živá 3D postava, pokud ji avatar má, jinak (a do načtení) SVG.
export function ProfileAvatar({
  id,
  label,
  frame,
  custom,
  onParts,
  snapshotRef,
  className = "h-[190px] w-[150px]",
  svgSize = 104,
  mood,
  transformLabels,
  morphStyle,
  viewRef,
  maxPixelRatio,
  highlightSlot,
  showcaseStage = false,
  classicModel = false,
  previewId,
  advanceRef,
  onFormChange,
  onCinematic,
  cinematicAudio = true,
  onRenderStatus,
  unavailableLabel = "3D unavailable",
}: {
  id: string | undefined;
  label: string;
  frame?: FrameId | null;
  custom?: AvatarCustom;
  onParts?: (parts: AvatarParts) => void;
  snapshotRef?: { current: (() => string | null) | null };
  className?: string;
  svgSize?: number;
  mood?: "sad" | "happy";
  // Popisky pro přístupné ovládání proměny přímo na avataru.
  transformLabels?: { to: string; back: string };
  morphStyle?: VoxelMorphStyle;
  // Volitelné: ovládání pohledu (zoom, otočení, reset), strop poměru pixelů a zvýrazněná část postavy (jen modely z Blenderu).
  viewRef?: { current: StageView | null };
  maxPixelRatio?: number;
  highlightSlot?: Slot | null;
  showcaseStage?: boolean;
  classicModel?: boolean;
  previewId?: EvolutionCharacterId | null;
  advanceRef?: { current: (() => void) | null };
  onFormChange?: (state: FormState) => void;
  onCinematic?: (event:CinematicEvent)=>void;
  cinematicAudio?: boolean;
  onRenderStatus?: (status: "loading" | "ready" | "failed") => void;
  unavailableLabel?: string;
}) {
  const equipped = getAvatar(id);
  const remodeled = showcaseStage && !classicModel && !previewId && isLegacyCharacter(equipped.id);
  const traits = previewId ? evolutionPreviewTraits(previewId) : remodeled ? {...equipped,remodel:true,custom} : equipped;
  const glb = previewId || remodeled ? null : getAvatarModel(transformLabels ? equipped.id : id);
  const canTransform = Boolean(transformLabels);
  const forms = useMemo(()=>canTransform ? (previewId ? evolutionShowcaseForms(previewId) : withEvolvedCosmetics(getProfileAvatarForms(equipped.id),custom,frame)) : undefined,[canTransform,previewId,equipped.id,custom,frame]);
  // Co se v profilu kreslí ve 3D: model z Blenderu, nebo postavička z kostek (jen tam, kde jde proměnit).
  const model = glb ?? (forms ? `voxel:${traits.id}:${remodeled?"remodel":"classic"}` : null);
  const formRef = useRef<(() => FormState) | null>(null);
  const [transformed, setTransformed] = useState<{ model: string | null } & FormState>({ model, on: false, back: false });
  const current = transformed.model === model ? transformed : { on: false, back: false };
  const [state, setState] = useState<{ model: string | null; status: "loading" | "ready" | "failed" }>({
    model,
    status: "loading",
  });
  // Při změně avatara začíná načítání znovu.
  if (state.model !== model) setState({ model, status: "loading" });

  const status = !model ? "failed" : state.model === model ? state.status : "loading";
  useEffect(() => onRenderStatus?.(status), [status, onRenderStatus]);
  const ready = state.model === model && state.status === "ready";
  const transformControl = ready && forms ? transformLabels : undefined;
  const handleTransform = useCallback((next: FormState) => {
    setTransformed({ model, ...next });
    onFormChange?.(next);
  }, [model, onFormChange]);
  const advance = useCallback(() => {
    const next = formRef.current?.();
    if (next) handleTransform(next);
  }, [handleTransform]);
  useEffect(() => {
    if (!advanceRef) return;
    advanceRef.current = transformControl ? advance : null;
    return () => { if (advanceRef.current === advance) advanceRef.current = null; };
  }, [advanceRef, transformControl, advance]);
  if (!model || (state.model === model && state.status === "failed")) {
    return previewId ? <div className="self-center text-sm" role="status">{label} · {unavailableLabel}</div> : <Avatar id={id} size={svgSize} frame={frame} />;
  }
  return (
    <div
      className={`relative shrink-0 self-center ${className}`}
      role={transformControl ? "button" : undefined}
      tabIndex={transformControl ? 0 : undefined}
      aria-label={transformControl ? label : undefined}
      aria-description={transformControl ? (current.back ? transformControl.back : transformControl.to) : undefined}
      aria-pressed={transformControl ? current.on : undefined}
      onKeyDown={transformControl ? (event) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        if (event.repeat) return;
        advance();
      } : undefined}
    >
      <div
        className={`absolute inset-0 flex items-end justify-center pb-6 transition-opacity duration-300 motion-reduce:transition-none ${ready ? "opacity-0" : "opacity-100"}`}
      >
        {previewId ? <span className="text-sm opacity-70" aria-busy={!ready}>{label}</span> : <Avatar id={id} size={svgSize} frame={frame} />}
      </div>
      {ready && frame && (
        <span
          className="pointer-events-none absolute left-1/2 top-[11%] -translate-x-1/2"
          style={{ width: svgSize, height: svgSize }}
          aria-hidden
        >
          <AvatarFrame key={frame} id={frame} size={svgSize} />
        </span>
      )}
      <div className={`absolute inset-0 transition-opacity duration-300 motion-reduce:transition-none ${ready ? "opacity-100" : "opacity-0"}`}>
        {glb ? (
        <Avatar3D
          key={model}
          src={glb}
          label={label}
          custom={custom}
          onParts={onParts}
          snapshotRef={snapshotRef}
          mood={mood}
          forms={forms}
          formRef={formRef}
          morphStyle={morphStyle}
          clickTransforms={Boolean(transformLabels)}
          onTransform={handleTransform}
          onCinematic={onCinematic}
          cinematicAudio={cinematicAudio}
          onReady={() => setState({ model, status: "ready" })}
          onError={() => setState({ model, status: "failed" })}
          viewRef={viewRef}
          maxPixelRatio={maxPixelRatio}
          showcaseStage={showcaseStage}
          characterId={equipped.id}
          highlightSlot={highlightSlot}
        />
        ) : (
          forms && (
            <VoxelAvatar3D
              key={model}
              traits={traits}
              label={label}
              forms={forms}
              formRef={formRef}
              morphStyle={morphStyle}
              clickTransforms={Boolean(transformLabels)}
              onTransform={handleTransform}
          onCinematic={onCinematic}
          cinematicAudio={cinematicAudio}
              onReady={() => setState({ model, status: "ready" })}
              onError={() => setState({ model, status: "failed" })}
              viewRef={viewRef}
              maxPixelRatio={maxPixelRatio}
          showcaseStage={showcaseStage}
            />
          )
        )}
      </div>
    </div>
  );
}
