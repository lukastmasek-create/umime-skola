"use client";

import {useCallback,useEffect,useRef,useState,type CSSProperties} from "react";
import dynamic from "next/dynamic";
import {useParams} from "next/navigation";
import {NativeCharacterStill} from "@/components/NativeCharacterStill";
import {getAvatar,DEFAULT_AVATAR} from "@/lib/avatars";
import {isFrameId} from "@/lib/cosmetics";
import {isLocale} from "@/i18n/config";
import {useAccount} from "@/lib/use-account";
import {prefersReducedMotion} from "@/lib/motion";
import {cinematicTheme,cinematicAccent} from "@/lib/character-cinematic";
import {playCompanionReaction} from "@/lib/game-fx";
import {COMPANION_DURATION,INITIAL_COMPANION,nextCompanionCue,clapsFor,type CompanionCue,type CompanionEvent,type CompanionKind} from "@/lib/companion-reactions";
import "./course-companion.css";

const ClapScene=dynamic(()=>import("./CompanionHands"),{ssr:false});
const PREF_KEY="umime:companion-animation";
const PREF_EVENT="umime:companion-animation-changed";
const WELCOME:CompanionCue={kind:"welcome",sequence:0,streak:0};

export function useCompanionController(){
  const [cue,setCue]=useState<CompanionCue>(INITIAL_COMPANION);
  const current=useRef<CompanionCue>(INITIAL_COMPANION);
  const timer=useRef<number|undefined>(undefined);
  const seen=useRef(new Set<string>());
  const emit=useCallback((event:CompanionEvent,id?:string)=>{
    if(event==="start")seen.current.clear();
    if(id){if(seen.current.has(id))return;seen.current.add(id);if(seen.current.size>128){const oldest=seen.current.values().next().value;if(oldest!==undefined)seen.current.delete(oldest);}}
    const next=nextCompanionCue(current.current,event);
    current.current=next;
    setCue(next);
    window.clearTimeout(timer.current);
    timer.current=window.setTimeout(()=>{
      if(current.current.sequence!==next.sequence)return;
      const idle:CompanionCue={...next,kind:"idle"};current.current=idle;setCue(idle);
    },COMPANION_DURATION[next.kind]);
  },[]);
  useEffect(()=>()=>window.clearTimeout(timer.current),[]);
  return {cue,emit};
}

