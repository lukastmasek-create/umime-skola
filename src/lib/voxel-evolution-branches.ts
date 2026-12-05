import type {EvolutionCharacterId} from "./voxel-evolution-characters";
import type {AvatarForm,Grid,Paint,Vec3,FormMotion} from "./voxel-forms";
import type {VoxelMorphStyle} from "./avatar-transition";

export type BranchVariant="apex"|"alternate"|"alternate-apex";
type Name=readonly [string,string];
type Theme={base:Paint;shadow:Paint;trim:Paint;light:Paint;style:VoxelMorphStyle;names:readonly [Name,Name,Name];motion:FormMotion};
const registry:Record<EvolutionCharacterId,Theme>={
  "star-guardian":{base:"#465d9e",shadow:"#2c2e60",trim:"#d8b274",light:"#e9d8ff",style:"bloom",motion:"hover",names:[["Celestial Archseraph","Nebeský archseraf"],["Constellation Atlas","Atlas souhvězdí"],["Galaxy Orrery","Galaktické planetárium"]]},
  "moon-spirit":{base:"#6277aa",shadow:"#2e3a72",trim:"#b4e2eb",light:"#f0f8ff",style:"spiral",motion:"hover",names:[["Eternal Moon Citadel","Věčná měsíční citadela"],["Crescent Stag","Měsíční jelen"],["Eclipse Stag","Jelen zatmění"]]},
  "comet-knight":{base:"#b15b48",shadow:"#444963",trim:"#a6bbce",light:"#ffce8b",style:"weave",motion:"still",names:[["Comet Nova Carrier","Kometový nosič novy"],["Meteor Golem","Meteorický golem"],["Meteor Fortress","Meteorická pevnost"]]},
  "forest-guardian":{base:"#63884c",shadow:"#624937",trim:"#a4c579",light:"#d8eda9",style:"cascade",motion:"still",names:[["Worldroot Colossus","Kolos kořenů světa"],["Bloom Stag","Kvetoucí jelen"],["Worldtree Stag","Jelen světového stromu"]]},
  "crystal-fox":{base:"#72b5c9",shadow:"#535b9b",trim:"#b0a1e5",light:"#e5ffff",style:"bloom",motion:"still",names:[["Celestial Crystal Sovereign","Nebeský křišťálový vládce"],["Frostbound Spirit","Mrazivý duch"],["Glacial Nine-Tailed Guardian","Ledový devítiocasý strážce"]]},
  "mushroom-mage":{base:"#be6458",shadow:"#765943",trim:"#e6d0a0",light:"#ffe6bb",style:"cascade",motion:"hover",names:[["Sporewood Walking Sanctuary","Putující houbová svatyně"],["Mycelium Sprite","Podhoubný skřítek"],["Mycelium Citadel","Podhoubná citadela"]]},
  "clockwork-explorer":{base:"#bd8a4c",shadow:"#654e3b",trim:"#91c1c6",light:"#ffdaa0",style:"weave",motion:"still",names:[["Grand Chrono Ornithopter","Velká časová ornitoptéra"],["Clockwork Scarab","Hodinový skarabeus"],["Chrono Behemoth","Časový behemot"]]},
  "arcane-automaton":{base:"#82769d",shadow:"#38354e",trim:"#bca06e",light:"#e6ccff",style:"weave",motion:"still",names:[["Runic Aegis Titan","Runový titán ochrany"],["Rune Serpent","Runový had"],["Rune Hydra","Runová hydra"]]},
  "neon-drone":{base:"#3b4e68",shadow:"#202c40",trim:"#9b77ed",light:"#64f8ff",style:"weave",motion:"hover",names:[["Prism Array Sovereign","Prizmatický vládce"],["Holographic Jellyfish","Holografická medúza"],["Neon Medusa","Neonová medúza"]]},
  "coral-knight":{base:"#4e9a9d",shadow:"#305c70",trim:"#e49c8f",light:"#ffdac5",style:"cascade",motion:"hover",names:[["Crowned Reef Leviathan","Korunovaný útesový leviatan"],["Tide Seahorse","Přílivový mořský koník"],["Crowned Sea Dragon","Korunovaný mořský drak"]]},
  "abyssal-spirit":{base:"#4e5e86",shadow:"#242c51",trim:"#64ccbf",light:"#9affea",style:"spiral",motion:"hover",names:[["Abyssal Beacon Sovereign","Vládce majáku hlubiny"],["Deepsea Angler","Hlubinný ďas"],["Abyssal Crown Angler","Korunovaný ďas hlubiny"]]},
  "pearl-guardian":{base:"#adc6ce",shadow:"#557f9d",trim:"#e6bca7",light:"#fff0e6",style:"bloom",motion:"hover",names:[["Pearl Ocean Cathedral","Perlová oceánská katedrála"],["Pearl Nautilus","Perlový loděnkovec"],["Ocean Palace Nautilus","Palácový loděnkovec"]]},
  "phoenix-warrior":{base:"#d5663d",shadow:"#8a3544",trim:"#eeb45d",light:"#fff0a0",style:"bloom",motion:"still",names:[["Eternal Solar Phoenix","Věčný sluneční fénix"],["Ember Lion","Žhavý lev"],["Sunmane Chimera","Chiméra sluneční hřívy"]]},
  "dragon-sage":{base:"#529679",shadow:"#2d554a",trim:"#d9c696",light:"#e5ffc9",style:"spiral",motion:"still",names:[["Imperial Jade Wyvern","Císařská nefritová wyverna"],["Jade Kirin","Nefritový kirin"],["Heavenly Qilin","Nebeský qilin"]]},
  "dream-creature":{base:"#a594d6",shadow:"#6c629e",trim:"#efb8dc",light:"#fff0d6",style:"spiral",motion:"still",names:[["Cosmic Dreamweaver","Vesmírný snový tkadlec"],["Dream Hare","Snový zajíc"],["Lunar Dream Jackalope","Měsíční snový zajíc"]]},
};
const variants:readonly BranchVariant[]=["apex","alternate","alternate-apex"];
function idFor(form:AvatarForm):EvolutionCharacterId|undefined{
  const id=form.kind.startsWith("evolved-")?form.kind.slice(8):"";
  return Object.hasOwn(registry,id)?id as EvolutionCharacterId:undefined;
}
export function branchShowcaseForms(id:EvolutionCharacterId):AvatarForm[]{
  return variants.map(branch=>({kind:`evolved-${id}` as const,options:{branch}}));
}
export function branchVariantSpec(form:AvatarForm){
  const id=idFor(form),branch=form.options?.branch;
  if(!id||!branch)return undefined;
  const i=variants.indexOf(branch);if(i<0)return undefined;
  const t=registry[id],name=t.names[i];
  return {name:name[0],cs:name[1],accent:t.light,style:t.style,duration:branch==="alternate"?2.45:4.15+(Object.keys(registry).indexOf(id)%4)*.18,resolution:branch==="alternate"?2.6:3.1,lift:t.motion==="hover"?.08:0,yaw:.33,motion:branch==="apex"?undefined:t.motion};
}

