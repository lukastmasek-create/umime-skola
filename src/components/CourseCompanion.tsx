"use client";

import {useCallback,useEffect,useRef,useState,type CSSProperties} from "react";
import dynamic from "next/dynamic";
import {useParams} from "next/navigation";
import {NativeCharacterStill} from "@/components/NativeCharacterStill";
import {getAvatar,DEFAULT_AVATAR} from "@/lib/avatars";
import {isFrameId} from "@/lib/cosmetics";
import {isLocale,tr8,type Locale} from "@/i18n/config";
import {useAccount} from "@/lib/use-account";
import {prefersReducedMotion} from "@/lib/motion";
import {cinematicTheme,cinematicAccent} from "@/lib/character-cinematic";
import {playCompanionReaction} from "@/lib/game-fx";
import {COMPANION_DURATION,INITIAL_COMPANION,nextCompanionCue,clapsFor,canInterruptCompanion,type CompanionCue,type CompanionEvent,type CompanionKind} from "@/lib/companion-reactions";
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
  const alive=useRef(true);
  const emit=useCallback((event:CompanionEvent,id?:string)=>{
    if(!alive.current)return;
    const key=id===undefined?undefined:event+":"+id;
    if(key&&seen.current.has(key))return;
    if(event==="start")seen.current.clear();
    if(key){seen.current.add(key);if(seen.current.size>128){const oldest=seen.current.values().next().value;if(oldest!==undefined)seen.current.delete(oldest);}}
    if(!canInterruptCompanion(current.current.kind,event))return;
    const next=nextCompanionCue(current.current,event);
    current.current=next;
    setCue(next);
    window.clearTimeout(timer.current);
    timer.current=window.setTimeout(()=>{
      if(!alive.current||current.current.sequence!==next.sequence)return;
      const idle:CompanionCue={...next,kind:"idle"};current.current=idle;setCue(idle);
    },COMPANION_DURATION[next.kind]);
  },[]);
  useEffect(()=>{alive.current=true;return()=>{alive.current=false;window.clearTimeout(timer.current);};},[]);
  return {cue,emit};
}

