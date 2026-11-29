"use client";

import { Children, cloneElement, isValidElement, useEffect, useMemo, useRef, useState, type ReactElement, type ReactNode } from "react";
import { Pause, Play, RotateCcw, Square, Volume2, Maximize2, Check, Search, BookOpen, Highlighter, ChevronLeft, ChevronRight, ArrowUpRight } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { FeatureState } from "@/lib/feature-studio/types";
import { PixelStage, ProgressMeter, StudioButton, StudioCallout, StudioEmpty, StudioPanel, StudioTag } from "../StudioUI";
import styles from "../FeatureStudio.module.css";

type FocusTask = { id: string; title: string; done: boolean };
type FocusRecord = { id: string; date: string; objective: string; seconds: number; completedTasks: number; totalTasks: number; environment: string };
type ActiveSession = { id: string; phase: "study" | "break"; deadline: number | null; paused: boolean; remainingMs: number; startedAt: number; objective: string; environment?: string };
const ENVIRONMENTS = [
  { id: "rainy-library", title: "Deštivá knihovna", scene: "library", hint: "Kapky na okně a světlo čtecí lampy." },
  { id: "forest-camp", title: "Tábor v lese", scene: "forest", hint: "Večer u ohně s klidným lesem." },
  { id: "cozy-bedroom", title: "Útulný pokoj", scene: "paper", hint: "Tlumené světlo pracovního stolu." },
  { id: "mountain-cabin", title: "Horská chata", scene: "forest", hint: "Studené hory a teplé světlo uvnitř." },
  { id: "night-academy", title: "Noční akademie", scene: "archive", hint: "Tichá chodba s rozsvícenými okny." },
  { id: "observatory", title: "Hvězdárna", scene: "night", hint: "Noční obloha bez blikajících efektů." },
] as const;

