import type { EvolutionCharacterId } from './voxel-evolution-characters';
import { branchShowcaseForms } from "./voxel-evolution-branches";
import { themedVehicleForms } from './voxel-companion-vehicles';
import type { Grid, Paint, Vec3, FormMotion, AvatarForm, FigureTraits } from './voxel-forms';
import type { VoxelMorphStyle } from './avatar-transition';

// Native half-cell Grid; authored forms face +Z. IDs, sizes and choreography live here.
// This module imports only types to avoid initialization cycles with voxel-forms.
export type EvolutionFormKind = `evolved-${EvolutionCharacterId}`;
type Spec = { name: string; cs: string; accent: Paint; resolution: number; lift: number; yaw: number; motion: FormMotion; style: VoxelMorphStyle; duration: number; secondary: AvatarForm['kind']; idle: 'ground' | 'float' | 'mechanical' | 'winged' };
export const EVOLUTION_FORM_SPECS = {
  'evolved-star-guardian': { name: 'Astral Seraph', cs: 'Hvězdný seraf', accent: '#e9c2ff', resolution: 2.6, lift: .035, yaw: .30, motion: 'hover', style: 'bloom', duration: 2.25, secondary: 'observatory', idle: 'winged' },
  'evolved-moon-spirit': { name: 'Lunar Ark', cs: 'Měsíční archa', accent: '#b3e8ff', resolution: 2.25, lift: .09, yaw: .32, motion: 'hover', style: 'spiral', duration: 2.15, secondary: 'sky-citadel', idle: 'float' },
  'evolved-comet-knight': { name: 'Meteor Interceptor', cs: 'Meteorický stíhač', accent: '#ffb46b', resolution: 2.6, lift: .08, yaw: .5, motion: 'hover', style: 'weave', duration: 1.85, secondary: 'orbital-greenhouse', idle: 'mechanical' },
  'evolved-forest-guardian': { name: 'Ancient Grove Titan', cs: 'Prastarý lesní titán', accent: '#b9ed91', resolution: 2.6, lift: 0, yaw: .25, motion: 'still', style: 'cascade', duration: 2.4, secondary: 'lantern-moth', idle: 'ground' },
  'evolved-crystal-fox': { name: 'Prismatic Kitsune', cs: 'Křišťálová kitsune', accent: '#b1f5ff', resolution: 2.6, lift: 0, yaw: .4, motion: 'still', style: 'bloom', duration: 2.1, secondary: 'frost-mammoth', idle: 'ground' },
  'evolved-mushroom-mage': { name: 'Sporewood Walker', cs: 'Houbový poutník', accent: '#f9d99d', resolution: 2.4, lift: 0, yaw: .32, motion: 'still', style: 'cascade', duration: 2.15, secondary: 'lantern-moth', idle: 'ground' },
  'evolved-clockwork-explorer': { name: 'Brass Ornithopter', cs: 'Mosazná ornitoptéra', accent: '#ffd08a', resolution: 2.65, lift: .12, yaw: .5, motion: 'hover', style: 'weave', duration: 2.0, secondary: 'clockwork-airship', idle: 'mechanical' },
  'evolved-arcane-automaton': { name: 'Runic Siege Colossus', cs: 'Runový kolos', accent: '#dab9ff', resolution: 2.8, lift: 0, yaw: .25, motion: 'still', style: 'weave', duration: 2.45, secondary: 'clockwork-beetle', idle: 'mechanical' },
  'evolved-neon-drone': { name: 'Prism Sentinel', cs: 'Prizmatický strážce', accent: '#5ceaff', resolution: 2.6, lift: .14, yaw: .42, motion: 'hover', style: 'weave', duration: 1.7, secondary: 'clockwork-airship', idle: 'mechanical' },
  'evolved-coral-knight': { name: 'Reef Leviathan', cs: 'Útesový leviatan', accent: '#ffb8ac', resolution: 2.7, lift: .10, yaw: .5, motion: 'hover', style: 'cascade', duration: 2.15, secondary: 'reef-gate', idle: 'winged' },
  'evolved-abyssal-spirit': { name: 'Abyssal Lantern', cs: 'Lucerna hlubiny', accent: '#76eee1', resolution: 2.35, lift: .11, yaw: .28, motion: 'hover', style: 'spiral', duration: 2.25, secondary: 'reef-gate', idle: 'float' },
  'evolved-pearl-guardian': { name: 'Pearl Tide Shrine', cs: 'Perlová svatyně', accent: '#ffdfed', resolution: 2.45, lift: 0, yaw: .32, motion: 'still', style: 'bloom', duration: 2.25, secondary: 'reef-gate', idle: 'float' },
  'evolved-phoenix-warrior': { name: 'Solar Firebird', cs: 'Sluneční fénix', accent: '#ffcb75', resolution: 2.85, lift: .10, yaw: .40, motion: 'hover', style: 'bloom', duration: 2.35, secondary: 'sky-citadel', idle: 'winged' },
  'evolved-dragon-sage': { name: 'Jade Sky Wyvern', cs: 'Nefritová wyverna', accent: '#c4f1b6', resolution: 3.1, lift: .10, yaw: .48, motion: 'hover', style: 'spiral', duration: 2.4, secondary: 'aurora-drake', idle: 'winged' },
  'evolved-dream-creature': { name: 'Dreamweaver Moth', cs: 'Snová můra', accent: '#ffd0ea', resolution: 2.7, lift: .11, yaw: .30, motion: 'hover', style: 'spiral', duration: 2.15, secondary: 'orbital-greenhouse', idle: 'float' },
} as const satisfies Record<EvolutionFormKind, Spec>;