type GraphNode={id:string;index:number;branch:"base"|"a"|"b"|"extras";tier:0|1|2;requires:"preview";cosmetics:"preserve-source";next:readonly string[]};
export function evolutionPreviewGraph(id:EvolutionCharacterId,forms:readonly AvatarForm[]):readonly GraphNode[]{
  const key=(suffix:string)=>`${id}:${suffix}`;
  const at=(variant:BranchVariant)=>forms.findIndex(f=>f.options?.branch===variant);
  const a=key("a"),apex=key("a-apex"),b=key("b"),bapex=key("b-apex"),base=key("base");
  const extras= forms.flatMap((f,index)=>index!==0&&!f.options?.branch?[{id:key(f.options?.vehicleTheme?"vehicle-"+f.kind:"legacy-"+f.kind),index,branch:"extras" as const,tier:0 as const,requires:"preview" as const,cosmetics:"preserve-source" as const,next:[base]}]:[]);
  return [
    {id:base,index:-1,branch:"base",tier:0,requires:"preview",cosmetics:"preserve-source",next:[a,b,...extras.map(n=>n.id)]},
    {id:a,index:0,branch:"a",tier:1,requires:"preview",cosmetics:"preserve-source",next:[base,apex]},
    {id:apex,index:at("apex"),branch:"a",tier:2,requires:"preview",cosmetics:"preserve-source",next:[a]},
    {id:b,index:at("alternate"),branch:"b",tier:1,requires:"preview",cosmetics:"preserve-source",next:[base,bapex]},
    {id:bapex,index:at("alternate-apex"),branch:"b",tier:2,requires:"preview",cosmetics:"preserve-source",next:[b]},
    ...extras,
  ];
}
const sides=[-1,1] as const;
const R=Math.round;
const ell=(g:Grid,p:Vec3,r:Vec3,c:Paint)=>g.ellipsoid(...p,...r,c);
function rod(g:Grid,a:Vec3,b:Vec3,r0:number,r1:number,c:Paint){
  const steps=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])));
  for(let i=0;i<=steps;i++){const t=i/steps,r=r0+(r1-r0)*t;ell(g,[R(a[0]+(b[0]-a[0])*t),R(a[1]+(b[1]-a[1])*t),R(a[2]+(b[2]-a[2])*t)],[r,r,r],c);}
}
function gem(g:Grid,x:number,y:number,z:number,r:number,c:Paint){
  for(let dx=-r;dx<=r;dx++)for(let dy=-r*2;dy<=r*2;dy++)for(let dz=-r;dz<=r;dz++)if(Math.abs(dx)+Math.abs(dz)+Math.abs(dy)*.5<=r)g.set(x+dx,y+dy,z+dz,c);
}
function verticalRing(g:Grid,x:number,y:number,z:number,r:number,c:Paint){
  for(let i=0;i<r*16;i++){const a=i/(r*16)*Math.PI*2;g.set(x+R(Math.cos(a)*r),y+R(Math.sin(a)*r),z,c);}
}
function glow(g:Grid,key:string,p:Vec3,t:Theme,r=2){g.part(key,{pivot:p,glow:true,halo:.65,twinkle:{speed:1.9,low:.65}},()=>gem(g,...p,r,t.light));}
function fins(g:Grid,p:Vec3,t:Theme,w:number,height:number,depth:number,name:string){
  for(const s of sides)g.part(name+"-"+s,{pivot:p,anim:{kind:"swing",axis:"z",amp:.16,speed:1.7,phase:s>0?0:Math.PI}},()=>{
    for(let i=0;i<7;i++)rod(g,[p[0]+s*(i%3),p[1]-i,p[2]],[p[0]+s*(w-i*2),p[1]+height-i*3,p[2]-depth-i],2.1,.4,i%3===0?t.trim:t.base);
    rod(g,p,[p[0]+s*w,p[1]+height,p[2]-depth],1.3,.5,t.light);
  });
}
function face(g:Grid,x:number,y:number,z:number,t:Theme,span=3){
  for(const s of sides){ell(g,[x+s*span,y,z],[1.5,1.5,1],"#202539");g.set(x+s*span,y,z+1,t.light);g.fine(x+s*span-.25,y+.75,z+1.25,"#ffffff");}
}
function spark(g:Grid,p:Vec3,t:Theme,ultimate:boolean){
  g.emit({at:p,area:[16,12,16],dir:[0,1.2,0],spread:1.1,rate:ultimate?11:6,life:1.25,size:.30,colors:[t.trim,t.light],glow:true,swirl:ultimate?1.3:.5});
  if(ultimate)g.ring({at:[0,1,0],color:t.light,from:3,to:20,period:2.1,opacity:.2,count:2});
}
function quadruped(g:Grid,t:Theme,ultimate:boolean,type:"stag"|"fox"|"lion"|"kirin"|"hare"){
  const hare=type==="hare",fox=type==="fox",lion=type==="lion",long=type==="stag"||type==="kirin";
  const height=long?18:hare?17:15,length=hare?9:13;
  ell(g,[0,height,-4],[hare?7:8,7,length],t.base);
  ell(g,[0,height-3,-1],[6,4,length-2],t.trim);
  for(const s of sides)for(const z of [-10,5])g.part(`branch-leg-${s}-${z}`,{pivot:[s*5,height-2,z],anim:{kind:"swing",axis:"x",amp:.09,speed:1.7,phase:s*z>0?0:Math.PI}},()=>{
    rod(g,[s*5,height-2,z],[s*7,4,z+(hare&&z<0?-3:0)],hare&&z<0?4:2.8,1.7,t.base);
    ell(g,[s*7,3,z+2],[2.5,2,3],t.shadow);
  });
  const hy=height+(long?11:7);
  rod(g,[0,height+2,5],[0,hy,11],5,4,t.base);
  ell(g,[0,hy+1,12],[6,6,6],t.base);ell(g,[0,hy-2,17],[4,3,4],t.trim);ell(g,[0,hy-1,20],[2,1.5,1],t.shadow);face(g,0,hy+2,17,t,3);
  for(const s of sides){
    if(long){
      rod(g,[s*3,hy+5,10],[s*(ultimate?13:8),hy+(ultimate?23:14),4],2,.65,t.trim);
      for(let j=0;j<(ultimate?4:2);j++){const x=s*(4+2*j),y=hy+8+j*4;rod(g,[x,y,9],[x+s*(5+j),y+6,3-j*2],1.2,.35,t.light);}
      if(type==="kirin")for(let j=0;j<4;j++)gem(g,s*5,hy-2-j*2,8-j*3,2,t.trim);
    }else{
      const ear=hare?(ultimate?21:15):fox?10:4;
      rod(g,[s*4,hy+4,10],[s*(hare?5:7),hy+ear,8],2.6,.65,t.base);
      rod(g,[s*4,hy+5,11],[s*(hare?5:7),hy+ear-1,9],1.2,.35,t.trim);
    }
    if(lion){for(let j=0;j<7;j++){const a=j*Math.PI/6;rod(g,[s*4,hy+R(Math.cos(a)*3),10+R(Math.sin(a)*3)],[s*(ultimate?10:7),hy+R(Math.cos(a)*9),9+R(Math.sin(a)*9)],2,.45,t.trim);}}
  }
  if(fox){
    const count=ultimate?9:3;
    for(let i=0;i<count;i++){const a=(i-(count-1)/2)*.26,x=R(Math.sin(a)*28),z=-16-R(Math.cos(a)*12);g.part("branch-tail-"+i,{pivot:[0,height,-13],anim:{kind:"swing",axis:"y",amp:.15,speed:1.4,phase:i*.65}},()=>{rod(g,[0,height,-13],[R(x*.6),height+6,z+5],3,3.8,t.base);rod(g,[R(x*.6),height+6,z+5],[x,height+17,z],3.8,.7,t.trim);gem(g,x,height+17,z,2,t.light);});}
  }else{
    g.part("branch-tail",{pivot:[0,height,-14],anim:{kind:"swing",axis:"y",amp:.19,speed:1.5}},()=>{rod(g,[0,height,-14],[4,height-1,-23],2,1,t.base);rod(g,[4,height-1,-23],[6,height+4,-28],1,.6,t.trim);ell(g,[6,height+4,-28],[2,2,2],t.light);});
  }
  if(ultimate){
    if(type==="lion"||hare)fins(g,[0,height+4,-2],t,hare?22:25,13,6,"branch-wings");
    else if(type==="stag"){for(const s of sides)for(let i=0;i<3;i++){rod(g,[s*4,height+3,-5-i*3],[s*(10+i*2),height+12+i*4,-8-i*3],1.5,.5,t.shadow);ell(g,[s*(10+i*2),height+12+i*4,-8-i*3],[4,3,4],t.trim);}}
    else for(let i=0;i<6;i++)gem(g,0,height+8,-10+i*3,2,t.trim);
  }
  glow(g,"branch-forehead",[0,hy+6,17],t);spark(g,[0,height+8,4],t,ultimate);
}
function alternate(g:Grid,id:EvolutionCharacterId,t:Theme,u:boolean){
  switch(id){
    case "moon-spirit":quadruped(g,t,u,"stag");g.part("branch-eclipse",{pivot:[0,40,9],anim:{kind:"spin",axis:"z",speed:.23},glow:true},()=>{const r=u?16:10;for(let i=0;i<r*12;i++){const a=i/(r*12)*Math.PI*2;if(Math.cos(a)>.32&&!u)continue;const x=R(Math.cos(a)*r),y=40+R(Math.sin(a)*r);g.set(x,y,9,t.light);if(i%3===0)g.set(x,y,8,t.trim);}});return;
    case "forest-guardian":quadruped(g,t,u,"stag");for(const side of sides)for(let i=0;i<(u?5:3);i++){const x=side*(7+i*2),y=39+i*3,z=6-i*2;g.part(`branch-flower-${side}-${i}`,{pivot:[x,y,z],anim:{kind:"swing",axis:"z",amp:.1,speed:1.6,phase:i*.7}},()=>{rod(g,[x,y-4,z],[x,y,z],.65,.45,t.shadow);ell(g,[x,y,z],[2,1.3,2],t.trim);g.fine(x,y+1,z,t.light);});}return;
    case "crystal-fox":quadruped(g,t,u,"fox");return;
    case "phoenix-warrior":quadruped(g,t,u,"lion");return;
    case "dragon-sage":quadruped(g,t,u,"kirin");return;
    case "dream-creature":quadruped(g,t,u,"hare");return;
    case "star-guardian":{
      ell(g,[0,23,0],[u?11:8,u?11:8,u?11:8],t.base);glow(g,"branch-core",[0,23,9],t,4);
      for(let k=0;k<(u?4:2);k++)g.part("branch-orbit-"+k,{pivot:[0,23,0],anim:{kind:"spin",axis:k%2?"y":"z",speed:(k%2?-.25:.33)+k*.055},glow:k%2===0},()=>{
        const r=14+k*4;verticalRing(g,0,23,0,r,t.trim);for(let i=0;i<6;i++){const a=i*Math.PI/3+k*.4;const p:Vec3=[R(Math.cos(a)*r),23+R(Math.sin(a)*r),0];ell(g,p,[2+k%2,2+k%2,2+k%2],i%2?t.base:t.light);}
      });break;
    }
    case "comet-knight":{
      g.mat("stone",()=>{ell(g,[0,21,0],[10,13,8],t.shadow);ell(g,[0,36,1],[7,7,6],t.base);});face(g,0,37,6,t);
      for(const s of sides){g.part("branch-leg-"+s,{pivot:[s*5,13,0],anim:{kind:"swing",axis:"x",amp:.07,speed:1.4}},()=>{rod(g,[s*5,13,0],[s*7,3,0],4,3,t.shadow);ell(g,[s*7,3,3],[4,2,5],t.base);});
        g.part("branch-arm-"+s,{pivot:[s*10,28,0],anim:{kind:"swing",axis:"z",amp:.12,speed:1.4}},()=>{rod(g,[s*10,28,0],[s*17,15,2],5,4,t.base);ell(g,[s*16,13,3],[5,4,4],t.trim);if(u){g.box(s>0?12:-22,s>0?22:-12,29,39,-6,5,t.shadow);gem(g,s*17,42,0,4,t.light);}});
      }glow(g,"branch-heart",[0,24,8],t,4);if(u)for(let z=-7;z<=7;z+=7)gem(g,0,43,z,3,t.trim);break;
    }
    case "mushroom-mage":{
      ell(g,[0,23,0],[8,10,8],t.trim);ell(g,[0,32,0],[u?17:12,7,u?15:11],t.base);face(g,0,23,8,t,3);
      for(let i=0;i<8;i++){const a=i*Math.PI/4;const x=R(Math.cos(a)*10),z=R(Math.sin(a)*10);ell(g,[x,36,z],[2,1,2],t.light);
        g.part("branch-root-"+i,{pivot:[x,25,z],anim:{kind:"swing",axis:"z",amp:.19,speed:1.5,phase:a}},()=>{rod(g,[x,25,z],[R(x*1.3),7,z],1.8,.6,t.shadow);if(u){rod(g,[x,24,z],[R(x*1.7),19,R(z*1.7)],1.8,.8,t.trim);ell(g,[R(x*1.7),22,R(z*1.7)],[5,3,5],t.base);}});}
      if(u){ell(g,[0,41,0],[9,4,8],t.base);g.disc(0,0,5,45,46,t.trim);}break;
    }
    case "clockwork-explorer":{
      g.mat("metal",()=>{ell(g,[0,14,-3],[10,7,15],t.base);ell(g,[0,17,11],[6,6,5],t.shadow);});face(g,0,18,16,t,3);
      for(const s of sides)for(let i=0;i<(u?4:3);i++){const z=-13+i*8;g.part(`branch-leg-${s}-${i}`,{pivot:[s*7,14,z],anim:{kind:"swing",axis:"z",amp:.13,speed:2.2,phase:i*1.3}},()=>{rod(g,[s*7,14,z],[s*16,11,z],2.5,2,t.trim);rod(g,[s*16,11,z],[s*19,3,z+2],2,1.3,t.shadow);ell(g,[s*16,11,z],[3,3,3],t.base);});}
      for(let k=0;k<(u?3:1);k++)g.part("branch-gear-"+k,{pivot:[0,22,-7+k*7],anim:{kind:"spin",axis:"y",speed:.65*(k%2?-1:1)}},()=>{g.annulus(0,-7+k*7,3,7,22,t.trim);for(let j=0;j<12;j++){const a=j*Math.PI/6;ell(g,[R(Math.cos(a)*7),22,-7+k*7+R(Math.sin(a)*7)],[2,1,2],t.base);}});
      if(u)fins(g,[0,20,-7],t,20,6,10,"branch-brass-vanes");break;
    }
    case "arcane-automaton":{
      for(let i=0;i<22;i++){const a=i*.26;const x=R(Math.sin(a)*10),z=R(Math.cos(a)*10);ell(g,[x,5+i,z],[4,3,4],i%3===0?t.trim:t.base);}
      const count=u?3:1;
      for(let i=0;i<count;i++){const x=(i-(count-1)/2)*14;g.part("branch-hydra-"+i,{pivot:[0,22,0],anim:{kind:"swing",axis:"y",amp:.11,speed:1.4,phase:i*1.3}},()=>{rod(g,[0,22,0],[x,33,7],4,3,t.shadow);ell(g,[x,36,9],[6,5,7],t.base);ell(g,[x,33,15],[4,2,4],t.trim);face(g,x,37,14,t,3);gem(g,x,43,9,3,t.light);});}break;
    }
    case "neon-drone":{
      ell(g,[0,29,0],[u?14:10,8,u?13:10],t.shadow);g.annulus(0,0,8,u?14:11,25,t.trim);face(g,0,29,u?13:10,t,3);
      for(let i=0;i<(u?12:8);i++){const a=i*Math.PI*2/(u?12:8),x=R(Math.cos(a)*9),z=R(Math.sin(a)*9);g.part("branch-tendril-"+i,{pivot:[x,24,z],anim:{kind:"swing",axis:"z",amp:.23,speed:1.8,phase:a},glow:i%3===0},()=>{rod(g,[x,24,z],[R(x*1.3),12,z],1.6,1,t.trim);rod(g,[R(x*1.3),12,z],[R(x*1.6),2,R(z*1.4)],1,.3,t.light);});}
      if(u)g.part("branch-array",{pivot:[0,36,0],anim:{kind:"spin",axis:"y",speed:.4},glow:true},()=>{g.ringY(0,0,17,36,t.light);for(let k=0;k<6;k++){const a=k*Math.PI/3;gem(g,R(Math.cos(a)*17),36,R(Math.sin(a)*17),2,t.trim);}});break;
    }
    case "coral-knight":{
      ell(g,[0,22,0],[6,11,6],t.base);rod(g,[0,27,0],[0,37,7],4,3,t.base);ell(g,[0,38,8],[6,6,6],t.base);rod(g,[0,36,11],[0,34,19],3,2,t.trim);face(g,0,39,13,t,3);
      for(let i=0;i<14;i++){const a=i*.36;ell(g,[R(Math.sin(a)*8),11-R(i*.38),-4-R((1-Math.cos(a))*7)],[3.3,3.3,3.3],t.base);}
      for(const s of sides)for(let j=0;j<(u?4:2);j++)rod(g,[s*3,30+j*3,-1],[s*(9+j*2),34+j*4,-5],1.4,.35,t.trim);
      fins(g,[0,24,-3],t,u?25:14,u?15:8,6,"branch-tide-fins");break;
    }
    case "abyssal-spirit":{
      ell(g,[0,20,0],[u?13:10,10,u?16:12],t.base);ell(g,[0,16,10],[8,5,7],t.shadow);ell(g,[0,14,16],[7,2,4],t.trim);face(g,0,24,12,t,5);
      for(const s of sides)for(let i=0;i<5;i++)rod(g,[s*(1+i),20,17],[s*(1+i),17,18],1.1,.35,t.light);
      g.part("branch-lure",{pivot:[0,28,4],anim:{kind:"swing",axis:"x",amp:.17,speed:1.5}},()=>{rod(g,[0,28,4],[0,39,8],1.7,.8,t.trim);rod(g,[0,39,8],[0,34,21],.8,.35,t.light);ell(g,[0,34,21],[3,3,3],t.light);});
      fins(g,[0,21,-4],t,u?24:15,5,7,"branch-abyss-fins");if(u)for(let i=0;i<7;i++)gem(g,0,31,-12+i*4,2,t.trim);break;
    }
    case "pearl-guardian":{
      for(let i=0;i<28;i++){const a=i*.28,r=2+i*.45;ell(g,[R(Math.cos(a)*r),22+R(Math.sin(a)*r),-4],[3+i*.085,3+i*.085,5+i*.12],i%4?t.base:t.trim);}
      ell(g,[0,13,10],[7,6,8],t.shadow);face(g,0,16,17,t,3);
      for(const s of sides)for(let i=0;i<(u?6:3);i++)g.part(`branch-tentacle-${s}-${i}`,{pivot:[s*3,11,13],anim:{kind:"swing",axis:"y",amp:.14,speed:1.4,phase:i*.65}},()=>rod(g,[s*3,11,13],[s*(5+i*2),3+i%2,21+i*2],1.8,.4,t.trim));
      if(u)for(const s of sides)for(let i=0;i<2;i++){const x=s*(7+i*5),z=-9+i*5;g.disc(x,z,3,28,40+i*3,t.base);g.cone(x,z,5,40+i*3,6,t.trim);glow(g,`branch-pearl-${s}-${i}`,[x,48+i*3,z],t,2);}break;
    }
  }
  spark(g,[0,24,0],t,u);
}

