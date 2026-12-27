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
  const [renderStatus, setRenderStatus] = useState<"loading" | "ready" | "failed">("loading");
  const [showView, setShowView] = useState(false);
  const [cinematic,setCinematic]=useState<CinematicEvent|null>(null);
  const onCinematic=useCallback((event:CinematicEvent)=>setCinematic(event.phase==="idle"?null:event),[]);
  const cs = locale === "cs";
  const previewLabel = previewId ? EVOLUTION_SHOWCASE[previewId][cs ? "cs" : "name"] : avatarLabel;
  const availableForms = previewId ? evolutionShowcaseForms(previewId) : getProfileAvatarForms(appearance.avatar);
  const graph = previewId ? evolutionPreviewGraph(previewId, availableForms) : legacyGraph(appearance.avatar, availableForms);
  const formIndex = formState.on ? formState.index ?? 0 : -1;
  const node = graph?.find(n => n.index === formIndex);
  const formLabels = availableForms.map(form => {
    const spec = legacyEvolutionSpec(form) ?? branchVariantSpec(form) ?? themedVehicleSpec(form) ?? evolutionFormSpec(form.kind);
    return spec?.[cs ? "cs" : "name"] ?? form.kind.replaceAll("-", " ");
  });
  const formLabel = formLabels[formIndex] ?? t.base;
  const returning = node ? node.tier === 2 || node.branch === "extras" : formState.back;
  const advance = () => {
    if (cinematic) {
      viewRef.current?.skipTransformation?.();
      return;
    }
    const next = node?.branch === "base"
      ? graph?.find(n => n.branch === "a" && n.tier === 1)
      : node && graph?.find(n => n.id === node.next[node.next.length - 1]);
    if (next && viewRef.current?.selectForm) viewRef.current.selectForm(next.index);
    else advanceRef.current?.();
  };
  const [zoomUi, setZoomUi] = useState(1);
  const [environment, setEnvironment] = useState(true);
  const [floatSpace, setFloatSpace] = useState(0);
  const [dismissed, setDismissed] = useState(false);
  const drawerOpen=wardrobeOpen;
  const [classicModel,setClassicModel]=useState(false);

  const flipFrom = useRef<DOMRect | null>(null);
  const anim = useRef<Animation | null>(null);
  const outRef = useRef(false);

  const floating = floatSpace > 0 && !dismissed && floatingEnabled !== false && !loading;
  const floatingRef = useRef(floating);
  useLayoutEffect(() => { floatingRef.current = floating; }, [floating]);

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
  // Keep the controls in sync before rendering a replacement model.
  const original = drawerOpen || classicModel;
  const [previous, setPrevious] = useState({ avatar: appearance.avatar, previewId, drawerOpen, classicModel });
  const changedAvatar = previous.avatar !== appearance.avatar;
  if (changedAvatar || previous.previewId !== previewId || previous.drawerOpen !== drawerOpen || previous.classicModel !== classicModel) {
    setPrevious({ avatar: appearance.avatar, previewId, drawerOpen, classicModel });
    setCinematic(null);
    const clearPreview = changedAvatar || (drawerOpen && previewId !== null);
    if (changedAvatar) setClassicModel(false);
    if (clearPreview) {
      setPreviewId(null);
      setEnvironment(true);
    }
    if (clearPreview || (isLegacyCharacter(appearance.avatar) && original !== (previous.drawerOpen || previous.classicModel))) {
      setFormState({ on: false, back: false });
      setZoomUi(1);
    }
  }
  useEffect(() => {
    if (renderStatus !== "ready") return;
    viewRef.current?.setEnvironmentVisible?.(environment);
  }, [renderStatus, environment, drawerOpen, classicModel, appearance.avatar, previewId]);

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
          setFloatSpace(e.boundingClientRect.height);
        } else if (back) {
          if (outRef.current) {
            outRef.current = false;
            measure();
            setFloatSpace(0);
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
  const ready = renderStatus === "ready";
  return (
    <div className="sx-stage-wrap" ref={wrapRef} style={floating ? { height: floatSpace } : undefined}>
      <section
        ref={stageRef}
        className="sx-stage"
        aria-label={floating ? t.floatingLabel : t.stageLabel}
        aria-describedby={!floating && ready ? `${uid}hint` : undefined}
        data-floating={floating ? "true" : "false"}
        data-hidden={floating && drawerOpen ? "true" : undefined}
        data-quality={quality}
      >
        <div className="sx-stage-selector">
          <div className="sx-stage-field">
            <label htmlFor={`${uid}collection`}>{t.preview}</label>
            <span className="sx-stage-value" aria-hidden="true">{previewLabel}</span>
            <select id={`${uid}collection`} disabled={drawerOpen} value={previewId ?? ""} onChange={(e) => selectPreview(e.target.value)}>
              <option value="">{t.equipped}: {avatarLabel}</option>
              {EVOLUTION_CHARACTER_IDS.map((id) => (
                <option key={id} value={id}>{EVOLUTION_SHOWCASE[id][cs ? "cs" : "name"]}</option>
              ))}
            </select>
          </div>
          <div className="sx-stage-field">
            <label htmlFor={`${uid}form`}>{t.form}</label>
            <span className="sx-stage-value" aria-hidden="true">{formLabel}</span>
            <select id={`${uid}form`} disabled={!ready} value={formIndex} onChange={event => viewRef.current?.selectForm?.(Number(event.target.value))}>
              <option value={-1}>{t.base}</option>
              {graph ? (["a", "b", "extras"] as const).map(branch => (
                <optgroup key={branch} label={t.branches[branch]}>
                  {graph.filter(n => n.branch === branch && formLabels[n.index]).map(n => (
                    <option key={n.id} value={n.index}>{n.tier === 2 ? "★ " : ""}{formLabels[n.index]}</option>
                  ))}
                </optgroup>
              )) : formLabels.map((label, index) => <option key={index} value={index}>{label}</option>)}
            </select>
          </div>
        </div>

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
              classicModel={original}
              onRenderStatus={setRenderStatus}
              unavailableLabel={t.unavailable}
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

        <div className="sx-stage-bar" role="group" aria-label={t.toolbarLabel}>
          <span className="sx-stage-sr" aria-live="polite">{formLabel}</span>
          {renderStatus === "failed" ? (
            <p className="sx-stage-status" role="status">{t.unavailable}</p>
          ) : (
            <>
              <div className="sx-stage-actions">
                <button type="button" className="sx-btn sx-stage-main-action" data-variant="primary" disabled={!ready} onClick={advance}>
                  {cinematic ? t.skip : returning ? t.back : transformLabels.to}
                </button>
                <button type="button" className="sx-btn sx-stage-view-toggle" aria-expanded={showView} aria-controls={`${uid}view`} disabled={!ready} onClick={() => setShowView(v => !v)}>
                  {t.view}<span aria-hidden="true" />
                </button>
              </div>
              <div className="sx-stage-settings" id={`${uid}view`} hidden={!showView || !ready}>
                <p id={`${uid}hint`} className="sx-stage-hint">{t.hint}</p>
                <div className="sx-stage-camera">
                  <button type="button" className="sx-btn" aria-label={t.zoomOut} title={t.zoomOut} disabled={zoomUi <= STAGE_ZOOM_MIN + 1e-3} onClick={() => zoomBy(-ZOOM_STEP)}>
                    <Icon d="M5 12h14" />
                  </button>
                  <button type="button" className="sx-btn" aria-label={t.zoomIn} title={t.zoomIn} disabled={zoomUi >= STAGE_ZOOM_MAX - 1e-3} onClick={() => zoomBy(ZOOM_STEP)}>
                    <Icon d="M12 5v14M5 12h14" />
                  </button>
                  <button type="button" className="sx-btn" aria-label={t.rotateLeft} title={t.rotateLeft} onClick={() => rotate(-ROTATE_STEP)}>
                    <Icon d="M10 5L4 11l6 6M4 11h10a6 6 0 0 1 6 6" />
                  </button>
                  <button type="button" className="sx-btn" aria-label={t.rotateRight} title={t.rotateRight} onClick={() => rotate(ROTATE_STEP)}>
                    <Icon d="M14 5l6 6-6 6M20 11H10a6 6 0 0 0-6 6" />
                  </button>
                  <button type="button" className="sx-btn" aria-label={t.resetView} title={t.resetView} onClick={resetView}>
                    <Icon d="M4 12a8 8 0 1 0 3-6.2M4 4v5h5" />
                  </button>
                </div>
                <div className="sx-stage-switches">
                  {!previewId && isLegacyCharacter(appearance.avatar) && !drawerOpen && (
                    <button type="button" className="sx-btn" aria-pressed={classicModel} onClick={() => setClassicModel(v => !v)}>
                      {t.original}
                    </button>
                  )}
                  <button type="button" className="sx-btn" aria-pressed={environment} onClick={() => setEnvironment(v => !v)}>
                    {t.environment}
                  </button>
                </div>
              </div>
            </>
          )}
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