const TEXT:Record<CompanionKind,readonly [string,string]> = {
  idle:["I'm here with you.","Jsem tu s tebou."],
  welcome:["Ready for an adventure?","Připraveni na dobrodružství?"],
  start:["Let's do this together!","Zvládneme to společně!"],
  correct:["Nicely done!","Výborně!"],
  incorrect:["Keep going. You've got this!","Pokračuj, to zvládneš!"],
  streak:["What a streak!","To je série!"],
  hint:["A little clue helps!","Malá nápověda pomůže!"],
  complete:["Look what you've accomplished!","Podívej, co jsi dokázal/a!"],
};
export function CourseCompanion({cue=INITIAL_COMPANION,guestAvatar=DEFAULT_AVATAR,avatarOverride,welcome=false,settings=true}:{cue?:CompanionCue;guestAvatar?:string;avatarOverride?:string|null;welcome?:boolean;settings?:boolean}){
  const [account]=useAccount();
  const params=useParams<{locale?:string}>();
  const routeLocale=params?.locale??"";
  const locale=isLocale(routeLocale)?routeLocale:"en";
  const cs=locale==="cs";
  const equipped=account?.loggedIn&&(avatarOverride===undefined||avatarOverride===account.avatar)?account:null;
  const avatar=getAvatar(avatarOverride===undefined?(equipped?.avatar??guestAvatar):avatarOverride??guestAvatar);
  const name=avatar.names[locale]??avatar.names.en;
  const custom=equipped?.custom?.[avatar.id];
  const theme=cinematicTheme(avatar.id);
  const accent=custom?.colors.glow??cinematicAccent(avatar.id);
  const frame=equipped&&isFrameId(equipped.frame)?equipped.frame:null;
  const active=welcome?WELCOME:cue;
  const [enabled,setEnabled]=useState(false);
  const [reduced,setReduced]=useState(false);
  const [loaded,setLoaded]=useState(-1);
  const [done,setDone]=useState(-1);
  const lastSound=useRef(-1);
  useEffect(()=>{
    const mq=window.matchMedia("(prefers-reduced-motion: reduce)");
    const update=()=>{
      setReduced(prefersReducedMotion(mq));
      try{setEnabled(localStorage.getItem(PREF_KEY)!=="off");}catch{setEnabled(true);}
    };
    update();
    mq.addEventListener("change",update);
    const observer=new MutationObserver(update);observer.observe(document.documentElement,{attributes:true,attributeFilter:["data-motion"]});
    window.addEventListener(PREF_EVENT,update);window.addEventListener("storage",update);
    return ()=>{mq.removeEventListener("change",update);observer.disconnect();window.removeEventListener(PREF_EVENT,update);window.removeEventListener("storage",update);};
  },[]);
  useEffect(()=>{
    // Preload only the learning companion's small reaction renderer, not its WebGL context.
    if(!settings||!enabled||reduced)return;
    const id=window.setTimeout(()=>{void import("./CompanionHands").catch(()=>{});},800);
    return ()=>window.clearTimeout(id);
  },[settings,enabled,reduced]);
  const animated=enabled&&!reduced;
  const count=animated&&done!==active.sequence?clapsFor(active.kind):0;
  useEffect(()=>{
    if(!animated||active.sequence===0||lastSound.current===active.sequence||active.kind==="idle"||active.kind==="welcome")return;
    lastSound.current=active.sequence;
    if(active.kind==="incorrect"||active.kind==="start"||active.kind==="hint")playCompanionReaction(avatar.id,active.kind);
  },[animated,avatar.id,active.sequence,active.kind]);
  const sceneReady=loaded===active.sequence;
  const message=TEXT[active.kind][cs?1:0];
  return <aside className="course-companion" data-motion={animated?"on":"off"} data-kind={active.kind} data-theme={theme} style={{"--companion-accent":accent} as CSSProperties} aria-label={cs?"Studijní společník":"Learning companion"}>
    <div className="course-companion-visual" aria-hidden="true">
      <span className="course-companion-ground"/>
      <div key={active.sequence} className="course-companion-avatar" data-reaction={count>0?"clap":active.kind} style={{opacity:count>0&&sceneReady?0:1}}>
        <NativeCharacterStill id={avatar.id} icon={equipped?.icon} custom={custom} frame={frame} size={64}/>
      </div>
      {animated&&active.kind!=="idle"&&<div key={"fx:"+active.sequence} className="course-companion-fx" data-effect={active.kind}><span className="course-companion-aura"/>{Array.from({length:active.kind==="complete"||active.kind==="streak"?10:5},(_,i)=><i key={i} style={{"--fx-x":Math.cos(i*2.399963)*(19+i%3*4)+"px","--fx-y":Math.sin(i*2.399963)*(20+i%3*4)-8+"px","--fx-delay":i*.045+"s"} as CSSProperties}/>)}</div>}
      {count>0&&<ClapScene key={active.sequence} avatarId={avatar.id} skin={custom?.colors.arms??custom?.colors.head??avatar.skin} accent={accent} count={count} onReady={()=>setLoaded(active.sequence)} onFinished={()=>{setLoaded(previous=>previous===active.sequence?-1:previous);setDone(active.sequence);}}/>}
    </div>
    <div className="course-companion-copy"><span className="course-companion-name">{name}</span><span className="course-companion-message">{message}{active.kind==="streak"?" ×"+active.streak:""}</span></div>
    {settings&&<button type="button" className="course-companion-toggle" disabled={reduced} aria-pressed={animated} aria-label={cs?"Animace společníka":"Companion animations"} title={cs?"Animace společníka":"Companion animations"} onClick={()=>{
      const next=!enabled;setEnabled(next);try{localStorage.setItem(PREF_KEY,next?"on":"off");}catch{}window.dispatchEvent(new Event(PREF_EVENT));
    }}><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" width="17" height="17">{animated?<path d="M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5Z"/>:<path d="M4 4l16 16M12 2l2.5 7.5L22 12l-4 1.3M12 22l-2.5-7.5L2 12l4-1.3"/>}</svg></button>}
  </aside>;
}
