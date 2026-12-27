import * as THREE from "three";
import { evolutionIdle } from "@/lib/voxel-evolution-forms";
import { createProfileDiorama } from "./profile-diorama";

export type ShowcaseBounds = { radius: number; bottom: number; top: number };
const DEFAULT: ShowcaseBounds = {radius: .8, bottom: 0, top: 1.9};
const GOLD = "#e5ba77";
const PITCH = .12;
const PLATFORM_RADIUS = 1.23;
const PLATFORM_BOTTOM = -.28;

/** The radius is yaw invariant. Include the stepped platform and conservative motion margins.
 * Horizontal fit is the tangent of a circle in perspective, not a flat screen-space width.
 */
export function fitShowcase(bounds: ShowcaseBounds, aspect: number, fov: number) {
  const valid = [bounds.radius,bounds.bottom,bounds.top].every(Number.isFinite) && bounds.radius >= 0 && bounds.top >= bounds.bottom;
  const b = valid ? bounds : DEFAULT;
  const radius = Math.max(PLATFORM_RADIUS, b.radius * 1.10 + .07);
  const low = Math.min(PLATFORM_BOTTOM, b.bottom - .10), high = Math.max(.4, b.top + .15);
  const half = (high - low) / 2, center = (high + low) / 2;
  const tanV = Math.tan(THREE.MathUtils.degToRad(Math.max(15,Math.min(70,fov)) / 2)) * .90;
  const tanH = tanV * Math.max(.15, Number.isFinite(aspect) ? aspect : 1);
  const vertical = (half*Math.cos(PITCH)+radius*Math.sin(PITCH))/tanV + radius*Math.cos(PITCH)+half*Math.sin(PITCH);
  const horizontal = radius/Math.sin(Math.atan(tanH)) + half*Math.sin(PITCH);
  return { distance: Math.max(3, vertical, horizontal), center };
}
export function unionShowcase(a: ShowcaseBounds,b: ShowcaseBounds): ShowcaseBounds {
  return {radius:Math.max(a.radius,b.radius),bottom:Math.min(a.bottom,b.bottom),top:Math.max(a.top,b.top)};
}

