import { NativeCharacterStill } from "./NativeCharacterStill";
import { getAvatar } from "@/lib/avatars";
import { isFrameId } from "@/lib/cosmetics";
import type { Account } from "@/lib/use-account";

export type Player = Extract<Account, { loggedIn: true }> | null;

export function GuideCamp({ player, reaction = "!", turn = 0 }: {
  player: Player; reaction?: string; turn?: number;
}) {
  const avatar = getAvatar(player?.avatar ?? "fox");
  return (
    <span className="npc-camp" aria-hidden="true">
      <svg className="npc-soil" viewBox="0 0 80 14" shapeRendering="crispEdges">
        <path fill="#091429" d="M1 7h6V5h9V3h46v2h11v2h6v4h-8v2H10v-2H1z" />
        <path fill="#19465a" d="M3 7h7V5h9V3h42v2h10v2h5v2H64v2H15V9H3z" />
        <path fill="#387a77" d="M6 7h9V5h14v1H19v2H6zM55 5h10v1H55zM23 9h6v1h-6z" />
        <path fill="#98543d" d="M36 8h5V6h19v1h7v2h-9v1H42V9h-6z" />
        <path fill="#fdaa58" d="M45 8h7v1h-7zM60 7h4v1h-4zM38 6h2v1h-2z" />
      </svg>
      <span className="npc-actor" data-turn={turn % 2}>
        <NativeCharacterStill id={avatar.id} icon={player?.icon} custom={player?.custom?.[avatar.id]}
          frame={player && isFrameId(player.frame) ? player.frame : null} size={112} />
      </span>
      <span key={turn} className="npc-emote">{reaction}</span>
      <span className="npc-fire">
        <svg viewBox="0 0 24 24" shapeRendering="crispEdges">
          <path fill="#210f24" d="M2 18h5v1h9v-1h6v5h-6v-1H8v1H2z" />
          <path fill="#995035" d="M3 19h4v1h9v-1h5v3h-4v-1H7v1H3z" />
          <path fill="#ffc16a" d="M3 19h3v2H3zM18 19h3v2h-3z" />
          <g className="npc-flame">
            <path fill="#fc5033" d="M4 13h2V9h2v2h2V6h2V2h2v3h2v7h1v-2h2v3h1v4h-2v2H6v-2H4z" />
            <path fill="#ff9a29" d="M6 14h2v-2h2v1h1V9h2V6h1v4h1v4h2v-2h1v5h-2v2H8v-2H6z" />
            <path fill="#fff394" d="M9 16h2v-2h1v-2h1v3h2v4H9z" />
          </g>
        </svg>
        <i /><i /><i />
      </span>
    </span>
  );
}
