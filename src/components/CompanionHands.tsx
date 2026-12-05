"use client";

import {useEffect,useRef} from "react";
import * as THREE from "three";
import {playCompanionClap} from "@/lib/game-fx";
import {prefersReducedMotion} from "@/lib/motion";
import {cinematicTheme} from "@/lib/character-cinematic";

type Props={avatarId:string;skin:string;accent:string;count:number;onReady:()=>void;onFinished:()=>void};
const MAX_PARTICLES=14;
export default function CompanionHands({avatarId,skin,accent,count,onReady,onFinished}:Props){
  const host=useRef<HTMLDivElement>(null);
  const ready=useRef(onReady);
  const finished=useRef(onFinished);
  useEffect(()=>{ready.current=onReady;finished.current=onFinished;},[onReady,onFinished]);
  useEffect(()=>{
    const element=host.current;if(!element||prefersReducedMotion())return;
    // Capture a non-null element before the animation callback closes over it.
    const el:HTMLDivElement=element;
    let renderer:THREE.WebGLRenderer;
    try{renderer=new THREE.WebGLRenderer({alpha:true,antialias:false,powerPreference:"low-power"});}catch{return;}
    el.style.visibility="visible";
    renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.25));renderer.setClearColor(0x000000,0);
    renderer.domElement.style.width="100%";renderer.domElement.style.height="100%";el.appendChild(renderer.domElement);
    const scene=new THREE.Scene();
    const camera=new THREE.PerspectiveCamera(42,1,.1,20);camera.position.set(0,1.1,5.6);camera.lookAt(0,.35,0);
    scene.add(new THREE.HemisphereLight(0xfff5e5,0x776ca0,2.1));
    const key=new THREE.DirectionalLight(0xffffff,2.5);key.position.set(-2,4,5);scene.add(key);
    const geo=new THREE.BoxGeometry(1,1,1);
    const theme=cinematicTheme(avatarId);
    const skinColor=new THREE.Color(skin);
    const trimColor=new THREE.Color(accent);
    const magical=theme==="magic"||theme==="space"||theme==="fire";
    const material=new THREE.MeshStandardMaterial({color:theme==="water"?skinColor.clone().lerp(trimColor,.35):skinColor,roughness:theme==="ice"||theme==="water"?.28:.65,metalness:theme==="metal"?.65:.05,emissive:trimColor,emissiveIntensity:magical?.18:0});
    const edge=new THREE.MeshStandardMaterial({color:trimColor,roughness:.45,metalness:theme==="metal"?.7:.15,emissive:trimColor,emissiveIntensity:magical?.5:.05});
    const detail=new THREE.MeshStandardMaterial({color:skinColor.clone().lerp(new THREE.Color(0xffffff),.3),roughness:.65});
    const spark=new THREE.MeshBasicMaterial({color:trimColor.clone().lerp(new THREE.Color(0xffffff),.35)});
    function block(group:THREE.Group,x:number,y:number,z:number,sx:number,sy:number,sz:number,mat:THREE.Material){
      const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);group.add(m);
    }
    function hand(side:number){
      const group=new THREE.Group();
      // Palm, four individually stepped digits, thumb, wrist and two cuff bands.
      block(group,0,0,0,.68,.67,.29,material);
      for(let i=0;i<4;i++){
        const x=(i-1.5)*.165, len=[.32,.48,.42,.29][i];
        if(theme==="metal"||theme==="ice"){
          block(group,x,.30+len*.23,0,.145,len*.46,.25,material);
          block(group,x,.30+len*.48,0,.10,len*.09,.16,edge);
          block(group,x,.30+len*.74,0,.135,len*.45,.24,material);
        }else block(group,x,.30+len*.5,0,.145,len,.25,material);
        block(group,x,.30+len-.045,.06,.12,.08,.18,detail);
      }
      block(group,side*.37,-.07,0,.22,.35,.28,material);
      block(group,side*.49,.04,0,.13,.21,.23,detail);
      block(group,0,-.43,0,.50,.23,.31,edge);
      block(group,0,-.55,0,.42,.07,.29,detail);
      if(theme==="metal"){for(let j=0;j<3;j++)block(group,(j-1)*.19,-.08,.165,.13,.36,.065,edge);block(group,0,.08,.21,.16,.16,.09,detail);}
      if(theme==="nature"){for(let j=0;j<4;j++){const x=(j%2?1:-1)*(.18+j*.025);block(group,x,-.32+j*.18,.18,.18,.09,.08,edge);}block(group,0,.02,.22,.07,.48,.06,detail);}
      if(theme==="space"||theme==="magic"){for(let j=0;j<4;j++){const a=j*Math.PI/2;block(group,Math.cos(a)*.23,Math.sin(a)*.23,.19,.09,.09,.09,edge);}block(group,0,0,.23,.17,.17,.09,spark);}
      if(theme==="ice"){for(let j=0;j<4;j++)block(group,(j-1.5)*.165,.3+[.32,.48,.42,.29][j],.05,.10,.14,.12,edge);block(group,0,.02,.19,.18,.28,.10,detail);}
      if(theme==="water"){for(let j=0;j<3;j++)block(group,(j-1)*.20,.12-j*.11,.18,.17,.10,.06,edge);}
      if(theme==="fire"){for(let j=0;j<3;j++)block(group,(j-1)*.19,-.22+j*.13,.20,.09,.24-j*.045,.075,edge);}
      scene.add(group);return group;
    }
    const left=hand(1),right=hand(-1);
    const particles=new THREE.InstancedMesh(geo,spark,MAX_PARTICLES);particles.frustumCulled=false;scene.add(particles);
    const scratch=new THREE.Object3D();
    let frame=0,stopped=false,visible=true,start=0,lastContact=-1,elapsed=0;
    const resize=()=>{const w=Math.max(1,el.clientWidth),h=Math.max(1,el.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();};
    const ro=new ResizeObserver(resize);ro.observe(el);resize();
    const io=new IntersectionObserver(([entry])=>{visible=entry?.isIntersecting??false;});io.observe(el);
    const total=.25+count*.30+.25;
    function tick(now:number){
      if(stopped)return;if(!start)start=now;
      elapsed=(now-start)/1000;
      if(document.hidden||prefersReducedMotion()||elapsed>total+.15){el.style.visibility="hidden";finished.current();return;}
      const phase=Math.max(0,elapsed-.16);
      const n=Math.floor(phase/.30);
      const beat=phase/.30-n;
      const clapping=elapsed>=.16&&n<count;
      const close=clapping?Math.pow(Math.sin(Math.PI*beat),2):0;
      const fade=Math.min(1,elapsed/.17,Math.max(0,(total+.15-elapsed)/.22));
      for(const [group,side] of [[left,-1],[right,1]] as const){
        group.position.set(side*(.99-.75*close),.13+Math.sin(beat*Math.PI)*.06,0);
        group.rotation.set(.03,side*(-.92-.28*close),side*(.10-.16*close));
        group.scale.setScalar(Math.max(.01,fade));
      }
      if(clapping&&beat>=.46&&lastContact!==n){
        lastContact=n;if(visible)playCompanionClap(avatarId);
      }
      const age=clapping&&beat>=.46?(beat-.46)*.30:1;
      for(let i=0;i<MAX_PARTICLES;i++){
        const a=i*Math.PI*2/MAX_PARTICLES;
        const lift=theme==="fire"||theme==="water"?age*2.5:0;
        scratch.position.set(Math.cos(a)*age*5,.25+Math.sin(a)*age*4+lift,Math.sin(i*2.7)*age*1.9);
        scratch.rotation.set(age*9+i,age*5+i,age*7);
        const s=age<.16?.105*(1-age/.16):0;
        scratch.scale.set(s*(theme==="nature"?1.5:1),s*(theme==="ice"?1.55:1),s);
        scratch.updateMatrix();particles.setMatrixAt(i,scratch.matrix);
      }
      particles.instanceMatrix.needsUpdate=true;
      if(visible)renderer.render(scene,camera);
      frame=requestAnimationFrame(tick);
    }
    // Render immediately so the portrait is hidden only after a working canvas exists.
    scratch.scale.setScalar(0);scratch.updateMatrix();
    for(let i=0;i<MAX_PARTICLES;i++)particles.setMatrixAt(i,scratch.matrix);
    particles.instanceMatrix.needsUpdate=true;
    left.position.x=-1;right.position.x=1;renderer.render(scene,camera);ready.current();frame=requestAnimationFrame(tick);
    return ()=>{stopped=true;cancelAnimationFrame(frame);io.disconnect();ro.disconnect();geo.dispose();material.dispose();edge.dispose();detail.dispose();spark.dispose();particles.dispose();renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();};
  },[avatarId,skin,accent,count]);
  return <div ref={host} className="course-companion-hands" aria-hidden="true"/>;
}
