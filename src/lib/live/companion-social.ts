// Server-authoritative preset gestures; no arbitrary chat messages or score changes.
export const PEER_GESTURES=["wave","high-five","cheer"] as const;
export type PeerGesture=typeof PEER_GESTURES[number];
export const PEER_COOLDOWN_MS=6000;
export const PEER_VISIBLE_MS=18000;
const MAX_SENDERS=100; // Same upper bound as the live room.
export type StoredPeerGesture={id:string;fromId:string;toId:string;kind:PeerGesture;at:number};
export type PeerIdentity={id:string;name:string;avatar:string|null};
export type PeerGestureView=StoredPeerGesture&{from:PeerIdentity;to:PeerIdentity};
export function isPeerGesture(value:unknown):value is PeerGesture{return typeof value==="string"&&(PEER_GESTURES as readonly string[]).includes(value);}
const validId=(x:unknown):x is string=>typeof x==="string"&&x.length>0&&x.length<=128;
export function readPeerGestures(raw:unknown,now:number):StoredPeerGesture[]{
  if(!raw||typeof raw!=="object"||Array.isArray(raw))return [];
  const input=(raw as Record<string,unknown>).companionGestures;
  if(!Array.isArray(input))return [];
  const bySender=new Map<string,StoredPeerGesture>();
  for(const item of input.slice(-MAX_SENDERS*2)){
    if(!item||typeof item!=="object"||Array.isArray(item))continue;
    const r=item as Record<string,unknown>;
    if(!validId(r.id)||!validId(r.fromId)||!validId(r.toId)||r.fromId===r.toId||!isPeerGesture(r.kind)||typeof r.at!=="number"||!Number.isSafeInteger(r.at)||r.at>now||now-r.at>PEER_VISIBLE_MS)continue;
    const prev=bySender.get(r.fromId);if(prev&&prev.at>=r.at)continue;
    bySender.set(r.fromId,{id:r.id,fromId:r.fromId,toId:r.toId,kind:r.kind,at:r.at});
  }
  return [...bySender.values()].sort((a,b)=>a.at-b.at).slice(-MAX_SENDERS);
}
export function remainingPeerCooldown(events:readonly StoredPeerGesture[],fromId:string,now:number):number{
  const prev=events.find(e=>e.fromId===fromId);
  return prev?Math.max(0,PEER_COOLDOWN_MS-(now-prev.at)):0;
}
export function appendPeerGesture(events:readonly StoredPeerGesture[],event:StoredPeerGesture):StoredPeerGesture[]{
  return [...events.filter(e=>e.fromId!==event.fromId&&event.at-e.at<=PEER_VISIBLE_MS),event].slice(-MAX_SENDERS);
}
export function visiblePeerGestures(events:readonly StoredPeerGesture[],players:readonly PeerIdentity[],viewerId:string):PeerGestureView[]{
  const byId=new Map(players.map(p=>[p.id,p]));
  return events.flatMap(e=>{
    if(e.fromId!==viewerId&&e.toId!==viewerId)return [];
    const from=byId.get(e.fromId),to=byId.get(e.toId);
    return from&&to?[{...e,from:{id:from.id,name:from.name,avatar:from.avatar},to:{id:to.id,name:to.name,avatar:to.avatar}}]:[];
  });
}
