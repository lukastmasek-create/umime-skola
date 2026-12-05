import * as THREE from "three";
import {getAvatar} from "@/lib/avatars";

type Motif = "observatory"|"moon"|"meteor"|"grove"|"crystal"|"mushrooms"|"clock"|"runes"|"circuit"|"reef"|"abyss"|"pearl"|"embers"|"jade"|"dream"|"workshop"|"castle"|"harbor"|"snow"|"camp"|"garden"|"laboratory";
type Theme={motif:Motif;ground:string;dark:string;light:string};
const T=(motif:Motif,ground:string,dark:string,light:string):Theme=>({motif,ground,dark,light});
const COLLECTION:Record<string,Theme>={
  "star-guardian":T("observatory","#536299","#232a53","#f5d992"),
  "moon-spirit":T("moon","#7b91b6","#35456b","#d5f1ff"),
  "comet-knight":T("meteor","#99594b","#393044","#ffb774"),
  "forest-guardian":T("grove","#70965b","#534435","#c2e6a3"),
  "crystal-fox":T("crystal","#77adc9","#555c97","#d9fbff"),
  "mushroom-mage":T("mushrooms","#7a9759","#674d3d","#ffdfad"),
  "clockwork-explorer":T("clock","#ad8a59","#59483d","#ffd49b"),
  "arcane-automaton":T("runes","#8178a5","#3b344f","#e4caff"),
  "neon-drone":T("circuit","#435c76","#222c43","#6cefff"),
  "coral-knight":T("reef","#bc7f7e","#356773","#ffc4af"),
  "abyssal-spirit":T("abyss","#486b81","#233149","#70f7dc"),
  "pearl-guardian":T("pearl","#b7cfda","#52778b","#ffe7d7"),
  "phoenix-warrior":T("embers","#b76143","#59373b","#ffd078"),
  "dragon-sage":T("jade","#65947a","#3c594d","#d3ebac"),
  "dream-creature":T("dream","#9c8ac6","#594e8d","#f6d2fb"),
};
const FAMILIES:readonly [readonly string[],Theme][]=[
  [["robot","inventor","robopes","robot-dino","blacksmith","firefighter"],T("workshop","#758ba1","#3b4352","#f7d290")],
  [["alien","astronaut","kosmonautka","cosmic","star-wanderer","comet-rider","pilot"],T("observatory","#50648f","#283654","#e1ccff")],
  [["cat","fox","owl","panda","frog","koala","llama","capybara","veverka","ranger","forest-spirit","amber-druid"],T("grove","#6f9462","#51453b","#c8e5a0")],
  [["pirate","captain","sea-wolf","piratka","sailor"],T("harbor","#8e7857","#31556d","#f1d59d")],
  [["mermaid","diver","octopus","zralok","coral-guardian","pearl-diver"],T("reef","#8cb9b3","#2c626f","#f4aeb9")],
  [["winter","penguin","yeti"],T("snow","#92b7cc","#4b6884","#f1f8ff")],
  [["ghost","pumpkin","vampire","mummy","moon-witch","carodejnice","wizard"],T("runes","#8574a7","#433653","#e1b5ff")],
  [["king","founder","knight","princess","princ","royal-guard","dwarf","ninja"],T("castle","#a28b86","#50434d","#f4d28e")],
  [["dragon","phoenix","dragon-mage"],T("embers","#a55a45","#513438","#ffcc82")],
  [["fairy","unicorn","elf","skritek"],T("garden","#7f9e84","#52677c","#f6c6eb")],
  [["chemik","doctor","chef","detective"],T("laboratory","#80a6ae","#3c5962","#c7f5e8")],
  [["archaeologist","explorer"],T("camp","#b19a6c","#5a4f3e","#ffdfa1")],
];
export function dioramaTheme(id?:string):Theme {
  if(id&&Object.hasOwn(COLLECTION,id))return COLLECTION[id];
  const known=FAMILIES.find(([ids])=>id&&ids.includes(id))?.[1];
  if(known)return known;
  const avatar=getAvatar(id);
  return T("garden",avatar.bg,"#494363","#e8e0ff");
}
type Cube={x:number;y:number;z:number;sx:number;sy:number;sz:number;color:string;glow?:boolean};
/** All scenery is outside the character capture; no scenery voxel enters a morph. */
export function createProfileDiorama(id?:string){
  const theme=dioramaTheme(id);
  const blocks:Cube[]=[];
  const add=(x:number,y:number,z:number,sx:number,sy:number,sz:number,color=theme.ground,glow=false)=>blocks.push({x,y,z,sx,sy,sz,color,glow});
  const tier=(x:number,z:number,h:number,w:number,color:string)=>{add(x,h*.5,z,w,h,w,color);add(x,h+.025,z,w*.76,.05,w*.76,theme.light);};
  const cluster=(x:number,z:number,h:number)=>{for(let i=0;i<3;i++){const a=i*2.4;const v=h*(.64+i*.18);add(x+Math.cos(a)*.09,v/2,z+Math.sin(a)*.09,.075,v,.075,i===1?theme.light:theme.ground,i===1);}};
  const tree=(x:number,z:number,h:number)=>{add(x,h*.36,z,.075,h*.72,.075,theme.dark);for(let j=0;j<3;j++){const w=.26-j*.07;add(x,h*.58+j*.085,z,w,.095,w,j===2?theme.light:theme.ground);}};
  const mushroom=(x:number,z:number,h:number)=>{add(x,h*.35,z,.065,h*.7,.065,theme.light);add(x,h*.76,z,.23,.09,.23,theme.ground);add(x,h*.91,z,.16,.08,.16,theme.light);add(x+.07,h*.8,z+.08,.045,.045,.045,theme.light,true);};
  const lantern=(x:number,z:number,h:number)=>{add(x,h*.5,z,.04,h,.04,theme.dark);add(x,h,z,.12,.13,.12,theme.light,true);add(x,h+.085,z,.16,.04,.16,theme.dark);};
  // Place detailed motifs across the rear and outer sides, never over the face.
  const positions=[[-.82,-.55],[.82,-.55],[-.55,-.84],[.55,-.84]] as const;
  for(let i=0;i<positions.length;i++){
    const [x,z]=positions[i];const h=.28+i*.065;
    switch(theme.motif){
      case "grove":case "garden":tree(x,z,h+.13);if(i%2===0)mushroom(x*.92,z+.12,.19);break;
      case "mushrooms":mushroom(x,z,h);mushroom(x*.93,z+.13,.19);break;
      case "crystal":case "snow":cluster(x,z,h+.09);add(x,.035,z,.26,.07,.19,theme.dark);break;
      case "reef":case "abyss":
        add(x,h*.5,z,.075,h,.075,theme.ground,true);
        for(let j=0;j<3;j++){const s=j%2?1:-1;add(x+s*.065,h*(.42+j*.16),z,.12,.045,.055,theme.ground);add(x+s*.11,h*(.48+j*.16),z,.05,.1,.05,theme.light,j===2);}break;
      case "pearl":tier(x,z,.11,.21,theme.dark);add(x,.20,z,.13,.13,.13,theme.light,true);add(x-.09,.13,z,.075,.09,.14,theme.ground);add(x+.09,.13,z,.075,.09,.14,theme.ground);break;
      case "embers":case "meteor":cluster(x,z,h*.78);add(x,.04,z,.23,.08,.20,theme.dark);add(x,.09,z,.13,.025,.13,theme.light,true);break;
      case "observatory":case "moon":
        tier(x,z,h*.7,.18,theme.dark);
        add(x,h*.8,z,.23,.05,.23,theme.ground);
        for(let j=0;j<8;j++){const a=j*Math.PI/4;add(x+Math.cos(a)*.12,h+Math.sin(a)*.12,z,.045,.045,.055,theme.light,j%2===0);}
        add(x,h,z,.075,.075,.075,theme.ground,true);break;
      case "clock":case "workshop":
        tier(x,z,h*.6,.19,theme.dark);for(let j=0;j<12;j++){const a=j*Math.PI/6;add(x+Math.cos(a)*.13,h+Math.sin(a)*.13,z,.055,.055,.04,j%2?theme.ground:theme.light);}
        add(x,h,z,.08,.08,.075,theme.dark);break;
      case "runes":case "jade":
        tier(x,z,h,.15,theme.dark);add(x,h+.06,z,.09,.11,.09,theme.light,true);add(x,h*.5,z+.082,.035,.15,.025,theme.ground,true);break;
      case "circuit":
        tier(x,z,h,.12,theme.dark);add(x,h*.6,z+.075,.065,.09,.02,theme.light,true);add(x,.055,z+.16,.04,.025,.28,theme.light,true);break;
      case "dream":
        add(x,h,z,.18,.075,.16,theme.ground,true);add(x+.07,h+.07,z,.07,.07,.07,theme.light,true);add(x-.075,h-.07,z,.065,.065,.065,theme.light);break;
      case "castle":
        tier(x,z,h,.20,theme.dark);for(const dx of [-.08,.08])for(const dz of [-.08,.08])add(x+dx,h+.065,z+dz,.065,.13,.065,theme.ground);break;
      case "harbor":add(x,.08,z,.19,.16,.19,theme.ground);lantern(x,z,h+.07);break;
      case "camp":case "laboratory":tier(x,z,h*.55,.18,theme.dark);lantern(x,z,h+.05);break;
    }
  }
  // Low mosaic floor fragments: the existing solid stepped podium remains underneath.
  for(let i=0;i<28;i++){
    const a=i/28*2*Math.PI,r=.88+((i*7)%4)*.045;
    add(Math.cos(a)*r,-.025,Math.sin(a)*r,.105,.05,.105,i%5===0?theme.light:theme.ground,i%5===0);
  }
  const group=new THREE.Group();group.name="Character diorama";
  const geometry=new THREE.BoxGeometry(1,1,1);
  const matte=new THREE.MeshStandardMaterial({roughness:.79,metalness:.1});
  const luminous=new THREE.MeshStandardMaterial({roughness:.65,emissive:theme.light,emissiveIntensity:.20});
  const tr=new THREE.Object3D();
  const meshFor=(glow:boolean)=>{
    const cells=blocks.filter(b=>Boolean(b.glow)===glow);
    const mesh=new THREE.InstancedMesh(geometry,glow?luminous:matte,cells.length);
    cells.forEach((b,i)=>{tr.position.set(b.x,b.y,b.z);tr.scale.set(b.sx,b.sy,b.sz);tr.updateMatrix();mesh.setMatrixAt(i,tr.matrix);mesh.setColorAt(i,new THREE.Color(b.color));});
    mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
    group.add(mesh);return mesh;
  };
  const solids=meshFor(false),lights=meshFor(true);
  const moteMaterial=new THREE.MeshBasicMaterial({color:theme.light,transparent:true,opacity:.72,depthWrite:false});
  const moteCount=12,motes=new THREE.InstancedMesh(geometry,moteMaterial,moteCount);motes.frustumCulled=false;group.add(motes);
  const watery=["reef","abyss","pearl","harbor"].includes(theme.motif);
  const orbiting=["observatory","moon","clock","workshop","runes","circuit","dream","jade"].includes(theme.motif);
  const icy=theme.motif==="snow"||theme.motif==="crystal";
  let time=0,enabled=true;
  return {group,theme,setVisible(value:boolean){enabled=value;group.visible=value;},update(dt:number,still:boolean,wide:boolean,arc:number){
    group.visible=enabled&&!wide;
    if(!still)time+=Math.max(0,Math.min(dt,.05));
    luminous.emissiveIntensity=.19+(still?0:.09*(1+Math.sin(time*1.7)))+.36*arc;
    motes.visible=!still&&enabled&&!wide;
    if(motes.visible){
      for(let i=0;i<moteCount;i++){
        const t=time*(watery?.26:icy?.18:.34)+i/moteCount,life=t-Math.floor(t),a=i*2.399963+(orbiting?time*.46:Math.sin(time*.7+i)*.13),r=.95+(i%3)*.035;
        const s=(.012+i%3*.006)*Math.sin(life*Math.PI)*(1+.5*arc);
        tr.position.set(Math.cos(a)*r,icy?.65-life*.57:.04+life*(watery?.64:.43),Math.sin(a)*r);
        tr.rotation.set(a*.35,time*.65+i,a);tr.scale.set(s*(theme.motif==="grove"?1.8:1),s*(icy?1.7:1),s);tr.updateMatrix();motes.setMatrixAt(i,tr.matrix);
      }
      motes.instanceMatrix.needsUpdate=true;
    }
  },dispose(){group.removeFromParent();solids.dispose();lights.dispose();motes.dispose();geometry.dispose();matte.dispose();luminous.dispose();moteMaterial.dispose();}};
}
