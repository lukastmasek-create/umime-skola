// The phase boundaries align with the voxel morph's scan, rebuild, dissolve and shock wave.
export const CINEMATIC_PHASES=["anticipation","activation","deconstruction","reconstruction","reveal","recovery"] as const;
export type CinematicPhase=typeof CINEMATIC_PHASES[number];
export type CinematicTheme="metal"|"nature"|"space"|"water"|"ice"|"fire"|"magic";
export type CinematicEvent={phase:CinematicPhase|"idle";id:string;kind:string;accent:string;theme:CinematicTheme;duration:number;sequence:number;reverse:boolean};
const THRESHOLDS=[0,.085,.23,.49,.82,.94] as const;
export function cinematicPhaseAt(progress:number):CinematicPhase{
  const p=Number.isFinite(progress)?Math.min(1,Math.max(0,progress)):0;
  let phase=0;for(let i=1;i<THRESHOLDS.length;i++)if(p>=THRESHOLDS[i])phase=i;
  return CINEMATIC_PHASES[phase];
}
export function cinematicPhaseDuration(phase:CinematicPhase,totalSeconds:number){
  const i=CINEMATIC_PHASES.indexOf(phase);
  return Math.max(.05,((THRESHOLDS[i+1]??1)-THRESHOLDS[i])*totalSeconds);
}
const FAMILIES:Record<CinematicTheme,readonly string[]>={
  metal:["robot","ninja","founder","chemik","doctor","chef","firefighter","detective","inventor","archaeologist","dwarf","robot-dino","robopes","blacksmith","clockwork-explorer","arcane-automaton","neon-drone"],
  nature:["cat","fox","panda","ranger","fairy","explorer","elf","skritek","veverka","forest-spirit","amber-druid","forest-guardian","mushroom-mage"],
  space:["alien","owl","astronaut","pilot","cosmic","kosmonautka","star-wanderer","comet-rider","star-guardian","moon-spirit","comet-knight","dream-creature"],
  magic:["ghost","king","wizard","knight","princess","pumpkin","unicorn","vampire","mummy","princ","carodejnice","moon-witch","royal-guard"],
  water:["pirate","captain","sea-wolf","mermaid","diver","octopus","frog","sailor","piratka","zralok","coral-guardian","pearl-diver","coral-knight","abyssal-spirit","pearl-guardian"],
  ice:["winter","penguin","koala","llama","capybara","yeti","crystal-fox"],
  fire:["dragon","phoenix","dragon-mage","phoenix-warrior","dragon-sage"],
};
const LOOK:Record<CinematicTheme,string>={metal:"#8ce8ff",nature:"#b9eea3",space:"#c8bcff",water:"#8de8eb",ice:"#d0eeff",fire:"#ffc57f",magic:"#edc0ff"};
const FAMILY_MAP=new Map<string,CinematicTheme>();for(const [theme,ids] of Object.entries(FAMILIES))for(const id of ids)FAMILY_MAP.set(id,theme as CinematicTheme);
export function cinematicTheme(id:string):CinematicTheme{return FAMILY_MAP.get(id)??"magic";}
export function cinematicAccent(id:string,accent?:string):string{return accent&&/^#[a-f0-9]{6}$/i.test(accent)?accent:LOOK[cinematicTheme(id)];}
let sequence=0;
export function cinematicObserver(id:string,kind:string,duration:number,accent:string|undefined,send:(event:CinematicEvent)=>void){
  const base={id,kind,duration,accent:cinematicAccent(id,accent),theme:cinematicTheme(id),sequence:++sequence,reverse:kind==="base"};
  let last:CinematicEvent["phase"]|undefined;
  return (phase:CinematicEvent["phase"])=>{if(last===phase||last==="idle")return;last=phase;send({...base,phase});};
}