export const EVOLUTION_FORM_IDS = Object.keys(EVOLUTION_FORM_SPECS) as EvolutionFormKind[];
export function isEvolutionForm(kind: string): kind is EvolutionFormKind { return Object.prototype.hasOwnProperty.call(EVOLUTION_FORM_SPECS, kind); }
export function evolutionFormSpec(kind: string): Spec | undefined { return isEvolutionForm(kind) ? EVOLUTION_FORM_SPECS[kind] : undefined; }
export const evolutionFormKind = (id: EvolutionCharacterId): EvolutionFormKind => `evolved-${id}`;
export const EVOLUTION_SHOWCASE: Record<EvolutionCharacterId, { name: string; cs: string; bg: string; skin: string }> = {
  'star-guardian': {name:'Star Guardian',cs:'Hvězdný strážce',bg:'#5269bd',skin:'#eab89a'},
  'moon-spirit': {name:'Moon Spirit',cs:'Měsíční duch',bg:'#344b83',skin:'#c7e4f0'},
  'comet-knight': {name:'Comet Knight',cs:'Kometový rytíř',bg:'#333b56',skin:'#8699b9'},
  'forest-guardian': {name:'Forest Guardian',cs:'Lesní strážce',bg:'#467c48',skin:'#73513c'},
  'crystal-fox': {name:'Crystal Fox',cs:'Křišťálová liška',bg:'#84c5db',skin:'#d5efff'},
  'mushroom-mage': {name:'Mushroom Mage',cs:'Houbový mág',bg:'#b74b4d',skin:'#f9d9a8'},
  'clockwork-explorer': {name:'Clockwork Explorer',cs:'Hodinový průzkumník',bg:'#79543a',skin:'#eab89a'},
  'arcane-automaton': {name:'Arcane Automaton',cs:'Arkánový automat',bg:'#49495f',skin:'#807792'},
  'neon-drone': {name:'Neon Drone',cs:'Neonový dron',bg:'#344156',skin:'#71ebff'},
  'coral-knight': {name:'Coral Knight',cs:'Korálový rytíř',bg:'#287b88',skin:'#ffb8ad'},
  'abyssal-spirit': {name:'Abyssal Spirit',cs:'Duch hlubiny',bg:'#39416d',skin:'#70e6de'},
  'pearl-guardian': {name:'Pearl Guardian',cs:'Perlový strážce',bg:'#7eafbc',skin:'#efe3d5'},
  'phoenix-warrior': {name:'Phoenix Warrior',cs:'Fénixový bojovník',bg:'#db5b41',skin:'#ffe1a0'},
  'dragon-sage': {name:'Dragon Sage',cs:'Dračí mudrc',bg:'#4e8d7b',skin:'#dbcc9c'},
  'dream-creature': {name:'Dream Creature',cs:'Snová bytost',bg:'#ac9bd7',skin:'#e4d8ff'},
};
// A non-persistent showcase; this does not add ownership, unlock rules or saved avatar IDs.
export function evolutionPreviewTraits(id: EvolutionCharacterId): FigureTraits { const {bg,skin}=EVOLUTION_SHOWCASE[id]; return {id,bg,skin,head:'round',ears:'none',eyes:'big',mouth:'smile'}; }
const SHOWCASE_FORMS = Object.fromEntries(EVOLUTION_FORM_IDS.map(kind => [kind.slice(8), [{kind}, {kind: EVOLUTION_FORM_SPECS[kind].secondary}, ...themedVehicleForms(kind.slice(8) as EvolutionCharacterId), ...branchShowcaseForms(kind.slice(8) as EvolutionCharacterId)]])) as Record<EvolutionCharacterId, AvatarForm[]>;
export function evolutionShowcaseForms(id: EvolutionCharacterId): AvatarForm[] { return SHOWCASE_FORMS[id]; }
export function evolutionIdle(id: string | undefined) { const kind = `evolved-${id ?? ''}`; return evolutionFormSpec(kind)?.idle ?? 'ground'; }

const S = [-1,1] as const, R=Math.round;
const GOLD: Paint='#dfad55', IVORY: Paint='#fff0c8', INK: Paint='#20263b', SILVER: Paint='#c2d2e1';
type P2=[number,number];
const ell=(g:Grid,p:Vec3,r:Vec3,c:Paint|((x:number,y:number,z:number)=>Paint),upper=false)=>g.ellipsoid(...p,...r,c,upper);
function rod(g:Grid,a:Vec3,b:Vec3,r0:number,r1:number,c:Paint){const n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])));for(let i=0;i<=n;i++){const t=i/n,q=r0+(r1-r0)*t;ell(g,[R(a[0]+(b[0]-a[0])*t),R(a[1]+(b[1]-a[1])*t),R(a[2]+(b[2]-a[2])*t)],[q,q,q],c);}}
function poly(g:Grid,pts:P2[],z0:number,z1:number,c:Paint|((x:number,y:number)=>Paint)){for(let y=Math.floor(Math.min(...pts.map(p=>p[1])));y<=Math.ceil(Math.max(...pts.map(p=>p[1])));y++)for(let x=Math.floor(Math.min(...pts.map(p=>p[0])));x<=Math.ceil(Math.max(...pts.map(p=>p[0])));x++){let inPoly=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const [a,b]=pts[i],[d,e]=pts[j];if((b>y+.001)!==(e>y+.001)&&x+.001<(d-a)*(y+.001-b)/(e-b)+a)inPoly=!inPoly;}if(inPoly)for(let z=z0;z<=z1;z++)g.set(x,y,z,typeof c==='function'?c(x,y):c);}}
function diamond(g:Grid,p:Vec3,rx:number,ry:number,rz:number,c:Paint,hi:Paint){for(let x=-rx;x<=rx;x++)for(let y=-ry;y<=ry;y++)for(let z=-rz;z<=rz;z++)if(Math.abs(x)/rx+Math.abs(y)/ry+Math.abs(z)/rz<=1.05)g.set(p[0]+x,p[1]+y,p[2]+z,x<0&&y>=0?hi:c);}
function star(g:Grid,x:number,y:number,z:number,r:number,c:Paint){const pts:P2[]=[];for(let i=0;i<8;i++){const a=i*Math.PI/4+Math.PI/2,d=i%2?r*.35:r;pts.push([x+Math.cos(a)*d,y+Math.sin(a)*d]);}poly(g,pts,z,z+1,c);}
function ringXY(g:Grid,x:number,y:number,z:number,r:number,thick:number,c:Paint){for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){const d=Math.hypot(a,b);if(d<=r+.25&&d>=r-thick)g.set(x+a,y+b,z,c);}}
function core(g:Grid,name:string,p:Vec3,r:Vec3,c:Paint,hi:Paint){g.part(name,{pivot:p,glow:true,halo:.9,twinkle:{speed:1.3,low:.75}},()=>diamond(g,p,r[0],r[1],r[2],c,hi));g.light({at:p,color:c,intensity:1.25,range:11,part:name});}
function sparks(g:Grid,p:Vec3,c:Paint,d:Paint,rate=4){g.emit({at:p,area:[16,9,12],dir:[0,.9,0],spread:.55,rate,life:1.3,size:.24,colors:[c,d],glow:true,swirl:.8});}
function rivets(g:Grid,x0:number,x1:number,y:number,z:number,c:Paint){for(let x=x0;x<=x1;x+=3)g.fine(x+.25,y+.25,z+.25,c);}
function eye(g:Grid,x:number,y:number,z:number,c:Paint){ell(g,[x,y,z],[2,1.8,1],INK);g.set(x,y,z+1,c);g.fine(x-.25,y+.75,z+1.25,'#ffffff');}
function feathers(g:Grid,s:number,p:Vec3, tips:Vec3[],colors:Paint[],width=2){for(let i=0;i<tips.length;i++){const t=tips[i];rod(g,[p[0]+s*(i%3),p[1]-R(i/2),p[2]],t,width,.38,colors[i%colors.length]);rod(g,[p[0]+s*2,p[1]-R(i/2),p[2]+1],[t[0],t[1],t[2]+1],.55,.18,colors[colors.length-1]);}}

