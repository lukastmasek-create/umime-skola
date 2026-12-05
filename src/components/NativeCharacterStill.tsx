"use client";
import {useEffect,useRef,useState} from "react";
import {Avatar} from "./Avatar";
import {AvatarFrame} from "./AvatarFrame";
import type {FrameId} from "@/lib/cosmetics";

// Store only a small PNG cache. The expensive geometry is loaded on demand, outside the route's initial render.
const cache=new Map<string,string>();
const pending=new Map<string,Promise<string|null>>();
function getStill(id:string):Promise<string|null>{
  const found=cache.get(id);if(found){cache.delete(id);cache.set(id,found);return Promise.resolve(found);}
  const running=pending.get(id);if(running)return running;
  const promise=import("@/lib/render-character-still").then(m=>m.renderCharacterStill(id)).then(url=>{
    if(url){cache.set(id,url);while(cache.size>24){const key=cache.keys().next().value;if(key===undefined)break;cache.delete(key);}}
    return url;
  }).catch(()=>null).finally(()=>pending.delete(id));
  pending.set(id,promise);return promise;
}
export function NativeCharacterStill({id,frame,icon,size=64}:{id:string|null|undefined;frame?:FrameId|null;icon?:string|null;size?:number}){
  const host=useRef<HTMLSpanElement>(null);
  const [rendered,setRendered]=useState<{id:string;src:string}|null>(null);
  useEffect(()=>{
    // Custom portraits represent the actual saved appearance; preserve them rather than guessing colors.
    if(!id||icon)return;
    const element=host.current;if(!element)return;
    const identity=id;let stop=false,scheduled=false,handle:number|undefined,usedIdle=false;
    const render=()=>{
      if(stop||scheduled)return;scheduled=true;
      const run=()=>{void getStill(identity).then(src=>{if(!stop&&src)setRendered({id:identity,src});});};
      if(typeof window.requestIdleCallback==="function"){usedIdle=true;handle=window.requestIdleCallback(run,{timeout:1600});}
      else handle=window.setTimeout(run,70);
    };
    const observer=typeof IntersectionObserver==="function"?new IntersectionObserver(([entry])=>{if(entry?.isIntersecting){observer?.disconnect();render();}},{rootMargin:"80px"}):null;
    if(observer)observer.observe(element);else render();
    return ()=>{stop=true;observer?.disconnect();if(handle!==undefined){if(usedIdle)window.cancelIdleCallback(handle);else window.clearTimeout(handle);}};
  },[id,icon]);
  const src=!icon&&id?(rendered?.id===id?rendered.src:cache.get(id)):undefined;
  return <span ref={host} className="native-character-still" aria-hidden="true" style={{width:size,height:size,position:"relative",display:"inline-grid",placeItems:"center",flexShrink:0}}>
    {src?<>
      {/* A bounded, locally rendered PNG rather than a remote image. */}
      <img src={src} alt="" draggable={false} width={size} height={size} style={{width:"100%",height:"100%",objectFit:"contain",imageRendering:"pixelated"}}/>
      {frame&&<AvatarFrame id={frame} size={size}/>}
    </>:<Avatar id={id} size={Math.round(size*.76)} icon={icon} frame={frame}/>}
  </span>;
}
