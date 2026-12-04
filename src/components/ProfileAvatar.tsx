"use client";

import { useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Avatar } from "@/components/Avatar";
import { AvatarFrame } from "@/components/AvatarFrame";
import { getAvatarModel } from "@/lib/avatars3d";
import { getAvatar } from "@/lib/avatars";
import type { FrameId } from "@/lib/cosmetics";
import { getAvatarForms } from "@/lib/voxel-forms";
import type { FormState } from "@/components/Avatar3D";
import type { AvatarCustom, AvatarParts } from "@/lib/avatar-custom";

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
  // Popisky tlačítka proměny; bez nich se tlačítko nezobrazí.
  transformLabels?: { to: string; back: string };
}) {
  const glb = getAvatarModel(id);
  const forms = getAvatarForms(id);
  // Co se v profilu kreslí ve 3D: model z Blenderu, nebo postavička z kostek (jen tam, kde jde proměnit).
  const model = glb ?? (transformLabels && forms ? `voxel:${id}` : null);
  const formRef = useRef<(() => FormState) | null>(null);
  const [transformed, setTransformed] = useState<{ model: string | null } & FormState>({ model, on: false, back: false });
  const current = transformed.model === model ? transformed : { on: false, back: false };
  const [state, setState] = useState<{ model: string | null; status: "loading" | "ready" | "failed" }>({
    model,
    status: "loading",
  });
  // Při změně avatara začíná načítání znovu.
  if (state.model !== model) setState({ model, status: "loading" });

  if (!model || state.status === "failed") return <Avatar id={id} size={svgSize} frame={frame} />;
  const ready = state.status === "ready";
  return (
    <div className={`relative shrink-0 self-center ${className}`}>
      <div
        className={`absolute inset-0 flex items-end justify-center pb-6 transition-opacity duration-300 motion-reduce:transition-none ${ready ? "opacity-0" : "opacity-100"}`}
      >
        <Avatar id={id} size={svgSize} frame={frame} />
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
          clickTransforms={Boolean(transformLabels)}
          onTransform={(next) => setTransformed({ model, ...next })}
          onReady={() => setState({ model, status: "ready" })}
          onError={() => setState({ model, status: "failed" })}
        />
        ) : (
          forms && (
            <VoxelAvatar3D
              key={model}
              traits={getAvatar(id)}
              label={label}
              forms={forms}
              formRef={formRef}
              clickTransforms={Boolean(transformLabels)}
              onTransform={(next) => setTransformed({ model, ...next })}
              onReady={() => setState({ model, status: "ready" })}
              onError={() => setState({ model, status: "failed" })}
            />
          )
        )}
      </div>
      {ready && forms && transformLabels && (
        <button
          type="button"
          onClick={() => setTransformed({ model, ...(formRef.current?.() ?? { on: false, back: false }) })}
          aria-pressed={current.on}
          className="btn-bouncy absolute bottom-0 right-0 z-10 flex min-h-11 items-center gap-1.5 border-2 border-[var(--edge)] bg-[var(--surface)] px-3 py-1.5 text-sm font-bold text-[var(--foreground)]"
        >
          <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="7" height="7" rx="1" />
            <rect x="14" y="14" width="7" height="7" rx="1" />
            <path d="M14 6.5h3.5V10M10 17.5H6.5V14" />
          </svg>
          {current.back ? transformLabels.back : transformLabels.to}
        </button>
      )}
    </div>
  );
}
