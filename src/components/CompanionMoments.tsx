"use client";

import {useParams} from "next/navigation";
import type {CSSProperties} from "react";
import {Avatar} from "./Avatar";
import {NativeCharacterStill} from "./NativeCharacterStill";
import {useAccount} from "@/lib/use-account";
import {getAvatar,DEFAULT_AVATAR} from "@/lib/avatars";
import {isFrameId} from "@/lib/cosmetics";
import {cinematicAccent} from "@/lib/character-cinematic";
import type {AvatarCustom} from "@/lib/avatar-custom";
import type {ReactionKind} from "@/lib/social/reactions";
import {isLocale,tr8,type Locale} from "@/i18n/config";
import "./companion-moments.css";

const LOADING=tr8("Načítání…","Loading…","Wird geladen…","Загрузка…","Завантаження…","読み込み中…","Cargando…","Chargement…");
const EXPLORE=tr8("Kam vyrazíme?","Where shall we go?","Wohin geht's?","Куда отправимся?","Куди вирушимо?","どこへ行こう？","¿Adónde vamos?","Où allons-nous ?");
function useLook(override?:string|null,guest=DEFAULT_AVATAR){
  const [account]=useAccount();
  const me=account?.loggedIn&&(override===undefined||override===account.avatar)?account:null;
  const avatar=getAvatar(override===undefined?(me?.avatar??guest):override??guest);
  return {avatar,custom:me?.custom?.[avatar.id],icon:me?.icon,frame:me&&isFrameId(me.frame)?me.frame:null};
}
/** In loading states use the existing portrait, not a geometry import or an extra renderer. */
export function CompanionLoading({locale:localeOverride,label,avatarOverride}:{locale?:Locale;label?:string;avatarOverride?:string|null}){
  const params=useParams<{locale?:string}>();
  const route=params?.locale??"";
  const locale=localeOverride??(isLocale(route)?route:"en");
  const {avatar,icon,frame}=useLook(avatarOverride);
  return <div className="companion-loading" role="status" style={{"--companion-moment":cinematicAccent(avatar.id)} as CSSProperties}>
    <span className="companion-loading-orbit" aria-hidden="true"><Avatar id={avatar.id} icon={icon} frame={frame} size={46}/><i/><i/><i/></span>
    <span>{label??LOADING[locale]}</span>
  </div>;
}
export function EquippedCompanionPortrait({size=38}:{size?:number}){
  const {avatar,custom,icon,frame}=useLook();
  return <NativeCharacterStill id={avatar.id} custom={custom} icon={icon} frame={frame} size={size}/>;
}
/** One ambient guide for the entire lobby, not one costly 3D scene per card. */
export function CompanionGuide({locale,destination}:{locale:Locale;destination?:string}){
  const {avatar,custom,icon,frame}=useLook(undefined,"fox");
  return <div className="companion-guide" data-curious={destination?"true":undefined} aria-hidden="true" style={{"--companion-moment":cinematicAccent(avatar.id)} as CSSProperties}>
    <span className="companion-guide-figure" key={destination??"idle"}><NativeCharacterStill id={avatar.id} custom={custom} icon={icon} frame={frame} size={58}/><i/><i/><i/></span>
    <div><strong>{avatar.names[locale]}</strong><span>{destination??EXPLORE[locale]}</span></div>
  </div>;
}
/** A local acknowledgement of a successful public-profile reaction, not remote presence. */
export function CompanionEncounter({target,custom,frame,kind,label}:{target:string;custom:AvatarCustom;frame:string|null;kind:ReactionKind;label:string}){
  const me=useLook();
  const targetAvatar=getAvatar(target);
  const mark=kind==="heart"?"♥":kind==="fire"?"✦":kind==="clap"?"✧":"★";
  return <div className="companion-encounter" data-kind={kind} aria-hidden="true" style={{"--companion-moment":cinematicAccent(me.avatar.id),"--companion-target":cinematicAccent(targetAvatar.id)} as CSSProperties}>
    <span className="companion-encounter-figure" data-side="a"><NativeCharacterStill id={me.avatar.id} custom={me.custom} icon={me.icon} frame={me.frame} size={66}/></span>
    <span className="companion-encounter-center"><b>{mark}</b>{Array.from({length:6},(_,i)=><i key={i} style={{"--x":Math.cos(i*Math.PI/3)*26+"px","--y":Math.sin(i*Math.PI/3)*19+"px","--d":i*.04+"s"} as CSSProperties}/>)}</span>
    <span className="companion-encounter-figure" data-side="b"><NativeCharacterStill id={targetAvatar.id} custom={custom} frame={isFrameId(frame)?frame:null} size={66}/></span>
    <span className="companion-encounter-caption">{label}</span>
  </div>;
}