/** Branch A retains its authored predecessor and adds individually shaped moving assemblies.
 * Bounds come from the actual source grid, rather than assumptions about a model's height. */
export function addPrimaryApex(g:Grid,form:AvatarForm){
  const id=idFor(form);if(!id||form.options?.branch!=="apex")return;
  const t=registry[id];let top=0,width=0,front=0,back=0;
  for(const c of g.cells.values()){top=Math.max(top,c.y);width=Math.max(width,Math.abs(c.x));front=Math.max(front,c.z);back=Math.min(back,c.z);}
  const h=R(top*.58),w=Math.max(8,Math.min(width,25));
  switch(id){
    case "star-guardian":fins(g,[0,h,-8],t,w+9,13,7,"apex-arch-wings");break;
    case "moon-spirit":g.part("apex-crescent",{pivot:[0,h,-8],anim:{kind:"swing",axis:"y",amp:.16,speed:1.1},glow:true},()=>{verticalRing(g,0,h,-9,w+5,t.light);verticalRing(g,0,h,-11,w+3,t.trim);});break;
    case "comet-knight":case "clockwork-explorer":for(const s of sides){const x=s*(w+3);g.part("apex-nacelle-"+s,{pivot:[x,h,0],anim:{kind:"swing",axis:"z",amp:.08,speed:2}},()=>{rod(g,[s*(w-4),h,0],[x,h,0],2.2,1.8,t.trim);ell(g,[x,h,0],[4,4,10],t.shadow);ell(g,[x,h,8],[2,2,3],t.light);});g.emit({at:[x,h,-10],dir:[0,0,-6],spread:.55,rate:8,life:.8,size:.35,colors:[t.trim,t.light],glow:true});}break;
    case "forest-guardian":case "mushroom-mage":for(const s of sides)for(let j=0;j<3;j++){const x=s*(R(w*.6)+j*3),y=h+6+j*4,z=-8+j*3;rod(g,[s*R(w*.5),h,-2],[x,y,z],2.5,.8,t.shadow);ell(g,[x,y+3,z],[5,3,5],t.base);ell(g,[x,y+5,z],[3,1,3],t.trim);}break;
    case "crystal-fox":for(const s of sides)g.part("apex-tail-"+s,{pivot:[0,h,back+12],anim:{kind:"swing",axis:"y",amp:.19,speed:1.3,phase:s>0?0:Math.PI}},()=>{rod(g,[0,h,back+12],[s*(w+3),h+9,back+4],4,3,t.base);rod(g,[s*(w+3),h+9,back+4],[s*(w+7),h+17,back],3,.6,t.trim);gem(g,s*(w+7),h+17,back,3,t.light);});break;
    case "arcane-automaton":for(const s of sides)g.part("apex-aegis-"+s,{pivot:[s*w,h,2],anim:{kind:"swing",axis:"y",amp:.15,speed:1.1}},()=>{g.box(s*w-3,s*w+3,h-9,h+9,1,4,t.shadow);g.box(s*w-2,s*w+2,h-7,h+7,5,5,t.trim);gem(g,s*w,h,6,3,t.light);});break;
    case "neon-drone":for(let i=0;i<4;i++){const a=i*Math.PI/2;const p:Vec3=[R(Math.cos(a)*(w+7)),h+6,R(Math.sin(a)*(w+7))];g.part("apex-satellite-"+i,{pivot:p,anim:{kind:"orbit",axis:"y",center:[0,h+6,0],speed:.35,phase:a,upright:true},glow:true},()=>{ell(g,p,[3,2,5],t.shadow);gem(g,p[0],p[1]+2,p[2],2,t.light);});}break;
    case "coral-knight":case "phoenix-warrior":case "dragon-sage":case "dream-creature":fins(g,[0,h,-8],t,w+8,15,10,"apex-secondary-wings");break;
    case "abyssal-spirit":for(let i=0;i<6;i++){const a=i*Math.PI/3;const x=R(Math.cos(a)*w),z=R(Math.sin(a)*w);g.part("apex-tendril-"+i,{pivot:[R(x*.5),h,R(z*.5)],anim:{kind:"swing",axis:"z",amp:.18,speed:1.2,phase:a},glow:i%2===0},()=>{rod(g,[R(x*.5),h,R(z*.5)],[x,h-7,z],2,1.5,t.trim);rod(g,[x,h-7,z],[R(x*1.35),2,R(z*1.35)],1.5,.3,t.light);});}break;
    case "pearl-guardian":for(const s of sides)for(let i=0;i<2;i++){const x=s*(w-3),z=-8+i*12;g.disc(x,z,3,5,top+3,t.base);g.cone(x,z,5,top+4,7,t.trim);glow(g,`apex-spire-${s}-${i}`,[x,top+13,z],t,2);}break;
  }
  glow(g,"apex-crown",[0,top+6,R(front*.28)],t,3);spark(g,[0,h,0],t,true);
}
/** True only for alternate branch models. Primary apex is augmented after the existing builder. */
export function buildAlternateBranch(g:Grid,form:AvatarForm):boolean{
  const id=idFor(form),branch=form.options?.branch;
  if(!id||(branch!=="alternate"&&branch!=="alternate-apex"))return false;
  alternate(g,id,registry[id],branch==="alternate-apex");return true;
}
