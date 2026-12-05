import type { EvolutionCharacterId } from "./voxel-evolution-characters";
import type { AvatarForm, Grid, Paint, Vec3 } from "./voxel-forms";
import type { VoxelMorphStyle } from "./avatar-transition";

type VehicleKind = "car" | "ship" | "plane";
type CarStyle = "racer" | "rover" | "wedge" | "offroad" | "coupe" | "buggy" | "vintage" | "armored" | "cyber" | "reef" | "phantom" | "luxury" | "supercar" | "dragon" | "cloud";
type BoatStyle = "catamaran" | "crescent" | "speedboat" | "raft" | "sailboat" | "mushroom" | "paddle" | "ironclad" | "hydrofoil" | "reef" | "submersible" | "yacht" | "jet" | "longship" | "cloud";
type PlaneStyle = "starfighter" | "crescent" | "interceptor" | "canopy" | "crystal" | "spore" | "ornithopter" | "runic" | "prism" | "manta" | "nightwing" | "skyship" | "firebird" | "wyvern" | "dreamwing";
type Named = readonly [name: string, cs: string];
type Theme = {
  paint: Paint; shade: Paint; trim: Paint; glass: Paint; light: Paint;
  style: VoxelMorphStyle;
  car: readonly [CarStyle, width: number, length: number, roof: number, wheel: number, ...Named];
  ship: readonly [BoatStyle, width: number, length: number, height: number, ...Named];
  plane: readonly [PlaneStyle, span: number, length: number, body: number, ...Named];
};

