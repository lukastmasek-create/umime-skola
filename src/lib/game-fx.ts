import { canvasFontFamily } from "./canvas-font";
import type {CinematicEvent} from "./character-cinematic";
// Zvuky her jsou syntetizované přes Web Audio, takže nepotřebují žádné soubory.
// AudioContext vzniká až při první interakci (prohlížeče ho předtím blokují).

export type Sfx =
  | "shoot"
  | "hit"
  | "correct"
  | "wrong"
  | "miss"
  | "damage"
  | "jump"
  | "stomp"
  | "land"
  | "tick"
  | "go"
  | "pickup"
  | "coin"
  | "boss"
  | "win"
  | "lose";

const MUTE_KEY = "game:muted";

let ctx: AudioContext | null = null;
let muted = false;
let mutedLoaded = false;

function loadMuted() {
  if (mutedLoaded) return;
  mutedLoaded = true;
  try {
    muted = localStorage.getItem(MUTE_KEY) === "1";
  } catch {
    muted = false;
  }
}

export function isMuted(): boolean {
  loadMuted();
  return muted;
}

export function setMuted(value: boolean) {
  loadMuted();
  muted = value;
  try {
    localStorage.setItem(MUTE_KEY, value ? "1" : "0");
  } catch {
    // ignore
  }
}

