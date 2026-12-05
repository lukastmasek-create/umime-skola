import type {AvatarCustom,AccessoryId} from "./avatar-custom";
import type {AvatarForm,Grid,Paint,Vec3,FormCell} from "./voxel-forms";
import {normalizeCustom} from "./avatar-custom";
export type EvolvedCosmetics={custom:AvatarCustom;frame?:string};
const FRAME:Record<string,Paint>={gold:"#e9bd65",rainbow:"#f0a3f4",neon:"#6cf2ff",leaf:"#b1d786",stars:"#d6c6ff",fire:"#ffad72",vine:"#82cda0",royal:"#f1d88d",coral:"#f5a3ac",pirate:"#e7be8c",space:"#a9b5fa",ice:"#c6f4ff",candy:"#f9aedc",dragon:"#a2e3b2"};
export function evolutionCosmetics(custom:AvatarCustom|undefined,frame?:string|null):EvolvedCosmetics|undefined{
  const c=normalizeCustom(custom);
  if(!Object.keys(c.colors).length&&!c.hidden.length&&!c.worn.length&&c.pattern==="none"&&!(frame&&Object.hasOwn(FRAME,frame)))return undefined;
  return {custom:c,...(frame&&Object.hasOwn(FRAME,frame)?{frame}:{})};
}
export function withEvolvedCosmetics(forms:AvatarForm[],custom:AvatarCustom|undefined,frame?:string|null):AvatarForm[]{
  const cosmetics=evolutionCosmetics(custom,frame);if(!cosmetics)return forms;
  return forms.map(f=>({...f,options:{...f.options,cosmetics}}));
}
const R=Math.round;
const S=[-1,1] as const;
function gem(g:Grid,p:Vec3,r:number,c:Paint){for(let x=-r;x<=r;x++)for(let y=-r;y<=r;y++)for(let z=-r;z<=r;z++)if(Math.abs(x)+Math.abs(y)+Math.abs(z)<=r)g.set(p[0]+x,p[1]+y,p[2]+z,c);}
function rod(g:Grid,a:Vec3,b:Vec3,c:Paint){g.line(a,b,c);}
const ACCESSORY_COLOR:Record<AccessoryId,Paint>={"antenna-helmet":"#86e8ff","leaf-wreath":"#a8dc87","knight-helmet":"#d6e0ef","witch-hat":"#ba98f4","pearl-necklace":"#fff0dd","cape-of-stars":"#e6c6ff","dragon-wings":"#94d7b6"};
/** Geometry stays in the destination model and therefore participates in the existing voxel morph. */
export function addEvolvedCosmetics(g:Grid,cosmetics:EvolvedCosmetics|undefined,base=false){
  if(!cosmetics||!g.cells.size)return;
  const {custom,frame}=cosmetics;
  let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity,minZ=Infinity,maxZ=-Infinity;
  for(const cell of g.cells.values()){minX=Math.min(minX,cell.x);maxX=Math.max(maxX,cell.x);minY=Math.min(minY,cell.y);maxY=Math.max(maxY,cell.y);minZ=Math.min(minZ,cell.z);maxZ=Math.max(maxZ,cell.z);}
  const cx=R((minX+maxX)/2),cz=R((minZ+maxZ)/2),top=R(maxY),front=R(maxZ),half=Math.max(3,Math.min(15,R((maxX-minX)/2))),span=Math.max(5,Math.min(18,half+3)),y=R(minY+(maxY-minY)*.63);
  const tint=(custom.colors.glow??(frame?FRAME[frame]:undefined)??"#e7d6a5") as Paint;
  for(const [i,id] of custom.worn.entries()){
    const color=(custom.colors.topper??ACCESSORY_COLOR[id]) as Paint, h=top+2+i*3;
    const mount:Vec3=[cx,h,cz];
    g.part("cosmetic-"+id,{pivot:mount,anim:{kind:"float",amp:.35,speed:1.5,},glow:!base,halo:.38},()=>{
      switch(id){
        case "antenna-helmet":for(const s of S){rod(g,[cx+s*2,h-2,cz],[cx+s*3,h+4,cz],color);gem(g,[cx+s*3,h+4,cz],2,tint);}break;
        case "leaf-wreath":g.ringY(cx,cz,Math.min(7,half),h,color);for(let j=0;j<8;j++){const a=j*Math.PI/4;gem(g,[cx+R(Math.cos(a)*Math.min(7,half)),h+1,cz+R(Math.sin(a)*Math.min(7,half))],1,tint);}break;
        case "knight-helmet":g.disc(cx,cz,Math.min(5,half),h-2,h-1,color);g.box(cx-2,cx+2,h,h+2,cz-1,cz+1,color);gem(g,[cx,h+2,cz+2],1,tint);break;
        case "witch-hat":g.disc(cx,cz,Math.min(6,half),h-2,h-2,color);g.cone(cx,cz,Math.min(4,half),h-1,6,"#544371");g.ringY(cx,cz,3,h,tint);break;
        case "pearl-necklace":for(let j=-4;j<=4;j++){const px=cx+j,py=y-R(Math.cos(j/4*Math.PI/2)*3);g.ellipsoid(px,py,front+1,1,1,1,color);}gem(g,[cx,y-4,front+2],2,tint);break;
        case "cape-of-stars":for(let yy=Math.max(R(minY),y-13);yy<=y;yy++){const w=R(3+(y-yy)*.4);for(let x=-w;x<=w;x++)g.set(cx+x,yy,R(minZ)-1,(x+yy)%5===0?tint:color);}break;
        case "dragon-wings":for(const s of S)for(let j=0;j<5;j++)rod(g,[cx+s*3,y,R(minZ)-1],[cx+s*(span-j*2),y+7-j*3,R(minZ)-2-j],j%2?tint:color);break;
      }
    });
  }
  if(frame&&!base){
    const r=span+2;g.part("cosmetic-frame-aura",{pivot:[cx,y,cz],anim:{kind:"spin",axis:"y",speed:.18},glow:true,halo:.45},()=>{for(let j=0;j<10;j++){const a=j*Math.PI/5;gem(g,[cx+R(Math.cos(a)*r),y,cz+R(Math.sin(a)*r)],1,tint);}});
  }
  if(custom.pattern!=="none"&&!base){
    const color=custom.patternColor as Paint;
    // Only alter the foremost surface cells, keeping geometry and moving-part ownership unchanged.
    const outer=new Map<string,FormCell>();
    for(const c of g.cells.values()){if(c.p.startsWith("cosmetic-")||c.y<minY+(maxY-minY)*.18||c.y>maxY-(maxY-minY)*.20)continue;const key=c.x+":"+c.y;const previous=outer.get(key);if(!previous||c.z>previous.z)outer.set(key,c);}
    for(const c of outer.values()){const x=R(c.x),yy=R(c.y);if(custom.pattern==="stripes"&&x%4===0||custom.pattern==="dots"&&x%4===0&&yy%4===0||custom.pattern==="checks"&&(Math.floor(x/3)+Math.floor(yy/3))%2===0||custom.pattern==="belly"&&Math.abs(x-cx)<half*.35&&Math.abs(yy-y)<4)c.c=color;}
  }
}
