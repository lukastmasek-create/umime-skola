import { Grid, type FormModel, type Paint, type Vec3 } from './voxel-forms';

// Native Grid figures. X is left/right, Y is up, and the face looks toward +Z.
// Shapes are authored in whole cells; Grid.model adds half-cell details and culls the core.
export const EVOLUTION_CHARACTER_IDS = [
  'star-guardian', 'moon-spirit', 'comet-knight', 'forest-guardian', 'crystal-fox', 'mushroom-mage',
  'clockwork-explorer', 'arcane-automaton', 'neon-drone', 'coral-knight', 'abyssal-spirit', 'pearl-guardian',
  'phoenix-warrior', 'dragon-sage', 'dream-creature',
] as const;
export type EvolutionCharacterId = typeof EVOLUTION_CHARACTER_IDS[number];
const INK: Paint = '#242139', IVORY: Paint = '#fff3d3', GOLD: Paint = '#e8b654', PALE: Paint = '#ffdf91';
const PEACH: Paint = '#eab89a', BLUSH: Paint = '#cf8c83', WHITE: Paint = '#f9f6ff';
const SIDES = [-1, 1] as const;
const r = Math.round;
type Point2 = [number, number];
type ColorFn = (x: number, y: number, z: number) => Paint;
const ell = (g: Grid, p: Vec3, s: Vec3, c: Paint | ColorFn, upper = false) => g.ellipsoid(...p, ...s, c, upper);
const box = (g: Grid, a: Vec3, b: Vec3, c: Paint) => g.box(Math.min(a[0], b[0]), Math.max(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[1], b[1]), Math.min(a[2], b[2]), Math.max(a[2], b[2]), c);
function rod(g: Grid, a: Vec3, b: Vec3, ra: number, rb: number, c: Paint) {
  const n = Math.max(1, Math.ceil(Math.hypot(b[0]-a[0], b[1]-a[1], b[2]-a[2])));
  for (let i=0;i<=n;i++) {const t=i/n, q=ra+(rb-ra)*t; ell(g,[r(a[0]+(b[0]-a[0])*t),r(a[1]+(b[1]-a[1])*t),r(a[2]+(b[2]-a[2])*t)],[q,q,q],c);}
}
function polygon(g: Grid, points: Point2[], z0: number, z1: number, c: Paint | ((x:number,y:number)=>Paint)) {
  const xs=points.map(p=>p[0]), ys=points.map(p=>p[1]);
  for(let y=Math.floor(Math.min(...ys));y<=Math.ceil(Math.max(...ys));y++) for(let x=Math.floor(Math.min(...xs));x<=Math.ceil(Math.max(...xs));x++) {
    let inside=false;
    for(let i=0,j=points.length-1;i<points.length;j=i++) {const [ax,ay]=points[i], [bx,by]=points[j]; if((ay>y+.001)!==(by>y+.001) && x+.001<(bx-ax)*(y+.001-ay)/(by-ay)+ax) inside=!inside;}
    if(inside) for(let z=z0;z<=z1;z++) g.set(x,y,z,typeof c==='function'?c(x,y):c);
  }
}
function star(g: Grid, x:number,y:number,z:number, radius:number, color:Paint, depth=1) {
  const points:Point2[]=[]; for(let i=0;i<8;i++){const a=Math.PI/2+i*Math.PI/4,d=i%2?radius*.32:radius;points.push([x+Math.cos(a)*d,y+Math.sin(a)*d]);}
  polygon(g,points,z,z+depth-1,color);
}
function gem(g:Grid,x:number,y:number,z:number,rx:number,ry:number,rz:number, dark:Paint,light:Paint) {
  for(let a=-rx;a<=rx;a++)for(let b=-ry;b<=ry;b++)for(let d=-rz;d<=rz;d++) if(Math.abs(a)/rx+Math.abs(b)/ry+Math.abs(d)/rz<=1.05)g.set(x+a,y+b,z+d,a<0&&b>=0?light:dark);
}
function circleXY(g:Grid,x:number,y:number,z:number, radius:number, thickness:number,c:Paint) {
  for(let a=-radius;a<=radius;a++)for(let b=-radius;b<=radius;b++){const d=Math.hypot(a,b);if(d<=radius+.25&&d>=radius-thickness)g.set(x+a,y+b,z,c);}
}
function front(g:Grid,x:number,y:number,zmax:number,c:Paint,raise=0) {
  for(let z=zmax;z>=-15;z--)if(g.has(x,y,z)){g.set(x,y,z+raise,c);return;}
}
function face(g:Grid, cy:number, cz:number, rx:number, ry:number, rz:number, skin:Paint, iris:Paint, hair?:{dark:Paint;light:Paint}) {
  ell(g,[0,cy,cz],[rx,ry,rz],(x,y,z)=>hair&&(y>ry*.64 || z< -rz*.3 || Math.abs(x)>rx*.73&&y> -ry*.33)?(y>ry*.4&&x<1?hair.light:hair.dark):skin);
  const ex=Math.max(2,r(rx*.42)), ey=cy+1, zmax=cz+rz+2;
  for(const s of SIDES){
    const cx=s*ex;
    for(let dx=-2;dx<=2;dx++)for(let dy=-2;dy<=2;dy++)if(Math.abs(dx)+Math.abs(dy)<4){
      front(g,cx+dx,ey+dy,zmax,dy===2||dx===-2||dx===2?INK:WHITE);
    }
    for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++) front(g,cx+dx,ey+dy,zmax,dx===1||dy===-1?iris:INK);
    front(g,cx-1,ey+1,zmax,WHITE);
    for(let dx=-2;dx<=1;dx++)front(g,cx+dx,ey+4,zmax,hair?.dark??'#6a4450');
    front(g,cx+s*2,ey-4,zmax,BLUSH);
  }
  for(let x=-1;x<=1;x++) front(g,x,cy-4,zmax,'#80505b');
  front(g,0,cy-2,zmax,skin,1);
}
function tunic(g:Grid, color:Paint, shadow:Paint, trim:Paint, skirt=false) {
  for(let y=11;y<=25;y++){const a=5+r(Math.sin((y-11)/14*Math.PI/2)*2), b=3+r((y-11)/14);ell(g,[0,y,0],[a,0,b],(x,_y,z)=>Math.abs(x)>=a-1||z< -2?shadow:color);}
  if(skirt)for(let y=5;y<=12;y++){const a=5+r((12-y)*.48);ell(g,[0,y,0],[a,0,r(a*.6)],(x,_dy,z)=>y<=6?trim:Math.abs(x)>=a-1||z< -2?shadow:color);}
  ell(g,[0,12,0],[6,1,4],trim);
}
function boots(g:Grid,side:number,base:Paint,trim:Paint, height=13) {
  g.part(`boot-${side}`,{pivot:[side*3,height,0],anim:{kind:'swing',axis:'x',amp:.055,speed:1.9,phase:side<0?0:Math.PI}},()=>{
    rod(g,[side*3,3,0],[side*3,height,0],2.7,2.4,base);
    ell(g,[side*3,2,2],[3,2,4],base);ell(g,[side*3,1,2],[3,1,4],trim);
    ell(g,[side*3,7,1],[2.5,2,3],trim);
    for(let y=9;y<height;y+=2)g.fine(side*3,y+.25,2.75,trim);
  });
}
function arm(g:Grid,side:number,shoulder:Vec3,elbow:Vec3,hand:Vec3,body:Paint,trim:Paint,skin:Paint,radius=2) {
  g.part(`arm-${side}`,{pivot:shoulder,anim:{kind:'swing',axis:'z',amp:.085,speed:2.1,phase:side<0?0:Math.PI}},()=>{
    rod(g,shoulder,elbow,radius+.35,radius,body);rod(g,elbow,hand,radius,radius-.4,body);
    ell(g,shoulder,[radius+1,radius+1,radius+1],trim);ell(g,elbow,[radius+.2,1.3,radius+.3],trim);
    ell(g,hand,[radius,1.7,radius],skin);
  });
}
function shoulders(g:Grid,c:Paint,edge:Paint,y=24) {
  for(const s of SIDES){ell(g,[s*7,y,0],[3,2.5,4],edge);ell(g,[s*7,y+1,0],[3,2,3],c);for(let z=-2;z<=2;z+=2)g.fine(s*8.75,y+2.25,z+.25,PALE);}
}
function cape(g:Grid, color:Paint, edge:Paint, yTop=25, yBottom=4, width=9) {
  g.part('cape',{pivot:[0,yTop,-3],anim:{kind:'swing',axis:'x',amp:.13,speed:1.6}},()=>{
    for(let y=yBottom;y<=yTop;y++){let w=r(3+(width-3)*(yTop-y)/(yTop-yBottom));for(let x=-w;x<=w;x++){const z=-4-r((yTop-y)*.11)-r(Math.cos(x*.7));g.set(x,y,z,Math.abs(x)===w||y===yBottom?edge:color);g.set(x,y,z-1,color);}}
  });
}
function staff(g:Grid,x:number,y0:number,y1:number,z:number,wood:Paint,magic:Paint) {
  g.part('staff',{pivot:[x,12,z],anim:{kind:'swing',axis:'z',amp:.05,speed:1.5}},()=>{rod(g,[x,y0,z],[x,y1,z],.65,.65,wood);for(let y=y0+4;y<y1;y+=6)g.disc(x,z,1.25,y,y, GOLD);circleXY(g,x,y1,z,3,1,wood);});
  g.part('staff-crystal',{pivot:[x,y1,z],glow:true,halo:.8,twinkle:{speed:1.2,low:.8}},()=>gem(g,x,y1,z+1,2,4,2,magic,IVORY));
}
function motes(g:Grid,at:Vec3,color:Paint,second:Paint){g.emit({at,area:[16,12,12],dir:[0,.8,0],spread:.55,rate:5,life:1.5,size:.27,grow:.4,colors:[color,second],glow:true});}

