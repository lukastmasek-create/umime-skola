"use client";
import {useEffect,useRef,useState,type CSSProperties} from "react";
import type {Locale} from "@/i18n/config";
import {NativeCharacterStill} from "@/components/NativeCharacterStill";
import {getAvatar} from "@/lib/avatars";
import type {LiveView} from "@/lib/live/types";
import {PEER_COOLDOWN_MS,PEER_GESTURES,type PeerGesture,type PeerGestureView} from "@/lib/live/companion-social";
import {liveApi,type Identity} from "./api";
import "./live-companion-social.css";

const LABELS:Record<PeerGesture,readonly [string,string]>={"wave":["Wave","Zamávat"],"high-five":["High five","Plácnout si"],"cheer":["Cheer","Povzbudit"]};
const GLYPH:Record<PeerGesture,string>={"wave":"✦","high-five":"✧","cheer":"★"};
function GestureButton({ kind, cs, disabled, send }: {
  kind: PeerGesture;
  cs: boolean;
  disabled: boolean;
  send: (kind: PeerGesture) => Promise<void>;
}) {
  return (
    <button type="button" className="btn-bouncy btn-secondary" disabled={disabled} onClick={() => void send(kind)}>
      <span aria-hidden="true">{GLYPH[kind]}</span> {LABELS[kind][cs ? 1 : 0]}
    </button>
  );
}

