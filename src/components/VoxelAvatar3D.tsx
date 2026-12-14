"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { prefersReducedMotion } from "@/lib/motion";
import type { AvatarForm, FigureTraits } from "@/lib/voxel-forms";
import {
  disposeVoxelMorphPool, prewarmVoxelMorph, startVoxelMorph, warmVoxelTarget, whenIdle,
  type MorphStage, type VoxelMorph, type VoxelMorphStyle, type VoxelPose,
} from "./voxel-morph";
import { compileVoxelForms, createVoxelFigure, createVoxelForm, morphStyleForForm, prewarmVoxelForms, type VoxelFormObject } from "./voxel-form";
import type { FormState } from "./Avatar3D";
import { playCinematicPhase } from "@/lib/game-fx";
import {cinematicObserver,type CinematicEvent} from "@/lib/character-cinematic";
import type { StageView } from "./stage-view";
import { createProfileStage, evolutionStageIdle } from "./profile-stage-3d";
import { evolutionFormSpec } from "@/lib/voxel-evolution-forms";
import { legacyEvolutionSpec } from "@/lib/voxel-legacy-characters";
import { branchVariantSpec } from "@/lib/voxel-evolution-branches";
import { themedVehicleSpec } from "@/lib/voxel-companion-vehicles";
import { isEvolutionCharacter } from "@/lib/voxel-evolution-characters";

const HEIGHT = 1.9;

