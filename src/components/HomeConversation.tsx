import Link from "next/link";
import { useId, useRef, useState, type CSSProperties } from "react";
import { ArrowLeft, ChevronRight, RotateCcw, SendHorizontal, Volume2, VolumeX } from "lucide-react";
import { fill, getProfileText } from "@/i18n/profile";
import { playCompanionReaction, isMuted } from "@/lib/game-fx";
import { getGameText } from "@/i18n/game";
import { npc } from "@/i18n/home-guide";
import type { Locale } from "@/i18n/config";
import { getAvatar } from "@/lib/avatars";
import type { GuideChoice } from "@/lib/guide-choices";
import { answerGuide, openingPrompts, type Prompt, type Reply } from "@/lib/home-conversation";
import { GuideCamp, type Player } from "./GuideCamp";

type Turn = { question: string; reply: Reply };

function TrailIcon({ path }: { path: string }) {
  // A spellbook, sun, party and compass drawn on the same 16px grid.
  return (
    <svg aria-hidden="true" width="32" height="32" viewBox="0 0 16 16" shapeRendering="crispEdges">
      {path.startsWith("/kurzy") ? <>
        <path fill="#d97839" d="M1 2h13v13H1z" />
        <path fill="#ffca59" d="M2 1h11v10H2z" />
        <path fill="#fff5c3" d="M3 12h10v2H3zM4 3h7v1H4z" />
        <path fill="#ce4851" d="M8 7h3v7h-1v-1H9v1H8z" />
      </> : path === "/denni-kviz" ? <>
        <path fill="#ffb138" d="M7 0h2v16H7zM0 7h16v2H0zM2 2h2v2H2zm10 0h2v2h-2zM2 12h2v2H2zm10 0h2v2h-2zM5 3h6v2h2v6h-2v2H5v-2H3V5h2z" />
        <path fill="#fff494" d="M6 4h4v2h2v4h-2v2H6v-2H4V6h2z" />
        <path fill="#9e4729" d="M6 7h1v2H6zm3 0h1v2H9z" />
      </> : path.startsWith("/hrat-spolecne") ? <>
        <path fill="#79caff" d="M1 2h5v5H1zM0 10h1V8h5v2h1v4H0z" />
        <path fill="#82f3bf" d="M10 2h5v5h-5zM9 10h1V8h5v2h1v4H9z" />
        <path fill="#13243b" d="M2 4h1v2H2zm2 0h1v2H4zm7 0h1v2h-1zm2 0h1v2h-1z" />
      </> : <>
        <path fill="#ffd46a" d="M5 1h6v2h2v2h2v6h-2v2h-2v2H5v-2H3v-2H1V5h2V3h2z" />
        <path fill="#275074" d="M5 3h6v2h2v6h-2v2H5v-2H3V5h2z" />
        <path fill="#fff4dd" d="M4 12l2-5 3 3z" /><path fill="#ff7257" d="M6 7l6-3-3 6z" />
      </>}
    </svg>
  );
}

