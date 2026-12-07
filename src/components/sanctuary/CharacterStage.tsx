"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import "./stage.css";
import { ProfileAvatar } from "@/components/ProfileAvatar";
import { ProfileBanner, profileBannerBackground } from "@/components/ProfileBanner";
import { CinematicEffects } from "./CinematicEffects";
import type {CinematicEvent} from "@/lib/character-cinematic";

import type { StageView } from "@/components/stage-view";
import { STAGE_ZOOM_MAX, STAGE_ZOOM_MIN } from "@/components/stage-view";
import { EMPTY_CUSTOM, type AvatarParts, type Slot } from "@/lib/avatar-custom";
import { BANNERS, isFrameId } from "@/lib/cosmetics";
import type { Appearance } from "@/lib/appearance-draft";
import { QUALITY_SETTINGS, type Quality } from "@/lib/hud-prefs";
import { prefersReducedMotion } from "@/lib/motion";
import { getStageText } from "@/i18n/sanctuary-stage";
import type { Locale } from "@/i18n/config";
import type { FormState } from "@/components/Avatar3D";
import { EVOLUTION_CHARACTER_IDS, isEvolutionCharacter, type EvolutionCharacterId } from "@/lib/voxel-evolution-characters";
import { EVOLUTION_SHOWCASE, evolutionFormSpec, evolutionShowcaseForms } from "@/lib/voxel-evolution-forms";
import { getProfileAvatarForms } from "@/lib/voxel-forms";
import { legacyEvolutionSpec, legacyGraph, isLegacyCharacter } from "@/lib/voxel-legacy-characters";
import { branchVariantSpec, evolutionPreviewGraph } from "@/lib/voxel-evolution-branches";
import { themedVehicleSpec } from "@/lib/voxel-companion-vehicles";

const ZOOM_STEP = 0.15;
const ROTATE_STEP = Math.PI / 8;

function Icon({ d }: { d: string }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true" focusable="false">
      <path d={d} />
    </svg>
  );
}

type Props = {
  locale: Locale;
  appearance: Appearance;
  avatarLabel: string;
  icon?: string | null;
  quality: Quality;
  snapshotRef: { current: (() => string | null) | null };
  onParts: (p: AvatarParts) => void;
  transformLabels: { to: string; back: string };
  highlightSlot?: Slot | null;
  loading?: boolean;
  floatingEnabled?: boolean;
  wardrobeOpen?: boolean;
};