function audio(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const Ctor =
      window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    try {
      ctx = new Ctor();
    } catch {
      return null;
    }
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

// Zavolat z kliknutí/stisku klávesy, aby se zvuk odblokoval.
export function unlockAudio() {
  audio();
}

type Tone = {
  freq: number;
  to?: number;
  at?: number;
  dur: number;
  type?: OscillatorType;
  vol?: number;
};

function play(tones: Tone[]) {
  if (isMuted()) return;
  const ac = audio();
  if (!ac) return;
  const now = ac.currentTime;
  for (const tone of tones) {
    const start = now + (tone.at ?? 0);
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = tone.type ?? "square";
    osc.frequency.setValueAtTime(tone.freq, start);
    if (tone.to) osc.frequency.exponentialRampToValueAtTime(tone.to, start + tone.dur);
    const vol = (tone.vol ?? 0.12) * 0.8;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(vol, start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + tone.dur);
    osc.connect(gain).connect(ac.destination);
    osc.start(start);
    osc.stop(start + tone.dur + 0.02);
  }
}

function noise(dur: number, vol = 0.14, at = 0) {
  if (isMuted()) return;
  const ac = audio();
  if (!ac) return;
  const frames = Math.floor(ac.sampleRate * dur);
  const buffer = ac.createBuffer(1, frames, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < frames; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / frames);
  const src = ac.createBufferSource();
  const gain = ac.createGain();
  src.buffer = buffer;
  gain.gain.value = vol;
  src.connect(gain).connect(ac.destination);
  src.start(ac.currentTime + at);
}

const SOUNDS: Record<Sfx, () => void> = {
  shoot: () => play([{ freq: 880, to: 220, dur: 0.12, type: "square", vol: 0.07 }]),
  hit: () => {
    noise(0.18, 0.12);
    play([{ freq: 300, to: 80, dur: 0.18, type: "sawtooth", vol: 0.1 }]);
  },
  correct: () =>
    play([
      { freq: 523, dur: 0.1, type: "triangle", vol: 0.16 },
      { freq: 659, at: 0.09, dur: 0.1, type: "triangle", vol: 0.16 },
      { freq: 784, at: 0.18, dur: 0.1, type: "triangle", vol: 0.16 },
      { freq: 1047, at: 0.27, dur: 0.24, type: "triangle", vol: 0.16 },
    ]),
  wrong: () => {
    noise(0.12, 0.1);
    play([
      { freq: 220, to: 140, dur: 0.18, type: "sawtooth", vol: 0.14 },
      { freq: 160, to: 90, at: 0.14, dur: 0.24, type: "sawtooth", vol: 0.14 },
    ]);
  },
  miss: () => play([{ freq: 420, to: 70, dur: 0.5, type: "sawtooth", vol: 0.14 }]),
  damage: () => {
    noise(0.25, 0.16);
    play([{ freq: 200, to: 50, dur: 0.3, type: "square", vol: 0.12 }]);
  },
  jump: () => play([{ freq: 330, to: 760, dur: 0.16, type: "square", vol: 0.08 }]),
  stomp: () => {
    noise(0.08, 0.1);
    play([
      { freq: 200, to: 90, dur: 0.1, type: "square", vol: 0.14 },
      { freq: 660, at: 0.06, dur: 0.1, type: "square", vol: 0.1 },
    ]);
  },
  land: () => noise(0.05, 0.05),
  tick: () => play([{ freq: 660, dur: 0.07, type: "square", vol: 0.08 }]),
  go: () => play([{ freq: 990, dur: 0.22, type: "square", vol: 0.1 }]),
  coin: () =>
    play([
      { freq: 988, dur: 0.06, type: "square", vol: 0.07 },
      { freq: 1319, at: 0.06, dur: 0.18, type: "square", vol: 0.07 },
    ]),
  pickup: () =>
    play([
      { freq: 700, to: 1400, dur: 0.12, type: "triangle", vol: 0.14 },
      { freq: 1400, at: 0.1, dur: 0.14, type: "triangle", vol: 0.12 },
    ]),
  boss: () =>
    play([
      { freq: 110, dur: 0.25, type: "sawtooth", vol: 0.14 },
      { freq: 92, at: 0.28, dur: 0.25, type: "sawtooth", vol: 0.14 },
      { freq: 73, at: 0.56, dur: 0.45, type: "sawtooth", vol: 0.16 },
    ]),
  win: () =>
    play([
      { freq: 523, dur: 0.14, type: "triangle", vol: 0.16 },
      { freq: 659, at: 0.14, dur: 0.14, type: "triangle", vol: 0.16 },
      { freq: 784, at: 0.28, dur: 0.14, type: "triangle", vol: 0.16 },
      { freq: 1047, at: 0.42, dur: 0.14, type: "triangle", vol: 0.16 },
      { freq: 784, at: 0.58, dur: 0.12, type: "triangle", vol: 0.16 },
      { freq: 1047, at: 0.7, dur: 0.4, type: "triangle", vol: 0.18 },
    ]),
  lose: () =>
    play([
      { freq: 392, dur: 0.22, type: "triangle", vol: 0.15 },
      { freq: 330, at: 0.22, dur: 0.22, type: "triangle", vol: 0.15 },
      { freq: 262, at: 0.44, dur: 0.22, type: "triangle", vol: 0.15 },
      { freq: 196, at: 0.66, dur: 0.5, type: "triangle", vol: 0.16 },
    ]),
};

export function sfx(name: Sfx) {
  SOUNDS[name]();
}

// Soft procedural clap, synchronized with actual hand contact in the companion scene.
// A stable pitch and timbre per avatar keeps its identity without adding audio files.
let lastCompanionClap = 0;
export function playCompanionClap(avatarId: string) {
  if (typeof document === "undefined" || document.hidden || isMuted()) return;
  const now=performance.now();if(now-lastCompanionClap<100)return;lastCompanionClap=now;
  let hash=0;for(let i=0;i<avatarId.length;i++)hash=(Math.imul(hash,31)+avatarId.charCodeAt(i))>>>0;
  noise(.065,.035);
  const freq=460+hash%230;
  play([{freq,to:freq*.78,dur:.085,type:hash%3===0?"sine":"triangle",vol:.035}]);
}

// Vznášející se text (+15, ×2, názvy bonusů), který se vykreslí a rozplyne.
export type FloatText = { x: number; y: number; text: string; color: string; life: number };

export function stepFloatTexts(list: FloatText[], dt: number): FloatText[] {
  return list.filter((f) => {
    f.life -= dt;
    f.y -= 38 * dt;
    return f.life > 0;
  });
}

export function drawFloatTexts(ctx: CanvasRenderingContext2D, list: FloatText[]) {
  ctx.save();
  ctx.font = `800 20px ${canvasFontFamily()}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineWidth = 4;
  ctx.strokeStyle = "rgba(10,8,30,0.85)";
  for (const f of list) {
    ctx.globalAlpha = Math.min(1, f.life * 1.6);
    ctx.strokeText(f.text, f.x, f.y);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.restore();
}

// Voxelové částice: malá kostička se světlým vrškem a tmavším bokem, ať výbuchy sedí ke 3D modelům.
const SHADES = new Map<string, [string, string]>();

function shadeHex(hex: string, k: number): string {
  let h = hex.slice(1);
  if (h.length === 3) h = h.replace(/./g, (c) => c + c);
  const n = parseInt(h, 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k))));
  return `rgb(${f((n >> 16) & 255)},${f((n >> 8) & 255)},${f(n & 255)})`;
}

function shades(color: string): [string, string] {
  let s = SHADES.get(color);
  if (!s) {
    s = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(color) ? [shadeHex(color, 0.45), shadeHex(color, -0.38)] : [color, color];
    SHADES.set(color, s);
  }
  return s;
}

export function drawVoxelCube(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string) {
  const s = Math.max(1.5, size);
  const d = s * 0.42;
  const [light, dark] = shades(color);
  const l = x - s / 2;
  const t = y - s / 2 + d / 2;
  ctx.fillStyle = color;
  ctx.fillRect(l, t, s, s);
  ctx.fillStyle = light;
  ctx.beginPath();
  ctx.moveTo(l, t);
  ctx.lineTo(l + d, t - d);
  ctx.lineTo(l + s + d, t - d);
  ctx.lineTo(l + s, t);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = dark;
  ctx.beginPath();
  ctx.moveTo(l + s, t);
  ctx.lineTo(l + s + d, t - d);
  ctx.lineTo(l + s + d, t + s - d);
  ctx.lineTo(l + s, t + s);
  ctx.closePath();
  ctx.fill();
}

// Barevné konfety po správné odpovědi (paleta herních stránek).
export const CONFETTI_COLORS = ["#ffc933", "#7ee0b0", "#8fd0ff", "#ff8a6b", "#a98bff"];

// Material-specific, phase-aligned character motifs share the existing game mute preference.
// All frequencies are in Hz and durations in seconds. No ambient playback.
type CharacterSound="machine"|"nature"|"space"|"arcane"|"ocean"|"frost"|"fire";
const SOUND_FAMILIES:Record<CharacterSound,readonly string[]>={
  machine:["robot","ninja","founder","chemik","doctor","chef","firefighter","detective","inventor","archaeologist","dwarf","robot-dino","robopes","blacksmith","clockwork-explorer","arcane-automaton","neon-drone"],
  nature:["cat","fox","panda","ranger","fairy","explorer","elf","skritek","veverka","forest-spirit","amber-druid","forest-guardian","mushroom-mage"],
  space:["alien","owl","astronaut","pilot","cosmic","kosmonautka","star-wanderer","comet-rider","star-guardian","moon-spirit","comet-knight","dream-creature"],
  arcane:["ghost","king","wizard","knight","princess","pumpkin","unicorn","vampire","mummy","princ","carodejnice","moon-witch","royal-guard"],
  ocean:["pirate","captain","sea-wolf","mermaid","diver","octopus","frog","sailor","piratka","zralok","coral-guardian","pearl-diver","coral-knight","abyssal-spirit","pearl-guardian"],
  frost:["winter","penguin","koala","llama","capybara","yeti","crystal-fox"],
  fire:["dragon","phoenix","dragon-mage","phoenix-warrior","dragon-sage"],
};
const SOUND_BY_ID=new Map<string,CharacterSound>();
for(const [kind,ids] of Object.entries(SOUND_FAMILIES))for(const id of ids)SOUND_BY_ID.set(id,kind as CharacterSound);
let lastMorphSound=-Infinity;
/** Short filtered texture, with explicit envelope and bounded buffer allocation. */
function morphTexture(dur:number,volume:number,frequency:number,type:BiquadFilterType,at=0){
  if(isMuted())return;const ac=audio();if(!ac)return;
  const count=Math.max(1,Math.min(ac.sampleRate,Math.floor(ac.sampleRate*dur))),buf=ac.createBuffer(1,count,ac.sampleRate),data=buf.getChannelData(0);
  for(let i=0;i<count;i++)data[i]=(Math.random()*2-1)*Math.pow(1-i/count,1.5);
  const src=ac.createBufferSource(),filter=ac.createBiquadFilter(),gain=ac.createGain();
  const start=ac.currentTime+at;src.buffer=buf;filter.type=type;filter.frequency.value=frequency;filter.Q.value=type==="bandpass"?1.5:.7;
  gain.gain.setValueAtTime(Math.max(.0001,volume),start);gain.gain.exponentialRampToValueAtTime(.0001,start+dur);
  src.connect(filter).connect(gain).connect(ac.destination);src.start(start);src.onended=()=>{src.disconnect();filter.disconnect();gain.disconnect();};
}
export function playCompanionMorph(id:string,kind:string,phase:"start"|"reveal"){
  if(typeof document==="undefined"||document.hidden||isMuted())return;
  const now=performance.now();if(now-lastMorphSound<95)return;lastMorphSound=now;
  let hash=0;for(const c of id)hash=(Math.imul(hash,31)+c.charCodeAt(0))>>>0;
  const base=190+hash%115,school=SOUND_BY_ID.get(id)??"arcane",vehicle=kind==="car"||kind==="ship"||kind==="plane";
  if(phase==="start"){
    if(kind==="car")play([{freq:base*.45,to:base*.9,dur:.24,type:"sawtooth",vol:.031},{freq:base,to:base*1.5,at:.11,dur:.18,type:"triangle",vol:.027}]);
    else if(kind==="ship"){morphTexture(.26,.04,720,"lowpass");play([{freq:base*.6,to:base*1.5,dur:.25,type:"sine",vol:.035}]);}
    else if(kind==="plane"){morphTexture(.24,.045,1500,"bandpass");play([{freq:base*.7,to:base*2.7,dur:.31,type:"triangle",vol:.031}]);}
    if(vehicle){play([{freq:base*2,dur:.10,at:.17,type:"sine",vol:.022}]);return;}
    switch(school){
      case "machine":morphTexture(.11,.055,2000,"highpass");play([{freq:base*.8,to:base*1.5,dur:.16,type:"square",vol:.027},{freq:base*1.7,to:base*.85,at:.12,dur:.12,type:"triangle",vol:.035},{freq:base*3,dur:.055,at:.20,type:"sine",vol:.025}]);break;
      case "nature":morphTexture(.24,.046,1100,"bandpass");play([{freq:base*1.5,to:base*2,dur:.12,type:"sine",vol:.035},{freq:base*2.5,dur:.18,at:.11,type:"triangle",vol:.028}]);break;
      case "space":play([{freq:base*.65,to:base*1.6,dur:.29,type:"sine",vol:.042},{freq:base*3,to:base*4.5,at:.08,dur:.24,type:"sine",vol:.021}]);break;
      case "arcane":play([{freq:base,to:base*1.5,dur:.23,type:"triangle",vol:.039},{freq:base*2,to:base*2.7,dur:.25,at:.07,type:"sine",vol:.025},{freq:base*3.1,dur:.18,at:.13,type:"triangle",vol:.020}]);break;
      case "ocean":morphTexture(.23,.042,680,"lowpass");for(let i=0;i<3;i++)play([{freq:base*(1+i*.7),to:base*(1.9+i*.8),at:i*.075,dur:.09,type:"sine",vol:.032}]);break;
      case "frost":morphTexture(.18,.030,2800,"highpass");play([{freq:base*3,dur:.18,type:"sine",vol:.031},{freq:base*4.7,at:.045,dur:.26,type:"sine",vol:.025}]);break;
      case "fire":morphTexture(.3,.052,900,"bandpass");play([{freq:base*.6,to:base*2,dur:.24,type:"sawtooth",vol:.026},{freq:base*2.3,to:base*3.1,at:.14,dur:.15,type:"triangle",vol:.033}]);break;
    }
  }else{
    const intervals=school==="ocean"?[1,1.5,2.4]:school==="frost"?[2,3.01,4.7]:school==="machine"?[1,2,2.5]:school==="fire"?[1,1.25,2]:school==="space"?[1,1.618,2.618]:school==="nature"?[1,1.33,1.78]:[1,1.5,2.25];
    play(intervals.map((ratio,i)=>({freq:base*1.5*ratio,at:i*.066,dur:.12+i*.045,type:school==="machine"&&i===0?"triangle":"sine",vol:i===2?.025:.038})));
    if(school==="machine"||school==="fire")morphTexture(.075,.026,school==="machine"?1800:780,"bandpass");
  }
}

/** Short phase cues follow actual morph frames, including slow frames and interruption. */
export function playCinematicPhase(event:CinematicEvent){
  if(typeof document==="undefined"||document.hidden||isMuted()||event.phase==="idle"||event.phase==="recovery")return;
  const {id,kind,phase,theme,reverse}=event;
  if(phase==="activation"){playCompanionMorph(id,kind,"start");return;}
  if(phase==="reveal"){playCompanionMorph(id,kind,"reveal");return;}
  let hash=0;for(const c of id)hash=(Math.imul(hash,31)+c.charCodeAt(0))>>>0;
  const f=170+hash%130;
  if(phase==="anticipation"){
    play([{freq:f*.7,to:f*(reverse?.48:1.04),dur:.13,type:"sine",vol:.018}]);return;
  }
  if(phase==="deconstruction"){
    morphTexture(.10,.024,theme==="metal"?2500:theme==="water"?520:theme==="ice"?3200:1120,theme==="metal"||theme==="ice"?"highpass":"bandpass");
    play([{freq:f*1.6,to:f*.8,dur:.13,type:theme==="metal"?"triangle":"sine",vol:.015}]);return;
  }
  if(phase==="reconstruction"){
    const ratios=kind==="car"?[1,1.3,1.7]:kind==="plane"?[1,1.5,2.1]:kind==="ship"?[.7,1,1.4]:theme==="space"?[1,1.618,2.618]:[1,1.25,1.5];
    play(ratios.map((ratio,i)=>({freq:f*ratio,at:i*.043,dur:.085,type:theme==="metal"?"triangle":"sine",vol:.018})));
  }
}

/** Gentle non-scoring cues; correct answers keep the actual contact-synchronized clap. */
export function playCompanionReaction(id:string,kind:"incorrect"|"start"|"hint"|"reward"|"achievement"|"milestone"){
  if(typeof document==="undefined"||document.hidden||isMuted())return;
  let hash=0;for(const c of id)hash=(Math.imul(hash,31)+c.charCodeAt(0))>>>0;
  const root=280+hash%130;
  if(kind==="incorrect")play([{freq:root,dur:.13,type:"sine",vol:.018},{freq:root*1.25,at:.11,dur:.18,type:"sine",vol:.016}]);
  else if(kind==="hint")play([{freq:root*1.5,dur:.12,type:"triangle",vol:.017},{freq:root*2,at:.10,dur:.13,type:"sine",vol:.015}]);
  else if(kind==="reward"||kind==="achievement"||kind==="milestone"){
    const intervals=kind==="achievement"?[1,1.25,1.5,2]:kind==="milestone"?[1,1.5,2]:[1,1.5];
    play(intervals.map((ratio,i)=>({freq:root*ratio,dur:.14+i*.035,at:i*.085,type:i===0?"triangle":"sine",vol:.021})));
  }
  else play([{freq:root,dur:.12,type:"triangle",vol:.018},{freq:root*1.5,at:.10,dur:.15,type:"sine",vol:.018}]);
}