// Postavička z kostek pro avatary, které mají jen SVG: stojí na místě, dýchá, tažením se otáčí
// a kliknutím se rozpadne a složí ve své vozidlo nebo předmět (stejně jako 3D avatary).
// Načítá se přes next/dynamic (ProfileAvatar), takže three.js stahuje jen ten, kdo ji vidí.
export default function VoxelAvatar3D({
  traits,
  label,
  forms,
  formRef,
  morphStyle,
  clickTransforms,
  onTransform,
  onCinematic,
  cinematicAudio = true,
  onReady,
  onError,
  viewRef,
  maxPixelRatio = 2,
  showcaseStage = false,
}: {
  traits: FigureTraits;
  label: string;
  forms: AvatarForm[];
  formRef?: { current: (() => FormState) | null };
  morphStyle?: VoxelMorphStyle;
  clickTransforms?: boolean;
  onTransform?: (state: FormState) => void;
  onCinematic?: (event:CinematicEvent)=>void;
  cinematicAudio?: boolean;
  onReady: () => void;
  onError: () => void;
  // Volitelné ovládání pohledu zvenku (zoom, otočení, reset), viz stage-view.ts.
  viewRef?: { current: StageView | null };
  // Strop poměru pixelů vykreslování (výchozí 2, jako dřív).
  maxPixelRatio?: number;
  showcaseStage?: boolean;
}) {
  const box = useRef<HTMLDivElement>(null);
  const ratioRef = useRef(maxPixelRatio);
  const applyRatioRef = useRef<() => void>(() => {});
  useEffect(() => {
    ratioRef.current = maxPixelRatio;
    applyRatioRef.current();
  }, [maxPixelRatio]);
  const handlers = useRef({ onReady, onError, onTransform, onCinematic, cinematicAudio, clickTransforms, forms, morphStyle });
  useEffect(() => {
    handlers.current = { onReady, onError, onTransform, onCinematic, cinematicAudio, clickTransforms, forms, morphStyle };
  });
  const traitsKey = JSON.stringify(traits);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      handlers.current.onError();
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, ratioRef.current));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.touchAction = "pan-y";
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const figureTraits = JSON.parse(traitsKey) as FigureTraits;
    const evolution = isEvolutionCharacter(figureTraits.id) ? evolutionFormSpec(`evolved-${figureTraits.id}`) : undefined;
    const pmrem = new THREE.PMREMGenerator(renderer);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    scene.environmentIntensity = 0.8;
    const key = new THREE.DirectionalLight(0xfff1dc, 2.2);
    key.position.set(-2.5, 4, 4);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.radius = 6;
    key.shadow.bias = -0.0005;
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xdfe8ff, 1.2);
    rim.position.set(2, 3, -4);
    scene.add(rim);
    const ground = new THREE.Mesh(new THREE.CircleGeometry(1.4, 48), new THREE.ShadowMaterial({ opacity: 0.16 }));
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    const camera = new THREE.PerspectiveCamera(showcaseStage ? 34 : 30, 1, 0.1, 60);
    const presentation = showcaseStage ? createProfileStage(scene,camera,figureTraits.id) : null;
    if(presentation){ground.position.y=.008;const fill=new THREE.DirectionalLight('#c3b4ff',.65);fill.position.set(4,2,2);scene.add(fill);}
    // Zoom = přiblížení (1 = výchozí záběr): vzdálenost kamery od cíle se dělí zoomem.
    const ZOOM_MIN = 0.7;
    const ZOOM_MAX = 1.6;
    let baseDistance = 5.1;
    let zoomGoal = 1;
    let zoomShown = 1;
    const applyCamera = () => {
      if(presentation){presentation.update(0,false,zoomShown,undefined,true);return;}
      camera.position.set(0, HEIGHT / 2 + .18 / zoomShown, baseDistance / zoomShown);
      camera.lookAt(0, HEIGHT / 2, 0);
    };
    const resize = () => {
      const { clientWidth: w, clientHeight: h } = el;
      // A hidden profile tab has no viewport. Keep the last valid projection until it returns.
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      const halfFov = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      const distance = Math.max(5.1, HEIGHT / (1.72 * halfFov), 2.2 / (1.75 * halfFov * Math.max(.25, camera.aspect)));
      baseDistance = distance;
      applyCamera();
      camera.updateProjectionMatrix();
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(el);
    resize();
    applyRatioRef.current = () => {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, ratioRef.current));
      resize();
    };

    const pivot = new THREE.Group();
    scene.add(pivot);
    const figure = createVoxelFigure(figureTraits, pivot, HEIGHT, { detailed: true });
    presentation?.focus(figure.stageBounds);
    presentation?.setAccent(evolution?.accent);
    presentation?.update(0,true,zoomShown,false,true);
    const systemMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const motionOff = () => prefersReducedMotion(systemMotion);
    let morph: VoxelMorph | null = null;
    let shape: VoxelFormObject | null = null;
    let shapeIndex = -1;
    let characterPose: VoxelPose | null = null;
    let time = 0;
    let shapeTime = 0;
    let disposed = false;
    const stage: MorphStage = { renderer, scene, camera };
    // Další tvar se v klidu postaví a předkompiluje (skrytý), kliknutí ho jen ukáže a proměna necukne.
    let prepared: { index: number; form: AvatarForm; shape: VoxelFormObject; warm: boolean } | null = null;
    let cancelPrepare = () => {};
    // Opuštěné tvary se uvolní až po proměně a pár klidných snímcích.
    const retired: VoxelFormObject[] = [];
    let calm = 0;
    const prepareNext = () => {
      cancelPrepare();
      cancelPrepare = whenIdle(() => {
        cancelPrepare = () => {};
        const list = handlers.current.forms;
        if (disposed || morph || !list.length) return;
        const index = shape ? shapeIndex + 1 : 0;
        if (index >= list.length) return;
        if (prepared && prepared.index === index && prepared.form === list[index]) {
          if (prepared.warm) return;
          warmVoxelTarget(stage, pivot, prepared.shape.group, [figure.group, shape?.group]);
          prepared.warm = true;
          return;
        }
        if (prepared) retired.push(prepared.shape);
        prepared = null;
        characterPose ??= figure.capture();
        const built = createVoxelForm(list[index], characterPose, pivot, { detailed: true });
        built.group.visible = false;
        prepared = { index, form: list[index], shape: built, warm: false };
        prepareNext();
      });
    };

    // Postavička → první tvar → další → … → zpět postavička.
    const toggleForm = (requested?:number): FormState => {
      const { forms: list, morphStyle } = handlers.current;
      if (!list.length) return { on: false, back: false };
      const currentIndex=shape?shapeIndex:-1;
      const index=requested??(currentIndex+1<list.length?currentIndex+1:-1);
      if(!Number.isInteger(index)||index < -1||index>=list.length||index===currentIndex)return {on:!!shape,back:!!shape&&shapeIndex>=list.length-1,index:currentIndex,total:list.length};
      const still = motionOff();
      const inFlight = still ? null : morph?.capture();
      if (morph) {
        morph.finish();
        morph = null;
      }
      cancelPrepare();
      if (index >= 0) {
        const leaving = shape;
        const start = leaving ? leaving.capture() : figure.capture();
        if (!leaving) characterPose = start;
        const ready = prepared && prepared.index === index && prepared.form === list[index] ? prepared : null;
        if (prepared && !ready) retired.push(prepared.shape);
        prepared = null;
        shapeIndex = index;
        shape = ready?.shape ?? createVoxelForm(list[index], characterPose ?? start, pivot, { detailed: true });
        shape.group.visible = true;
        shapeTime = 0;
        const choreography = legacyEvolutionSpec(list[index]) ?? branchVariantSpec(list[index]) ?? themedVehicleSpec(list[index]) ?? evolutionFormSpec(list[index].kind) ?? evolution;
        const duration = choreography?.duration ?? 1.55;
        presentation?.focus(shape.stageBounds, still ? undefined : {from:leaving?.stageBounds ?? figure.stageBounds,duration,accent:choreography?.accent});
        if(still) presentation?.setAccent(choreography?.accent);
        figure.group.visible = false;
        if (leaving) {
          leaving.group.visible = false;
          retired.push(leaving);
        }
        if (!still) morph = startVoxelMorph(pivot, shape.group, shape.capture(), inFlight ?? start, {
          stage: ready?.warm ? null : stage,
          style: morphStyle ?? choreography?.style ?? morphStyleForForm(list[index]),
          duration,
          energyColor: choreography?.accent,
          onPhase:presentation?cinematicObserver(figureTraits.id??"voxel",list[index].kind,duration,choreography?.accent,e=>{if(!disposed){handlers.current.onCinematic?.(e);if(handlers.current.cinematicAudio)playCinematicPhase(e);}}):undefined,
          dissolve: { source: inFlight ? null : leaving?.group ?? figure.group },
        });
        else prepareNext();
        return { on: true, back: shapeIndex >= list.length - 1, index: shapeIndex, total: list.length };
      }
      const leaving = shape;
      if(!leaving)return {on:false,back:false,index:-1,total:list.length};
      const leavingPose = leaving.capture();
      leaving.group.visible = false;
      retired.push(leaving);
      if (prepared) retired.push(prepared.shape);
      prepared = null;
      shape = null;
      shapeIndex = -1;
      figure.group.visible = true;
      presentation?.focus(figure.stageBounds, still ? undefined : {from:leaving.stageBounds,duration:evolution?.duration ?? 1.55,accent:evolution?.accent});
      if(still) presentation?.setAccent(evolution?.accent);
      if (!still) morph = startVoxelMorph(pivot, figure.group, figure.capture(), inFlight ?? leavingPose, {
        stage,
        style: morphStyle ?? evolution?.style ?? "cascade",
        duration: evolution?.duration,
        energyColor: evolution?.accent,
        onPhase:presentation?cinematicObserver(figureTraits.id??"voxel","base",evolution?.duration??1.55,evolution?.accent,e=>{if(!disposed){handlers.current.onCinematic?.(e);if(handlers.current.cinematicAudio)playCinematicPhase(e);}}):undefined,
        dissolve: { source: inFlight ? null : leaving.group },
      });
      else prepareNext();
      return { on: false, back: false, index: -1, total: list.length };
    };
    // Otáčení z tlačítek a reset: plynule doběhne k cílovému úhlu (tažení myší ho přeruší).
    const TAU = Math.PI * 2;
    let yawGoal: { obj: THREE.Object3D; target: number } | null = null;
    const activeYaw = () => shape?.group ?? figure.group;
    const toggleWithYawReset = toggleForm;
    if (formRef) formRef.current = () => {
      yawGoal = null;
      return toggleWithYawReset();
    };
    if (viewRef) {
      viewRef.current = {
        setZoom: (z) => {
          if (Number.isFinite(z)) zoomGoal = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, z));
        },
        getZoom: () => zoomGoal,
        selectForm: (index) => {yawGoal=null;handlers.current.onTransform?.(toggleForm(index));},
        setEnvironmentVisible: (visible) => presentation?.setEnvironmentVisible(visible),
        skipTransformation: () => { if(morph){morph.finish();morph=null;prepareNext();} },
        rotateBy: (rad) => {
          if (!Number.isFinite(rad)) return;
          const obj = activeYaw();
          yawGoal = { obj, target: (yawGoal?.obj === obj ? yawGoal.target : obj.rotation.y) + rad };
        },
        reset: () => {
          zoomGoal = 1;
          const obj = activeYaw();
          if (obj !== figure.group) figure.group.rotation.y = 0;
          yawGoal = { obj, target: Math.round(obj.rotation.y / TAU) * TAU };
        },
      };
    }

    let dragX: number | null = null;
    let moved = 0;
    let hop = 0;
    const onDown = (e: PointerEvent) => {
      dragX = e.clientX;
      moved = 0;
      yawGoal = null;
    };
    const onMove = (e: PointerEvent) => {
      if (dragX === null) return;
      if (e.buttons === 0) {
        dragX = null;
        return;
      }
      const dx = e.clientX - dragX;
      dragX = e.clientX;
      moved += Math.abs(dx);
      (shape?.group ?? figure.group).rotation.y += dx * 0.012;
    };
    const onUp = () => {
      if (dragX !== null && moved < 6) {
        if (handlers.current.clickTransforms) handlers.current.onTransform?.(formRef?.current ? formRef.current() : toggleWithYawReset());
        else hop = 1;
      }
      dragX = null;
    };
    const onCancel = () => {
      dragX = null;
    };
    const canvas = renderer.domElement;
    canvas.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onCancel);

    const clock = new THREE.Clock();
    const tick = () => {
      const dt = Math.min(clock.getDelta(), 0.1);
      const still = motionOff();
      if (!still && !morph) {
        time += dt;
        hop = Math.max(0, hop - dt * 2.5);
        if (figure.group.visible) {
          if(evolution && presentation){
            const idle=evolutionStageIdle(figureTraits.id,time,hop);
            const blend=1-Math.exp(-dt*12);
            figure.group.position.y=THREE.MathUtils.lerp(figure.group.position.y,idle.y,blend);
            figure.group.rotation.x=THREE.MathUtils.lerp(figure.group.rotation.x,idle.pitch,blend);
            figure.group.rotation.z=THREE.MathUtils.lerp(figure.group.rotation.z,idle.lean,blend);
            figure.group.scale.lerp(new THREE.Vector3(idle.sx,idle.sy,idle.sx),blend);
          } else {
            figure.group.position.y = Math.sin(hop * Math.PI) * .25;
            figure.group.scale.set(1 - .012 * Math.sin(time * 2.1), 1 + .02 * Math.sin(time * 2.1), 1 - .012 * Math.sin(time * 2.1));
          }
          figure.animate(time, dt);
        }
        if (shape?.group.visible) shape.animate((shapeTime += dt), dt);
      }
      if (yawGoal) {
        const diff = yawGoal.target - yawGoal.obj.rotation.y;
        if (still || Math.abs(diff) < 0.002) {
          yawGoal.obj.rotation.y = yawGoal.target;
          yawGoal = null;
        } else yawGoal.obj.rotation.y += diff * (1 - Math.exp(-dt * 9));
      }
      if (zoomShown !== zoomGoal) {
        const dz = zoomGoal - zoomShown;
        zoomShown = still || Math.abs(dz) < 0.0005 ? zoomGoal : zoomShown + dz * (1 - Math.exp(-dt * 10));
        if(!presentation) applyCamera();
      }
      if (morph && (still || !morph.update(dt))) {
        morph.finish();
        morph = null;
        prepareNext();
      }
      if(still && evolution && !morph && figure.group.visible){figure.group.position.y=0;figure.group.rotation.x=0;figure.group.rotation.z=0;figure.group.scale.set(1,1,1);}
      presentation?.update(dt,still,zoomShown,!!morph);
      renderer.render(scene, camera);
      if (morph) calm = 0;
      else if (++calm > 8 && retired.length) retired.shift()!.dispose();
    };
    const visibility = new IntersectionObserver(([entry]) => {
      clock.getDelta();
      renderer.setAnimationLoop(entry.isIntersecting ? tick : null);
    });
    visibility.observe(el);
    // Shadery kostek proměny se přeloží hned, ne při prvním kliknutí.
    prewarmVoxelMorph(stage, pivot);
    let cancelFormWarmup = () => {};
    if (handlers.current.forms.length) {
      // Sdílené materiály tvarů (i ve stavu se světly tvaru) a geometrie tvarů se připraví dopředu.
      compileVoxelForms(renderer, scene, camera).catch(() => {});
      characterPose = figure.capture();
      cancelFormWarmup = prewarmVoxelForms(handlers.current.forms.slice(1, 3), characterPose, true);
    }
    renderer.render(scene, camera);
    handlers.current.onReady();
    if (handlers.current.forms.length) prepareNext();

    return () => {
      visibility.disconnect();
      resizeObserver.disconnect();
      renderer.setAnimationLoop(null);
      canvas.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onCancel);
      disposed = true;
      cancelPrepare();
      cancelFormWarmup();
      morph?.finish();
      shape?.dispose();
      prepared?.shape.dispose();
      for (const old of retired) old.dispose();
      disposeVoxelMorphPool(scene);
      figure.dispose();
      if (formRef) formRef.current = null;
      if (viewRef) viewRef.current = null;
      applyRatioRef.current = () => {};
      presentation?.dispose();
      ground.geometry.dispose();
      (ground.material as THREE.Material).dispose();
      env.dispose();
      pmrem.dispose();
      renderer.dispose();
      canvas.remove();
    };
  }, [traitsKey, formRef, viewRef, showcaseStage]);

  return <div ref={box} role="img" aria-label={label} title={label} className="absolute inset-0 cursor-grab" />;
}