const TEXT:Record<CompanionKind,Record<Locale,string>> = {
  idle:tr8("Jsem tu s tebou.","I'm here with you.","Ich bin bei dir.","Я рядом.","Я поруч.","そばにいるよ。","Estoy aquí contigo.","Je suis là avec toi."),
  welcome:tr8("Připraveni na dobrodružství?","Ready for an adventure?","Bereit für ein Abenteuer?","Готовы к приключению?","Готові до пригод?","冒険の準備はいい？","¿Listos para una aventura?","Prêts pour l'aventure ?"),
  start:tr8("Zvládneme to společně!","Let's do this together!","Das schaffen wir zusammen!","Справимся вместе!","Впораємося разом!","一緒に頑張ろう！","¡Vamos a hacerlo juntos!","On va y arriver ensemble !"),
  correct:tr8("Výborně!","Nicely done!","Gut gemacht!","Отлично!","Чудово!","よくできたね！","¡Bien hecho!","Bien joué !"),
  incorrect:tr8("Pokračuj, to zvládneš!","Keep going. You've got this!","Mach weiter. Du schaffst das!","Продолжай, у тебя получится!","Продовжуй, у тебе вийде!","大丈夫、続けてみよう！","¡Sigue, tú puedes!","Continue, tu vas y arriver !"),
  streak:tr8("To je série!","What a streak!","Was für eine Serie!","Вот это серия!","Оце серія!","連続正解だね！","¡Qué racha!","Quelle série !"),
  hint:tr8("Malá nápověda pomůže!","A little clue helps!","Ein kleiner Hinweis hilft!","Небольшая подсказка поможет!","Підказка допоможе!","ヒントを使ってみよう！","¡Una pista ayuda!","Un petit indice peut aider !"),
  complete:tr8("Podívej, co jsi dokázal/a!","Look what you've accomplished!","Schau, was du geschafft hast!","Посмотри, чего ты достиг!","Поглянь, чого ти досяг!","ここまでできたね！","¡Mira lo que has logrado!","Regarde tout ce que tu as accompli !"),
  reward:tr8("Odměna je tvoje!","You've earned your reward!","Du hast deine Belohnung verdient!","Награда твоя!","Нагорода твоя!","報酬を獲得したね！","¡Te has ganado tu recompensa!","Tu as gagné ta récompense !"),
  achievement:tr8("Úspěch, který stojí za oslavu!","An achievement worth celebrating!","Ein Erfolg zum Feiern!","Этот успех стоит отметить!","Цей успіх вартий святкування!","お祝いしたい実績だね！","¡Un logro que celebrar!","Une réussite à célébrer !"),
  milestone:tr8("Další milník!","Another milestone!","Ein weiterer Meilenstein!","Ещё один рубеж!","Ще один рубіж!","新しい節目だね！","¡Otro hito!","Une nouvelle étape !"),
};
const LABEL=tr8("Studijní společník","Learning companion","Lernbegleiter","Спутник в обучении","Навчальний супутник","学習パートナー","Compañero de aprendizaje","Compagnon d’apprentissage");
const MOTION_LABEL=tr8("Animace společníka","Companion animations","Begleiteranimationen","Анимации спутника","Анімації супутника","パートナーのアニメーション","Animaciones del compañero","Animations du compagnon");
function useCompanionMotion(){
  const [enabled,setEnabled]=useState(false);
  const [reduced,setReduced]=useState(false);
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
  function toggle(){
    const next=!enabled;
    setEnabled(next);
    try{localStorage.setItem(PREF_KEY,next?"on":"off");}catch{}
    window.dispatchEvent(new Event(PREF_EVENT));
  }
  return {enabled,reduced,toggle};
}

export function CompanionMotionControl({locale}:{locale:Locale}){
  const {enabled,reduced,toggle}=useCompanionMotion();
  return <button type="button" className="classic-companion-motion" disabled={reduced} aria-pressed={enabled&&!reduced} onClick={toggle}>
    {MOTION_LABEL[locale]}
  </button>;
}