// Every entry controls actual proportions, structures, moving assemblies and light sources.
// The same stable character ID is carried in FormOptions; no ownership or unlock changes.
const THEMES: Record<EvolutionCharacterId, Theme> = {
  "star-guardian": {paint:"#354b89",shade:"#222b57",trim:"#dfb75b",glass:"#ad9df6",light:"#fff0b1",style:"bloom",car:["racer",6,15,3,3,"Celestial Star Racer","Hvězdný závoďák"],ship:["catamaran",9,16,5,"Constellation Cruiser","Hvězdný katamarán"],plane:["starfighter",16,17,3,"Astral Starfighter","Astrální stíhač"]},
  "moon-spirit": {paint:"#3a5288",shade:"#253563",trim:"#b8d5ec",glass:"#a7e5ed",light:"#ecfaff",style:"spiral",car:["rover",7,12,6,4,"Lunar Rover","Měsíční rover"],ship:["crescent",6,18,4,"Moonlit Gondola","Měsíční gondola"],plane:["crescent",19,12,3,"Crescent Glider","Měsíční kluzák"]},
  "comet-knight": {paint:"#a84c42",shade:"#313850",trim:"#b4c6de",glass:"#5f7f9d",light:"#ffd48a",style:"weave",car:["wedge",7,16,3,3,"Meteor Hypercar","Meteorický supersport"],ship:["speedboat",5,19,3,"Comet Speedboat","Kometový člun"],plane:["interceptor",11,20,3,"Comet Interceptor","Kometový stíhač"]},
  "forest-guardian": {paint:"#648951",shade:"#634c38",trim:"#b6d77b",glass:"#96c5a0",light:"#dbf4a1",style:"cascade",car:["offroad",7,13,6,4,"Rootbound Off-Roader","Kořenový terénní vůz"],ship:["raft",10,15,4,"Living Timber Vessel","Živý lesní vor"],plane:["canopy",17,12,3,"Canopy Glider","Lesní kluzák"]},
  "crystal-fox": {paint:"#70b8ce",shade:"#515b9c",trim:"#b6f3f5",glass:"#9b89df",light:"#e5ffff",style:"bloom",car:["coupe",5,14,4,3,"Prismatic Crystal Coupe","Prizmatické kupé"],ship:["sailboat",5,15,5,"Crystal Sailboat","Křišťálová plachetnice"],plane:["crystal",15,15,2,"Aurora Jet","Polární tryskáč"]},
  "mushroom-mage": {paint:"#ca6356",shade:"#526f54",trim:"#f4d7a3",glass:"#d4e4b5",light:"#ffefb7",style:"cascade",car:["buggy",5,11,5,4,"Sporebuggy","Výtrusová bugina"],ship:["mushroom",7,12,4,"Mushroom Riverboat","Houbový říční člun"],plane:["spore",15,10,3,"Sporewing Aircraft","Výtrusové letadlo"]},
  "clockwork-explorer": {paint:"#ad7d48",shade:"#564233",trim:"#e2b76e",glass:"#79c4c6",light:"#ffdd94",style:"weave",car:["vintage",5,15,6,3,"Brass Gear Racer","Mosazný závoďák"],ship:["paddle",7,15,5,"Steam Paddleboat","Parní kolesový člun"],plane:["ornithopter",18,14,3,"Clockwork Ornithopter","Hodinová ornitoptéra"]},
  "arcane-automaton": {paint:"#716b89",shade:"#333245",trim:"#bd9b5b",glass:"#a88bff",light:"#e2c6ff",style:"weave",car:["armored",8,13,6,4,"Runic Armored Car","Runový obrněnec"],ship:["ironclad",7,17,5,"Arcane Ironclad","Arkánová pancéřová loď"],plane:["runic",14,16,4,"Rune-Powered Aircraft","Runové letadlo"]},
  "neon-drone": {paint:"#3d4c65",shade:"#202e46",trim:"#9b75e8",glass:"#46d7eb",light:"#7fffff",style:"weave",car:["cyber",7,14,4,3,"Neon Cybercar","Neonový kybervůz"],ship:["hydrofoil",5,15,3,"Holographic Speedboat","Holografický člun"],plane:["prism",13,18,2,"Prism Fighter","Prizmatický stíhač"]},
  "coral-knight": {paint:"#418b94",shade:"#285160",trim:"#f2a58e",glass:"#a3e6e5",light:"#ffdcc6",style:"cascade",car:["reef",6,13,5,3,"Reef Racer","Útesový závoďák"],ship:["reef",8,16,5,"Coral Warship","Korálová válečná loď"],plane:["manta",19,12,3,"Manta-Wing Glider","Mantový kluzák"]},
  "abyssal-spirit": {paint:"#48547e",shade:"#242c51",trim:"#70d9cd",glass:"#6ce8dd",light:"#9affea",style:"spiral",car:["phantom",5,16,4,3,"Deep-Sea Phantom Car","Přízračný hlubinný vůz"],ship:["submersible",5,18,5,"Abyssal Submersible","Hlubinný člun"],plane:["nightwing",17,13,2,"Spectral Nightwing","Přízračné noční křídlo"]},
  "pearl-guardian": {paint:"#b9ced4",shade:"#577e9c",trim:"#e9bf9f",glass:"#bcecf2",light:"#fff2e8",style:"bloom",car:["luxury",7,17,5,3,"Pearl Luxury Cruiser","Perlový luxusní vůz"],ship:["yacht",7,20,6,"Royal Pearl Yacht","Královská perlová jachta"],plane:["skyship",15,18,4,"Pearl Skyship","Perlová vzducholoď"]},
  "phoenix-warrior": {paint:"#db6a39",shade:"#8a323f",trim:"#ffb756",glass:"#f7a868",light:"#fff0a0",style:"bloom",car:["supercar",8,15,3,3,"Inferno Supercar","Ohnivý supersport"],ship:["jet",6,18,3,"Flamewake Vessel","Plamenný člun"],plane:["firebird",19,16,3,"Solar Firebird Jet","Sluneční fénix"]},
  "dragon-sage": {paint:"#4d9479",shade:"#305849",trim:"#d9c38b",glass:"#9edaae",light:"#d9ffbd",style:"spiral",car:["dragon",6,16,5,3,"Jade Dragon Racer","Nefritový dračí vůz"],ship:["longship",5,20,4,"Dragon-Head Longship","Dračí dlouhá loď"],plane:["wyvern",20,15,3,"Jade Wyvern Aircraft","Nefritová wyverna"]},
  "dream-creature": {paint:"#a294d4",shade:"#675e9b",trim:"#f1b8d9",glass:"#d7c7f5",light:"#fff0f8",style:"spiral",car:["cloud",6,12,6,3,"Dreamcloud Car","Snový obláčkový vůz"],ship:["cloud",9,13,4,"Dreamweaver Boat","Snový člun"],plane:["dreamwing",18,11,3,"Dreamwing Plane","Snové letadlo"]},
};