export function CharacterStage({ locale, appearance, avatarLabel, quality, snapshotRef, onParts, transformLabels, highlightSlot, loading, floatingEnabled, wardrobeOpen=false }: Props) {
  const t = getStageText(locale);
  const q = QUALITY_SETTINGS[quality];
  const wrapRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLElement>(null);
  const avatarBoxRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<StageView | null>(null);
  const advanceRef = useRef<(() => void) | null>(null);
  const [previewId, setPreviewId] = useState<EvolutionCharacterId | null>(null);
  const [formState, setFormState] = useState<FormState>({ on: false, back: false });
  const [cinematic,setCinematic]=useState<CinematicEvent|null>(null);
  const onCinematic=useCallback((event:CinematicEvent)=>setCinematic(event.phase==="idle"?null:event),[]);
  const cs = locale === "cs";
  const previewLabel = previewId ? EVOLUTION_SHOWCASE[previewId][cs ? "cs" : "name"] : avatarLabel;
  const availableForms = previewId ? evolutionShowcaseForms(previewId) : getProfileAvatarForms(appearance.avatar);
  const graph=previewId?evolutionPreviewGraph(previewId,availableForms):legacyGraph(appearance.avatar,availableForms);
  const node=graph?.find(n=>n.index===(formState.on?formState.index??0:-1));
  const activeForm = formState.on ? availableForms[formState.index ?? 0] : undefined;
  const formSpec = activeForm ? legacyEvolutionSpec(activeForm) ?? branchVariantSpec(activeForm) ?? themedVehicleSpec(activeForm) ?? evolutionFormSpec(activeForm.kind) : undefined;
  const formLabel = activeForm ? (formSpec?.[cs ? "cs" : "name"] ?? activeForm.kind.replaceAll("-", " ")) : previewLabel;
  const [zoomUi, setZoomUi] = useState(1);
  const [environment, setEnvironment] = useState(true);
  const [out, setOut] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const drawerOpen=wardrobeOpen;
  const [classicModel,setClassicModel]=useState(false);
  useEffect(()=>setCinematic(null),[appearance.avatar,previewId,drawerOpen,classicModel]);
  const flipFrom = useRef<DOMRect | null>(null);
  const anim = useRef<Animation | null>(null);
  const outRef = useRef(false);

  const floating = out && !dismissed && floatingEnabled !== false && !loading;
  const floatingRef = useRef(floating);
  floatingRef.current = floating;

  // Vzhled se čte z konceptu: avatar, rámeček, vlastní barvy a proměna.
  const frame = isFrameId(appearance.frame) ? appearance.frame : null;
  const custom = appearance.custom[appearance.avatar] ?? EMPTY_CUSTOM;
  const morphStyle = appearance.transition === "auto" ? undefined : appearance.transition;
  const bannerId = appearance.banner && BANNERS[appearance.banner] ? appearance.banner : null;

  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const selectPreview = (value: string) => {
    setPreviewId(isEvolutionCharacter(value) ? value : null);
    setEnvironment(true);
    setFormState({ on: false, back: false });
    setZoomUi(1);
  };
  useEffect(() => {
    setPreviewId(null);
    setClassicModel(false);
    setEnvironment(true);
    setFormState({ on: false, back: false });
    setZoomUi(1);
  }, [appearance.avatar]);
  useEffect(() => {
    if (drawerOpen && previewId) {
      setPreviewId(null);
      setEnvironment(true);
      setFormState({ on: false, back: false });
      setZoomUi(1);
    }
  }, [drawerOpen, previewId]);
  useEffect(()=>{setFormState({on:false,back:false});setZoomUi(1);},[drawerOpen,classicModel]);

  // ---- Zoom a otáčení z tlačítek ----
  const zoomBy = useCallback((delta: number) => {
    const v = viewRef.current;
    if (!v) return;
    v.setZoom(v.getZoom() + delta);
    setZoomUi(v.getZoom());
  }, []);
  const rotate = useCallback((rad: number) => viewRef.current?.rotateBy(rad), []);
  const resetView = useCallback(() => {
    viewRef.current?.reset();
    setZoomUi(1);
  }, []);

  // Kolečko myši přibližuje; preventDefault jen dokud se zoom ještě může změnit, takže na mezích stránka dál rolují.
  useEffect(() => {
    const box = avatarBoxRef.current;
    if (!box) return;
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey || floatingRef.current) return;
      const v = viewRef.current;
      if (!v || e.deltaY === 0) return;
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1;
      const z = v.getZoom();
      const next = Math.min(STAGE_ZOOM_MAX, Math.max(STAGE_ZOOM_MIN, z * Math.exp((-e.deltaY * unit) * 0.0015)));
      if (Math.abs(next - z) < 1e-4) return;
      e.preventDefault();
      v.setZoom(next);
      setZoomUi(next);
    };
    box.addEventListener("wheel", onWheel, { passive: false });
    return () => box.removeEventListener("wheel", onWheel);
  }, [loading]);

  // ---- Plovoucí náhled: tentýž prvek přepnutý na fixní roh ----
  const measure = useCallback(() => {
    flipFrom.current = stageRef.current?.getBoundingClientRect() ?? null;
  }, []);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([e]) => {
        const past = e.intersectionRatio <= 0.1 && e.boundingClientRect.top < 0;
        const back = e.intersectionRatio >= 0.35 || e.boundingClientRect.top >= 0;
        if (past && !outRef.current) {
          outRef.current = true;
          measure();
          setOut(true);
        } else if (back) {
          if (outRef.current) {
            outRef.current = false;
            measure();
            setOut(false);
          }
          setDismissed(false);
        }
      },
      { threshold: [0, 0.1, 0.35] },
    );
    io.observe(wrap);
    return () => io.disconnect();
  }, [measure]);

  // Rozevřený šuplík šatníku malý náhled schová.

  // FLIP: z posledního známého obdélníku do nového jen přes transform (při omezeném pohybu hned).
  useLayoutEffect(() => {
    const from = flipFrom.current;
    flipFrom.current = null;
    const el = stageRef.current;
    if (!from || !el || prefersReducedMotion() || typeof el.animate !== "function") return;
    const to = el.getBoundingClientRect();
    if (!to.width || !to.height || !from.width || !from.height) return;
    anim.current?.cancel();
    anim.current = el.animate(
      [
        { transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width}, ${from.height / to.height})` },
        { transform: "none" },
      ],
      { duration: 380, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
    );
  }, [floating]);
  useEffect(() => () => anim.current?.cancel(), []);

  const dismiss = () => {
    flipFrom.current = null;
    setDismissed(true);
  };
  const scrollBack = () => {
    wrapRef.current?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
  };

  const motes = useMemo(
    () => Array.from({ length: q.particles }, (_, i) => ({
      x: 8 + ((i * 37) % 84),
      y: 4 + ((i * 13) % 34),
      s: 2 + (i % 3),
      t: 10 + (i % 5) * 2.5,
      d: -((i * 1.7) % 12),
      dx: ((i % 5) - 2) * 0.8,
    })),
    [q.particles],
  );

  if (loading) {
    return (
      <div className="sx-stage-wrap" ref={wrapRef}>
        <section className="sx-stage" data-skeleton="true" aria-label={t.stageLabel} aria-busy="true">
          <div className="sx-stage-scene sx-skel" role="status" aria-label={t.loading} />
        </section>
      </div>
    );
  }

  const useLive = q.liveBackdrop;
  return (
    <div className="sx-stage-wrap" ref={wrapRef}>
      <section
        ref={stageRef}
        className="sx-stage"
        aria-label={t.stageLabel}
        aria-describedby={`${uid}hint`}
        data-floating={floating ? "true" : "false"}
        data-hidden={floating && drawerOpen ? "true" : undefined}
        data-quality={quality}
      >
        <div className="sx-stage-scene">
          <div className="sx-stage-backdrop" role="presentation" aria-hidden="true">
            <div className="sx-stage-window">
              {bannerId ? (
                useLive ? <ProfileBanner id={bannerId} /> : <div className="profile-cover" aria-hidden="true" style={{ "--profile-banner": profileBannerBackground(bannerId) } as CSSProperties} />
              ) : (
                <div className="sx-stage-window-default" />
              )}
            </div>
          </div>
          <svg className="sx-stage-env" viewBox="0 0 100 140" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
            <g fill="none" stroke="#bfa6fc" strokeWidth=".35">
              <path d="M12 140V44L50 5 88 44V140M18 140V47L50 14 82 47V140" />
              <path d="M0 40H10M90 40H100M0 100H10M90 100H100" />
              <path d="M47 25L50 19 53 25 50 31Z" />
            </g>
          </svg>
          {q.fogLayers >= 1 && <div className="sx-stage-fog sx-deco" />}
          {q.beams && (
            <>
              <div className="sx-stage-beam sx-deco" style={{ "--x": "16%", "--d": "0s" } as CSSProperties} />
              <div className="sx-stage-beam sx-deco" style={{ "--x": "46%", "--d": "-3s" } as CSSProperties} />
              <div className="sx-stage-beam sx-deco" style={{ "--x": "72%", "--d": "-6s" } as CSSProperties} />
            </>
          )}
          {q.fogLayers >= 2 && <div className="sx-stage-fog sx-deco" data-layer="front" aria-hidden="true" />}
          {motes.map((m, i) => (
            <span key={i} className="sx-stage-mote sx-deco" aria-hidden="true" style={{ "--x": `${m.x}%`, "--y": `${m.y}%`, "--s": `${m.s}px`, "--t": `${m.t}s`, "--d": `${m.d}s`, "--dx": `${m.dx}rem` } as CSSProperties} />
          ))}
          <div className="sx-stage-spot sx-deco" aria-hidden="true" />
          <div className="sx-stage-selector">
            <div className="sx-stage-selector-copy">
              <label htmlFor={`${uid}collection`}>{cs ? "Náhled kolekce" : "Collection preview"}</label>
              <span className="sx-stage-form-label" aria-live="polite">{formLabel}</span>
            </div>
            <select id={`${uid}collection`} value={previewId ?? ""} onChange={(e) => selectPreview(e.target.value)}>
              <option value="">{cs ? "Vybavený avatar" : "Equipped avatar"}</option>
              {EVOLUTION_CHARACTER_IDS.map((id) => (
                <option key={id} value={id}>{EVOLUTION_SHOWCASE[id][cs ? "cs" : "name"]}</option>
              ))}
            </select>
          </div>
          <div className="sx-stage-avatar" ref={avatarBoxRef}>
            <ProfileAvatar
              id={appearance.avatar}
              label={previewLabel}
              frame={previewId ? null : frame}
              custom={previewId ? undefined : custom}
              onParts={previewId ? undefined : onParts}
              snapshotRef={previewId ? undefined : snapshotRef}
              previewId={previewId}
              showcaseStage
              classicModel={drawerOpen||classicModel}
              advanceRef={advanceRef}
              onFormChange={setFormState}
              onCinematic={onCinematic}
              className="h-full w-full"
              svgSize={140}
              transformLabels={transformLabels}
              morphStyle={morphStyle}
              viewRef={viewRef}
              highlightSlot={previewId ? null : highlightSlot}
              maxPixelRatio={q.pixelRatio}
            />
          </div>
          <CinematicEffects event={cinematic} quality={quality} cs={cs}/>
          <div className="sx-stage-rim" aria-hidden="true" />
        </div>

        <p id={`${uid}hint`} className="sx-stage-sr sx-stage-hint">{t.hint}</p>
        <div className="sx-stage-bar" role="toolbar" aria-label={t.toolbarLabel}>
          <div className="sx-stage-form-tools">
            <label htmlFor={`${uid}form`}>{cs?"Podoba":"Form"}</label>
            <select id={`${uid}form`} value={formState.on?formState.index??0:-1} onChange={event=>viewRef.current?.selectForm?.(Number(event.target.value))}>
              <option value={-1}>{cs?"Postava":"Base character"}</option>
              {graph ? (["a","b","extras"] as const).map(branch=><optgroup key={branch} label={branch==="a"?(cs?"Větev A":"Evolution A"):branch==="b"?(cs?"Větev B":"Evolution B"):(cs?"Další podoby":"Other forms")}>{graph.filter(n=>n.branch===branch).map(n=>{const form=availableForms[n.index];if(!form)return null;const spec=legacyEvolutionSpec(form)??branchVariantSpec(form)??themedVehicleSpec(form)??evolutionFormSpec(form.kind);return <option key={n.id} value={n.index}>{n.tier===2?"★ ":""}{spec?.[cs?"cs":"name"]??form.kind.replaceAll("-"," ")}</option>;})}</optgroup>) : availableForms.map((form,index)=>{const spec=themedVehicleSpec(form)??evolutionFormSpec(form.kind);return <option key={index} value={index}>{spec?.[cs?"cs":"name"]??form.kind.replaceAll("-"," ")}</option>;})}
            </select>
            {!previewId&&isLegacyCharacter(appearance.avatar)&&!drawerOpen&&<button type="button" className="sx-btn" data-variant="ghost" aria-pressed={classicModel} title={cs?"Původní model":"Original model"} aria-label={cs?"Původní model":"Original model"} onClick={()=>setClassicModel(v=>!v)}><Icon d="M4 5L12 2L20 5V19L12 22L4 19Z M4 5L12 9L20 5 M12 9V22"/></button>}
            <button type="button" className="sx-btn" data-variant="ghost" aria-pressed={environment} aria-label={cs?"Miniaturní svět":"Miniature world"} title={cs?"Miniaturní svět":"Miniature world"} onClick={()=>{const next=!environment;viewRef.current?.setEnvironmentVisible?.(next);setEnvironment(next);}}><Icon d="M3 19L10 6L14 12L17 8L22 19Z M5 19H20"/></button>
          </div>
          <button type="button" className="sx-btn sx-stage-main-action" aria-label={node?.tier===2||node?.branch==="extras"||!node&&formState.back ? transformLabels.back : transformLabels.to} onClick={() => {const next=node&&graph?.find(n=>n.id===node.next[node.next.length-1]);if(node?.branch==="base"&&graph){const first=graph.find(n=>n.branch==="a"&&n.tier===1);if(first)viewRef.current?.selectForm?.(first.index);else advanceRef.current?.();}else if(next)viewRef.current?.selectForm?.(next.index);else advanceRef.current?.();}}>
            <Icon d="M12 2L15 9L22 12L15 15L12 22L9 15L2 12L9 9Z" />
            <span>{node?.tier===2||node?.branch==="extras"||!node&&formState.back ? (cs ? "Zpět" : "Return") : (cs ? "Proměnit" : "Transform")}</span>
          </button>
          <button type="button" className="sx-btn" data-variant="ghost" aria-label={cs ? "Přeskočit proměnu" : "Skip transformation"} title={cs ? "Přeskočit proměnu" : "Skip transformation"} onClick={() => viewRef.current?.skipTransformation?.()}>
            <Icon d="M5 5L15 12L5 19Z M18 5V19" />
          </button>
          <button type="button" className="sx-btn" data-variant="ghost" aria-label={t.zoomIn} title={t.zoomIn} aria-disabled={zoomUi >= STAGE_ZOOM_MAX - 1e-3} onClick={() => zoomBy(ZOOM_STEP)}>
            <Icon d="M12 5v14M5 12h14" />
          </button>
          <button type="button" className="sx-btn" data-variant="ghost" aria-label={t.zoomOut} title={t.zoomOut} aria-disabled={zoomUi <= STAGE_ZOOM_MIN + 1e-3} onClick={() => zoomBy(-ZOOM_STEP)}>
            <Icon d="M5 12h14" />
          </button>
          <button type="button" className="sx-btn" data-variant="ghost" aria-label={t.rotateLeft} title={t.rotateLeft} onClick={() => rotate(-ROTATE_STEP)}>
            <Icon d="M10 5L4 11l6 6M4 11h10a6 6 0 0 1 6 6" />
          </button>
          <button type="button" className="sx-btn" data-variant="ghost" aria-label={t.rotateRight} title={t.rotateRight} onClick={() => rotate(ROTATE_STEP)}>
            <Icon d="M14 5l6 6-6 6M20 11H10a6 6 0 0 0-6 6" />
          </button>
          <button type="button" className="sx-btn" data-variant="ghost" aria-label={t.resetView} title={t.resetView} onClick={resetView}>
            <Icon d="M4 12a8 8 0 1 0 3-6.2M4 4v5h5" />
          </button>
        </div>

        <button type="button" className="sx-btn sx-stage-float-btn" data-variant="ghost" data-side="back" aria-label={t.floatingBack} title={t.floatingBack} onClick={scrollBack}>
          <Icon d="M12 19V6M6 12l6-6 6 6" />
        </button>
        <button type="button" className="sx-btn sx-stage-float-btn" data-variant="ghost" data-side="close" aria-label={t.floatingClose} title={t.floatingClose} onClick={dismiss}>
          <Icon d="M6 6l12 12M18 6L6 18" />
        </button>
      </section>
    </div>
  );
}