function seraph(g:Grid){
  const navy:Paint='#344479',light:Paint='#e3ccff',violet:Paint='#9077c7';
  ell(g,[0,20,0],[6,9,4],navy);ell(g,[0,21,4],[4,5,2],GOLD);star(g,0,22,6,3,IVORY);
  for(const s of S){g.part(`leg-${s}`,{pivot:[s*3,14,0],anim:{kind:'swing',axis:'x',amp:.08,speed:1.7,phase:s<0?0:Math.PI}},()=>{rod(g,[s*3,15,0],[s*3,4,0],2.2,1.5,navy);ell(g,[s*3,3,2],[2,2,3],GOLD);});
  g.part(`gauntlet-${s}`,{pivot:[s*6,25,0],anim:{kind:'swing',axis:'z',amp:.11,speed:1.4,phase:s<0?0:Math.PI}},()=>{rod(g,[s*6,25,0],[s*9,17,1],2.3,1.8,navy);ell(g,[s*6,25,0],[3,3,3],GOLD);diamond(g,[s*9,16,2],2,3,2,violet,light);});
  for(let layer=0;layer<2;layer++)g.part(`wing-${s}-${layer}`,{pivot:[s*3,22,-3],anim:{kind:'swing',axis:'y',amp:layer?.14:.24,speed:2.1,phase:s<0?0:Math.PI},bob:{amp:.18,speed:2.1}},()=>{const p:Vec3=[s*4,24-layer*5,-4-layer*2];const tips=Array.from({length:7},(_,i):Vec3=>[s*(23-i*2),38-layer*15-i*3,-6-layer*2]);feathers(g,s,p,tips,[violet,'#b3a5e9',light,IVORY],2.2);rod(g,p,[s*13,31-layer*12,-5-layer*2],1.3,.7,GOLD);});}
  g.part('mask',{pivot:[0,28,0],anim:{kind:'swing',axis:'y',amp:.07,speed:1.3}},()=>{ell(g,[0,34,0],[6,7,5],light);ell(g,[0,34,3],[5,4,3],navy);for(const s of S){eye(g,s*2,35,6,IVORY);rod(g,[s*3,39,-1],[s*8,43,-3],1.5,.5,GOLD);}star(g,0,40,4,3,GOLD);});
  g.part('astral-diadem',{pivot:[0,40,-2],anim:{kind:'spin',axis:'z',speed:.27},glow:true,halo:.75},()=>{ringXY(g,0,40,-3,11,1,GOLD);for(let i=0;i<8;i++){const a=i*Math.PI/4;star(g,R(11*Math.cos(a)),40+R(11*Math.sin(a)),-2,2,light);}});sparks(g,[0,27,0],light,IVORY);
}
function lunarArk(g:Grid){
  const navy:Paint='#344b83',deep:Paint='#202a58',ice:Paint='#9fdce6',moon:Paint='#e9f5ff';
  // Hollow crescent hull in the vertical plane, with an open silhouette and an inhabited cabin.
  for(let x=-19;x<=19;x++)for(let y=-19;y<=19;y++)if(x*x+y*y<=361&&(x-8)**2+(y-4)**2>=18**2){const zR=1+R(3*Math.sqrt(Math.max(0,1-(x*x+y*y)/400)));for(let z=-zR;z<=zR;z++)g.set(x,y+21,z,Math.hypot(x,y)>17?moon:z===zR?ice:navy);}
  ell(g,[-6,11,0],[8,4,5],deep);ell(g,[-6,13,0],[7,2,4],GOLD);g.mat('glass',()=>ell(g,[-6,17,1],[5,4,4],ice));for(const s of S){rod(g,[-6+s*5,13,0],[-6+s*7,20,-1],.7,.7,GOLD);rivets(g,-11,-1,12,4,moon);}
  g.part('moon-sail',{pivot:[-10,15,-2],anim:{kind:'swing',axis:'y',amp:.1,speed:1.1}},()=>{rod(g,[-10,15,-2],[-10,30,-2],.65,.65,GOLD);poly(g,[[-10,30],[-10,16],[1,19],[-2,27]],-2,-1,(x,y)=>x===-9||y===19?moon:ice);star(g,-6,23,0,2,IVORY);});
  g.part('satellite',{pivot:[11,27,0],anim:{kind:'orbit',axis:'z',center:[0,23,0],speed:.35,upright:true},glow:true},()=>ell(g,[11,27,0],[2,2,2],moon));core(g,'moon-heart',[3,22,0],[3,4,3],ice,moon);sparks(g,[-7,12,1],ice,moon);
}
function interceptor(g:Grid){
  const plate:Paint='#8198bb',steel:Paint='#424e6b',red:Paint='#b94940',fire:Paint='#ff9f4f';
  g.mat('metal',()=>{ell(g,[0,10,1],[5,5,16],steel);ell(g,[0,11,5],[4,3,12],plate);rod(g,[0,10,12],[0,10,24],3,.6,SILVER);});g.mat('glass',()=>ell(g,[0,14,8],[3.5,3.3,6],'#659bca'));
  for(const s of S){g.part(`swept-wing-${s}`,{pivot:[s*4,10,0],anim:{kind:'swing',axis:'z',amp:.085,speed:1.7,phase:s<0?0:Math.PI}},()=>{for(let x=4;x<=19;x++){const z0=-14+R((x-4)*.35),z1=7-R((x-4)*.85);for(let z=z0;z<=z1;z++){g.set(s*x,10,z,z===z0||x===19?GOLD:z===z1?SILVER:plate);g.set(s*x,9,z,steel);}}rod(g,[s*4,11,-7],[s*17,11,-10],1,1,red);ell(g,[s*12,9,-9],[3,3,6],steel);rod(g,[s*12,10,-10],[s*12,16,-14],1.5,.8,red);});
  g.part(`engine-${s}`,{pivot:[s*12,9,-15],glow:true,twinkle:{speed:3,low:.6}},()=>{ell(g,[s*12,9,-15],[2,2,2],fire);rod(g,[s*12,9,-15],[s*12,9,-23],2,.3,fire);});g.emit({at:[s*12,9,-17],dir:[0,0,-7],spread:1,rate:12,life:.65,size:.5,grow:.3,colors:[fire,IVORY],glow:true});}
  g.box(-1,1,16,20,-9,-5,red);rivets(g,-3,3,12,-13,GOLD);core(g,'nose-reactor',[0,10,22],[1,1,2],fire,IVORY);
}
function groveTitan(g:Grid){
  const bark:Paint='#79553d',root:Paint='#493c35',leaf:Paint='#4c8750',lime:Paint='#b5e78a';
  for(const s of S)g.part(`root-foot-${s}`,{pivot:[s*7,14,0],anim:{kind:'swing',axis:'x',amp:.038,speed:1.2}},()=>{rod(g,[s*7,15,0],[s*9,4,0],5,4,bark);for(let k=-1;k<=1;k++)rod(g,[s*9,5,0],[s*9+k*4,1,8],2,.8,root);});
  g.mat('wood',()=>{ell(g,[0,25,0],[12,16,8],(x,y,z)=>(x+z)%5===0?root:bark);for(const s of S)rod(g,[s*7,15,6],[s*10,33,3],2,2,root);});
  ell(g,[0,23,7],[6,8,2],root);core(g,'forest-heart',[0,24,10],[4,6,2],'#80d69c',lime);
  for(const s of S){g.part(`canopy-arm-${s}`,{pivot:[s*11,32,0],anim:{kind:'swing',axis:'z',amp:.09,speed:1.25}},()=>{rod(g,[s*10,32,0],[s*18,23,0],5,3.5,bark);rod(g,[s*18,23,0],[s*17,12,4],3.5,4,bark);for(let k=-1;k<=1;k++)rod(g,[s*17+k*2,13,4],[s*17+k*3,8,7],1.3,.8,root);for(let i=0;i<3;i++){rod(g,[s*(11+i*2),31+i,0],[s*(17+i*3),40+i*3,-2],2,.8,bark);ell(g,[s*(17+i*3),40+i*3,-2],[6,4,5],i%2?lime:leaf);}});}
  g.part('ancient-mask',{pivot:[0,38,0],anim:{kind:'swing',axis:'y',amp:.045,speed:.9}},()=>{ell(g,[0,41,0],[9,9,7],bark);for(const s of S){rod(g,[s*2,44,6],[s*7,45,5],2,2,root);eye(g,s*4,41,7,lime);rod(g,[s*5,47,0],[s*12,54,-3],2.5,1.3,bark);ell(g,[s*12,54,-3],[6,4,5],leaf);}for(let x=-4;x<=4;x++)g.set(x,36,6,root);ell(g,[0,49,-2],[9,4,7],leaf);});
  for(let i=0;i<10;i++){const x=R(Math.sin(i*2.4)*10),y=14+i*3,z=R(Math.cos(i*2.4)*6);ell(g,[x,y,z],[2,1,2],leaf);g.fine(x,y+1,z,lime);}sparks(g,[0,35,3],lime,'#e5bd7b');
}
function kitsune(g:Grid){
  const body:Paint='#83bfd6',dark:Paint='#5286aa',ice:Paint='#e0f6ff',gem:Paint='#9e8fe5',shine:Paint='#b1fff3';
  ell(g,[0,15,-4],[8,6,13],(x,y,z)=>y< -2?ice:Math.abs(x)>6?dark:body);ell(g,[0,19,6],[7,9,7],ice);
  for(const s of S)for(const z of [-11,7])g.part(`paw-${s}-${z}`,{pivot:[s*6,14,z],anim:{kind:'swing',axis:'x',amp:.075,speed:1.8,phase:s*z>0?0:Math.PI}},()=>{rod(g,[s*6,14,z],[s*6,4,z],3,1.9,body);ell(g,[s*6,3,z+2],[3,2,4],dark);rivets(g,s*6-2,s*6+2,2,z+5,ice);});
  g.part('fox-mask',{pivot:[0,23,9],anim:{kind:'swing',axis:'y',amp:.09,speed:1.6}},()=>{ell(g,[0,26,10],[8,7,7],body);ell(g,[0,22,17],[5,3,6],ice);ell(g,[0,24,22],[2.5,2,1.5],INK);for(const s of S){poly(g,[[s*3,30],[s*9,27],[s*10,42],[s*5,39]],6,10,dark);poly(g,[[s*4,30],[s*8,30],[s*9,38]],11,11,gem);eye(g,s*5,27,16,shine);rod(g,[s*5,23,14],[s*9,21,9],2,1,ice);}diamond(g,[0,31,16],3,5,2,gem,shine);});
  for(let i=0;i<7;i++){const a=(i-3)*.33,x=R(Math.sin(a)*24),z=-16-R(Math.cos(a)*15),y=20+R(Math.cos(a)*12);g.part(`prism-tail-${i}`,{pivot:[0,16,-14],anim:{kind:'swing',axis:'y',amp:.14,speed:1.6,phase:i*.7}},()=>{rod(g,[R((i-3)*1.3),16,-13],[R(x*.6),19,z+4],3.5,4,body);rod(g,[R(x*.6),19,z+4],[x,y,z],4,1.8,ice);diamond(g,[x,y,z],3,5,3,gem,shine);});}
  for(const s of S)for(let i=0;i<4;i++)diamond(g,[s*(3+i),22-i,-3-i*4],2,4,2,gem,shine);sparks(g,[0,25,-10],shine,gem);
}
function sporeWalker(g:Grid){
  const bark:Paint='#785742',wood:Paint='#b48e65',cap:Paint='#c3564a',cream:Paint='#f4d8a2',moss:Paint='#558c55';
  for(const s of S)for(const z of [-7,6])g.part(`walker-root-${s}-${z}`,{pivot:[s*7,13,z],anim:{kind:'swing',axis:'x',amp:.08,speed:1.5,phase:s*z>0?0:Math.PI}},()=>{rod(g,[s*7,13,z],[s*11,6,z],3,2,bark);rod(g,[s*11,6,z],[s*11,2,z+3],2,1.4,wood);ell(g,[s*11,2,z+2],[3,1.5,4],bark);});
  ell(g,[0,20,0],[12,10,10],wood);for(let y=13;y<=29;y++)for(const s of S)g.set(s*8,y,6,y%3?bark:cream);ell(g,[0,26,0],[13,3,11],moss);ell(g,[0,29,0],[18,4,15],cream);ell(g,[0,31,-1],[18,13,15],(x,y,z)=>y>5&&x<1?'#e98b66':cap,true);for(const p of [[-10,37,8],[0,43,5],[10,36,7],[-13,34,-1],[7,38,-8],[-5,40,-8]] as Vec3[])ell(g,p,[3,1.4,3],cream);
  // Front doorway, eyes and window framing are actual voxel inlays.
  ell(g,[0,18,10],[4,6,1],bark);rod(g,[-4,13,11],[-4,22,11],.8,.8,cream);rod(g,[4,13,11],[4,22,11],.8,.8,cream);rod(g,[-4,22,11],[0,25,11],.7,.7,cream);rod(g,[0,25,11],[4,22,11],.7,.7,cream);
  for(const s of S){g.part(`window-${s}`,{pivot:[s*7,23,9],glow:true,twinkle:{speed:1.1,low:.7}},()=>{ell(g,[s*7,23,9],[3,3,1],GOLD);ell(g,[s*7,23,10],[2,2,1],IVORY);});rod(g,[s*7,20,11],[s*7,26,11],.35,.35,bark);}
  g.part('chimney-spore',{pivot:[9,36,-5],anim:{kind:'swing',axis:'z',amp:.07,speed:1.3}},()=>{rod(g,[9,32,-5],[11,44,-5],2,1.6,bark);ell(g,[11,44,-5],[4,2,4],cream);ell(g,[11,45,-5],[4,3,4],cap,true);});g.emit({at:[11,49,-5],dir:[0,1.5,0],spread:.9,rate:5,life:2,size:.45,grow:1.2,colors:[cream,'#b0d79a'],glow:true});sparks(g,[0,27,0],cream,moss);
}
function ornithopter(g:Grid){
  const brass:Paint='#bc8b4c',wood:Paint='#79543a',cloth:Paint='#d3b88a',teal:Paint='#75d5d9';
  g.mat('metal',()=>{ell(g,[0,13,0],[5,5,14],brass);ell(g,[0,11,-1],[4,4,12],wood);for(let z=-10;z<=10;z+=4)g.disc(0,z,3,12,12,brass);});g.mat('glass',()=>ell(g,[0,17,5],[4,3,5],teal));
  for(const s of S){g.part(`canvas-wing-${s}`,{pivot:[s*4,14,0],anim:{kind:'swing',axis:'z',amp:.21,speed:3.5,phase:s<0?0:Math.PI}},()=>{for(let x=4;x<=24;x++){const z0=-8+R((x-4)*.14),z1=10-R((x-4)*.35);for(let z=z0;z<=z1;z++){const y=14+R((x-4)*.18)+R(Math.sin((z-z0)*.25));g.set(s*x,y,z,z===z0||z===z1||x===24?wood:(x-4)%5===0?brass:cloth);}}rod(g,[s*4,14,0],[s*24,18,0],1.1,.5,brass);for(let x=6;x<24;x+=5)rod(g,[s*x,15,7],[s*(x+3),15,-6],.5,.5,wood);});
  g.part(`engine-rotor-${s}`,{pivot:[s*5,12,-10],anim:{kind:'spin',axis:'z',speed:s*6}},()=>{ell(g,[s*5,12,-10],[2,2,2],brass);for(let a=0;a<4;a++){const b=a*Math.PI/2;rod(g,[s*5,12,-11],[s*5+R(Math.cos(b)*4),12+R(Math.sin(b)*4),-11],.8,.25,wood);}});}
  rod(g,[0,14,-10],[0,19,-18],1.5,.7,wood);poly(g,[[0,18],[0,25],[4,19]],-19,-16,cloth);ell(g,[0,13,14],[3,3,2],brass);core(g,'headlamp',[0,13,17],[2,2,1],teal,IVORY);sparks(g,[0,11,-12],GOLD,cloth,2);
}
function colossus(g:Grid){
  const iron:Paint='#44475b',plate:Paint='#83859d',dark:Paint='#292738',violet:Paint='#aa80f1',glow:Paint='#e0c3ff';
  for(const s of S)g.part(`piston-leg-${s}`,{pivot:[s*8,20,0],anim:{kind:'swing',axis:'x',amp:.055,speed:1.45,phase:s<0?0:Math.PI}},()=>{rod(g,[s*8,20,0],[s*8,9,0],4,3.5,iron);ell(g,[s*8,10,3],[5,4,3],plate);g.box(s<0?-13:3,s<0?-3:13,0,5,-5,8,dark);g.box(s<0?-12:4,s<0?-4:12,3,5,6,8,GOLD);rod(g,[s*12,7,0],[s*12,18,0],1.2,1.2,SILVER);});
  g.mat('metal',()=>{ell(g,[0,29,0],[14,12,8],iron);g.box(-10,10,25,38,-6,6,plate);ell(g,[0,29,7],[10,8,2],dark);ringXY(g,0,29,10,7,2,GOLD);for(const s of S){rod(g,[s*3,37,7],[s*10,34,7],.8,.8,GOLD);rod(g,[s*3,21,7],[s*10,25,7],.8,.8,GOLD);}});core(g,'colossus-core',[0,29,10],[5,6,3],violet,glow);
  for(const s of S)g.part(`siege-arm-${s}`,{pivot:[s*15,34,0],anim:{kind:'swing',axis:'z',amp:.09,speed:1.2}},()=>{ell(g,[s*15,34,0],[6,6,5],plate);rod(g,[s*16,31,0],[s*19,21,2],4.5,3.5,iron);ell(g,[s*19,19,3],[5,5,5],plate);rod(g,[s*19,19,6],[s*19,19,17],4,3,iron);ringXY(g,s*19,19,18,3,1,GOLD);ell(g,[s*19,19,18],[2,2,1],violet);rivets(g,s*19-3,s*19+3,23,6,GOLD);});
  g.part('command-head',{pivot:[0,40,0],anim:{kind:'swing',axis:'y',amp:.06,speed:1.1}},()=>{ell(g,[0,44,0],[7,6,5],iron);g.box(-6,6,43,46,5,6,dark);g.box(-4,4,44,45,7,7,violet);for(const s of S){ell(g,[s*7,45,0],[2,3,3],GOLD);rod(g,[s*5,48,-1],[s*7,53,-3],1.5,.7,plate);}diamond(g,[0,48,5],2,2,1,GOLD,IVORY);});sparks(g,[0,29,9],violet,glow);
}
function sentinel(g:Grid){
  const shell:Paint='#303950',steel:Paint='#6e8aa3',cyan:Paint='#68eaff',purple:Paint='#977eff';
  ell(g,[0,15,0],[8,6,10],shell);ell(g,[0,17,5],[7,4,6],steel);g.mat('glass',()=>ell(g,[0,17,10],[6,3,2],'#20465c'));g.box(-3,3,16,17,12,12,cyan);core(g,'sentinel-core',[0,18,13],[2,2,1],cyan,'#e8ffff');
  for(const s of S)for(const z of [-7,7]){g.part(`engine-arm-${s}-${z}`,{pivot:[s*6,15,z],anim:{kind:'swing',axis:'z',amp:.075,speed:1.9,phase:s*z>0?0:Math.PI}},()=>{rod(g,[s*6,15,z],[s*17,14,z],2.4,2,shell);ell(g,[s*17,14,z],[5,4,5],steel);g.ringY(s*17,z,4,15,cyan);ell(g,[s*17,15,z],[3,2,3],shell);});g.part(`thruster-${s}-${z}`,{pivot:[s*17,10,z],glow:true,twinkle:{speed:3.1,low:.55}},()=>{ell(g,[s*17,10,z],[3,1,3],cyan);rod(g,[s*17,9,z],[s*17,3,z],2.4,.4,purple);});g.emit({at:[s*17,8,z],dir:[0,-4,0],spread:.5,rate:7,life:.6,size:.35,colors:[cyan,purple],glow:true});}
  g.part('radar-crown',{pivot:[0,24,0],anim:{kind:'spin',axis:'y',speed:.85}},()=>{g.ringY(0,0,8,24,steel);for(let i=0;i<6;i++){const a=i*Math.PI/3;diamond(g,[R(8*Math.cos(a)),24,R(8*Math.sin(a))],1,2,1,cyan,'#d7ffff');}});sparks(g,[0,16,0],cyan,purple,3);
}
function leviathan(g:Grid){
  const blue:Paint='#377f91',deep:Paint='#215366',coral:Paint='#e78279',pearl:Paint='#f8d3b4',aqua:Paint='#9ff2dc';
  ell(g,[0,14,0],[8,7,15],(x,y,z)=>y< -3?pearl:Math.abs(x)>6?deep:blue);ell(g,[0,15,12],[8,7,9],blue);ell(g,[0,11,19],[5,3,6],pearl);
  for(const s of S){eye(g,s*6,17,17,aqua);for(let i=0;i<5;i++){rod(g,[s*4,20,4-i*5],[s*8,26-i%2*3,2-i*5],1.5,.45,coral);rod(g,[s*8,24,2-i*5],[s*11,25,2-i*5],.8,.3,pearl);}g.part(`reef-fin-${s}`,{pivot:[s*6,13,3],anim:{kind:'swing',axis:'z',amp:.2,speed:2,phase:s<0?0:Math.PI}},()=>{for(let x=6;x<=21;x++){const z0=-7-R((x-6)*.28),z1=7-R((x-6)*.62);for(let z=z0;z<=z1;z++)g.set(s*x,13-R((x-6)*.24),z,z===z0||z===z1?pearl:(x-6)%4===0?coral:blue);}rod(g,[s*6,13,4],[s*21,9,-2],1.2,.5,coral);});}
  g.part('leviathan-tail',{pivot:[0,13,-13],anim:{kind:'swing',axis:'y',amp:.25,speed:1.65}},()=>{rod(g,[0,13,-13],[0,11,-25],4,2,blue);for(const s of S){rod(g,[0,11,-24],[s*12,15,-34],2.8,.5,coral);for(let x=0;x<=12;x++)g.box(s*x,s*x,11,12,-27-R(x*.6),-25-R(x*.6),pearl);}});sparks(g,[0,16,8],aqua,coral,6);
}
function abyssalLantern(g:Grid){
  const dark:Paint='#282e51',shell:Paint='#4b4d83',violet:Paint='#8f78c3',aqua:Paint='#77eadf',light:Paint='#cefff1';
  g.mat('glass',()=>ell(g,[0,27,0],[10,10,8],shell));ell(g,[0,28,6],[8,7,4],dark);for(const s of S){eye(g,s*4,29,10,aqua);rod(g,[s*5,33,5],[s*7,35,3],1.3,.7,violet);}core(g,'lantern-heart',[0,24,10],[3,4,2],aqua,light);
  g.part('crown-cage',{pivot:[0,30,0],anim:{kind:'spin',axis:'y',speed:.28}},()=>{g.ringY(0,0,11,22,violet);g.ringY(0,0,9,35,violet);for(let i=0;i<8;i++){const a=i*Math.PI/4;rod(g,[R(11*Math.cos(a)),22,R(11*Math.sin(a))],[R(9*Math.cos(a)),35,R(9*Math.sin(a))],.8,.8,violet);diamond(g,[R(11*Math.cos(a)),22,R(11*Math.sin(a))],1,2,1,aqua,light);}});
  for(let i=0;i<10;i++){const a=i*Math.PI/5,x=R(Math.cos(a)*8),z=R(Math.sin(a)*7);g.part(`lantern-tentacle-${i}`,{pivot:[x,20,z],anim:{kind:'swing',axis:i%2?'x':'z',amp:.22,speed:1.5,phase:i*.8}},()=>{const xx=R(Math.cos(a)*15),zz=R(Math.sin(a)*12);rod(g,[x,21,z],[xx,13,zz],2.1,1.3,dark);rod(g,[xx,13,zz],[xx+R(Math.sin(a)*4),2+i%4,zz+2],1.3,.4,violet);for(let k=0;k<3;k++)diamond(g,[R(x+(xx-x)*(k+1)/4),18-k*3,R(z+(zz-z)*(k+1)/4)],1,1,1,aqua,light);});}
  rod(g,[0,36,-1],[0,43,3],1.1,.6,violet);rod(g,[0,43,3],[0,41,12],.8,.4,violet);core(g,'lure',[0,40,13],[2,2,2],aqua,light);sparks(g,[0,21,0],aqua,violet,7);
}
function pearlShrine(g:Grid){
  const pearl:Paint='#efe3d5',rose:Paint='#d4a0b0',teal:Paint='#7eafbc',deep:Paint='#55788e';
  g.disc(0,0,13,0,2,deep);g.disc(0,0,12,3,4,teal);g.ringY(0,0,12,5,pearl);
  // Two independently swaying scallop halves, carved concentric ribs, a pearl suspended in the middle.
  for(const s of S)g.part(`shell-half-${s}`,{pivot:[s*2,6,0],anim:{kind:'swing',axis:'z',amp:.045,speed:1.1,phase:s<0?0:Math.PI}},()=>{for(let y=6;y<=36;y++){const w=R(5+11*Math.sin((y-6)/30*Math.PI*.72));for(let x=1;x<=w;x++){const zz=-5-R((1-x/Math.max(1,w))*6)-R(Math.sin((y-6)*.11)*2);const c=x===w||y===36?pearl:x%4===0?rose:teal;g.set(s*x,y,zz,c);g.set(s*x,y,zz-1,c);if(x%4===0)g.set(s*x,y,zz+1,pearl);}}rod(g,[s*3,6,-5],[s*15,30,-6],1.3,.8,pearl);});
  for(const s of S){rod(g,[s*10,5,4],[s*12,18,2],2,1.6,deep);ell(g,[s*12,18,2],[3,2,3],pearl);diamond(g,[s*12,21,3],2,3,2,rose,pearl);}
  g.part('suspended-pearl',{pivot:[0,21,2],anim:{kind:'float',amp:.9,speed:1.4},glow:true,halo:1.15},()=>ell(g,[0,21,2],[7,7,7],(x,y,z)=>y>2&&x<0?'#ffffff':x>3?rose:pearl));g.light({at:[0,21,2],color:pearl,intensity:1.7,range:16,part:'suspended-pearl'});
  g.part('pearl-orbit',{pivot:[0,21,2],anim:{kind:'spin',axis:'y',speed:.45}},()=>{g.ringY(0,2,10,21,GOLD);for(let i=0;i<6;i++){const a=i*Math.PI/3;diamond(g,[R(Math.cos(a)*10),21,2+R(Math.sin(a)*10)],1,2,1,rose,pearl);}});sparks(g,[0,20,2],pearl,rose,6);
}
function solarBird(g:Grid){
  const red:Paint='#b6443d',orange:Paint='#ef8546',gold:Paint='#ffcd68',cream:Paint='#fff1bc';
  ell(g,[0,18,0],[7,7,12],red);ell(g,[0,20,7],[5,6,5],orange);ell(g,[0,24,12],[6,6,6],orange);for(const s of S){eye(g,s*4,25,16,cream);rod(g,[s*2,29,11],[s*5,34,7],1.4,.4,gold);}for(let z=17;z<=23;z++)ell(g,[0,22-R((z-17)*.2),z],[Math.max(.5,3-(z-17)*.4),1.2,1],gold);
  for(const s of S)g.part(`solar-wing-${s}`,{pivot:[s*5,20,2],anim:{kind:'swing',axis:'z',amp:.26,speed:2.65,phase:s<0?0:Math.PI}},()=>{const tips=Array.from({length:10},(_,i):Vec3=>[s*(30-i*2),31-R(i*1.1),-8-i*2]);feathers(g,s,[s*5,20,0],tips,[red,orange,gold,cream],2.4);rod(g,[s*5,20,2],[s*20,28,-1],2.4,1,orange);for(let i=0;i<6;i++)ell(g,[s*(8+3*i),23+R(i*.5),0],[2,2,2],gold);});
  g.part('fire-tail',{pivot:[0,16,-9],anim:{kind:'swing',axis:'y',amp:.17,speed:1.8}},()=>{for(let i=-4;i<=4;i++)rod(g,[i,17,-8],[i*3,9+Math.abs(i)*2,-33+Math.abs(i)],2.3,.35,i%2?gold:orange);});
  g.part('solar-corona',{pivot:[0,27,10],anim:{kind:'spin',axis:'z',speed:.28},glow:true,halo:.75},()=>{ringXY(g,0,27,7,10,1,gold);for(let i=0;i<8;i++){const a=i*Math.PI/4;star(g,R(Math.cos(a)*10),27+R(Math.sin(a)*10),7,2,cream);}});sparks(g,[0,21,-4],gold,orange,9);
}
function wyvern(g:Grid){
  const jade:Paint='#478b78',deep:Paint='#2e5656',scale:Paint='#87bfa1',bone:Paint='#e7d5a5',violet:Paint='#786693';
  ell(g,[0,17,-4],[7,6,14],jade);ell(g,[0,14,1],[5,3,12],bone);rod(g,[0,18,6],[0,25,16],4.5,3.5,jade);ell(g,[0,27,18],[6,6,7],jade);ell(g,[0,24,24],[4,3,5],scale);ell(g,[0,22,25],[4,1,4],bone);
  for(const s of S){eye(g,s*4,28,23,'#ffd77e');rod(g,[s*4,31,16],[s*6,39,9],2,.35,bone);rod(g,[s*4,25,16],[s*9,27,11],1.4,.3,scale);g.set(s*2,25,28,deep);g.part(`hind-leg-${s}`,{pivot:[s*5,15,-8],anim:{kind:'swing',axis:'x',amp:.11,speed:1.8}},()=>{rod(g,[s*5,15,-8],[s*8,9,-10],3.2,2.1,deep);rod(g,[s*8,9,-10],[s*7,5,-5],2.1,1.8,jade);for(let i=-1;i<=1;i++)rod(g,[s*7,5,-4],[s*7+i*2,3,1],.9,.25,bone);});
  g.part(`wyvern-wing-${s}`,{pivot:[s*5,20,2],anim:{kind:'swing',axis:'z',amp:.23,speed:1.8,phase:s<0?0:Math.PI}},()=>{for(let x=5;x<=30;x++){const front=R(8-(x-5)*.11),back=-17+R(5*Math.sin(x*.35))+R((x-5)*.2);for(let z=back;z<=front;z++){const y=20+R((x-5)*.36)-R((front-z)*.12);g.set(s*x,y,z,z===back||z===front?scale:violet);}}rod(g,[s*5,20,4],[s*17,27,7],2,1.5,jade);rod(g,[s*17,27,7],[s*30,29,5],1.3,.5,jade);for(let j=0;j<4;j++)rod(g,[s*17,27,7],[s*(10+j*6),19+j*2,-13+j],.9,.35,scale);});}
  g.part('wyvern-tail',{pivot:[0,17,-15],anim:{kind:'swing',axis:'y',amp:.22,speed:1.4}},()=>{rod(g,[0,17,-14],[0,13,-26],4,2.5,jade);rod(g,[0,13,-26],[8,14,-38],2.5,1.4,deep);rod(g,[8,14,-38],[13,21,-43],1.4,.4,jade);for(let i=0;i<5;i++)diamond(g,[R(i*1.8),18-i%2,-21-i*4],1,3,1,scale,bone);});for(let i=0;i<6;i++)diamond(g,[0,23+i%2,8-i*4],1,3,2,scale,bone);sparks(g,[0,24,15],scale,bone,5);
}
function dreamMoth(g:Grid){
  const lilac:Paint='#ac9bd7',pale:Paint='#e4d8ff',deep:Paint='#746caa',pink:Paint='#e9abc9',starry:Paint='#fff0bb';
  ell(g,[0,16,-1],[6,7,10],lilac);ell(g,[0,18,4],[6,6,6],pale);ell(g,[0,24,7],[7,6,6],lilac);ell(g,[0,22,11],[6,4,3],pale);
  for(const s of S){eye(g,s*3,25,12,starry);ell(g,[s*5,21,12],[1.5,1,1],pink);rod(g,[s*3,29,7],[s*9,39,4],1.1,.6,lilac);star(g,s*9,39,5,3,starry);g.part(`moth-wing-${s}`,{pivot:[s*4,19,-3],anim:{kind:'swing',axis:'y',amp:.30,speed:2.7,phase:s<0?0:Math.PI}},()=>{const p=(x:number,y:number):P2=>[s*x,y];poly(g,[p(4,20),p(9,34),p(23,39),p(27,30),p(24,22),p(16,19),p(24,13),p(20,5),p(10,9)],-5,-3,(x,y)=>{const a=Math.abs(x);if(a>23||y>35||y<9)return deep;if((a+y)%8===0)return pale;return y>20?lilac:pink;});poly(g,[p(8,21),p(12,31),p(23,34),p(21,24),p(16,21)],-2,-2,pale);poly(g,[p(9,17),p(19,15),p(19,9),p(13,10)],-2,-2,pale);star(g,s*20,29,-1,3,starry);star(g,s*16,13,-1,2,starry);rod(g,[s*4,19,-2],[s*23,36,-2],.8,.3,deep);rod(g,[s*4,19,-2],[s*20,10,-2],.7,.3,deep);});}
  g.part('cloud-trail',{pivot:[0,16,-9],anim:{kind:'swing',axis:'y',amp:.18,speed:1.6}},()=>{for(let i=0;i<6;i++)ell(g,[R(Math.sin(i*.8)*4),14+i*2,-11-i*3],[3.5,3.5,4],i%2?pale:lilac);star(g,0,25,-27,4,starry);});g.part('dream-crown',{pivot:[0,36,1],anim:{kind:'float',amp:.5,speed:1.4},glow:true,halo:.7},()=>star(g,0,36,1,4,starry));sparks(g,[0,24,1],starry,pink,6);
}
export const EVOLUTION_FORM_BUILDERS: Record<EvolutionFormKind,(g:Grid)=>void> = {
  'evolved-star-guardian':seraph,'evolved-moon-spirit':lunarArk,'evolved-comet-knight':interceptor,
  'evolved-forest-guardian':groveTitan,'evolved-crystal-fox':kitsune,'evolved-mushroom-mage':sporeWalker,
  'evolved-clockwork-explorer':ornithopter,'evolved-arcane-automaton':colossus,'evolved-neon-drone':sentinel,
  'evolved-coral-knight':leviathan,'evolved-abyssal-spirit':abyssalLantern,'evolved-pearl-guardian':pearlShrine,
  'evolved-phoenix-warrior':solarBird,'evolved-dragon-sage':wyvern,'evolved-dream-creature':dreamMoth,
};