export function CourseCompanion({cue=INITIAL_COMPANION,guestAvatar=DEFAULT_AVATAR,avatarOverride,welcome=false,settings=true,light=false,locale:localeOverride}:{cue?:CompanionCue;guestAvatar?:string;avatarOverride?:string|null;welcome?:boolean;settings?:boolean;light?:boolean;locale?:Locale}){
  const [account]=useAccount();
  const params=useParams<{locale?:string}>();
  const routeLocale=params?.locale??"";
  const locale=localeOverride??(isLocale(routeLocale)?routeLocale:"en");
  const equipped=account?.loggedIn&&(avatarOverride===undefined||avatarOverride===account.avatar)?account:null;
  const avatar=getAvatar(avatarOverride===undefined?(equipped?.avatar??guestAvatar):avatarOverride??guestAvatar);
  const name=avatar.names[locale]??avatar.names.en;
  const custom=equipped?.custom?.[avatar.id];
  const theme=cinematicTheme(avatar.id);
  const accent=custom?.colors.glow??cinematicAccent(avatar.id);
  const frame=equipped&&isFrameId(equipped.frame)?equipped.frame:null;
  const active=welcome?WELCOME:cue;
  const host=useRef<HTMLElement>(null);
  const [visible,setVisible]=useState(false);
  const {enabled,reduced,toggle}=useCompanionMotion();
  const [loaded,setLoaded]=useState(-1);
  const [done,setDone]=useState(-1);
  const lastSound=useRef(-1);
  useEffect(()=>{
    const el=host.current;if(!el)return;
    let inView=typeof IntersectionObserver==="undefined";
    const sync=()=>setVisible(inView&&!document.hidden);
    const observer=typeof IntersectionObserver!=="undefined"?new IntersectionObserver(([entry])=>{inView=Boolean(entry?.isIntersecting);sync();}):null;
    observer?.observe(el);sync();document.addEventListener("visibilitychange",sync);
    return()=>{observer?.disconnect();document.removeEventListener("visibilitychange",sync);};
  },[]);
  useEffect(()=>{
    // Preload only the learning companion's small reaction renderer, not its WebGL context.
    if(light||!settings||!enabled||reduced||!visible)return;
    const id=window.setTimeout(()=>{void import("./CompanionHands").catch(()=>{});},800);
    return ()=>window.clearTimeout(id);
  },[light,settings,enabled,reduced,visible]);
  const animated=enabled&&!reduced&&visible;
  const celebration=active.kind==="complete"||active.kind==="streak"||active.kind==="reward"||active.kind==="achievement"||active.kind==="milestone";
  const count=animated&&!light&&done!==active.sequence?clapsFor(active.kind):0;
  useEffect(()=>{if(!animated&&loaded===active.sequence)setDone(active.sequence);},[animated,loaded,active.sequence]);
  useEffect(()=>{
    if(!animated||active.sequence===0||lastSound.current===active.sequence||active.kind==="idle"||active.kind==="welcome")return;
    lastSound.current=active.sequence;
    if(active.kind==="reward"||active.kind==="achievement"||active.kind==="milestone")playCompanionReaction(avatar.id,active.kind);
    else if(!light&&(active.kind==="incorrect"||active.kind==="start"||active.kind==="hint"))playCompanionReaction(avatar.id,active.kind);
  },[animated,light,avatar.id,active.sequence,active.kind]);
  const sceneReady=loaded===active.sequence;
  const message=TEXT[active.kind][locale];
  return <aside ref={host} className="course-companion" data-motion={animated?"on":"off"} data-kind={active.kind} data-theme={theme} style={{"--companion-accent":accent} as CSSProperties} aria-label={LABEL[locale]}>
    <div className="course-companion-visual" aria-hidden="true">
      <span className="course-companion-ground"/>
      <div key={active.sequence} className="course-companion-avatar" data-reaction={count>0?"clap":active.kind} style={{opacity:count>0&&sceneReady?0:1}}>
        <NativeCharacterStill id={avatar.id} icon={equipped?.icon} custom={custom} frame={frame} size={64}/>
      </div>
      {animated&&active.kind!=="idle"&&<div key={"fx:"+active.sequence} className="course-companion-fx" data-effect={active.kind}><span className="course-companion-aura"/>{Array.from({length:celebration?12:5},(_,i)=><i key={i} style={{"--fx-x":Math.cos(i*2.399963)*(19+i%3*4)+"px","--fx-y":Math.sin(i*2.399963)*(20+i%3*4)-8+"px","--fx-delay":i*.045+"s"} as CSSProperties}/>)}</div>}
      {count>0&&<ClapScene key={active.sequence} avatarId={avatar.id} skin={custom?.colors.arms??custom?.colors.head??avatar.skin} accent={accent} count={count} onReady={()=>setLoaded(active.sequence)} onFinished={()=>{setLoaded(previous=>previous===active.sequence?-1:previous);setDone(active.sequence);}}/>}
    </div>
    <div className="course-companion-copy"><span className="course-companion-name">{name}</span><span className="course-companion-message">{message}{active.kind==="streak"?" ×"+active.streak:""}</span></div>
    {settings&&<button type="button" className="course-companion-toggle" disabled={reduced} aria-pressed={enabled&&!reduced} aria-label={MOTION_LABEL[locale]} title={MOTION_LABEL[locale]} onClick={toggle}><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" width="17" height="17">{animated?<path d="M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5Z"/>:<path d="M4 4l16 16M12 2l2.5 7.5L22 12l-4 1.3M12 22l-2.5-7.5L2 12l4-1.3"/>}</svg></button>}
  </aside>;
}
