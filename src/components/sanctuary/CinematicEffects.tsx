"use client";
import type {CSSProperties} from "react";
import {cinematicPhaseDuration,type CinematicEvent} from "@/lib/character-cinematic";
import type {Quality} from "@/lib/hud-prefs";
import "./cinematic-effects.css";
const TEXT={anticipation:["Charging","Nabíjení"],activation:["Activation","Aktivace"],deconstruction:["Voxel shift","Rozložení"],reconstruction:["Reassembly","Složení"],reveal:["Evolution revealed","Nová podoba"],recovery:["Stabilizing","Stabilizace"]} as const;
export function CinematicEffects({event,quality,cs}:{event:CinematicEvent|null;quality:Quality;cs:boolean}){
  if(!event||event.phase==="idle"||quality==="low")return null;
  const phase=event.phase,step=cinematicPhaseDuration(phase,event.duration);
  const count=quality==="high"?20:10;
  return <div key={event.sequence+":"+phase} className="sx-cinematic" data-phase={phase} data-theme={event.theme} data-reverse={event.reverse?"true":undefined} aria-hidden="true" style={{"--cinematic-accent":event.accent,"--phase-duration":step+"s"} as CSSProperties}>
    <div className="sx-cinematic-field"/>
    <div className="sx-cinematic-ring" data-ring="outer"/><div className="sx-cinematic-ring" data-ring="inner"/>
    <div className="sx-cinematic-scan"/>
    <div className="sx-cinematic-pixels">{Array.from({length:count},(_,i)=>{
      const a=i/count*Math.PI*2+event.sequence*.07;
      const r=28+(i*19%45);
      return <i key={i} style={{"--x":(50+Math.cos(a)*r*.42)+"%","--y":(50+Math.sin(a)*r*.42)+"%","--dx":Math.cos(a)*94+"px","--dy":Math.sin(a)*100+"px","--delay":-(i%6)*.035+"s"} as CSSProperties}/>;
    })}</div>
    <div className="sx-cinematic-label"><span>{event.reverse?(cs?"Návrat":"Return"):(cs?"Proměna":"Transformation")}</span><strong>{TEXT[phase][cs?1:0]}</strong></div>
  </div>;
}