const KINDS = ["car","ship","plane"] as const;
const SIDES = [-1,1] as const;
const TIRE: Paint = "#202334";
const INK: Paint = "#25243a";
const WHITE: Paint = "#f7f6ff";
const round = Math.round;
const ell = (g: Grid, p: Vec3, s: Vec3, c: Paint) => g.ellipsoid(...p, ...s, c);
const box = (g: Grid, a: Vec3, b: Vec3, c: Paint) => g.box(Math.min(a[0],b[0]),Math.max(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[1],b[1]),Math.min(a[2],b[2]),Math.max(a[2],b[2]),c);
function bar(g:Grid,a:Vec3,b:Vec3,r:number,c:Paint) {
  const count=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])));
  for(let i=0;i<=count;i++){const t=i/count;ell(g,[round(a[0]+(b[0]-a[0])*t),round(a[1]+(b[1]-a[1])*t),round(a[2]+(b[2]-a[2])*t)],[r,r,r],c);}
}
function diamond(g:Grid,x:number,y:number,z:number,r:number,c:Paint) {
  for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++)for(let d=-r;d<=r;d++)if(Math.abs(a)+Math.abs(b)+Math.abs(d)<=r)g.set(x+a,y+b,z+d,c);
}
function star(g:Grid,x:number,y:number,z:number,r:number,c:Paint) {
  for(let d=-r;d<=r;d++){g.set(x+d,y,z,c);g.set(x,y+d,z,c);if(Math.abs(d)<r*.5){g.set(x+d,y+d,z,c);g.set(x+d,y-d,z,c);}}
}
function accents(g:Grid,id:EvolutionCharacterId,t:Theme,w:number,y:number,z:number) {
  // A different physical signature for each character, attached to the vehicle nose.
  g.part("signature",{pivot:[0,y,z],glow:true,halo:.55,twinkle:{speed:1.6,low:.8}},()=>{
    switch(id){
      case "star-guardian": star(g,0,y+1,z,4,t.light);break;
      case "moon-spirit": for(let x=-4;x<=4;x++)for(let dy=-4;dy<=4;dy++)if(x*x+dy*dy<=16&&(x-2)**2+(dy-1)**2>12)g.set(x,y+dy+2,z,t.light);break;
      case "comet-knight": for(const s of SIDES)bar(g,[s*4,y+3,z],[0,y,z+1],.6,t.light);break;
      case "forest-guardian": for(const s of SIDES){bar(g,[s*2,y,z],[s*5,y+5,z-1],1,t.shade);ell(g,[s*5,y+5,z-1],[2,1,2],t.light);}break;
      case "crystal-fox": for(const s of SIDES)diamond(g,s*3,y+3,z,3,t.light);diamond(g,0,y+1,z+1,2,t.glass);break;
      case "mushroom-mage": for(const s of SIDES){bar(g,[s*3,y,z],[s*3,y+2,z],.6,t.trim);ell(g,[s*3,y+3,z],[2,1,2],t.paint);g.set(s*3,y+4,z,t.light);}break;
      case "clockwork-explorer": for(let i=0;i<12;i++){const a=i*Math.PI/6;const x=round(Math.cos(a)*3),dy=round(Math.sin(a)*3);g.set(x,y+2+dy,z,t.trim);if(i%2===0)g.set(round(Math.cos(a)*4),y+2+round(Math.sin(a)*4),z,t.light);}g.set(0,y+2,z,t.glass);break;
      case "arcane-automaton": diamond(g,0,y+2,z,3,t.glass);for(const s of SIDES)bar(g,[s*5,y,z],[s*3,y+4,z],.5,t.light);break;
      case "neon-drone": for(const s of SIDES){bar(g,[s*2,y,z],[s*5,y+2,z],.4,t.light);bar(g,[s*5,y+2,z],[s*2,y+4,z],.4,t.trim);}break;
      case "coral-knight": for(const s of SIDES){bar(g,[s*2,y,z],[s*4,y+4,z],.8,t.trim);bar(g,[s*3,y+2,z],[s*6,y+3,z],.6,t.light);}break;
      case "abyssal-spirit": bar(g,[0,y,z],[0,y+4,z+1],.5,t.trim);ell(g,[0,y+4,z+2],[2,2,2],t.light);break;
      case "pearl-guardian": ell(g,[0,y+2,z],[3,3,2],t.light);for(const s of SIDES)bar(g,[s*3,y,z],[s*5,y+2,z],.7,t.trim);break;
      case "phoenix-warrior": for(const s of SIDES)for(let i=0;i<3;i++)bar(g,[0,y+i,z],[s*(3+i),y+3+i,z-1],.5,i===2?t.light:t.trim);break;
      case "dragon-sage": for(const s of SIDES){bar(g,[s*2,y,z],[s*4,y+5,z-1],.8,t.trim);g.set(s*2,y+2,z+2,t.light);}break;
      case "dream-creature": for(const s of SIDES)ell(g,[s*3,y+2,z],[3,2,1],t.trim);star(g,0,y+4,z+1,2,t.light);break;
    }
  });
  for(const s of SIDES){g.part("marker-"+s,{pivot:[s*Math.max(2,w-1),y,z],glow:true},()=>ell(g,[s*Math.max(2,w-1),y,z],[1,.65,1],t.light));}
}
function wheel(g:Grid,x:number,y:number,z:number,r:number,t:Theme) {
  const s=Math.sign(x);
  g.part("wheel-"+x+"-"+z,{pivot:[x,y,z],anim:{kind:"spin",axis:"x",speed:-3.8}},()=>{
    g.mat("tire",()=>g.cylinderX(x-1,x+1,y,z,r,TIRE));
    for(let a=0;a<8;a++){const theta=a*Math.PI/4;const dy=round(Math.cos(theta)*r),dz=round(Math.sin(theta)*r);g.set(x+s*2,y+dy,z+dz,t.shade);}
    const hub=x+s*2;
    g.mat("metal",()=>g.cylinderX(hub,hub,y,z,r-1,t.shade));
    for(let a=0;a<6;a++){const theta=a*Math.PI/3;g.line([hub,y,z],[hub,y+round(Math.cos(theta)*(r-1)),z+round(Math.sin(theta)*(r-1))],t.trim);}
    g.set(hub+s,y,z,t.light);
  });
}
function car(g:Grid,id:EvolutionCharacterId,t:Theme) {
  const [style,w,l,roof,r]=t.car;
  const tall=style==="rover"||style==="offroad"||style==="armored";
  const deck=r+2;
  for(let z=-l;z<=l;z++){
    const taper=style==="wedge"||style==="supercar"||style==="racer"?Math.max(3,round(w-(z>l*.45?(z-l*.45)*.38:0))):Math.max(3,w-round(Math.max(0,Math.abs(z)-l+3)*.65));
    g.mat("metal",()=>g.box(-taper,taper,r-1,deck,z,z,t.shade));
    const h=deck+1+(tall?1:0)+(z< -l*.5?1:0);
    g.mat("paint",()=>g.box(-taper,taper,deck,h,z,z,t.paint));
    if(z%2===0)for(const s of SIDES)g.set(s*taper,h,z,t.trim);
    g.set(0,h+1,z,t.trim);
  }
  const cabinZ=style==="vintage"?-4:style==="luxury"?-1:style==="wedge"?-3:0;
  const cabinWidth=style==="buggy"?3:w-2;
  const cabinLen=style==="luxury"?8:style==="rover"?6:4;
  if(style!=="buggy"){
    g.mat("glass",()=>ell(g,[0,deck+roof,cabinZ],[cabinWidth,roof-1,cabinLen],t.glass));
    for(const s of SIDES)bar(g,[s*cabinWidth,deck+1,cabinZ+cabinLen],[s*(cabinWidth-1),deck+roof+1,cabinZ],.6,t.shade);
    ell(g,[0,deck+roof+1,cabinZ],[Math.max(2,cabinWidth-1),1,cabinLen-1],t.paint);
  }else{
    for(const s of SIDES){bar(g,[s*3,deck,-5],[s*3,deck+roof+1,-2],.7,t.trim);bar(g,[s*3,deck+roof+1,-2],[s*3,deck,4],.7,t.trim);}
    bar(g,[-3,deck+roof+1,-2],[3,deck+roof+1,-2],.7,t.trim);
    ell(g,[0,deck+2,-1],[2,2,2],t.shade);
  }
  for(const s of SIDES){
    for(const z of [-l+4,l-4,...(style==="rover"||style==="armored"?[0]:[])])wheel(g,s*(w+1),r+1,z,r,t);
    if(tall)box(g,[s*(w+1),deck+1,-l+2],[s*(w+2),deck+2,l-2],t.trim);
    else bar(g,[s*w,deck+1,-l+2],[s*w,deck+1,l-2],.6,t.trim);
    if(style==="racer"||style==="supercar"||style==="cyber"||style==="wedge"){
      g.part("spoiler-"+s,{pivot:[s*(w-2),deck+3,-l+3],anim:{kind:"swing",axis:"x",amp:.10,speed:1.8}},()=>{
        box(g,[s*(w-2),deck+2,-l+2],[s*(w-2),deck+5,-l+3],t.shade);
        box(g,[s*w,deck+5,-l+4],[0,deck+5,-l+1],t.trim);
      });
    }
    if(style==="offroad"||style==="reef"||style==="dragon")for(let i=0;i<4;i++)bar(g,[s*w,deck+1,-l+3+i*5],[s*(w+2),deck+3,-l+3+i*5],.55,t.trim);
    if(style==="coupe"||style==="phantom")diamond(g,s*w,deck+2,-l+4,2,t.glass);
    if(style==="cloud")for(let i=0;i<3;i++)ell(g,[s*w,deck+2,-6+i*6],[2,2,3],t.trim);
    if(style==="vintage") {bar(g,[s*3,deck+1,l-2],[s*3,deck+4,2],1,t.trim);ell(g,[s*3,deck+3,l-1],[2,2,1],t.light);}
    if(style==="luxury")box(g,[s*w,deck+1,-l+2],[s*w,deck+2,l-3],t.trim);
    g.part("tail-light-"+s,{pivot:[s*(w-2),deck+1,-l],glow:true},()=>box(g,[s*(w-2),deck+1,-l],[s*(w-1),deck+2,-l],t.light));
    g.emit({at:[s*(w-2),deck,-l-1],area:[1,1,1],dir:[0,.12,-1],spread:.18,rate:3,life:.65,size:.32,colors:[t.light,t.paint],glow:true});
  }
  accents(g,id,t,w,deck+2,l);
}
function propeller(g:Grid,x:number,y:number,z:number,r:number,t:Theme,name:string) {
  g.part(name,{pivot:[x,y,z],anim:{kind:"spin",axis:"z",speed:6}},()=>{
    ell(g,[x,y,z],[1.3,1.3,1],t.shade);
    for(let a=0;a<3;a++){const theta=a*Math.PI*2/3;bar(g,[x,y,z],[x+round(Math.cos(theta)*r),y+round(Math.sin(theta)*r),z],.55,t.trim);}
  });
}
function hull(g:Grid,cx:number,w:number,l:number,deck:number,t:Theme,shape:BoatStyle) {
  for(let z=-l;z<=l;z++){
    const a=Math.abs(z)/l;
    const narrow=shape==="longship"||shape==="speedboat"||shape==="jet"||shape==="crescent";
    const width=Math.max(1,round(w*(1-(narrow?.88:.67)*Math.pow(a,shape==="ironclad"?6:2))));
    for(let y=1;y<=deck;y++){
      const section=Math.max(1,round(width*(.52+.48*y/deck)));
      g.box(cx-section,cx+section,y,y,z,z,y===deck?t.trim:y===1?t.shade:t.paint);
    }
    if(z%3===0)for(const s of SIDES)g.set(cx+s*width,deck+1,z,t.trim);
  }
}
function boat(g:Grid,id:EvolutionCharacterId,t:Theme) {
  const [style,w,l,h]=t.ship,deck=4;
  if(style==="catamaran"){
    for(const s of SIDES)hull(g,s*6,3,l,deck,t,style);
    box(g,[-7,deck,-8],[7,deck+1,8],t.trim);
  }else if(style==="raft"){
    for(let x=-w;x<=w;x+=3)ell(g,[x,2,0],[1.7,2,l],t.shade);
    box(g,[-w,deck-1,-l+2],[w,deck,l-2],t.paint);
    for(let z=-l+2;z<l;z+=4)box(g,[-w,deck+1,z],[w,deck+1,z],t.trim);
  }else hull(g,0,w,l,deck,t,style);
  const sailing=style==="sailboat"||style==="crescent"||style==="longship"||style==="raft"||style==="cloud";
  if(sailing){
    const mast=deck+h+6;
    bar(g,[0,deck,0],[0,mast,0],.6,t.shade);
    g.part("sail",{pivot:[0,deck+1,0],anim:{kind:"swing",axis:"y",amp:.17,speed:1.3}},()=>{
      for(let y=deck+3;y<=mast;y++){
        const span=Math.max(1,round((mast-y+1)*w/(h+4)));
        const shift=style==="crescent"?round(Math.sin((y-deck)/h)*2):0;
        for(let x=-span;x<=span;x++)g.set(x,y,shift+round(Math.cos(x/span*Math.PI/2)),Math.abs(x)===span?t.trim:t.glass);
      }
    });
    if(style==="longship")for(const s of SIDES)for(let i=0;i<6;i++)g.part("oar-"+s+"-"+i,{pivot:[s*w,deck,-8+i*3],anim:{kind:"swing",axis:"z",amp:.3,speed:2,phase:i*.4}},()=>bar(g,[s*w,deck,-8+i*3],[s*(w+4),1,-7+i*3],.65,t.shade));
  }else if(style==="mushroom"){
    for(const s of SIDES){bar(g,[s*3,deck,-2],[s*3,deck+h+1,-2],.7,t.trim);ell(g,[s*3,deck+h+2,-2],[4,2,4],t.paint);for(let i=0;i<3;i++)g.set(s*3+i-1,deck+h+4,-2,t.light);}
  }else if(style==="submersible"){
    ell(g,[0,deck+1,0],[w-1,h,l-4],t.shade);
    for(let z=-l+5;z<=l-5;z+=5)for(const s of SIDES)ell(g,[s*w,deck+2,z],[1,1,2],t.glass);
    bar(g,[0,deck+h,-3],[0,deck+h+3,-3],.8,t.trim);
  }else{
    const bridge=style==="yacht"?8:style==="ironclad"?5:style==="speedboat"||style==="jet"?3:4;
    ell(g,[0,deck+2,-2],[w-2,h,bridge],t.paint);
    g.mat("glass",()=>ell(g,[0,deck+h,bridge-2],[Math.max(2,w-3),2,3],t.glass));
    box(g,[-w+2,deck+h+1,-bridge-2],[w-2,deck+h+1,0],t.trim);
    if(style==="paddle")for(const s of SIDES)wheel(g,s*(w+1),deck+1,-2,4,t);
    if(style==="ironclad")for(const s of SIDES){box(g,[s*(w-2),deck+1,-5],[s*w,deck+2,5],t.shade);for(let z=-4;z<=4;z+=4)ell(g,[s*w,deck+2,z],[1,1,1],t.trim);}
    if(style==="hydrofoil")for(const s of SIDES){bar(g,[s*2,2,-5],[s*(w+4),0,-2],.7,t.shade);bar(g,[s*(w+4),0,-2],[s*(w+4),0,4],.8,t.trim);}
    if(style==="reef")for(const s of SIDES)for(let i=0;i<3;i++)bar(g,[s*w,deck,-6+i*5],[s*(w+2),deck+3,-5+i*5],.8,t.trim);
  }
  if(style==="crescent"||style==="longship"){bar(g,[0,deck,l-3],[0,deck+6,l+1],1,t.trim);bar(g,[0,deck,-l+3],[0,deck+5,-l-1],.8,t.trim);}
  for(const s of SIDES){
    if(!sailing&&style!=="paddle")propeller(g,s*2,2,-l-1,2,t,"screw-"+s);
    g.emit({at:[s*Math.max(2,w-2),1,-l+1],dir:[s*.25,.22,-.8],area:[1,1,2],spread:.45,rate:4,life:.8,size:.35,colors:[t.glass,WHITE],glow:false});
  }
  g.ring({at:[0,.25,0],color:t.glass,from:w,to:w+7,period:2.5,count:2,opacity:.22});
  accents(g,id,t,w,deck+1,l);
}
function plane(g:Grid,id:EvolutionCharacterId,t:Theme) {
  const [style,span,l,b]=t.plane,cy=4;
  const broad=style==="manta"||style==="nightwing"||style==="crescent"||style==="dreamwing";
  for(let z=-l;z<=l;z++){
    const f=1-Math.pow(Math.abs(z)/l,2);
    const r=Math.max(1,round(b*Math.sqrt(f)));
    ell(g,[0,cy,z],[r,Math.max(1,r-1),0],z< -l+3?t.shade:t.paint);
    if(z%2===0)g.set(0,cy+Math.max(1,r-1)+1,z,t.trim);
  }
  g.mat("glass",()=>ell(g,[0,cy+b,round(l*.28)],[Math.max(1,b-1),2,4],t.glass));
  for(const s of SIDES){
    const winged=style==="canopy"||style==="ornithopter"||style==="firebird"||style==="wyvern"||style==="dreamwing"||style==="spore";
    g.part("wing-"+s,{pivot:[s*b,cy,0],anim:{kind:"swing",axis:"z",amp:winged?.13:.035,speed:style==="ornithopter"?3:1.5,phase:s<0?0:Math.PI}},()=>{
      for(let x=b;x<=span;x++){
        const k=(x-b)/(span-b),sweep=style==="crescent"?round(Math.sin(k*Math.PI/2)*l*.65):style==="starfighter"||style==="prism"||style==="interceptor"?round(k*l*.65):round(k*l*.36);
        const mid=style==="crescent"?sweep:-sweep;
        const chord=Math.max(1,round((broad?l*.7:winged?l*.46:l*.37)*(1-k*.85)));
        for(let z=mid-chord;z<=mid+chord;z++){
          const y=cy+round(k*(style==="firebird"||style==="wyvern"?4:1));
          g.set(s*x,y,z,z===mid-chord||z===mid+chord?t.trim:t.paint);
          if(k<.65)g.set(s*x,y-1,z,t.shade);
          if((x+z)%5===0)g.fine(s*x,y+.25,z+.25,t.glass);
        }
        if(winged&&x%3===0)bar(g,[s*x,cy+round(k*2),mid],[s*x,cy+round(k*2),mid-chord-2],.55,t.trim);
      }
      if(style==="crystal"||style==="prism")for(let i=0;i<3;i++)diamond(g,s*(span-2-i*3),cy+2,-3-i,2,t.glass);
      if(style==="spore"||style==="dreamwing")for(let i=0;i<3;i++)ell(g,[s*(span-3-i*4),cy+1,-2],[2,1,2],t.trim);
      if(style==="wyvern")bar(g,[s*(span-4),cy+2,-2],[s*span,cy+5,-8],.5,t.trim);
    });
    bar(g,[s,cy,-l+4],[s*(b+4),cy+1,-l+2],.65,t.trim);
    if(style==="runic"||style==="interceptor"||style==="starfighter"||style==="prism"||style==="skyship"){
      ell(g,[s*(b+2),cy,-l+5],[2,2,5],t.shade);ell(g,[s*(b+2),cy,-l],[1,1,1],t.light);
    }else if(style==="ornithopter"||style==="canopy"||style==="spore")propeller(g,s*(b+3),cy,2,3,t,"prop-"+s);
    g.emit({at:[s*(b+1),cy,-l],dir:[0,.03,-1.4],area:[1,1,1],spread:.18,rate:5,life:.7,size:.3,colors:[t.light,t.glass],glow:true});
  }
  if(style==="skyship")ell(g,[0,cy+7,-1],[4,3,l-5],t.trim);
  else if(!broad){for(let y=cy+1;y<=cy+5;y++)box(g,[0,y,-l+3],[0,y,-l+7-round((y-cy)/2)],t.paint);}
  accents(g,id,t,b,cy+2,l);
}
export function themedVehicleForms(id:EvolutionCharacterId): AvatarForm[] {
  return KINDS.map(kind=>({kind,options:{vehicleTheme:id}}));
}
export function themedVehicleSpec(form: AvatarForm) {
  const id=form.options?.vehicleTheme;
  const kind=form.kind;
  if(!id||!Object.hasOwn(THEMES,id)||(kind!=="car"&&kind!=="ship"&&kind!=="plane"))return undefined;
  const theme=THEMES[id];
  const names=kind==="car"?theme.car.slice(5):theme[kind].slice(4);
  return {name:String(names[0]),cs:String(names[1]),accent:theme.light,style:theme.style,duration:kind==="plane"?2.45:kind==="ship"?2.30:2.15,resolution:2.0,lift:kind==="plane"?.12:kind==="ship"?.045:0,yaw:.52};
}
export function buildThemedVehicle(g:Grid,form:AvatarForm):boolean {
  const id=form.options?.vehicleTheme;
  if(!id||!Object.hasOwn(THEMES,id))return false;
  const theme=THEMES[id];
  switch(form.kind){
    case "car":car(g,id,theme);return true;
    case "ship":boat(g,id,theme);return true;
    case "plane":plane(g,id,theme);return true;
    default:return false;
  }
}