/** Independent presentation rig: no pedestal voxels ever enter a character's capture or morph. */
export function createProfileStage(scene: THREE.Scene, camera: THREE.PerspectiveCamera, characterId?: string) {
  const group = new THREE.Group();
  group.name = "Profile showcase podium";
  scene.add(group);
  const diorama=createProfileDiorama(characterId);
  group.add(diorama.group);
  const unit = .12;
  const cube = new THREE.BoxGeometry(1,1,1);
  const stone = new THREE.MeshStandardMaterial({color:diorama.theme.dark,roughness:.92,metalness:.06});
  const base = new THREE.MeshStandardMaterial({color:"#27243c",roughness:.88,metalness:.1});
  const trim = new THREE.MeshStandardMaterial({color:"#9c794b",roughness:.53,metalness:.35});
  const surface = new THREE.MeshStandardMaterial({color:diorama.theme.ground,roughness:.9,metalness:.05});
  const energy = new THREE.MeshStandardMaterial({color:GOLD,emissive:GOLD,emissiveIntensity:.18,roughness:.66});
  const transform = new THREE.Object3D();
  const edge = (r:number,z:number) => r-Math.max(0,Math.abs(z)-Math.floor(r*.5));
  // Octagonal outline is stepped on an integer voxel lattice, using one instance per solid row.
  const tier=(r:number,y0:number,y1:number,material:THREE.Material)=>{
    const mesh=new THREE.InstancedMesh(cube,material,r*2+1);
    for(let z=-r;z<=r;z++){
      transform.position.set(0,(y0+y1)/2,z*unit);
      transform.scale.set((edge(r,z)*2+1)*unit,y1-y0,unit);
      transform.updateMatrix();mesh.setMatrixAt(z+r,transform.matrix);
    }
    mesh.instanceMatrix.needsUpdate=true;mesh.receiveShadow=true;group.add(mesh);
  };
  tier(8,-.28,-.20,base);
  tier(8,-.20,-.177,trim);
  tier(7,-.177,-.06,stone);
  tier(7,-.06,-.035,trim);
  tier(6,-.035,0,surface);
  // Embedded gold/cyan pixel runes at the outer edge of the top surface.
  const marks: [number,number][]=[];
  for(let z=-6;z<=6;z++)for(let x=-edge(6,z);x<=edge(6,z);x++){
    const outside=(a:number,b:number)=>Math.abs(b)>6||Math.abs(a)>edge(6,b);
    if((outside(x+1,z)||outside(x-1,z)||outside(x,z+1)||outside(x,z-1)) && (x+z)%3!==0)marks.push([x,z]);
  }
  const inlay=new THREE.InstancedMesh(cube,energy,marks.length);
  marks.forEach(([x,z],i)=>{
    transform.position.set(x*unit,.006,z*unit);transform.scale.set(unit*.74,.012,unit*.74);
    transform.updateMatrix();inlay.setMatrixAt(i,transform.matrix);
  });
  inlay.instanceMatrix.needsUpdate=true;inlay.receiveShadow=true;group.add(inlay);
  let target=DEFAULT, envelope=DEFAULT, duration=1.55, elapsed=0;
  const accent=new THREE.Color(GOLD);
  const shown=fitShowcase(DEFAULT,camera.aspect,camera.fov);
  let disposed=false, active=false;
  const setAccent=(value?:string)=>{
    accent.set(value&&/^#[0-9a-f]{6}$/i.test(value)?value:GOLD);
    energy.color.copy(accent);energy.emissive.copy(accent);
  };
  function focus(bounds:ShowcaseBounds, transition?:{from:ShowcaseBounds;duration:number;accent?:string}) {
    target=bounds;envelope=transition?unionShowcase(transition.from,bounds):bounds;
    duration=Math.max(.2,transition?.duration??1.55);elapsed=0;setAccent(transition?.accent);
  }
  function update(dt:number,still:boolean,zoom:number,morphing:boolean|undefined,snap=false){
    if(disposed)return;
    if(morphing!==undefined)active=morphing&&!still;
    elapsed=active?Math.min(duration,elapsed+Math.max(0,Math.min(.05,dt))):0;
    const p=elapsed/duration;
    const arc=active?Math.sin(p*Math.PI):0;
    const goal=fitShowcase(active?envelope:target,camera.aspect,camera.fov);
    // Expand immediately to avoid cutting off the incoming model; settle the reveal smoothly.
    const blend=snap||still?1:1-Math.exp(-Math.max(0,dt)*7.5);
    shown.distance=goal.distance>shown.distance?goal.distance:THREE.MathUtils.lerp(shown.distance,goal.distance,blend);
    shown.center=active?goal.center:THREE.MathUtils.lerp(shown.center,goal.center,blend);
    const distance=shown.distance/Math.max(.7,Math.min(1.6,zoom))*(1+.07*arc);
    const yaw=.065*arc;
    camera.position.set(Math.sin(yaw)*distance*Math.cos(PITCH),shown.center+Math.sin(PITCH)*distance,Math.cos(yaw)*distance*Math.cos(PITCH));
    camera.lookAt(0,shown.center,0);
    energy.emissiveIntensity=.20+.85*arc;
    diorama.update(dt,still,(active?envelope:target).radius>.99,arc);
  }
  return { group,focus,update,setAccent,setEnvironmentVisible:(visible:boolean)=>diorama.setVisible(visible),dispose(){
    if(disposed)return;disposed=true;diorama.dispose();group.removeFromParent();
    group.traverse(o=>{if(o instanceof THREE.InstancedMesh)o.dispose();});
    cube.dispose();for(const m of [stone,base,trim,surface,energy])m.dispose();
  }};
}

/** Stage-only procedural idle layers. Per-part motions remain owned by the native Grid renderer.
 * All root motion is bounded; there is no invented walking/terrain simulation.
 */
export function evolutionStageIdle(id:string|undefined,time:number,hop:number) {
  const kind=evolutionIdle(id);
  const phase=time%9.5;
  const gesture=phase>6.8&&phase<8.8?Math.sin((phase-6.8)/2*Math.PI)**2:0;
  const breath=Math.sin(time*(kind==="mechanical"?1.5:2.1));
  const lift=kind==="float"?.065+.035*Math.sin(time*1.55):kind==="winged"?.025+.025*Math.sin(time*2.35):0;
  return {y:Math.sin(hop*Math.PI)*.20+lift+(kind==="winged"?.035*gesture:0),
    lean:kind==="mechanical"?.018*Math.sin(time*1.6)+.025*gesture:.018*Math.sin(time*1.25)+.045*gesture,
    pitch:kind==="float"?.018*Math.sin(time*1.3):.012*gesture,
    sx:1-(kind==="mechanical"?.004:.010)*breath,
    sy:1+(kind==="mechanical"?.006:.017)*breath};
}
