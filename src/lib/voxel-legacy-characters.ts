import type {AvatarForm,FigureTraits,Grid,Paint,Vec3,FormKind,FormMotion} from "./voxel-forms";
import {getAvatar} from "./avatars";
import type {AvatarCustom,AccessoryId} from "./avatar-custom";
import type {VoxelMorphStyle} from "./avatar-transition";

type Shape="machine"|"beast"|"spirit"|"bird"|"humanoid"|"aquatic";
type School="clockwork"|"grove"|"astral"|"royal"|"reef"|"frost";
type Identity=readonly [Shape,string,School,string];
export type LegacyEvolution={id:string;path:"guardian"|"artifact";tier:1|2};
const REGISTRY={
  "robot": ["machine","circuit","clockwork","Circuit Warden"],
  "cat": ["beast","whisker","grove","Sunwhisker"],
  "alien": ["spirit","antennae","astral","Nebula Voyager"],
  "ghost": ["spirit","lantern","astral","Lantern Wraith"],
  "fox": ["beast","brush","grove","Emberbrush"],
  "owl": ["bird","feather","astral","Starlit Owl"],
  "panda": ["beast","bamboo","grove","Bamboo Sentinel"],
  "dragon": ["beast","horns","royal","Emerald Drake"],
  "ninja": ["humanoid","scarf","clockwork","Shadow Courier"],
  "king": ["humanoid","crown","royal","Solar Monarch"],
  "founder": ["humanoid","star","clockwork","Founder of Stars"],
  "chemik": ["humanoid","flask","clockwork","Alchemical Sage"],
  "winter": ["beast","snow","frost","Winter Sentinel"],
  "astronaut": ["machine","helmet","astral","Orbital Explorer"],
  "pirate": ["humanoid","anchor","reef","Corsair Captain"],
  "captain": ["humanoid","compass","reef","Ocean Admiral"],
  "sea-wolf": ["humanoid","waves","reef","Storm Navigator"],
  "mermaid": ["aquatic","pearl","reef","Pearl Siren"],
  "wizard": ["humanoid","staff","royal","Arcane Magister"],
  "fairy": ["bird","petal","grove","Blossom Fae"],
  "ranger": ["humanoid","leaf","grove","Woodland Pathfinder"],
  "knight": ["machine","shield","royal","Silver Paladin"],
  "princess": ["humanoid","tiara","royal","Rose Sovereign"],
  "diver": ["machine","hose","reef","Deepwater Diver"],
  "octopus": ["aquatic","tentacles","reef","Inkweaver"],
  "pumpkin": ["spirit","vine","royal","Harvest Lantern"],
  "frog": ["beast","lily","reef","Lily Guardian"],
  "penguin": ["bird","ice","frost","Glacier Penguin"],
  "unicorn": ["beast","unicorn","royal","Aurora Unicorn"],
  "koala": ["beast","eucalyptus","frost","Eucalyptus Guardian"],
  "llama": ["beast","blanket","frost","Highland Llama"],
  "capybara": ["beast","reed","frost","River Capybara"],
  "yeti": ["beast","icicles","frost","Frost Yeti"],
  "doctor": ["humanoid","cross","clockwork","Healing Architect"],
  "chef": ["humanoid","toque","clockwork","Kitchen Alchemist"],
  "firefighter": ["humanoid","flame","clockwork","Rescue Guardian"],
  "detective": ["humanoid","lens","clockwork","Mystery Investigator"],
  "pilot": ["humanoid","propeller","astral","Sky Captain"],
  "inventor": ["machine","gear","clockwork","Master Inventor"],
  "archaeologist": ["humanoid","relic","clockwork","Relic Seeker"],
  "sailor": ["humanoid","sail","reef","Tide Sailor"],
  "explorer": ["humanoid","map","grove","Trailblazer"],
  "elf": ["humanoid","bow","grove","Sylvan Archer"],
  "dwarf": ["humanoid","hammer","clockwork","Mountain Artisan"],
  "vampire": ["humanoid","bat","royal","Twilight Vampire"],
  "mummy": ["spirit","bandages","royal","Ancient Keeper"],
  "robot-dino": ["machine","spines","clockwork","Jurassic Automaton"],
  "phoenix": ["bird","fire","royal","Sunfire Phoenix"],
  "cosmic": ["spirit","orbit","astral","Cosmic Wanderer"],
  "piratka": ["humanoid","flag","reef","Crimson Corsair"],
  "kosmonautka": ["machine","satellite","astral","Stellar Cosmonaut"],
  "robopes": ["beast","mechanical","clockwork","Clockwork Hound"],
  "skritek": ["humanoid","mushroom","grove","Mushroom Gnome"],
  "veverka": ["beast","acorn","grove","Acorn Scout"],
  "princ": ["humanoid","scepter","royal","Crown Prince"],
  "carodejnice": ["humanoid","hat","royal","Moonlight Witch"],
  "zralok": ["aquatic","fin","reef","Reef Shark"],
  "star-wanderer": ["spirit","constellation","astral","Constellation Sage"],
  "coral-guardian": ["aquatic","coral","reef","Coral Sentinel"],
  "forest-spirit": ["spirit","branches","grove","Ancient Grove Spirit"],
  "blacksmith": ["humanoid","anvil","clockwork","Forge Master"],
  "moon-witch": ["humanoid","crescent","royal","Crescent Sorceress"],
  "comet-rider": ["machine","comet","astral","Comet Rider"],
  "pearl-diver": ["machine","shell","reef","Pearl Explorer"],
  "amber-druid": ["spirit","amber","grove","Amber Archdruid"],
  "royal-guard": ["machine","crest","royal","Royal Aegis"],
  "dragon-mage": ["beast","rune","royal","Runic Dragon"],
} as const satisfies Record<string,Identity>;
type LegacyId=keyof typeof REGISTRY;
export const LEGACY_CHARACTER_IDS=Object.keys(REGISTRY) as LegacyId[];
export function isLegacyCharacter(id:string|undefined|null):id is LegacyId{return typeof id==="string"&&Object.hasOwn(REGISTRY,id);}
const COLORS:Record<School,readonly [Paint,Paint,Paint,VoxelMorphStyle]> = {
  clockwork:["#393e53","#e3b46e","#8ce8ff","weave"],
  grove:["#3e5946","#a3cb7c","#ecf1ab","cascade"],
  astral:["#333b76","#a59ce0","#fff0bd","spiral"],
  royal:["#594365","#e2bd73","#f9defb","bloom"],
  reef:["#2c5868","#ebaaab","#a9f3e8","cascade"],
  frost:["#4c6886","#b7e5ef","#f6f9ff","bloom"],
};
const SIDE=[-1,1] as const;
const R=Math.round;
const INK:Paint="#252539";
const WHITE:Paint="#fff6e8";
function shade(c:Paint,f:number):Paint{
  if(!c.startsWith("#"))return c;
  const n=parseInt(c.slice(1),16);
  const channel=(v:number)=>Math.max(0,Math.min(255,R(f<=1?v*f:v+(255-v)*(f-1)))).toString(16).padStart(2,"0");
  return `#${channel(n>>16)}${channel((n>>8)&255)}${channel(n&255)}`;
}
const ell=(g:Grid,p:Vec3,r:Vec3,c:Paint)=>g.ellipsoid(...p,...r,c);
function box(g:Grid,a:Vec3,b:Vec3,c:Paint){g.box(Math.min(a[0],b[0]),Math.max(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[1],b[1]),Math.min(a[2],b[2]),Math.max(a[2],b[2]),c);}
function rod(g:Grid,a:Vec3,b:Vec3,r0:number,r1:number,c:Paint){
  const n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])));
  for(let i=0;i<=n;i++){const t=i/n,r=r0+(r1-r0)*t;ell(g,[R(a[0]+(b[0]-a[0])*t),R(a[1]+(b[1]-a[1])*t),R(a[2]+(b[2]-a[2])*t)],[r,r,r],c);}
}
function gem(g:Grid,p:Vec3,r:number,c:Paint){for(let x=-r;x<=r;x++)for(let y=-r*2;y<=r*2;y++)for(let z=-r;z<=r;z++)if(Math.abs(x)+Math.abs(y)*.5+Math.abs(z)<=r)g.set(p[0]+x,p[1]+y,p[2]+z,c);}
function ring(g:Grid,p:Vec3,r:number,c:Paint){for(let i=0;i<r*14;i++){const a=i/(r*14)*Math.PI*2;g.set(p[0]+R(Math.cos(a)*r),p[1]+R(Math.sin(a)*r),p[2],c);}}
function front(g:Grid,x:number,y:number,zMax:number,c:Paint){for(let z=zMax;z>=-15;z--)if(g.has(x,y,z)){g.set(x,y,z,c);return;}}
type Kit={g:Grid;skin:Paint;cloth:Paint;dark:Paint;trim:Paint;light:Paint;top:number;custom?:AvatarCustom};
function wings(k:Kit,name:string,span:number,feather=true){
  const {g,cloth,trim,light}=k;
  for(const s of SIDE)g.part(name+"-"+s,{pivot:[s*5,23,-3],anim:{kind:"swing",axis:"z",amp:.12,speed:1.9,phase:s>0?0:Math.PI}},()=>{
    for(let i=0;i<6;i++)rod(g,[s*5,23-i,-4],[s*(span-i*2),28-i*3,-8-i],2.2,.5,i%2?cloth:trim);
    rod(g,[s*5,24,-3],[s*span,29,-8],1.3,.5,light);
    if(!feather)for(let i=0;i<4;i++)gem(g,[s*(span-2-i*3),26-i*3,-7-i],2,trim);
  });
}
function tail(k:Kit,name:string,long=false){
  if(k.custom?.hidden.includes("tail"))return;
  const {g,skin,trim}=k;
  g.part(name,{pivot:[0,12,-5],anim:{kind:"swing",axis:"y",amp:.23,speed:1.8}},()=>{
    const c=(k.custom?.colors.tail??skin) as Paint;
    rod(g,[0,12,-5],[4,15,-11],2.8,2.4,c);rod(g,[4,15,-11],[long?9:6,long?26:18,long?-16:-13],2.4,1.3,c);
    ell(g,[long?9:6,long?26:18,long?-16:-13],[2,2,2],trim);
  });
}
function cape(k:Kit,name:string,width=9){
  const {g,dark,trim,cloth}=k;
  g.part(name,{pivot:[0,24,-4],anim:{kind:"swing",axis:"x",amp:.13,speed:1.5}},()=>{
    for(let y=5;y<=24;y++){
      const w=R(5+(width-5)*(24-y)/19);
      for(let x=-w;x<=w;x++){const z=-5-R((24-y)*.16)+R(Math.abs(x)*.13);g.set(x,y,z,Math.abs(x)===w||y===5?trim:((x+y)%11===0?cloth:dark));}
    }
  });
}
function crest(k:Kit,kind:string,rank=0){
  if(k.custom?.hidden.includes("topper")||k.custom?.hidden.includes("crown")&&["crown","tiara","crest"].includes(kind))return;
  const {g,top,trim,light,dark,cloth,skin}=k;
  const topper=(k.custom?.colors.topper??trim) as Paint;
  const y=top+1;
  switch(kind){
    case "crown":case "tiara":case "crest":case "star":case "snow":case "ice":case "icicles":case "amber":case "rune":
      g.annulus(0,0,4,6,y,topper);
      for(let i=0;i<5;i++){const x=i*3-6,h=kind==="tiara"?4-Math.abs(i-2):3+((i+rank)%3);rod(g,[x,y,3],[x,y+h,3],.8,.4,topper);gem(g,[x,y+h+1,3],1,light);}break;
    case "horns":case "unicorn":
      for(const s of kind==="unicorn"?[0]:SIDE){rod(g,[s*4,y-1,1],[s*7,y+6,-1],2,1,topper);rod(g,[s*7,y+6,-1],[s*8,y+9,-4],1,.3,light);}break;
    case "antennae":case "circuit":case "satellite":case "comet":case "mechanical":case "orbit":case "constellation":
      for(const s of SIDE)g.part("identity-antenna-"+s,{pivot:[s*3,y,0],anim:{kind:"swing",axis:"z",amp:.13,speed:2.2,phase:s},glow:true,halo:.6},()=>{rod(g,[s*3,y,0],[s*5,y+5,-1],.8,.5,dark);gem(g,[s*5,y+6,-1],2,light);});
      if(kind==="orbit"||kind==="satellite"||kind==="constellation")g.part("identity-orbit",{pivot:[0,y+1,0],anim:{kind:"spin",axis:"y",speed:.35},glow:true},()=>g.ringY(0,0,9,y+1,topper));break;
    case "hat":case "toque":case "helmet":case "flag":case "sail":case "map":case "relic":case "compass":case "lens":case "flame":case "hose":case "cross":case "shell":case "propeller":case "gear":
      if(kind==="helmet"||kind==="hose"||kind==="shell"){g.ellipsoid(0,top-4,0,8,7,8,(x,dy,z)=>z>4&&dy<3?shade(cloth,1.4):dark,true);g.ringY(0,0,7,top-2,topper);}
      else{g.disc(0,0,7,y,y,dark);g.disc(0,0,5,y+1,y+3,topper);g.ringY(0,0,5,y+1,light);}
      if(kind==="propeller"||kind==="gear")g.part("identity-rotor",{pivot:[0,y+5,0],anim:{kind:"spin",axis:"y",speed:2.4}},()=>{g.box(-7,7,y+5,y+5,-1,1,topper);g.box(-1,1,y+5,y+5,-7,7,light);});break;
    case "leaf":case "branches":case "vine":case "petal":case "lily":case "mushroom":case "eucalyptus":case "bamboo":case "reed":case "coral":case "acorn":
      for(const s of SIDE)for(let i=0;i<3;i++){const x=s*(4+i*2),h=y+i*2;rod(g,[s*3,y-1,-1],[x,h+3,-2-i],.8,.4,dark);ell(g,[x,h+3,-2-i],[2.5,1.4,2],i%2?light:topper);if(kind==="mushroom"||kind==="acorn"||kind==="lily")g.fine(x,h+4.25,-2-i,light);}break;
    case "crescent":case "lantern":case "fire":case "feather":case "bat":
      g.part("identity-halo",{pivot:[0,y+4,-3],anim:{kind:"float",amp:.7,speed:1.4},glow:true,halo:.65},()=>{for(let x=-6;x<=6;x++)for(let dy=-6;dy<=6;dy++)if(x*x+dy*dy<=36&&(kind!=="crescent"||(x-3)**2+(dy-1)**2>27)&&x*x+dy*dy>=16)g.set(x,y+4+dy,-3,light);gem(g,[0,y+5,-2],2,topper);});break;
    default:
      for(const s of SIDE){rod(g,[s*4,y-1,0],[s*7,y+4,0],1.7,.6,skin);ell(g,[s*7,y+3,0],[1.2,1.6,1.2],topper);}
  }
}
function held(k:Kit,kind:string){
  if(k.custom?.hidden.includes("extra"))return;
  const {g,trim,light,dark,cloth}=k;
  const p:Vec3=[10,13,3];
  g.part("identity-prop",{pivot:p,anim:{kind:"swing",axis:"z",amp:.09,speed:1.7}},()=>{
    switch(kind){
      case "staff":case "scepter":case "bow":case "hammer":case "anvil":case "flask":case "anchor":case "flag":case "sail":case "map":case "shield":case "lens":case "cross":case "bamboo":case "reed":case "gear":case "relic":case "flame":
        rod(g,[10,7,3],[10,26,3],.8,.8,dark);rod(g,[10,13,3],[10,26,3],.55,.55,trim);
        if(kind==="bow"){for(let i=0;i<=14;i++){const a=-Math.PI/2+i/14*Math.PI;g.set(10+R(Math.cos(a)*6),18+R(Math.sin(a)*8),3,trim);}g.line([10,10,3],[10,26,3],WHITE);}
        else if(kind==="shield"){for(let y=12;y<=24;y++){const w=R(2+4*Math.sin((y-12)/12*Math.PI));box(g,[10-w,y,3],[10+w,y,4],trim);g.set(10,y,5,light);}}
        else if(kind==="flask"){g.mat("glass",()=>ell(g,[10,22,3],[3,4,3],light));box(g,[9,26,2],[11,28,4],trim);}
        else if(kind==="hammer"||kind==="anvil"){box(g,[5,23,1],[15,26,5],cloth);box(g,[6,24,0],[14,25,6],trim);}
        else if(kind==="flag"||kind==="sail"||kind==="map"){for(let y=20;y<=27;y++)box(g,[10,y,3],[16-R((27-y)*.35),y,3],cloth);g.line([10,20,4],[16,27,4],trim);}
        else if(kind==="anchor"){ring(g,[10,27,3],2,trim);rod(g,[10,9,3],[5,12,3],1,.4,trim);rod(g,[10,9,3],[15,12,3],1,.4,trim);}
        else{ring(g,[10,26,3],4,trim);gem(g,[10,26,4],2,light);}break;
      case "pearl":case "shell":case "acorn":case "compass":case "coral":case "amber":case "constellation":case "lantern":
        ell(g,p,[3,3,3],trim);gem(g,[10,15,4],2,light);ring(g,[10,13,4],3,dark);break;
      default:
        // A character-specific miniature badge uses the actual identity rather than a shared decal.
        for(let i=0;i<5;i++){const bit=kind.charCodeAt(i%kind.length)%5;g.set(8+i,12+bit%3,4,trim);g.fine(8+i,12+bit%3+.25,4.25,light);}
    }
  });
}
function colorSlot(custom:AvatarCustom|undefined,slot:keyof AvatarCustom["colors"],fallback:Paint):Paint{return (custom?.colors[slot]??fallback) as Paint;}
/** Detailed native remake of the original catalog. The legacy GLB assets and saved IDs are not touched. */
export function buildLegacyCharacter(g:Grid,t:FigureTraits,rank:0|1|2=0):boolean{
  if(!isLegacyCharacter(t.id))return false;
  const [shape,motif,school]=REGISTRY[t.id], [shadow,metal,glow]=COLORS[school];
  const custom=t.custom;
  const skin=colorSlot(custom,"head",t.skin as Paint),cloth=colorSlot(custom,"body",t.bg as Paint),arm=colorSlot(custom,"arms",cloth),light=colorSlot(custom,"glow",glow),trim=metal;
  const dark=shade(cloth,.52),top=39;
  const k:Kit={g,skin,cloth,dark,trim,light,top,custom};
  const beast=shape==="beast",bird=shape==="bird",spirit=shape==="spirit",aquatic=shape==="aquatic",machine=shape==="machine";
  const ry=beast?8:9,rx=beast?9:machine?8:7,rz=beast?7:6;
  if(spirit||aquatic){
    for(let y=6;y<=24;y++){const r=R(3+4*Math.sin((y-5)/22*Math.PI*.75));g.ellipsoid(0,y,-R((13-y)*.25),r,0,Math.max(2,r-2),(x,_dy,z)=>y<9||Math.abs(x)===r?trim: z<0?dark:cloth);}
    for(let i=0;i<(motif==="tentacles"?8:4);i++){const a=i*Math.PI*2/(motif==="tentacles"?8:4),p:Vec3=[R(Math.cos(a)*3),10,R(Math.sin(a)*3)];g.part("lower-flow-"+i,{pivot:p,anim:{kind:"swing",axis:"z",amp:.16,speed:1.6,phase:a}},()=>{rod(g,p,[R(Math.cos(a)*7),4,R(Math.sin(a)*7)],2.3,.8,skin);rod(g,[R(Math.cos(a)*7),4,R(Math.sin(a)*7)],[R(Math.cos(a)*10),5,R(Math.sin(a)*10)],.8,.35,trim);});}
  }else{
    for(const s of SIDE)g.part("boot-"+s,{pivot:[s*3,13,0],anim:{kind:"swing",axis:"x",amp:.055,speed:1.8,phase:s<0?0:Math.PI}},()=>{
      rod(g,[s*3,3,1],[s*3,13,0],beast?3:2.6,2.3,dark);ell(g,[s*3,2,3],[3,2,4],shadow);ell(g,[s*3,1,3],[3,1,4],trim);
      for(let y=6;y<=10;y+=2)g.fine(s*3,y,3.25,trim);
    });
    for(let y=11;y<=25;y++){const w=R(5+2*Math.sin((y-11)/14*Math.PI/2));g.ellipsoid(0,y,0,w,0,beast?5:4,(x,_dy,z)=>Math.abs(x)>=w-1||z< -2?dark:cloth);}
    g.ellipsoid(0,12,0,6,1,4,shadow);g.box(-2,2,12,13,4,5,trim);
  }
  for(const s of SIDE)g.part("arm-"+s,{pivot:[s*6,24,0],anim:{kind:"swing",axis:"z",amp:.10,speed:2.1,phase:s<0?0:Math.PI}},()=>{
    rod(g,[s*6,24,0],[s*9,17,1],2.5,2.2,arm);ell(g,[s*7,24,0],[3,2.5,3],trim);
    rod(g,[s*9,17,1],[s*9,12,3],2.2,1.7,arm);ell(g,[s*9,12,3],[2.2,1.9,2],skin);ell(g,[s*9,15,2],[2.3,1,2.5],trim);
    if(machine)g.fine(s*9,17.25,3.25,light);
  });
  const headY=31;
  if(machine||t.head==="box"){
    g.mat("metal",()=>{g.box(-rx+1,rx-1,headY-ry+1,headY+ry-1,-rz,rz,skin);ell(g,[0,headY,0],[rx,ry,rz],skin);});
    for(const s of SIDE){g.disc(s*rx,0,1.5,headY-2,headY+2,trim);for(let y=headY-4;y<=headY+4;y+=4)g.fine(s*(rx-.25),y,rz+.25,shadow);}
  }else g.ellipsoid(0,headY,0,rx,ry,rz,(x,y,z)=>t.ears==="hair"&&(y>ry*.58||z< -rz*.3||Math.abs(x)>rx*.78&&y>-ry*.55)?dark:skin);
  if(beast||bird){ell(g,[0,headY-4,rz-1],[4,3,3],shade(skin,1.45));if(bird)rod(g,[0,headY-3,rz+1],[0,headY-5,rz+5],2,.5,trim);else ell(g,[0,headY-3,rz+3],[2,1,1],INK);}
  const eye=colorSlot(custom,"eyes",INK);
  if(t.eyes==="visor"){for(let y=headY;y<=headY+3;y++)for(let x=-rx+2;x<=rx-2;x++)front(g,x,y,rz+3,y===headY+3||Math.abs(x)===rx-2?shadow:light);}
  else for(const s of t.eyes==="one"?[0]:SIDE){
    const x=s*3;for(let dx=-2;dx<=2;dx++)for(let dy=-2;dy<=2;dy++)if(dx*dx+dy*dy<=5)front(g,x+dx,headY+1+dy,rz+3,dy===2?dark:WHITE);
    for(let dy=-1;dy<=1;dy++)front(g,x,headY+1+dy,rz+3,eye);
    front(g,x-1,headY+2,rz+3,WHITE);if(t.eyes==="goggles")for(let i=0;i<16;i++){const a=i*Math.PI/8;front(g,x+R(Math.cos(a)*3),headY+1+R(Math.sin(a)*3),rz+4,trim);}
  }
  if(!bird)for(let x=-2;x<=2;x++)front(g,x,headY-5+(Math.abs(x)>1?1:0),rz+5,t.mouth==="teeth"&&x%2===0?WHITE:INK);
  if(beast){
    for(const s of SIDE){const ear=t.ears==="bear"?2.7:1.9;rod(g,[s*5,top-2,0],[s*7,top+(t.ears==="bear"?2:6),-1],ear,.65,skin);ell(g,[s*7,top,0],[1.1,1.3,1.1],shade(skin,1.5));}
    if(!["panda","koala","capybara","yeti","winter","frog"].includes(t.id))tail(k,"identity-tail",["fox","veverka","dragon","dragon-mage","unicorn"].includes(t.id));
    if(motif==="whisker"&&!custom?.hidden.includes("whiskers"))for(const s of SIDE)for(let i=0;i<3;i++)g.line([s*4,headY-3+i,rz+1],[s*9,headY-4+i*2,rz+1],trim);
  }
  if(bird||["dragon","dragon-mage","robot-dino","vampire"].includes(t.id))wings(k,"identity-wing",bird?19:16,bird);
  if(shape==="humanoid"&&["royal","grove","astral"].includes(school))cape(k,"identity-cape",rank?11:8);
  crest(k,motif,rank);held(k,motif);
  const chestY=19;
  // Embossed textile / panel pattern on the front, using saved colors when present.
  const patternColor=(custom?.patternColor??shade(cloth,1.4)) as Paint;
  for(let y=15;y<=23;y++)for(let x=-4;x<=4;x++){
    const pattern=custom?.pattern;
    if(pattern==="stripes"&&x%3===0||pattern==="dots"&&x%3===0&&y%3===0||pattern==="checks"&&(Math.floor(x/2)+Math.floor(y/2))%2===0||pattern==="belly"&&x*x+(y-18)**2<=9)front(g,x,y,7,patternColor);
  }
  g.part("identity-core",{pivot:[0,chestY,5],glow:true,halo:.45,twinkle:{speed:1.6,low:.75}},()=>{gem(g,[0,chestY,5],rank?3:2,light);g.fine(0,chestY+1,6.25,WHITE);});
  if(rank){
    for(const s of SIDE){g.part("evolution-shoulder-"+s,{pivot:[s*7,25,0],anim:{kind:"swing",axis:"z",amp:.07,speed:1.25}},()=>{ell(g,[s*9,25,0],[4,3,4],dark);rod(g,[s*9,25,0],[s*(rank===2?15:12),29,-2],2.5,.4,trim);gem(g,[s*11,28,0],2,light);});}
    if(rank===2){
      wings(k,"apex-aura-wing",24,false);
      g.part("apex-halo",{pivot:[0,top+7,-6],anim:{kind:"spin",axis:"z",speed:.3},glow:true,halo:.6},()=>{ring(g,[0,top+7,-6],11,trim);for(let i=0;i<8;i++){const a=i*Math.PI/4;gem(g,[R(Math.cos(a)*11),top+7+R(Math.sin(a)*11),-6],1,light);}});
      g.ring({at:[0,1,0],color:light,from:3,to:19,period:2.2,count:2,opacity:.22});
    }
  }
  g.emit({at:[0,24,-2],area:[15,19,10],dir:[0,.9,0],spread:.55,rate:rank===2?10:rank===1?6:2.5,life:1.3,size:.32,colors:[trim,light],glow:true,swirl:rank===2?1.1:.25});
  return true;
}
const ARTIFACTS:Record<School,readonly [FormKind,FormKind]>={clockwork:["clockwork-beetle","clockwork-airship"],grove:["lantern-moth","orbital-greenhouse"],astral:["observatory","orbital-greenhouse"],royal:["sky-citadel","aurora-drake"],reef:["reef-gate","orbital-greenhouse"],frost:["frost-mammoth","aurora-drake"]};
const memo=new Map<LegacyId,AvatarForm[]>();
export function legacyEvolutionForms(id:string):AvatarForm[]{
  if(!isLegacyCharacter(id))return [];
  const found=memo.get(id);if(found)return found;
  const [a,b]=ARTIFACTS[REGISTRY[id][2]];
  const forms:AvatarForm[]=[{kind:a,options:{legacy:{id,path:"guardian",tier:1}}},{kind:b,options:{legacy:{id,path:"guardian",tier:2}}},{kind:a,options:{legacy:{id,path:"artifact",tier:1}}},{kind:b,options:{legacy:{id,path:"artifact",tier:2}}}];
  memo.set(id,forms);return forms;
}
export function legacyEvolutionSpec(form:AvatarForm){
  const e=form.options?.legacy;if(!e||!isLegacyCharacter(e.id))return undefined;
  const [,,school,title]=REGISTRY[e.id], avatar=getAvatar(e.id), [,,accent,style]=COLORS[school];
  const guardian=e.path==="guardian";
  return {name:`${title} — ${guardian?(e.tier===2?"Ascendant":"Guardian"):(e.tier===2?"Grand Relic":"Living Relic")}`,cs:`${avatar.names.cs} — ${guardian?(e.tier===2?"Vzestup":"Strážce"):(e.tier===2?"Velká relikvie":"Živá relikvie")}`,accent,style,duration:e.tier===2?3.5:2.35,resolution:guardian?2.45:undefined,lift:guardian?0:undefined,yaw:guardian?.33:undefined,motion:guardian?"still" as FormMotion:undefined};
}
export function legacyGraph(id:string,forms:readonly AvatarForm[]){
  if(!isLegacyCharacter(id))return null;
  const index=(path:LegacyEvolution["path"],tier:LegacyEvolution["tier"])=>forms.findIndex(f=>f.options?.legacy?.path===path&&f.options.legacy.tier===tier);
  const a=index("guardian",1),aa=index("guardian",2),b=index("artifact",1),bb=index("artifact",2);
  if([a,aa,b,bb].some(i=>i<0))return null;
  const extras= forms.flatMap((f,i)=>f.options?.legacy?[]:[{id:`${id}:extra-${i}`,index:i,branch:"extras" as const,tier:0,next:[`${id}:base`]}]);
  return [{id:`${id}:base`,index:-1,branch:"base" as const,tier:0,next:[`${id}:a`,`${id}:b`,...extras.map(n=>n.id)]},{id:`${id}:a`,index:a,branch:"a" as const,tier:1,next:[`${id}:base`,`${id}:aa`]},{id:`${id}:aa`,index:aa,branch:"a" as const,tier:2,next:[`${id}:a`]},{id:`${id}:b`,index:b,branch:"b" as const,tier:1,next:[`${id}:base`,`${id}:bb`]},{id:`${id}:bb`,index:bb,branch:"b" as const,tier:2,next:[`${id}:b`]},...extras];
}
export function buildLegacyGuardian(g:Grid,form:AvatarForm){
  const e=form.options?.legacy;
  return !!e&&e.path==="guardian"&&isLegacyCharacter(e.id)&&buildLegacyCharacter(g,{...getAvatar(e.id),custom:form.options?.cosmetics?.custom},e.tier);
}
export function augmentLegacyArtifact(g:Grid,form:AvatarForm){
  const e=form.options?.legacy;
  if(!e||e.path!=="artifact"||!isLegacyCharacter(e.id))return;
  const [,,school]=REGISTRY[e.id], [dark,trim,light]=COLORS[school],avatar=getAvatar(e.id);
  let top=0,rx=0,rz=0;
  for(const cell of g.cells.values()){top=Math.max(top,cell.y);rx=Math.max(rx,Math.abs(cell.x));rz=Math.max(rz,Math.abs(cell.z));}
  const r=Math.max(3,Math.min(12,R(Math.max(rx,rz)*.42)));
  const h=top+3;
  // Physically distinct identity payload for relics, tied to the source character.
  g.part("legacy-relic-core",{pivot:[0,h,0],anim:{kind:"float",amp:.6,speed:1.2},glow:true,halo:.55},()=>{gem(g,[0,h+3,0],e.tier===2?3:2,avatar.bg as Paint);g.ringY(0,0,r,h,trim);});
  for(const s of SIDE)g.part("legacy-relic-outrigger-"+s,{pivot:[s*r,Math.max(3,R(top*.65)),0],anim:{kind:"swing",axis:"z",amp:.1,speed:1.5}},()=>{
    const y=Math.max(3,R(top*.65)),x=s*(rx+3);
    rod(g,[s*Math.max(1,rx-3),y,0],[x,y+3,0],2,1,trim);ell(g,[x,y+3,0],[2,2,3],avatar.skin as Paint);gem(g,[x,y+6,0],1,light);
  });
  if(e.tier===2)g.part("legacy-relic-crown",{pivot:[0,h+3,0],anim:{kind:"spin",axis:"y",speed:.34},glow:true},()=>{g.ringY(0,0,r+4,h+4,light);for(let i=0;i<6;i++){const a=i*Math.PI/3;gem(g,[R(Math.cos(a)*(r+4)),h+4,R(Math.sin(a)*(r+4))],2,trim);}});
  g.emit({at:[0,h,0],area:[r*2,2,r*2],dir:[0,.8,0],spread:.8,rate:e.tier===2?8:4,life:1.2,size:.35,colors:[light,avatar.bg as Paint],glow:true,swirl:.5});
}