function starGuardian(g:Grid){
  const navy:Paint='#344479', steel:Paint='#627cbd', dark:Paint='#222e54', hair:Paint='#a68bd6', silver:Paint='#e0c8ff';
  cape(g,'#392b70',GOLD,25,5,8);for(const s of SIDES)boots(g,s,dark,GOLD);tunic(g,navy,dark,GOLD,true);
  ell(g,[0,21,0],[7,4,4],steel);ell(g,[0,22,4],[4,3,1],navy);star(g,0,22,5,4,GOLD,2);star(g,0,22,7,2,IVORY);
  for(const s of SIDES){arm(g,s,[s*7,24,0],[s*9,19,0],[s*9,14,2],navy,GOLD,PEACH);}
  shoulders(g,steel,GOLD);
  rod(g,[0,25,0],[0,28,0],2.3,2.4,PEACH);
  g.part('head',{pivot:[0,28,0],anim:{kind:'swing',axis:'y',amp:.045,speed:1.35}},()=>{
    face(g,34,0,7,8,6,PEACH,'#5b43a8',{dark:hair,light:silver});
    for(const s of SIDES){rod(g,[s*5,39,0],[s*7,28,-1],2.8,1.5,hair);rod(g,[s*5,40,2],[s*6,33,4],2,1,silver);}
    rod(g,[-4,40,3],[2,38,5],2,1.5,silver);rod(g,[2,40,3],[5,35,3],2,1,hair);
    for(const s of SIDES)gem(g,s*7,31,2,1,2,1,GOLD,IVORY);
    polygon(g,[[-5,40],[-3,39],[0,42],[3,39],[5,40],[3,37],[-3,37]],5,6,GOLD);gem(g,0,40,7,2,2,1,'#aa8dff',WHITE);
  });
  for(const s of SIDES)g.part(`seraph-${s}`,{pivot:[s*4,23,-4],anim:{kind:'swing',axis:'y',amp:.17,speed:2.3,phase:s<0?0:Math.PI}},()=>{
    const p=(a:number,b:number):Vec3=>[s*a,b,-5-r(a*.1)];
    for(let i=0;i<6;i++){const a=p(4,23-i), b=p(17-i,37-i*3);rod(g,a,b,1.8,0.65,i%2? '#9d8bd5':'#e6dcff');rod(g,p(7+i,24-i),p(17-i,37-i*3),.65,.2,IVORY);}
    rod(g,p(4,21),p(12,28),1,1,GOLD);
  });
  g.part('star-halo',{pivot:[0,45,-1],anim:{kind:'float',amp:.4,speed:1.6},glow:true,halo:.8},()=>{star(g,0,46,-1,4,GOLD,2);star(g,0,46,1,2,IVORY);});motes(g,[0,30,0],PALE,silver);
}
function moonSpirit(g:Grid){
  const robe:Paint='#344b83', dark:Paint='#242b60', ice:Paint='#9fdce6', mist:Paint='#d3ecf2', skin:Paint='#c7e4f0';
  g.part('mist-skirt',{pivot:[0,22,0],anim:{kind:'swing',axis:'y',amp:.07,speed:1.3}},()=>{
    for(let y=3;y<=24;y++){const a=r(2+7*Math.sin((y-3)/21*Math.PI*.65));ell(g,[r(Math.sin(y*.19)*1.5),y,-1],[a,0,r(a*.62)],(x,_y,z)=>y<6?mist:y<10?ice:Math.abs(x)>a-2||z< -2?dark:robe);}
    for(const s of SIDES){rod(g,[s*3,7,2],[s*8,18,3],.65,1,ice);star(g,s*4,15,5,2,mist);}
  });
  ell(g,[0,24,0],[6,5,4],robe);ell(g,[0,23,4],[4,3,1],ice);gem(g,0,23,5,2,3,1,'#65adc8',WHITE);
  for(const s of SIDES){g.part(`sleeve-${s}`,{pivot:[s*5,25,0],anim:{kind:'swing',axis:'z',amp:.13,speed:1.6}},()=>{rod(g,[s*5,25,0],[s*9,17,1],2.3,3.8,robe);ell(g,[s*9,17,1],[4,1,3],ice);ell(g,[s*9,15,2],[1.7,2,1.7],skin);});}
  g.part('hood',{pivot:[0,28,0],anim:{kind:'swing',axis:'y',amp:.04,speed:1.2}},()=>{ell(g,[0,34,-1],[9,9,7],dark);face(g,33,2,6,7,5,skin,'#466eab');for(const s of SIDES){rod(g,[s*5,40,2],[s*7,29,4],1.3,2,ice);}rod(g,[-5,39,4],[5,39,4],1,1,ice);star(g,0,41,3,2,mist);});
  g.part('crescent',{pivot:[0,33,-7],anim:{kind:'float',amp:.5,speed:1.5},glow:true,halo:.8},()=>{
    for(let x=-13;x<=13;x++)for(let y=-13;y<=13;y++)if(x*x+y*y<=169 && (x-6)**2+(y-2)**2>=12.5**2)for(let z=-9;z<=-7;z++)g.set(x,33+y,z,Math.hypot(x,y)>12?mist:ice);
    star(g,11,40,-7,3,IVORY);
  });motes(g,[0,19,0],ice,WHITE);
}
function cometKnight(g:Grid){
  const iron:Paint='#333b56', plate:Paint='#8699b9', edge:Paint='#c7d7e4', ember:Paint='#ff8549', flame:Paint='#ffe191';
  cape(g,'#af353d','#e3a34b',27,3,10);for(const s of SIDES)boots(g,s,iron,edge,15);tunic(g,iron,'#22283d',GOLD);
  ell(g,[0,23,0],[8,5,5],plate);polygon(g,[[-5,25],[0,19],[5,25],[0,27]],5,6,edge);gem(g,0,23,7,2,3,1,ember,flame);
  for(const s of SIDES){arm(g,s,[s*8,26,0],[s*10,20,0],[s*10,15,2],iron,plate,edge,2.6);ell(g,[s*8,27,0],[4,3,4],plate);ell(g,[s*8,29,0],[3,1,3],edge);}
  g.part('helmet',{pivot:[0,29,0],anim:{kind:'swing',axis:'y',amp:.04,speed:1.5}},()=>{ell(g,[0,35,0],[7,8,6],(x,y,z)=>y>5||Math.abs(x)>5?plate:iron);ell(g,[0,35,4],[6,5,3],plate);polygon(g,[[-6,37],[-2,36],[2,36],[6,37],[5,34],[-5,34]],7,7,INK);for(const s of SIDES){g.box(s<0?-4:1,s<0?-1:4,35,36,8,8,flame);rod(g,[s*6,38,0],[s*5,31,3],1,1,edge);}g.box(-1,1,30,33,7,7,edge);for(let x=-3;x<=3;x+=2)g.fine(x,31.25,7.25,INK);rod(g,[0,42,-3],[0,46,-6],1.6,.6,ember);rod(g,[0,45,-5],[0,39,-12],1.2,.3,'#da4241');});
  g.part('comet-blade',{pivot:[11,15,3],anim:{kind:'swing',axis:'z',amp:.035,speed:1.7}},()=>{rod(g,[11,10,3],[11,19,3],.8,.8,INK);box(g,[8,19,2],[14,20,4],GOLD);polygon(g,[[9,20],[13,20],[13,41],[11,47],[9,41]],2,4,plate);polygon(g,[[11,21],[12,21],[12,41],[11,45]],5,5,flame);rod(g,[12,25,3],[12,40,3],.4,.4,ember);});motes(g,[11,29,3],ember,flame);
}
function forestGuardian(g:Grid){
  const bark:Paint='#73513c', deep:Paint='#403d35', leaf:Paint='#467c48', moss:Paint='#83b85b', lime:Paint='#c9f28a';
  const grain:ColorFn=(x,y,z)=>Math.abs(x+z)%5===0?deep:Math.abs(x-z)%4===0?'#976c49':bark;
  for(const s of SIDES)g.part(`root-leg-${s}`,{pivot:[s*5,13,0],anim:{kind:'swing',axis:'x',amp:.035,speed:1.5}},()=>{rod(g,[s*5,4,0],[s*5,16,0],3.7,4,bark);for(let j=0;j<3;j++)rod(g,[s*5,4,1],[s*(3+j*3),1,6],1.7,.6,deep);ell(g,[s*5,8,2],[4,2,2],moss);});
  ell(g,[0,21,0],[10,13,6],grain);ell(g,[0,27,0],[10,4,6],leaf);ell(g,[0,17,5],[5,5,2],deep);gem(g,0,19,7,3,5,2,'#56bb78',lime);
  for(const s of SIDES){g.part(`bark-arm-${s}`,{pivot:[s*9,28,0],anim:{kind:'swing',axis:'z',amp:.075,speed:1.4}},()=>{rod(g,[s*9,28,0],[s*14,22,0],4,3.3,bark);rod(g,[s*14,22,0],[s*13,12,2],3.3,3.4,bark);ell(g,[s*13,11,3],[4,4,4],deep);ell(g,[s*10,30,0],[5,3,4],leaf);ell(g,[s*11,31,2],[4,2,3],moss);});}
  g.part('wooden-head',{pivot:[0,32,0],anim:{kind:'swing',axis:'y',amp:.04,speed:1.2}},()=>{ell(g,[0,36,0],[8,8,6],grain);for(const s of SIDES){rod(g,[s*2,38,6],[s*6,39,5],1.5,1.6,deep);g.box(s<0?-5:2,s<0?-2:5,35,37,6,7,lime);rod(g,[s*6,42,0],[s*12,49,-2],2.4,1,bark);rod(g,[s*9,45,-1],[s*8,51,-1],1.4,.5,bark);rod(g,[s*10,47,-1],[s*15,46,-3],1.4,.5,bark);for(const p of [[s*12,49,-2],[s*8,51,-1],[s*15,46,-3]] as Vec3[])ell(g,p,[3,2,3],leaf);ell(g,[s*11,50,0],[3,1.5,3],moss);}for(let x=-4;x<=4;x++)front(g,x,31,8,deep);ell(g,[0,44,-2],[6,2,5],leaf);});
  for(const s of SIDES)for(let i=0;i<4;i++){const y=12+i*4;ell(g,[s*(7-i%2),y,3],[2,1,2],moss);g.set(s*8,y+1,4,'#e6bd74');}motes(g,[0,24,0],lime,GOLD);
}
function crystalFox(g:Grid){
  const body:Paint='#84c5db', shade:Paint='#478aa9', ice:Paint='#d5efff', crystal:Paint='#8d8ae5', edge:Paint='#bdf8f6';
  ell(g,[0,13,-2],[7,6,13],(x,y,z)=>y< -2?ice:Math.abs(x)>5?shade:body);ell(g,[0,17,6],[5,7,6],ice);
  for(const s of SIDES)for(const z of [-10,6])g.part(`paw-${s}-${z}`,{pivot:[s*5,12,z],anim:{kind:'swing',axis:'x',amp:.12,speed:2,phase:s*z>0?0:Math.PI}},()=>{rod(g,[s*5,12,z],[s*5,4,z],2.7,1.8,body);ell(g,[s*5,2,z+2],[2.5,2,4],shade);for(let dx=-1;dx<=1;dx++)g.fine(s*5+dx,1.25,z+5.25,ice);});
  g.part('fox-head',{pivot:[0,20,8],anim:{kind:'swing',axis:'y',amp:.1,speed:1.6}},()=>{
    ell(g,[0,23,10],[7,7,7],body);ell(g,[0,20,15],[5,3,6],ice);ell(g,[0,22,20],[2.5,2,1.5],INK);for(const s of SIDES){polygon(g,[[s*3,28],[s*8,25],[s*9,39],[s*5,36]],6,10,shade);polygon(g,[[s*4,28],[s*7,28],[s*8,35]],11,11,crystal);ell(g,[s*5,24,15],[2,2,1.5],INK);g.set(s*5,24,17,edge);g.fine(s*5-.25,25.25,16.75,WHITE);rod(g,[s*5,20,12],[s*8,18,9],2,1,ice);}gem(g,0,28,14,2,4,2,crystal,edge);
  });
  for(const s of [-1,0,1])g.part(`crystal-tail-${s}`,{pivot:[0,14,-12],anim:{kind:'swing',axis:'y',amp:.12,speed:1.8,phase:s*.9}},()=>{const x=s*8;rod(g,[s*2,14,-11],[x,17,-23],3,4,shade);rod(g,[x,17,-23],[s*12,25,-25],4,1.4,body);gem(g,s*12,25,-25,3,5,3,crystal,edge);});
  for(const s of SIDES)for(let i=0;i<3;i++)gem(g,s*(3+i),19-i,-6-i*3,2,3,2,crystal,edge);motes(g,[0,23,-8],edge,crystal);
}
function mushroomMage(g:Grid){
  const cap:Paint='#b74b4d', top:Paint='#ed825f', cream:Paint='#f9d9a8', coat:Paint='#446955', dark:Paint='#2d483f';
  for(const s of SIDES){ell(g,[s*3,3,2],[3.5,3,4],'#715047');ell(g,[s*3,1,2],[3.5,1,4],cream);}tunic(g,coat,dark,'#c7a271',true);
  ell(g,[0,23,0],[6,6,4],coat);for(const s of SIDES)arm(g,s,[s*5,23,0],[s*8,19,0],[s*9,16,3],coat,'#c4b686',PEACH,2.5);
  for(let y=8;y<=23;y+=3)gem(g,0,y,5,1,1,1,GOLD,cream);for(const s of SIDES)rod(g,[s*3,22,4],[s*6,13,4],.5,.5,'#c4b686');
  g.part('mage-face',{pivot:[0,26,0],anim:{kind:'swing',axis:'y',amp:.06,speed:1.6}},()=>{face(g,30,1,7,7,6,PEACH,'#40634a',{dark:'#785746',light:'#b98c65'});for(const s of SIDES)ell(g,[s*7,30,0],[2.5,2.5,2],PEACH);ell(g,[0,34,0],[13,2.5,10],cream);ell(g,[0,36,-1],[13,9,10],(x,y,z)=>y>4&&x<1?top:cap,true);for(const p of [[-8,41,3],[2,44,2],[8,39,4],[-4,38,8],[4,39,-7],[-7,41,-5]] as Vec3[])ell(g,p,[2.2,1.1,2.1],cream);for(let a=0;a<16;a++){const theta=a*Math.PI/8;rod(g,[r(Math.cos(theta)*4),33,r(Math.sin(theta)*3)],[r(Math.cos(theta)*12),34,r(Math.sin(theta)*9)],.35,.35,'#c29c78');}});
  staff(g,12,2,28,4,'#8b6543','#a6f1ab');motes(g,[0,30,0],cream,'#b4d99e');
}
function clockworkExplorer(g:Grid){
  const leather:Paint='#79543a', dark:Paint='#483c35', brass:Paint='#bc8b4c', khaki:Paint='#b8a783', teal:Paint='#75d5d9';
  for(const s of SIDES)boots(g,s,dark,brass,14);tunic(g,leather,dark,brass);ell(g,[0,23,0],[7,4,4],khaki);for(const s of SIDES){arm(g,s,[s*7,25,0],[s*9,20,0],[s*9,15,3],leather,brass,'#c59c6f');rod(g,[s*5,26,4],[s*2,12,4],1,.8,dark);for(let y=13;y<26;y+=5)g.fine(s*3,y+.25,5.25,GOLD);}
  ell(g,[0,21,-5],[6,7,3],dark);box(g,[-4,17,-9],[4,25,-8],brass);for(const s of SIDES)g.disc(s*5,-6,2,15,26,leather);
  g.part('explorer-head',{pivot:[0,28,0],anim:{kind:'swing',axis:'y',amp:.055,speed:1.5}},()=>{face(g,34,0,7,7,6,PEACH,'#3b6d84',{dark:'#76503c',light:'#a9784b'});ell(g,[0,40,-1],[10,2,8],dark);ell(g,[0,42,-1],[7,4,6],leather);ell(g,[0,40,-1],[7,1,6],brass);for(const s of SIDES){ell(g,[s*3,37,6],[3,3,2],brass);ell(g,[s*3,37,8],[2,2,1],teal);g.fine(s*3-1,38.25,9.25,WHITE);}rod(g,[-6,37,3],[6,37,3],.7,.7,dark);});
  g.part('compass',{pivot:[-10,15,4],anim:{kind:'swing',axis:'z',amp:.07,speed:1.6}},()=>{ell(g,[-10,12,4],[3,3,2],brass);ell(g,[-10,12,6],[2,2,1],IVORY);g.line([-11,11,7],[-9,14,7],'#ad4e42');});
  g.part('lantern',{pivot:[11,15,3],anim:{kind:'swing',axis:'z',amp:.13,speed:1.6}},()=>{rod(g,[11,15,3],[11,12,3],.7,.7,dark);box(g,[9,8,1],[13,9,5],brass);box(g,[9,13,1],[13,13,5],brass);for(const x of [9,13])for(const z of [1,5])box(g,[x,9,z],[x,13,z],brass);ell(g,[11,11,3],[1.5,2,1.5],PALE);});
  g.light({at:[11,11,3],color:PALE,intensity:1.6,range:10,part:'lantern'});
}
function arcaneAutomaton(g:Grid){
  const iron:Paint='#49495f', plates:Paint='#807792', dark:Paint='#252637', purple:Paint='#b18bff', energy:Paint='#e1c4ff';
  for(const s of SIDES)g.part(`mech-leg-${s}`,{pivot:[s*6,15,0],anim:{kind:'swing',axis:'x',amp:.07,speed:1.5,phase:s<0?0:Math.PI}},()=>{box(g,[s*3,5,-3],[s*9,15,3],iron);ell(g,[s*6,9,3],[4,4,2],plates);box(g,[s*2,1,-4],[s*10,5,7],dark);box(g,[s*3,3,5],[s*9,5,7],GOLD);gem(g,s*6,9,6,1,2,1,purple,energy);});
  ell(g,[0,21,0],[12,10,6],iron);box(g,[-8,16,-4],[8,27,4],plates);ell(g,[0,23,5],[8,7,2],dark);circleXY(g,0,23,8,6,1.3,GOLD);gem(g,0,23,8,4,5,2,purple,energy);for(const s of SIDES){rod(g,[s*3,31,5],[s*9,27,5],.7,.7,GOLD);rod(g,[s*3,16,5],[s*8,19,5],.7,.7,GOLD);}
  for(const s of SIDES)g.part(`heavy-arm-${s}`,{pivot:[s*12,27,0],anim:{kind:'swing',axis:'z',amp:.08,speed:1.3}},()=>{ell(g,[s*12,27,0],[5,5,5],plates);ell(g,[s*12,28,3],[3,3,2],GOLD);rod(g,[s*13,24,0],[s*15,15,0],3.8,3,iron);ell(g,[s*15,14,0],[4,4,4],dark);box(g,[s*12,7,-4],[s*19,14,4],plates);for(let k=-1;k<=1;k++)box(g,[s*16+k*2,7,4],[s*16+k*2,11,5],GOLD);gem(g,s*16,13,5,2,2,1,purple,energy);});
  g.part('automaton-head',{pivot:[0,31,0],anim:{kind:'swing',axis:'y',amp:.075,speed:1.25}},()=>{ell(g,[0,37,0],[7,7,6],plates);box(g,[-6,33,3],[6,39,5],iron);box(g,[-5,35,6],[5,38,7],dark);for(const s of SIDES){box(g,[s*2,36,8],[s*4,37,8],energy);rod(g,[s*6,37,-1],[s*8,43,-2],1.5,.5,GOLD);}gem(g,0,42,3,2,3,2,purple,energy);});
  g.part('orbit-rune',{pivot:[0,23,9],anim:{kind:'spin',axis:'z',speed:.35},glow:true,halo:.6},()=>{for(const s of SIDES)star(g,s*7,23,9,2,energy);});g.light({at:[0,23,11],color:purple,intensity:2,range:13});motes(g,[0,24,3],purple,energy);
}
function neonDrone(g:Grid){
  const shell:Paint='#37465d', dark:Paint='#17283c', light:Paint='#7699af', cyan:Paint='#5effec', hot:Paint='#ffad53';
  ell(g,[0,21,0],[11,8,9],(x,y,z)=>y>4?light:y< -4?dark:Math.abs(x)>8?shell:dark);ell(g,[0,22,5],[8,5,5],shell);ell(g,[0,22,9],[7,4,2],dark);
  for(const s of SIDES){ell(g,[s*3,23,10],[2,2,1],cyan);g.fine(s*3-.25,23.75,11.25,WHITE);}g.box(-2,2,19,19,11,11,light);g.ringY(0,0,10,21,cyan);ell(g,[0,28,0],[5,2,5],light);gem(g,0,29,1,2,2,2,hot,PALE);
  for(const s of SIDES)for(const z of [-8,8]){const x=s*16;rod(g,[s*8,21,z/2],[x,21,z],2,2,shell);g.part(`engine-${s}-${z}`,{pivot:[x,21,z],anim:{kind:'swing',axis:'z',amp:.12,speed:2,phase:s<0?0:Math.PI}},()=>{ell(g,[x,21,z],[5,6,5],shell);g.disc(x,z,4,17,18,dark);g.ringY(x,z,4,19,cyan);g.disc(x,z,3,16,16,hot);ell(g,[x,25,z],[3,2,3],light);});g.part(`jet-${s}-${z}`,{pivot:[x,16,z],glow:true,halo:1,twinkle:{speed:3,low:.6}},()=>{for(let y=11;y<=15;y++)g.disc(x,z,(y-10)*.37,y,y,cyan);});g.emit({at:[x,15,z],dir:[0,-3,0],rate:9,life:.45,size:.6,grow:1.2,colors:[cyan,WHITE],glow:true});}
  g.part('scanner',{pivot:[0,31,0],anim:{kind:'spin',axis:'y',speed:.8},glow:true,halo:.7},()=>{g.ringY(0,0,7,31,cyan);box(g,[-8,31,0],[-7,31,0],hot);box(g,[7,31,0],[8,31,0],hot);});
  for(const s of SIDES)rod(g,[s*4,28,-2],[s*6,34,-4],.7,.4,light);
}
function coralKnight(g:Grid){
  const teal:Paint='#276b78', dark:Paint='#234553', scales:Paint='#5bb3af', coral:Paint='#e68583', pale:Paint='#f6ccab';
  for(const s of SIDES)boots(g,s,dark,scales,14);tunic(g,teal,dark,pale);ell(g,[0,23,0],[7,5,5],scales);
  for(let y=16;y<=25;y+=2)for(let x=-5+(y%4);x<=5;x+=3)front(g,x,y,7,y%4?teal:scales);gem(g,0,23,6,2,3,2,coral,pale);
  for(const s of SIDES){arm(g,s,[s*7,26,0],[s*10,20,0],[s*10,15,3],teal,coral,scales,2.3);polygon(g,[[s*6,25],[s*12,31],[s*12,25],[s*8,22]],-2,2,coral);}
  g.part('sea-helm',{pivot:[0,29,0],anim:{kind:'swing',axis:'y',amp:.06,speed:1.4}},()=>{ell(g,[0,35,0],[7,8,6],scales);ell(g,[0,34,4],[6,5,3],teal);for(const s of SIDES){ell(g,[s*3,36,7],[2.3,1.8,1],dark);g.set(s*3,36,8,pale);polygon(g,[[s*5,33],[s*12,40],[s*11,32],[s*7,30]],-1,2,coral);rod(g,[s*5,39,0],[s*7,45,-1],1.3,.7,coral);rod(g,[s*7,43,-1],[s*11,46,-2],1,.4,pale);}for(let x=-2;x<=2;x++)g.set(x,31,7,pale);rod(g,[0,40,0],[0,46,0],1.4,.6,coral);});
  g.part('trident',{pivot:[12,15,3],anim:{kind:'swing',axis:'z',amp:.035,speed:1.5}},()=>{rod(g,[12,2,3],[12,36,3],.8,.8,pale);for(const s of [-1,0,1]){rod(g,[12,34,3],[12+s*4,36,3],1,.7,coral);rod(g,[12+s*4,36,3],[12+s*4,42+(s===0?4:0),3],.9,.25,pale);}gem(g,12,34,4,2,2,1,scales,pale);});
  g.part('shell-shield',{pivot:[-11,16,5],anim:{kind:'swing',axis:'y',amp:.12,speed:1.4}},()=>{ell(g,[-12,19,6],[6,8,2],pale);for(let a=-3;a<=3;a++)rod(g,[-12,13,8],[-12+a*2,25-Math.abs(a),8],.5,.5,coral);gem(g,-12,19,9,2,3,1,scales,pale);});motes(g,[0,20,0],scales,pale);
}
function abyssalSpirit(g:Grid){
  const black:Paint='#222e4c', dark:Paint='#39416d', violet:Paint='#7866b5', aqua:Paint='#70e6de', light:Paint='#ccfff0';
  g.part('jelly-mantle',{pivot:[0,27,0],anim:{kind:'float',amp:.5,speed:1.35}},()=>{ell(g,[0,31,0],[12,10,9],(x,y,z)=>y>5?violet:Math.abs(x)>9?dark:black);ell(g,[0,28,4],[9,7,5],dark);for(const s of SIDES){ell(g,[s*4,31,8],[3.5,3.5,2],aqua);ell(g,[s*4,31,10],[1.5,2,1],black);g.fine(s*4-.75,32.25,11.25,light);}polygon(g,[[-4,24],[-1,22],[1,22],[4,24],[3,21],[-3,21]],8,9,black);for(let x=-2;x<=2;x+=2)g.set(x,23,10,light);for(let a=0;a<12;a++){let angle=a*Math.PI/6;gem(g,r(10*Math.cos(angle)),24,r(8*Math.sin(angle)),1,2,1,aqua,light);}});
  for(let i=0;i<9;i++){const a=i*Math.PI*2/9,x=r(Math.cos(a)*8),z=r(Math.sin(a)*6);g.part(`tendril-${i}`,{pivot:[x,24,z],anim:{kind:'swing',axis:i%2?'x':'z',amp:.2,speed:1.7,phase:i*.7}},()=>{const end=7+i%3*3, xx=x+r(Math.cos(a)*5),zz=z+r(Math.sin(a)*3);rod(g,[x,25,z],[x,17,z],2.2,1.8,dark);rod(g,[x,17,z],[xx,end+4,zz],1.8,1.3,violet);rod(g,[xx,end+4,zz],[xx+r(Math.cos(a+1)*3),end,zz+2],1.3,.4,aqua);for(let y=13;y<24;y+=4)g.fine(x,y+.25,z+1.75,light);});}
  rod(g,[0,39,-1],[0,46,1],1.3,.8,violet);rod(g,[0,46,1],[0,44,10],.8,.6,dark);g.part('angler-lure',{pivot:[0,43,11],glow:true,halo:1.2,twinkle:{speed:1,low:.6}},()=>ell(g,[0,43,11],[2,2,2],light));g.light({at:[0,43,11],color:aqua,intensity:2,range:14,part:'angler-lure'});motes(g,[0,25,0],aqua,violet);
}
function pearlGuardian(g:Grid){
  const pearl:Paint='#efe3d5', rose:Paint='#d1a2af', teal:Paint='#7eafbc', deep:Paint='#55788e';
  // Fluted open shell, curved behind the figure, with deliberate pearl-pink ribs.
  g.part('shell-mantle',{pivot:[0,18,-5],anim:{kind:'swing',axis:'x',amp:.055,speed:1.1}},()=>{for(let y=10;y<=41;y++){const width=r(4+12*Math.sin((y-10)/31*Math.PI*.65));for(let x=-width;x<=width;x++){const z=-5-r((1-Math.abs(x)/Math.max(1,width))*5)-r(Math.sin((y-10)*.1)*2);const c=Math.abs(x)===width||y===41?pearl:Math.abs(x)%4<1?rose:teal;g.set(x,y,z,c);g.set(x,y,z-1,c);}}for(const s of SIDES)rod(g,[s*4,14,-5],[s*15,36,-7],1,.8,pearl);});
  for(const s of SIDES)boots(g,s,deep,pearl,12);tunic(g,teal,deep,pearl,true);ell(g,[0,23,0],[7,5,4],pearl);for(const s of SIDES){arm(g,s,[s*7,25,0],[s*8,20,1],[s*5,18,7],teal,pearl,PEACH,2.1);ell(g,[s*6,25,0],[3,3,3],rose);}
  g.part('pearl-priestess',{pivot:[0,28,0],anim:{kind:'swing',axis:'y',amp:.04,speed:1.25}},()=>{face(g,34,0,7,8,6,PEACH,'#587ca8',{dark:'#b6c6d5',light:WHITE});for(const s of SIDES){rod(g,[s*5,40,0],[s*7,29,-1],2.8,1.8,pearl);rod(g,[s*5,38,4],[s*7,32,3],1.7,1,rose);gem(g,s*7,31,4,1,2,1,teal,pearl);}polygon(g,[[-6,40],[-3,39],[0,44],[3,39],[6,40],[4,37],[-4,37]],4,5,pearl);gem(g,0,41,6,2,2,1,rose,WHITE);});
  g.part('held-pearl',{pivot:[0,19,8],anim:{kind:'float',amp:.55,speed:1.4},glow:true,halo:1},()=>{ell(g,[0,19,8],[4,4,4],(x,y,z)=>y>1&&x<0?WHITE:pearl);circleXY(g,0,19,12,2,1,rose);});g.light({at:[0,19,9],color:pearl,intensity:1.5,range:9,part:'held-pearl'});motes(g,[0,24,0],pearl,teal);
}
function phoenixWarrior(g:Grid){
  const crimson:Paint='#9f3c42', red:Paint='#db5b41', orange:Paint='#f4a24e', yellow:Paint='#ffe1a0', dark:Paint='#563645';
  for(const s of SIDES)g.part(`talon-${s}`,{pivot:[s*4,12,0],anim:{kind:'swing',axis:'x',amp:.075,speed:1.9}},()=>{rod(g,[s*4,11,0],[s*4,3,1],2.6,1.7,red);for(let d=-1;d<=1;d++)rod(g,[s*4,2,1],[s*4+d*2,1,6],1.2,.4,yellow);});
  ell(g,[0,20,0],[8,11,6],red);ell(g,[0,22,5],[5,8,2],orange);for(let y=15;y<=26;y+=3)polygon(g,[[-4,y],[0,y-3],[4,y],[2,y+2],[-2,y+2]],6,7,y%2?yellow:orange);
  for(const s of SIDES){g.part(`fire-wing-${s}`,{pivot:[s*6,26,-2],anim:{kind:'swing',axis:'y',amp:.23,speed:2.6,phase:s<0?0:Math.PI}},()=>{
    for(let i=0;i<8;i++){const a:Vec3=[s*(5+i),25-i,-3],b:Vec3=[r(s*(25-i*1.6)),43-i*4,-5-i%3];rod(g,a,b,2.2-i*.11,.45,i<2?crimson:i%2?orange:red);rod(g,[s*(8+i),27-i,-2],b,.9,.3,i<4?yellow:orange);}
    rod(g,[s*5,25,-2],[s*15,33,-2],2.2,2,red);for(let i=0;i<5;i++)ell(g,[s*(8+2*i),27+i,-1],[2,2,1],orange);
  });}
  g.part('raptor-head',{pivot:[0,29,0],anim:{kind:'swing',axis:'y',amp:.08,speed:1.7}},()=>{ell(g,[0,35,0],[7,7,6],red);ell(g,[0,37,2],[6,5,4],orange);for(const s of SIDES){ell(g,[s*4,36,5],[2.4,2.1,1.5],dark);g.set(s*4,36,7,yellow);g.fine(s*4-.25,37.25,6.75,WHITE);rod(g,[s*2,39,2],[s*6,40,0],1.2,.8,yellow);}for(let z=6;z<=12;z++){const radius=Math.max(.6,3-(z-6)*.43);ell(g,[0,32-r((z-6)*.25),z],[radius,1.4,radius*.3],yellow);}g.set(0,30,11,dark);for(let i=-2;i<=2;i++)rod(g,[i*2,39,-2],[i*3,48-Math.abs(i)*2,-5],1.5,.3,i%2?orange:yellow);});
  g.part('long-fire-tail',{pivot:[0,15,-5],anim:{kind:'swing',axis:'y',amp:.16,speed:1.7}},()=>{for(let i=-3;i<=3;i++)rod(g,[i,17,-4],[i*3,4+Math.abs(i)*2,-20-Math.abs(i)],2,.5,i%2?orange:crimson);});motes(g,[0,26,0],orange,yellow);
}
function dragonSage(g:Grid){
  const jade:Paint='#4e8d7b', deep:Paint='#2d5a58', ivory:Paint='#dbcc9c', scales:Paint='#83bca0', violet:Paint='#6d618b';
  for(const s of SIDES)g.part(`dragon-foot-${s}`,{pivot:[s*4,13,0],anim:{kind:'swing',axis:'x',amp:.06,speed:1.8}},()=>{rod(g,[s*4,13,0],[s*4,3,1],3,2.3,deep);ell(g,[s*4,2,3],[3.4,2,4],jade);for(let x=-2;x<=2;x+=2)rod(g,[s*4+x,2,5],[s*4+x,1,8],.9,.3,ivory);});
  ell(g,[0,21,0],[8,12,5],jade);ell(g,[0,21,4],[5,8,2],ivory);for(let y=15;y<=27;y+=3)g.box(-4,4,y,y,6,6,'#acaa85');
  for(const s of SIDES){arm(g,s,[s*7,25,0],[s*10,20,0],[s*9,15,3],jade,scales,jade,2.3);g.part(`bat-wing-${s}`,{pivot:[s*5,24,-4],anim:{kind:'swing',axis:'y',amp:.15,speed:1.9,phase:s<0?0:Math.PI}},()=>{polygon(g,[[s*5,23],[s*9,39],[s*19,43],[s*17,29],[s*14,25],[s*12,32],[s*9,22]],-6,-5,violet);rod(g,[s*5,23,-4],[s*9,39,-4],1.5,1,jade);rod(g,[s*9,39,-4],[s*19,43,-4],1,.5,jade);rod(g,[s*9,39,-4],[s*12,32,-4],.7,.4,scales);rod(g,[s*9,39,-4],[s*17,29,-4],.7,.4,scales);});}
  g.part('dragon-head',{pivot:[0,30,0],anim:{kind:'swing',axis:'y',amp:.07,speed:1.4}},()=>{ell(g,[0,35,0],[7,8,6],jade);ell(g,[0,32,6],[5,4,6],scales);ell(g,[0,29,8],[5,2,4],ivory);for(const s of SIDES){ell(g,[s*4,36,5],[2.5,2.2,1.8],deep);g.set(s*4,36,7,'#ffcb71');g.set(s*4,35,7,INK);g.fine(s*4-.25,37.25,7.25,WHITE);g.set(s*2,33,12,deep);rod(g,[s*5,40,0],[s*7,47,-4],2,.35,ivory);rod(g,[s*5,34,-1],[s*10,37,-3],1.4,.45,scales);rod(g,[s*2,28,8],[s*5,26,11],.8,.4,ivory);}for(let y=39;y<=44;y++)g.set(0,y,-4,violet);});
  g.part('dragon-tail',{pivot:[0,13,-4],anim:{kind:'swing',axis:'y',amp:.2,speed:1.5}},()=>{rod(g,[0,13,-4],[0,8,-14],4,3,jade);rod(g,[0,8,-14],[8,7,-22],3,2,deep);rod(g,[8,7,-22],[14,13,-24],2,.7,jade);for(let i=0;i<5;i++)gem(g,i*2,10,-13-i*2,1,2,1,scales,ivory);});staff(g,12,1,31,4,'#654e43','#bba8ed');motes(g,[0,30,0],scales,ivory);
}
function dreamCreature(g:Grid){
  const lilac:Paint='#ac9bd7', pale:Paint='#e4d8ff', pink:Paint='#e9abc9', deep:Paint='#746caa', starry:Paint='#fff0bb';
  ell(g,[0,14,0],[10,10,8],(x,y,z)=>z>4&&y<5?pale:Math.abs(x)>7?deep:lilac);ell(g,[0,13,6],[6,7,3],pale);for(const s of SIDES){ell(g,[s*6,5,3],[4,4,5],pale);g.part(`cloud-paw-${s}`,{pivot:[s*8,18,0],anim:{kind:'swing',axis:'z',amp:.14,speed:1.9}},()=>{rod(g,[s*8,18,0],[s*11,12,3],2.6,3,lilac);ell(g,[s*11,12,3],[3.4,3,3],pale);});}
  g.part('dream-head',{pivot:[0,23,0],anim:{kind:'swing',axis:'y',amp:.07,speed:1.5}},()=>{ell(g,[0,30,1],[10,9,8],lilac);ell(g,[0,28,6],[8,6,4],pale);for(const s of SIDES){ell(g,[s*4,31,8],[3,3.5,2],deep);ell(g,[s*4,31,10],[2,2.5,1],INK);star(g,s*4-1,32,11,2,starry);ell(g,[s*6,26,9],[1.5,1,1],pink);}ell(g,[0,27,11],[1.5,1,1],pink);g.line([-2,25,10],[0,24,10],deep);g.line([0,24,10],[2,25,10],deep);for(const s of SIDES){rod(g,[s*6,36,0],[s*10,49,-2],3,1.2,lilac);rod(g,[s*7,37,2],[s*10,46,0],1.6,.8,pink);star(g,s*10,48,1,2,starry);}gem(g,0,36,8,2,3,2,starry,WHITE);});
  g.part('cloud-tail',{pivot:[0,13,-7],anim:{kind:'swing',axis:'y',amp:.24,speed:1.8}},()=>{for(let i=0;i<5;i++){const x=r(Math.sin(i*.9)*4);ell(g,[x,13+i*2,-9-i*2],[4+i%2,4,4],i%2?pale:lilac);}star(g,0,24,-19,4,starry,2);});
  g.part('dream-stars',{pivot:[0,26,0],anim:{kind:'float',amp:.8,speed:1.6},glow:true,halo:.75},()=>{star(g,-14,31,1,3,starry,2);star(g,14,38,-1,3,starry,2);star(g,0,47,-2,3,WHITE,2);});motes(g,[0,26,0],starry,pink);
}
const BUILDERS: Record<EvolutionCharacterId,(g:Grid)=>void> = {
  'star-guardian':starGuardian,'moon-spirit':moonSpirit,'comet-knight':cometKnight,
  'forest-guardian':forestGuardian,'crystal-fox':crystalFox,'mushroom-mage':mushroomMage,
  'clockwork-explorer':clockworkExplorer,'arcane-automaton':arcaneAutomaton,'neon-drone':neonDrone,
  'coral-knight':coralKnight,'abyssal-spirit':abyssalSpirit,'pearl-guardian':pearlGuardian,
  'phoenix-warrior':phoenixWarrior,'dragon-sage':dragonSage,'dream-creature':dreamCreature,
};
export function isEvolutionCharacter(id:string|undefined):id is EvolutionCharacterId {return id!==undefined&&Object.prototype.hasOwnProperty.call(BUILDERS,id);}
export function buildEvolutionCharacter(id:EvolutionCharacterId):FormModel {const g=new Grid();BUILDERS[id](g);return g.model(true);}
