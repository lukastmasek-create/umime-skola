"use client";

import {useEffect,useMemo,useRef,useState,type CSSProperties} from "react";
import {ProfileBanner,profileBannerBackground} from "@/components/ProfileBanner";
import {isBannerId} from "@/lib/cosmetics";
import {getAvatar} from "@/lib/avatars";
import {QUALITY_SETTINGS,type Quality} from "@/lib/hud-prefs";
import {prefersReducedMotion} from "@/lib/motion";
import "./panorama.css";

type Theme="forest"|"ocean"|"stars"|"snow"|"ember"|"lantern"|"rain"|"city"|"petals";
const THEMES:Record<string,Theme>={
  sunset:"ember",ocean:"ocean",forest:"forest",galaxy:"stars",candy:"petals","night-city":"city","treasure-map":"lantern","pirate-night":"ocean",storm:"rain","forest-glade":"forest","castle-day":"lantern","castle-night":"stars","deep-sea":"ocean",jellyfish:"ocean",snow:"snow","town-space":"stars","town-pirate":"ocean","town-forest":"forest","town-castle":"lantern","town-sea":"ocean",spring:"petals",summer:"ocean",autumn:"forest",christmas:"snow",halloween:"ember",volcano:"ember",desert:"lantern",aurora:"stars",dino:"forest",rainbow:"petals","craft-amber-forest":"forest","craft-comet-trail":"stars","craft-dragon-lair":"ember","craft-forge":"ember","craft-grove":"forest","craft-lagoon":"ocean","craft-moonlight":"stars","craft-nebula":"stars","craft-reef":"ocean","craft-throne":"lantern",
};
const THEME_COLORS:Record<Theme,readonly [string,string,string]>={
  forest:["#dceba0","#a4df9a","#89c9a7"],ocean:["#86e9ec","#b7e7ff","#f0f3db"],stars:["#e5d7ff","#bcd8ff","#ffe4b2"],snow:["#ffffff","#dcecff","#b1d8ff"],ember:["#ffda83","#ff925f","#fae9a1"],lantern:["#ffe1a1","#d7bcff","#ffcb8b"],rain:["#c0d8f6","#a8c0eb","#e2e8ff"],city:["#f7baff","#a3efff","#c4b8ff"],petals:["#ffd0e3","#e9d4ff","#fff0c8"],
};
function seeded(seed:number){
  let x=seed>>>0;
  return ()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;};
}
function hash(value:string){let x=2166136261;for(const c of value)x=Math.imul(x^c.charCodeAt(0),16777619);return x>>>0;}
export function ProfilePanorama({banner,avatar,quality="medium",scenic=false}:{banner?:string|null;avatar?:string|null;quality?:Quality;scenic?:boolean}){
  const valid=isBannerId(banner)?banner:null;
  const theme=valid?THEMES[valid]??"lantern":"lantern";
  const tint=avatar?getAvatar(avatar).bg:"#c3a9ff";
  const host=useRef<HTMLDivElement>(null);
  const [moving,setMoving]=useState(false);
  const q=QUALITY_SETTINGS[quality];
  const particles=useMemo(()=>{
    const next=seeded(hash(valid??"lantern-river"));
    return Array.from({length:quality==="high"?40:quality==="medium"?20:0},(_,i)=>({
      x:next()*100,y:next()*100,size:2+next()*(theme==="snow"?3:2),time:8+next()*15,delay:-(next()*23),drift:(next()-.5)*140,color:THEME_COLORS[theme][i%3],
    }));
  },[valid,quality,theme]);
  useEffect(()=>{
    const root=host.current;if(!root)return;
    const reduce=window.matchMedia("(prefers-reduced-motion: reduce)");
    const fine=window.matchMedia("(pointer:fine)");
    let frame=0,px=0,py=0;
    const reset=()=>{root.style.setProperty("--sx-pan-x","0px");root.style.setProperty("--sx-pan-y","0px");};
    const sync=()=>{const enabled=!prefersReducedMotion(reduce)&&!document.hidden;setMoving(enabled);if(!enabled||!fine.matches)reset();};
    const point=(e:PointerEvent)=>{
      if(quality==="low"||!fine.matches||e.pointerType!=="mouse"||prefersReducedMotion(reduce)||document.hidden)return;
      px=(e.clientX/Math.max(1,window.innerWidth)-.5)*22;py=(e.clientY/Math.max(1,window.innerHeight)-.5)*12;
      if(!frame)frame=requestAnimationFrame(()=>{frame=0;root.style.setProperty("--sx-pan-x",px.toFixed(2)+"px");root.style.setProperty("--sx-pan-y",py.toFixed(2)+"px");});
    };
    const observer=new MutationObserver(sync);observer.observe(document.documentElement,{attributes:true,attributeFilter:["data-motion"]});
    reduce.addEventListener("change",sync);fine.addEventListener("change",sync);document.addEventListener("visibilitychange",sync);
    window.addEventListener("pointermove",point,{passive:true});window.addEventListener("blur",reset);
    sync();
    return ()=>{observer.disconnect();reduce.removeEventListener("change",sync);fine.removeEventListener("change",sync);document.removeEventListener("visibilitychange",sync);window.removeEventListener("pointermove",point);window.removeEventListener("blur",reset);if(frame)cancelAnimationFrame(frame);};
  },[quality]);
  return <div ref={host} className="sx-panorama" data-theme={theme} data-quality={quality} data-motion={moving?"on":"off"} data-scenic={scenic?"true":undefined} aria-hidden="true" style={{"--sx-pan-tint":tint,"--sx-pan-light":THEME_COLORS[theme][0]} as CSSProperties}>
    <div key={valid??"default"} className="sx-panorama-arrival">
      <div className="sx-panorama-art">
        {valid?(q.liveBackdrop?<ProfileBanner id={valid}/>:<div className="profile-cover" style={{"--profile-banner":profileBannerBackground(valid)} as CSSProperties}/>):<picture>
          <source media="(max-width:640px)" srcSet="/home/profil/lantern-river-v1-small.webp"/>
          <img src="/home/profil/lantern-river-v1.webp" alt="" draggable={false} fetchPriority="high" decoding="async"/>
        </picture>}
      </div>
    </div>
    <div className="sx-panorama-wash"/>
    <div className="sx-panorama-horizon"/>
    {quality!=="low"&&<><div className="sx-panorama-cloud" data-layer="far"/><div className="sx-panorama-cloud" data-layer="near"/><div className="sx-panorama-ray"/><div className="sx-panorama-light"/></>}
    {particles.length>0&&<div className="sx-panorama-particles">{particles.map((p,i)=><i key={i} style={{"--px":p.x+"%","--py":p.y+"%","--size":p.size+"px","--time":p.time+"s","--delay":p.delay+"s","--drift":p.drift+"px","--color":p.color} as CSSProperties}/>)}</div>}
    <div className="sx-panorama-vignette"/>
  </div>;
}