function GestureScene({event,cs}:{event:PeerGestureView;cs:boolean}){
  const one=getAvatar(event.from.avatar),two=getAvatar(event.to.avatar);
  const text=cs?`${event.from.name} → ${event.to.name}: ${LABELS[event.kind][1]}`:`${event.from.name} → ${event.to.name}: ${LABELS[event.kind][0]}`;
  return <div className="live-peer-event" role="status" aria-label={text}>
    <div key={event.id} className="live-peer-scene" data-gesture={event.kind} style={{"--peer-a":one.bg,"--peer-b":two.bg} as CSSProperties} aria-hidden="true">
      <div className="live-peer-figure" data-side="a"><NativeCharacterStill id={event.from.avatar} size={64}/></div>
      <svg className="live-peer-contact" viewBox="0 0 76 48">
        {event.kind==="high-five"?<>
          <g className="live-peer-palm" data-side="a" fill={one.skin} stroke={one.bg} strokeWidth="1.5" strokeLinejoin="miter"><path d="M7 39V26h5V11h4V6h4v11h3V5h4v13h3V8h4v13h4v-9h4v17L27 40Z"/><path d="M7 35h18v7H7Z" fill={one.bg}/></g>
          <g className="live-peer-palm" data-side="b" fill={two.skin} stroke={two.bg} strokeWidth="1.5" strokeLinejoin="miter" transform="translate(76 0) scale(-1 1)"><path d="M7 39V26h5V11h4V6h4v11h3V5h4v13h3V8h4v13h4v-9h4v17L27 40Z"/><path d="M7 35h18v7H7Z" fill={two.bg}/></g>
        </>:<path className="live-peer-symbol" d={event.kind==="wave"?"M24 37V22h4V9h5v15h4V5h5v19h4V10h5v17h5l-7 11Z":"M38 5 44 20 61 22 48 32 51 46 38 38 25 46 28 32 15 22 32 20Z"} fill={event.kind==="wave"?one.skin:"#ffe6a4"} stroke={one.bg} strokeWidth="2"/>}
        {[0,1,2,3,4,5].map(i=><rect key={i} className="live-peer-spark" x={36} y={22} width="4" height="4" fill={i%2?two.bg:one.bg} style={{"--dx":Math.cos(i*Math.PI/3)*26+"px","--dy":Math.sin(i*Math.PI/3)*19+"px","--delay":i*.025+"s"} as CSSProperties}/>)}
      </svg>
      <div className="live-peer-figure" data-side="b"><NativeCharacterStill id={event.to.avatar} size={64}/></div>
    </div>
    <p className="live-peer-caption">{text}</p>
  </div>;
}
export function LiveCompanionSocial({locale,view,identity,refresh}:{locale:Locale;view:LiveView;identity:Identity;refresh:()=>void}){
  const cs=locale==="cs",me=view.me;
  const peers=view.leaderboard.filter(p=>p.id!==me?.id);
  const [selected,setSelected]=useState("");
  const [busy,setBusy]=useState(false);
  const [notice,setNotice]=useState("");
  const [until,setUntil]=useState(0);
  const [clock,setClock]=useState(0);
  const active=useRef(true);
  useEffect(()=>{active.current=true;return()=>{active.current=false;};},[]);
  const target=peers.some(p=>p.id===selected)?selected:peers[0]?.id??"";
  const disabled=view.settings.companionGesturesEnabled===false;
  const events=view.companionGestures??[];
  const latest=events.reduce<PeerGestureView|undefined>((best,e)=>!best||e.at>best.at?e:best,undefined);
  useEffect(()=>{
    const ms=Math.max(0,Math.min(PEER_COOLDOWN_MS,view.companionCooldownMs??0));
    if (ms <= 0) return;
    const now = Date.now();
    const timer = window.setTimeout(() => {
      setUntil(prev => Math.max(prev, now + ms));
      setClock(Date.now());
    }, 0);
    return () => window.clearTimeout(timer);
  },[view.serverNow,view.companionCooldownMs]);
  useEffect(()=>{
    if(until<=clock)return;
    const timer=window.setInterval(()=>setClock(Date.now()),250);
    return ()=>window.clearInterval(timer);
  },[until,clock]);
  function beginCooldown() {
    const now = Date.now();
    setUntil(now + PEER_COOLDOWN_MS);
    setClock(now);
  }
  async function send(kind:PeerGesture){
    if(identity.kind!=="player"||!target||busy||disabled||until>clock)return;
    setBusy(true);setNotice("");
    const r=await liveApi(`/rooms/${view.pin}/companion`,{identity,body:{target,kind}});
    if(!active.current)return;
    setBusy(false);
    if(!r.ok){
      setNotice(r.error==="rate-limited"?(cs?"Počkej chvíli.":"Wait a moment."):r.error==="companion-disabled"?(cs?"Učitel vypnul gesta.":"The host disabled gestures."):(cs?"Gesto se nepodařilo odeslat.":"Gesture could not be sent."));
      if(r.error==="rate-limited"){beginCooldown();}
      refresh();return;
    }
    beginCooldown();
    setNotice(cs?"Gesto odesláno.":"Gesture sent.");refresh();
  }
  if(identity.kind!=="player"||!me||disabled)return null;
  const wait=Math.max(0,Math.ceil((until-clock)/1000));
  return <section className="live-peer-panel" aria-label={cs?"Gesta postav":"Character gestures"}>
    {latest&&<GestureScene key={latest.id} event={latest} cs={cs}/>}
    {peers.length>0&&<details className="live-peer-picker" open={view.status==="LOBBY"||view.status==="ENDED"?true:undefined}>
      <summary>{cs?"Gesta postav":"Character gestures"}</summary>
      <div className="live-peer-controls">
        <label className="live-peer-target">
          <span>{cs?"Spoluhráč":"Player"}</span>
          <select value={target} onChange={event=>setSelected(event.target.value)}>{peers.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select>
        </label>
        <div className="live-peer-buttons">
          {PEER_GESTURES.map(kind => (
            <GestureButton key={kind} kind={kind} cs={cs} disabled={!target || busy || wait > 0} send={send} />
          ))}
        </div>
        <p role="status" className="live-peer-notice">{wait>0?(cs?`Další gesto za ${wait} s`:`Next gesture in ${wait}s`):notice}</p>
      </div>
    </details>}
  </section>;
}
