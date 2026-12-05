import {getAvatar} from "./avatars";
import {buildAvatarFigure,type Paint} from "./voxel-forms";
import {isLegacyCharacter} from "./voxel-legacy-characters";
import {isEvolutionCharacter} from "./voxel-evolution-characters";
import {evolutionPreviewTraits} from "./voxel-evolution-forms";
import type {AvatarCustom} from "./avatar-custom";

// An orthographic software still of the real native figure. No Three.js or WebGL context is created.
// Native grid axes: X right, Y up, Z forward. The camera looks from +Z, +X and slightly above.
const SIZE=112;
type Point={x:number;y:number;z:number};
const YAW=.37,PITCH=.16;
const CY=Math.cos(YAW),SY=Math.sin(YAW),CP=Math.cos(PITCH),SP=Math.sin(PITCH);
function project(x:number,y:number,z:number):Point{
  const side=CY*x-SY*z,depth=SY*x+CY*z;
  return {x:side,y:CP*y-SP*depth,z:SP*y+CP*depth};
}
function color(c:Paint,shade:number):readonly [number,number,number]{
  const value=c.startsWith("#")&&/^#[a-f0-9]{6}$/i.test(c)?parseInt(c.slice(1),16):0xc4b1df;
  const ch=(x:number)=>Math.max(0,Math.min(255,Math.round(x*shade)));
  return [ch(value>>16),ch((value>>8)&255),ch(value&255)];
}
const FACE_VERTICES=[
  [[1,-1,-1],[1,1,-1],[1,1,1],[1,-1,1]],
  [[-1,1,-1],[-1,1,1],[1,1,1],[1,1,-1]],
  [[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],
] as const;
const FACE_SHADE=[.84,1.14,1.0] as const;
function triangle(a:Point,b:Point,c:Point,rgb:readonly [number,number,number],zbuffer:Float32Array,pixels:Uint8ClampedArray){
  const area=(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);
  if(Math.abs(area)<1e-6)return;
  const minX=Math.max(0,Math.floor(Math.min(a.x,b.x,c.x))),maxX=Math.min(SIZE-1,Math.ceil(Math.max(a.x,b.x,c.x)));
  const minY=Math.max(0,Math.floor(Math.min(a.y,b.y,c.y))),maxY=Math.min(SIZE-1,Math.ceil(Math.max(a.y,b.y,c.y)));
  for(let y=minY;y<=maxY;y++)for(let x=minX;x<=maxX;x++){
    const px=x+.5-a.x,py=y+.5-a.y;
    const wb=(px*(c.y-a.y)-py*(c.x-a.x))/area,wc=((b.x-a.x)*py-(b.y-a.y)*px)/area,wa=1-wb-wc;
    if(wa<-.00001||wb<-.00001||wc<-.00001)continue;
    const z=wa*a.z+wb*b.z+wc*c.z,index=y*SIZE+x;
    if(z<=zbuffer[index])continue;
    zbuffer[index]=z;const o=index*4;
    pixels[o]=rgb[0];pixels[o+1]=rgb[1];pixels[o+2]=rgb[2];pixels[o+3]=255;
  }
}
export function renderCharacterStill(id:string,custom?:AvatarCustom):string|null{
  if(typeof document==="undefined"||!isLegacyCharacter(id)&&!isEvolutionCharacter(id))return null;
  const traits=isEvolutionCharacter(id)?evolutionPreviewTraits(id):{...getAvatar(id),remodel:true,custom};
  const model=buildAvatarFigure(traits);
  if(!model.cells.length||model.cells.length>180000)return null;
  let left=Infinity,right=-Infinity,bottom=Infinity,top=-Infinity;
  for(const c of model.cells){
    if(![c.x,c.y,c.z].every(Number.isFinite))return null;
    const p=project(c.x,c.y,c.z);
    left=Math.min(left,p.x);right=Math.max(right,p.x);bottom=Math.min(bottom,p.y);top=Math.max(top,p.y);
  }
  const pad=model.cell*1.5;left-=pad;right+=pad;bottom-=pad;top+=pad;
  const scale=(SIZE-8)/Math.max(right-left,top-bottom,1);
  const midX=(left+right)*.5,midY=(bottom+top)*.5;
  const half=model.cell*.5;
  const screen=(p:Point)=>({x:SIZE*.5+(p.x-midX)*scale,y:SIZE*.5-(p.y-midY)*scale,z:p.z});
  const canvas=document.createElement("canvas");canvas.width=canvas.height=SIZE;
  const ctx=canvas.getContext("2d");if(!ctx)return null;
  const image=ctx.createImageData(SIZE,SIZE),depth=new Float32Array(SIZE*SIZE);depth.fill(-Infinity);
  for(const cell of model.cells){
    const glow=model.parts[cell.p]?.glow===true;
    for(let i=0;i<FACE_VERTICES.length;i++){
      const vertices=FACE_VERTICES[i].map(([x,y,z])=>screen(project(cell.x+x*half,cell.y+y*half,cell.z+z*half)));
      const rgb=color(cell.c,(cell.t??1)*(glow?1.06:FACE_SHADE[i]));
      triangle(vertices[0],vertices[1],vertices[2],rgb,depth,image.data);
      triangle(vertices[0],vertices[2],vertices[3],rgb,depth,image.data);
    }
  }
  ctx.putImageData(image,0,0);
  return canvas.toDataURL("image/png");
}