export function FocusMode({ state, update, status }: { state: FeatureState; update: (next: FeatureState | ((current: FeatureState) => FeatureState)) => void; status: string }) {
  const [now,setNow] = useState(0);
  const [taskDraft,setTaskDraft] = useState("");
  const [audioOn,setAudioOn] = useState(false);
  const [audioError,setAudioError] = useState("");
  const audioRef = useRef<{context: AudioContext; source: AudioBufferSourceNode; gain: GainNode} | null>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const [sceneVisible,setSceneVisible] = useState(true);
  const studyMinutes = Number(state.studyMinutes)||25;
  const breakMinutes = Number(state.breakMinutes)||5;
  const longBreakMinutes = Number(state.longBreakMinutes)||15;
  const completedBlocks = Math.max(0,Math.floor(Number(state.completedFocusBlocks)||0));
  const tasks = useMemo(() => Array.isArray(state.tasks) ? (state.tasks as FocusTask[]) : [], [state.tasks]);
  const history = Array.isArray(state.history) ? (state.history as FocusRecord[]).slice(-30).reverse() : [];
  const active = state.activeSession && typeof state.activeSession === "object" ? state.activeSession as ActiveSession : null;
  const isPaused = !!active?.paused;
  const seconds = active ? Math.max(0,Math.ceil(((active.paused?active.remainingMs:(active.deadline??now)-now))/1000)) : 0;
  const environment = ENVIRONMENTS.find((item)=>item.id===state.environment)??ENVIRONMENTS[0];
  const effects = state.effects !== false;

  useEffect(()=>{const refresh=()=>setNow(Date.now());refresh();const timer=window.setInterval(refresh,1000);document.addEventListener("visibilitychange",refresh);window.addEventListener("focus",refresh);return()=>{window.clearInterval(timer);document.removeEventListener("visibilitychange",refresh);window.removeEventListener("focus",refresh);};},[]);
  useEffect(()=>{
    if(!active||active.paused||!active.deadline||now<active.deadline)return;
    if(active.phase==="study"){
      const duration=Math.max(60,Math.min(90,studyMinutes)*60);
      const nextCompleted=completedBlocks+1;
      const useLongBreak=nextCompleted%4===0;
      const restMinutes=useLongBreak?longBreakMinutes:breakMinutes;
      const record:FocusRecord={id:`focus-${active.id}`,date:new Date(active.deadline).toISOString(),objective:active.objective,seconds:duration,completedTasks:tasks.filter((task)=>task.done).length,totalTasks:tasks.length,environment:active.environment??environment.id};
      update((current)=>({ ...current,completedFocusBlocks:nextCompleted,history:[...(Array.isArray(current.history)?current.history as FocusRecord[]:[]),record].slice(-100),activeSession:{id:`break-${Date.now()}`,phase:"break",deadline:Date.now()+Math.max(1,restMinutes)*60_000,paused:false,remainingMs:Math.max(1,restMinutes)*60_000,startedAt:Date.now(),objective:useLongBreak?"Delší přestávka":"Krátká přestávka",environment:active.environment??environment.id} }));
    }else update((current)=>({ ...current,activeSession:null }));
  },[active,breakMinutes,completedBlocks,environment.id,longBreakMinutes,now,studyMinutes,tasks,update]);
  useEffect(()=>{
    const node=sceneRef.current;if(!node)return;
    const observer=new IntersectionObserver(([entry])=>setSceneVisible(entry.isIntersecting),{threshold:.05});observer.observe(node);return()=>observer.disconnect();
  },[]);
  useEffect(()=>()=>{const audio=audioRef.current;if(audio){try{audio.source.stop();}catch{}void audio.context.close();audioRef.current=null;}},[]);
  useEffect(()=>{if(audioRef.current)audioRef.current.gain.gain.setTargetAtTime(Math.max(0,Math.min(.2,Number(state.volume)||0)),audioRef.current.context.currentTime,.08);},[state.volume]);

  function startStudy(){const startedAt=Date.now();const duration=Math.max(1,Math.min(90,studyMinutes))*60_000;update((current)=>({...current,activeSession:{id:`study-${startedAt}`,phase:"study",deadline:startedAt+duration,paused:false,remainingMs:duration,startedAt,objective:String(current.objective??"").slice(0,120),environment:String(current.environment??environment.id)}}));}
  function pauseResume(){if(!active)return;if(active.paused){const deadline=Date.now()+active.remainingMs;update((current)=>({...current,activeSession:{...(current.activeSession as ActiveSession),paused:false,deadline}}));}else{const remainingMs=Math.max(0,(active.deadline??Date.now())-Date.now());update((current)=>({...current,activeSession:{...(current.activeSession as ActiveSession),paused:true,deadline:null,remainingMs}}));}}
  function stopSession(){update((current)=>({...current,activeSession:null}));}
  function addTask(){const title=taskDraft.trim().slice(0,100);if(!title)return;update((current)=>({...current,tasks:[...(Array.isArray(current.tasks)?current.tasks as FocusTask[]:[]),{id:`task-${Date.now()}`,title,done:false}].slice(-50)}));setTaskDraft("");}
  async function enableAudio(){
    setAudioError("");
    try{
      const context=new AudioContext();const buffer=context.createBuffer(1,context.sampleRate*2,context.sampleRate);const channel=buffer.getChannelData(0);let last=0;for(let i=0;i<channel.length;i++){const white=Math.random()*2-1;last=(last+(.018*white))/.99;channel[i]=last*.08;}
      const source=context.createBufferSource();source.buffer=buffer;source.loop=true;const filter=context.createBiquadFilter();filter.type="lowpass";filter.frequency.value=850;const gain=context.createGain();gain.gain.value=Math.max(0,Math.min(.2,Number(state.volume)||0));source.connect(filter).connect(gain).connect(context.destination);source.start();audioRef.current={context,source,gain};setAudioOn(true);
    }catch{setAudioError("Prohlížeč ambientní zvuk nepodporuje.");}
  }
  async function disableAudio(){const audio=audioRef.current;if(audio){try{audio.source.stop();}catch{}await audio.context.close();audioRef.current=null;}setAudioOn(false);}
  function fullscreen(){const target=sceneRef.current;if(!target)return;if(!document.fullscreenElement)void target.requestFullscreen?.();else void document.exitFullscreen?.();}
  const minToClock=(total:number)=>`${Math.floor(total/60).toString().padStart(2,"0")}:${(total%60).toString().padStart(2,"0")}`;

  return <div className={styles.pageGrid}>
    <StudioPanel><div className={styles.panelHeader}><div><h2>Vyber si klidné místo</h2><p>Scény jsou jen vizuální kulisa; vypni efekty, kdykoliv ti nevyhovují.</p></div><div className={styles.controlRow}><StudioTag tone="blue">6 prostředí</StudioTag><StudioTag tone={status==="saved"?"green":status==="saving"?"amber":"muted"}>{status==="saved"?"Uloženo":status==="saving"?"Ukládám…":"Lokální stav"}</StudioTag></div></div><div className={styles.sceneStrip}>{ENVIRONMENTS.map((item)=><button key={item.id} className={`${styles.sceneChoice} ${item.id===environment.id?styles.sceneChoiceActive:""}`} onClick={()=>update((current)=>({...current,environment:item.id}))}><strong>{item.title}</strong><small>{item.hint}</small></button>)}</div></StudioPanel>
    <div className={styles.focusLayout}>
      <StudioPanel className={styles.focusMainPanel}>
        <div ref={sceneRef} className={`${styles.focusScene} ${effects&&sceneVisible?styles.focusEffectsOn:""}`}>
          <PixelStage scene={environment.scene} label={environment.title}><div className={styles.focusOverlay}><span className={styles.focusOrb} aria-hidden>{environment.id==="observatory"?"✦":environment.id==="forest-camp"?"♨":"◌"}</span><div className={styles.timerPhase}>{active?.phase==="break"?"Přestávka":isPaused?"Pozastaveno":active?"Čas na soustředění":"Připraveno"}</div><div className={styles.timerDisplay} aria-live="off">{active?minToClock(seconds):`${studyMinutes.toString().padStart(2,"0")}:00`}</div><p className={styles.focusObjective}>{active?.objective||String(state.objective??"")||"Každý může začít malým krokem."}</p><div className={styles.timerButtonRow}>{!active?<StudioButton variant="primary" onClick={startStudy}><Play size={16} aria-hidden /> Začít blok {studyMinutes} min</StudioButton>:<><StudioButton variant="primary" onClick={pauseResume}>{isPaused?<Play size={15} aria-hidden />:<Pause size={15} aria-hidden />}{isPaused?"Pokračovat":"Pozastavit"}</StudioButton><StudioButton variant="secondary" onClick={stopSession}><Square size={14} aria-hidden /> Ukončit bez penalizace</StudioButton></>}<StudioButton variant="quiet" onClick={fullscreen} title="Celá obrazovka"><Maximize2 size={15} aria-hidden /> Celá obrazovka</StudioButton></div><div className={styles.focusControls}><label><input type="checkbox" checked={effects} onChange={(event)=>update((current)=>({...current,effects:event.target.checked}))}/> Vizuální efekty</label><label><input type="checkbox" checked={audioOn} onChange={(event)=>event.target.checked?void enableAudio():void disableAudio()}/> <Volume2 size={13} aria-hidden /> Ambientní šum (volitelně)</label><label>Hlasitost <input type="range" min="0" max="0.2" step="0.01" value={Number(state.volume)||0} onChange={(event)=>update((current)=>({...current,volume:Number(event.target.value)}))}/></label></div>{audioError&&<span role="status" className={styles.smallText}>{audioError}</span>}</div></PixelStage>
        </div>
        <div className={styles.focusSettings}><label className={styles.field}>Studium · {studyMinutes} min<input type="range" min={5} max={90} step={5} value={studyMinutes} disabled={!!active} onChange={(event)=>update((current)=>({...current,studyMinutes:Number(event.target.value)}))}/></label><label className={styles.field}>Krátká přestávka · {breakMinutes} min<input type="range" min={1} max={30} step={1} value={breakMinutes} onChange={(event)=>update((current)=>({...current,breakMinutes:Number(event.target.value)}))}/></label><label className={styles.field}>Dlouhá přestávka · {longBreakMinutes} min<input type="range" min={5} max={60} step={5} value={longBreakMinutes} onChange={(event)=>update((current)=>({...current,longBreakMinutes:Number(event.target.value)}))}/></label><label className={styles.field}>Cíl bloku<input className={styles.input} maxLength={120} value={String(state.objective??"")} onChange={(event)=>update((current)=>({...current,objective:event.target.value.slice(0,120)}))} placeholder="Např. procvičit zlomky"/></label></div>
      </StudioPanel>
      <aside className={styles.focusAside}>
        <StudioPanel><div className={styles.panelHeader}><div><h3>Moje drobné úkoly</h3><p>Nedokončené úkoly můžeš kdykoli odložit.</p></div><StudioTag tone="green">{tasks.filter((task)=>task.done).length}/{tasks.length}</StudioTag></div><div className={styles.focusTasks}>{tasks.map((task)=><label key={task.id} className={styles.checklistItem}><input type="checkbox" checked={task.done} onChange={(event)=>update((current)=>({...current,tasks:(Array.isArray(current.tasks)?current.tasks as FocusTask[]:[]).map((item)=>item.id===task.id?{...item,done:event.target.checked}:item)}))}/><span className={task.done?styles.checklistDone:""}>{task.title}</span><button type="button" onClick={()=>update((current)=>({...current,tasks:(Array.isArray(current.tasks)?current.tasks as FocusTask[]:[]).filter((item)=>item.id!==task.id)}))} aria-label={`Odebrat ${task.title}`}>×</button></label>)}</div><div className={styles.inlineAdd}><input className={styles.input} value={taskDraft} onChange={(event)=>setTaskDraft(event.target.value)} placeholder="Přidat úkol" maxLength={100} onKeyDown={(event)=>{if(event.key==="Enter"){event.preventDefault();addTask();}}}/><StudioButton variant="quiet" onClick={addTask} aria-label="Přidat úkol"><Check size={15}/></StudioButton></div></StudioPanel>
        <StudioPanel><div className={styles.panelHeader}><div><h3>Historie soustředění</h3><p>Dokončené časovače, ne hodnocení ani žebříček.</p></div><RotateCcw size={16} aria-hidden /></div>{history.length?<ul className={styles.focusHistory}>{history.map((record)=><li key={record.id}><span><strong>{new Date(record.date).toLocaleDateString("cs-CZ")}</strong><small>{record.objective||"Studijní blok"} · {record.environment}</small></span><b>{Math.round(record.seconds/60)} min</b></li>)}</ul>:<StudioEmpty title="Zatím bez dokončených bloků">Přerušení časovače se nezapočítává jako chyba a nic neodečítá.</StudioEmpty>}</StudioPanel>
        <StudioCallout tone="info">Časovač počítá z absolutního času, takže zůstává přesný i po návratu do neaktivní karty. Zvuk se spustí až po tvém kliknutí.</StudioCallout>
      </aside>
    </div>
  </div>;
}

