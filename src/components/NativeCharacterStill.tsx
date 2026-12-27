"use client";
import {useEffect,useMemo,useRef,useState} from "react";
import {Avatar} from "./Avatar";
import {AvatarFrame} from "./AvatarFrame";
import type {FrameId} from "@/lib/cosmetics";
import {normalizeCustom,type AvatarCustom} from "@/lib/avatar-custom";

// PNGs are bounded by LRU; the key includes the actual saved appearance, not an account identifier.
const cache=new Map<string,string>();
const pending=new Map<string,Promise<string|null>>();
function getStill(key:string,id:string,custom?:AvatarCustom):Promise<string|null>{
  const found=cache.get(key);if(found){cache.delete(key);cache.set(key,found);return Promise.resolve(found);}
  const running=pending.get(key);if(running)return running;
  const promise=import("@/lib/render-character-still").then(m=>m.renderCharacterStill(id,custom)).then(url=>{
    if(url){cache.set(key,url);while(cache.size>24){const oldest=cache.keys().next().value;if(oldest===undefined)break;cache.delete(oldest);}}
    return url;
  }).catch(()=>null).finally(()=>pending.delete(key));
  pending.set(key,promise);return promise;
}
export function NativeCharacterStill({id,frame,icon,custom,size=64}:{id:string|null|undefined;frame?:FrameId|null;icon?:string|null;custom?:AvatarCustom;size?:number}){
  const host=useRef<HTMLSpanElement>(null);
  const [rendered,setRendered]=useState<{key:string;src:string}|null>(null);
  const normalized=useMemo(()=>custom===undefined?undefined:normalizeCustom(custom),[custom]);
  const key=id&&(!icon||normalized)?id+"\u0000"+(normalized?JSON.stringify(normalized):""):"";
  useEffect(()=>{
    // If only a saved portrait is available, retain it rather than inventing the player's colors.
    if(!id||!key)return;
    const element=host.current;if(!element)return;
    const identity=id;let stop=false,scheduled=false,handle:number|undefined,usedIdle=false;
    if (cache.has(key)) {
      void getStill(key, identity, normalized).then(src => { if (!stop && src) setRendered({key, src}); });
      return () => { stop = true; };
    }
    const render=()=>{
      if(stop||scheduled)return;scheduled=true;
      const run=()=>{void getStill(key,identity,normalized).then(src=>{if(!stop&&src)setRendered({key,src});});};
      if(typeof window.requestIdleCallback==="function"){usedIdle=true;handle=window.requestIdleCallback(run,{timeout:1600});}
      else handle=window.setTimeout(run,70);
    };
    const observer=typeof IntersectionObserver==="function"?new IntersectionObserver(([entry])=>{if(entry?.isIntersecting){observer?.disconnect();render();}},{rootMargin:"80px"}):null;
    if(observer)observer.observe(element);else render();
    return ()=>{stop=true;observer?.disconnect();if(handle!==undefined){if(usedIdle)window.cancelIdleCallback(handle);else window.clearTimeout(handle);}};
  },[id,key,normalized]);
  const src=key&&rendered?.key===key?rendered.src:undefined;
  return <span ref={host} className="native-character-still" aria-hidden="true" style={{width:size,height:size,position:"relative",display:"inline-grid",placeItems:"center",flexShrink:0}}>
    {src?<>
      <img src={src} alt="" draggable={false} width={size} height={size} style={{width:"100%",height:"100%",objectFit:"contain",imageRendering:"pixelated"}}/>
      {frame&&<AvatarFrame id={frame} size={size}/>}
    </>:<Avatar id={id} size={Math.round(size*.76)} icon={icon} frame={frame}/>}
  </span>;
}