export default function HomeConversation({ locale, player, home, onNavigate }: {
  locale: Locale; player: Player; home: GuideChoice[]; onNavigate: () => void;
}) {
  const id = useId();
  const [history, setHistory] = useState<Turn[]>([]);
  const [muted] = useState(isMuted);
  const [voice, setVoice] = useState(false);
  const [draft, setDraft] = useState("");
  const scroll = useRef<HTMLDivElement>(null);
  const speech = useRef<HTMLDivElement>(null);
  const profile = getProfileText(locale);
  const avatar = getAvatar(player?.avatar ?? "fox");
  const name = avatar.names[locale];
  const turn = history.at(-1);
  const reply: Reply = turn?.reply ?? {
    text: npc.welcome[locale] + " " + npc.greeting[locale],
    links: home, prompts: openingPrompts, reaction: "!",
  };

  function show(next: Turn[]) {
    setHistory(next);
    // Keep the new line in view even after a short-screen keyboard or a
    // scrolled list of choices. Tab continues to the new destinations.
    speech.current?.focus({ preventScroll: true });
    if (scroll.current) scroll.current.scrollTop = 0;
  }

  function ask(prompt?: Prompt) {
    const question = prompt ? npc[prompt][locale] : draft.trim();
    if (!question) return;
    const response = answerGuide(locale, prompt ? { prompt } : { question }, home, !!player, turn?.reply);
    if (voice) playCompanionReaction(avatar.id, response.reaction === "★" ? "milestone" : "hint");
    if (!prompt) setDraft("");
    show([...history.slice(-19), { question, reply: response }]);
  }

  return (
    <>
      <div className="npc-scroll" ref={scroll}>
        {turn && <div className="npc-question">{turn.question}</div>}
        <div className="npc-scene">
          <GuideCamp player={player} reaction={reply.reaction} turn={history.length} />
          <div className="npc-speech" ref={speech} tabIndex={-1} role="status" aria-atomic="true">
            <strong>{name}</strong>
            <p key={reply.text}>
              <span className="sr-only">{reply.text}</span>
              <span aria-hidden="true">{reply.text.split(/(\s+)/).map((part, index) =>
                part.trim() ? <span className="npc-word" key={index} style={{ "--beat": Math.min(index * 16, 580) + "ms" } as CSSProperties}>{part}</span> : part
              )}</span>
            </p>
            {reply.progress && player && !player.degraded && (
              <div className="npc-progress">
                <strong>{profile.level} {player.level} · {player.xp} XP</strong>
                <span>{profile.points} · {player.points}</span>
                <progress aria-label={profile.xp} max={player.neededForNext} value={player.intoLevel} />
                <span>{fill(profile.toNext, player.neededForNext - player.intoLevel)}</span>
              </div>
            )}
          </div>
        </div>
        {reply.links.length > 0 && (
          <ul className="home-guide-choices npc-trails">
            {reply.links.map(({ path, name, description }, index) => (
              <li key={path}>
                <Link href={`/${locale}${path}`} prefetch={false} onNavigate={onNavigate} className="home-guide-choice"
                  aria-labelledby={`${id}-name-${index}`} aria-describedby={`${id}-hint-${index}`}>
                  <TrailIcon path={path} />
                  <span>
                    <strong id={`${id}-name-${index}`}>{name}</strong>
                    <span id={`${id}-hint-${index}`} className="home-guide-description">{description}</span>
                  </span>
                  <ChevronRight className="home-guide-arrow" size={20} aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        )}
        <div className="npc-prompts">
          {reply.prompts.map(prompt => (
            <button type="button" key={prompt} onClick={() => ask(prompt)}>
              <span aria-hidden="true">{prompt === "surprise" ? "✦" : "›"}</span> {npc[prompt][locale]}
            </button>
          ))}
          {!muted && (
            <button type="button" className="npc-voice" aria-pressed={voice} aria-label={getGameText(locale).sound}
              onClick={() => {
                if (!voice) playCompanionReaction(avatar.id, "start");
                setVoice(!voice);
              }}>
              {voice ? <Volume2 size={20} aria-hidden="true" /> : <VolumeX size={20} aria-hidden="true" />}
            </button>
          )}
        </div>
        {turn && (
          <div className="npc-history">
            <button type="button" onClick={() => show(history.slice(0, -1))}><ArrowLeft size={18} aria-hidden="true" />{npc.back[locale]}</button>
            {history.length > 1 && <button type="button" onClick={() => show([])}><RotateCcw size={17} aria-hidden="true" />{npc.start[locale]}</button>}
          </div>
        )}
      </div>
      <form className="npc-ask" onSubmit={event => { event.preventDefault(); ask(); }}>
        <input aria-label={npc.ask[locale]} placeholder={npc.ask[locale]} autoComplete="off" maxLength={180}
          value={draft} onChange={event => setDraft(event.target.value)} />
        <button type="submit" disabled={!draft.trim()} aria-label={npc.send[locale]}>
          <SendHorizontal size={23} strokeWidth={2.5} aria-hidden="true" />
        </button>
      </form>
    </>
  );
}