function markText(children: ReactNode, terms: string[]): ReactNode {
  const unique=terms.filter((term)=>term.length>0).sort((a,b)=>b.length-a.length);
  return Children.map(children,(child)=>{
    if(typeof child==="string"&&unique.length){const lower=child.toLocaleLowerCase("cs-CZ");let cursor=0;const nodes:ReactNode[]=[];while(cursor<child.length){let found=-1,term="";for(const candidate of unique){const index=lower.indexOf(candidate.toLocaleLowerCase("cs-CZ"),cursor);if(index>=0&&(found<0||index<found)){found=index;term=candidate;}}if(found<0){nodes.push(child.slice(cursor));break;}if(found>cursor)nodes.push(child.slice(cursor,found));nodes.push(<mark key={`${found}-${term}`} className={styles.savedHighlight}>{child.slice(found,found+term.length)}</mark>);cursor=found+term.length;}return nodes;}
    if(isValidElement(child)){const element=child as ReactElement<{children?:ReactNode}>;return cloneElement(element,undefined,markText(element.props.children,unique));}
    return child;
  });
}

type MaterialResult = { id: string; title: string; content: string; course: string; subject: string | null; url: string };
type Highlight = { id: string; contentId: string; quote: string; color: string };

export function AccessibleReadingMode({ state, update, locale }: { state: FeatureState; update: (next: FeatureState | ((current: FeatureState) => FeatureState)) => void; locale: string }) {
  const [query,setQuery]=useState("");
  const [results,setResults]=useState<MaterialResult[]>([]);
  const [selected,setSelected]=useState<MaterialResult|null>(null);
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState("");
  const [selectedQuote,setSelectedQuote]=useState("");
  const [progress,setProgress]=useState(0);
  const [speechActive,setSpeechActive]=useState(false);
  const readerRef=useRef<HTMLElement>(null);
  const highlights=useMemo(()=>Array.isArray(state.highlights)?state.highlights as Highlight[]:[],[state.highlights]);
  const theme=String(state.theme??"paper");
  const fontSize=Math.max(14,Math.min(32,Number(state.fontSize)||19));
  const lineHeight=Math.max(1.2,Math.min(2.2,Number(state.lineHeight)||1.75));
  const width=Math.max(480,Math.min(1000,Number(state.width)||720));
  const terms=[...highlights.filter((item)=>item.contentId===selected?.id).map((item)=>item.quote),query.trim()].filter(Boolean);

  async function search(){if(query.trim().length<2){setError("Zadej alespoň dva znaky.");return;}setLoading(true);setError("");try{const response=await fetch(`/api/learning-studio/content?type=materials&q=${encodeURIComponent(query.trim())}`,{cache:"no-store"});const data=await response.json() as {results?:MaterialResult[]};if(!response.ok)throw new Error();setResults(data.results??[]);}catch{setError("Materiály se nepodařilo načíst.");}finally{setLoading(false);}}
  function saveHighlight(){const quote=selectedQuote.replace(/\s+/g," ").trim().slice(0,280);if(!selected||quote.length<3)return;const next:Highlight={id:`h-${Date.now()}`,contentId:selected.id,quote,color:"amber"};update((current)=>({...current,highlights:[...(Array.isArray(current.highlights)?current.highlights as Highlight[]:[]),next].slice(-200)}));setSelectedQuote("");}
  function captureSelection(){const quote=window.getSelection()?.toString()??"";if(quote.trim())setSelectedQuote(quote.trim().slice(0,280));}
  function speak(){if(!selected||!("speechSynthesis" in window)){setError("Čtení nahlas není v tomto prohlížeči dostupné.");return;}window.speechSynthesis.cancel();const text=selected.content.replace(/[#*_`>|\[\]()]/g," ").slice(0,12000);const utterance=new SpeechSynthesisUtterance(text);utterance.lang=locale==="cs"?"cs-CZ":locale;utterance.rate=Number(state.speed)||1;utterance.onstart=()=>setSpeechActive(true);utterance.onend=()=>setSpeechActive(false);utterance.onerror=()=>setSpeechActive(false);window.speechSynthesis.speak(utterance);}
  function stopSpeech(){window.speechSynthesis?.cancel();setSpeechActive(false);}
  useEffect(()=>()=>window.speechSynthesis?.cancel(),[]);
  const shownHighlightCount=useMemo(()=>highlights.filter((item)=>item.contentId===selected?.id).length,[highlights,selected]);

  return <div className={styles.pageGrid}>
    <StudioPanel><div className={styles.panelHeader}><div><h2>Vyhledej publikovaný materiál</h2><p>Čtečka zachovává běžné nadpisy, seznamy, tabulky a matematický zápis. Vizuální volby nejsou zdravotním doporučením.</p></div><StudioTag tone="blue">Přístupný textový režim</StudioTag></div><div className={styles.readingSearch}><label className={styles.searchBar}><Search size={16} aria-hidden/><input className={styles.input} value={query} onChange={(event)=>setQuery(event.target.value)} placeholder="Hledat v kurzech a materiálech" onKeyDown={(event)=>{if(event.key==="Enter"){event.preventDefault();void search();}}}/></label><StudioButton variant="primary" disabled={loading} onClick={()=>void search()}>{loading?"Hledám…":"Hledat materiály"}</StudioButton></div>{error&&<p role="status" className={styles.smallText}>{error}</p>}<div className={styles.readingResults}>{results.map((item)=><button key={item.id} onClick={()=>{setSelected(item);setProgress(0);setSelectedQuote("");}} className={`${styles.readingResult} ${item.id===selected?.id?styles.readingResultActive:""}`}><strong>{item.title}</strong><small>{item.course} · {item.subject??"Předmět neuveden"}</small></button>)}</div></StudioPanel>
    {!selected?<StudioEmpty title="Vyber materiál ke čtení">Použij hledání výše. Výsledky pocházejí z publikovaných lekcí v systému.</StudioEmpty>:<div className={styles.readingLayout}>
      <aside className={styles.readingSettings}><StudioPanel><div className={styles.panelHeader}><div><h3>Nastavení zobrazení</h3><p>Uprav podle svých preferencí.</p></div></div><label className={styles.field}>Velikost písma · {fontSize}px<input type="range" min="14" max="32" step="1" value={fontSize} onChange={(event)=>update((current)=>({...current,fontSize:Number(event.target.value)}))}/></label><label className={styles.field}>Řádkování · {lineHeight.toFixed(2)}<input type="range" min="1.2" max="2.2" step="0.05" value={lineHeight} onChange={(event)=>update((current)=>({...current,lineHeight:Number(event.target.value)}))}/></label><label className={styles.field}>Šířka řádku · {width}px<input type="range" min="480" max="1000" step="20" value={width} onChange={(event)=>update((current)=>({...current,width:Number(event.target.value)}))}/></label><div className={styles.pillGroup} aria-label="Barevný motiv">{[{id:"paper",title:"Světlý"},{id:"dark",title:"Tmavý"},{id:"contrast",title:"Vysoký kontrast"}].map((item)=><button key={item.id} className={`${styles.pillButton} ${theme===item.id?styles.pillActive:""}`} onClick={()=>update((current)=>({...current,theme:item.id}))}>{item.title}</button>)}</div><label className={styles.field}>Rychlost čtení · {Number(state.speed)||1}×<input type="range" min="0.7" max="1.5" step="0.1" value={Number(state.speed)||1} onChange={(event)=>update((current)=>({...current,speed:Number(event.target.value)}))}/></label><div className={styles.controlRow}><StudioButton variant="secondary" onClick={speechActive?stopSpeech:speak}><BookOpen size={14} aria-hidden />{speechActive?"Zastavit předčítání":"Předčítat text"}</StudioButton></div><div className={styles.controlRow}><StudioButton variant="quiet" onClick={captureSelection}><Highlighter size={14} aria-hidden /> Označit vybraný text</StudioButton></div>{selectedQuote&&<div className={styles.quoteSave}><blockquote>{selectedQuote}</blockquote><StudioButton variant="primary" onClick={saveHighlight}>Uložit zvýraznění</StudioButton></div>}{shownHighlightCount>0&&<div className={styles.savedQuotes}><strong>Uložená zvýraznění</strong>{highlights.filter((item)=>item.contentId===selected.id).map((item)=><div key={item.id}><q>{item.quote}</q><button onClick={()=>update((current)=>({...current,highlights:(Array.isArray(current.highlights)?current.highlights as Highlight[]:[]).filter((entry)=>entry.id!==item.id)}))} aria-label="Odebrat zvýraznění">×</button></div>)}</div>}</StudioPanel><StudioPanel><div className={styles.panelHeader}><div><h3>Průběh čtení</h3><p>{progress}% · odhad podle posunu stránky</p></div></div><ProgressMeter value={progress} label="Přečtená část" tone="blue"/><a href={selected.url} className={styles.bookmarkOpen} target="_blank" rel="noreferrer">Otevřít původní materiál <ArrowUpRight size={14}/></a></StudioPanel></aside>
      <StudioPanel className={styles.readingContentPanel}>
        <div className={styles.readerTop}><div><StudioTag tone="amber">{selected.course}</StudioTag><h2>{selected.title}</h2></div><div className={styles.readerPages}><button className={styles.smallIconButton} aria-label="Předchozí výsledek" onClick={()=>{const index=results.findIndex((item)=>item.id===selected.id);if(index>0)setSelected(results[index-1]);}} disabled={results.findIndex((item)=>item.id===selected.id)<=0}><ChevronLeft size={15}/></button><button className={styles.smallIconButton} aria-label="Další výsledek" onClick={()=>{const index=results.findIndex((item)=>item.id===selected.id);if(index<results.length-1)setSelected(results[index+1]);}} disabled={results.findIndex((item)=>item.id===selected.id)>=results.length-1}><ChevronRight size={15}/></button></div></div>
        <article ref={readerRef} onMouseUp={captureSelection} onTouchEnd={captureSelection} onScroll={(event)=>{const target=event.currentTarget;setProgress(Math.round((target.scrollTop/(target.scrollHeight-target.clientHeight||1))*100));}} className={`${styles.readingPaper} ${theme==="dark"?styles.readingDark:theme==="contrast"?styles.readingContrast:""}`} style={{maxWidth:width,fontSize,lineHeight,maxHeight:"72vh",overflowY:"auto"}} tabIndex={0} aria-label={`Čtecí obsah: ${selected.title}`}>
          <ReactMarkdown remarkPlugins={[remarkGfm]} components={{p:({children})=><p>{markText(children,terms)}</p>,li:({children})=><li>{markText(children,terms)}</li>,h1:({children})=><h1>{markText(children,terms)}</h1>,h2:({children})=><h2>{markText(children,terms)}</h2>,h3:({children})=><h3>{markText(children,terms)}</h3>,td:({children})=><td>{markText(children,terms)}</td>}}>{selected.content}</ReactMarkdown>
        </article>
        <div className={styles.readerKeyboardHint}><span>Klávesnice: Tab pro ovládání · Page Down / Page Up pro posun</span><span>{shownHighlightCount} uložených zvýraznění</span></div>
      </StudioPanel>
    </div>}
  </div>;
}
