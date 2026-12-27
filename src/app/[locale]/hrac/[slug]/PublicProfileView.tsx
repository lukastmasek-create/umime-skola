"use client";

import { deferInitialRead } from "@/lib/defer-initial-read";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {NativeCharacterStill} from "@/components/NativeCharacterStill";
import {CompanionEncounter,CompanionLoading} from "@/components/CompanionMoments";
import type { Locale } from "@/i18n/config";
import { getSocialText } from "@/i18n/sanctuary-social";
import { HudFrame } from "@/components/sanctuary/HudFrame";
import { bannerCss, isBannerId, isFrameId } from "@/lib/cosmetics";
import { getTitle } from "@/lib/titles";
import { getAvatar } from "@/lib/avatars";
import { REACTION_KINDS, type ReactionCounts, type ReactionKind } from "@/lib/social/reactions";
import type { PublicView } from "@/lib/social/projection";
import type { Comparison } from "@/lib/social/achievements";
import type { Relationship } from "@/lib/social/friendship";

type Payload = {
  profile: PublicView;
  reactions: ReactionCounts | null;
  viewer: {
    signedIn: boolean;
    isOwner: boolean;
    relationship: Relationship;
    needsOwnProfile: boolean;
    canRequestFriend: boolean;
    canReact: boolean;
    myReactions: ReactionKind[];
  };
  comparison: Comparison | null;
};
type State = { kind: "loading" } | { kind: "missing" } | { kind: "error" } | { kind: "ready"; data: Payload };

const ICON: Record<ReactionKind, string> = { star: "⭐", clap: "👏", fire: "🔥", heart: "❤️" };

export function PublicProfileView({ locale, slug }: { locale: Locale; slug: string }) {
  return <PlayerProfile key={slug} locale={locale} slug={slug} />;
}

function PlayerProfile({ locale, slug }: { locale: Locale; slug: string }) {
  const t = getSocialText(locale);
  const [state, setState] = useState<State>({ kind: "loading" });
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [encounter,setEncounter]=useState<{kind:ReactionKind;id:number;slug:string}|null>(null);
  const reactionSeq=useRef(0);
  const requestLock=useRef(false);
  const mounted = useRef(false);
  useEffect(()=>{if(!encounter)return;const timeout=window.setTimeout(()=>setEncounter(current=>current?.id===encounter.id?null:current),2400);return()=>window.clearTimeout(timeout);},[encounter]);
  const base = `/api/verejny-profil/${encodeURIComponent(slug)}`;

  const load = useCallback(async () => {
    try {
      const res = await fetch(base, { cache: "no-store" });
      // Soukromý, vypnutý i neexistující profil vypadají stejně.
      if (res.status === 404) return setState({ kind: "missing" });
      if (!res.ok) return setState({ kind: "error" });
      setState({ kind: "ready", data: (await res.json()) as Payload });
    } catch {
      setState({ kind: "error" });
    }
  }, [base]);

  useEffect(() => {
    mounted.current = true;
    const cancel = deferInitialRead(load);
    return () => {
      mounted.current = false;
      cancel();
    };
  }, [load]);

  async function act(url: string, body: unknown,kind?:ReactionKind) {
    if(requestLock.current)return;requestLock.current=true;
    setBusy(true);
    setNote(null);
    try {
      const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), cache: "no-store" });
      if (!res.ok) {
        const json = (await res.json().catch(() => ({}))) as { error?: string };
        setNote(json.error ?? t.actionError);
      }else if(kind){
        const reply=await res.json().catch(()=>null) as {active?:boolean}|null;
        if(reply?.active===true&&mounted.current)setEncounter({kind,id:++reactionSeq.current,slug});
        else if(reply?.active===false&&mounted.current)setEncounter(null);
      }
      if(mounted.current)await load();
    } catch {
      setNote(t.actionError);
    } finally {
      requestLock.current=false;
      setBusy(false);
    }
  }

  let body: React.ReactNode;
  if (state.kind === "loading") {
    body = <CompanionLoading locale={locale} label={t.loading}/>;
  } else if (state.kind === "error") {
    body = (
      <HudFrame tone="coral">
        <p className="sx-notice" data-kind="error" role="alert">{t.loadError}</p>
        <button type="button" className="sx-btn" onClick={() => { setState({ kind: "loading" }); void load(); }}>{t.retry}</button>
      </HudFrame>
    );
  } else if (state.kind === "missing") {
    body = (
      <HudFrame tone="violet">
        <h1 className="sx-title">{t.unavailableTitle}</h1>
        <p className="sx-muted">{t.unavailableBody}</p>
        <Link className="sx-btn" href={`/${locale}`}>{t.backHome}</Link>
      </HudFrame>
    );
  } else {
    const { profile: p, viewer: v, reactions, comparison } = state.data;
    const name = p.name ?? getAvatar(p.avatar).names[locale] ?? t.anonymousPlayer;
    const title = p.title ? getTitle(p.title)?.names[locale] : null;
    const colors = Object.values(p.custom.colors).filter((c): c is string => typeof c === "string");
    body = (
      <>
        <HudFrame tone="gold" aria-label={name}>
          <div className="soc-banner" style={isBannerId(p.banner) ? { background: bannerCss(p.banner) } : undefined} aria-hidden="true" />
          <div className="soc-hero">
            <NativeCharacterStill id={p.avatar} custom={p.custom} size={116} frame={isFrameId(p.frame) ? p.frame : null} />
            <h1>{name}</h1>
            {title && <span className="sx-chip">{title}</span>}
            {colors.length > 0 && (
              <div className="soc-swatches" aria-hidden="true">
                {colors.slice(0, 7).map((c, i) => <span key={i} className="soc-swatch" style={{ background: c }} />)}
              </div>
            )}
            <ul className="soc-stats">
              {p.level !== undefined && <li className="sx-chip">{t.level} {p.level}</li>}
              {p.rank !== undefined && <li className="sx-chip">{t.rank} #{p.rank}</li>}
            </ul>
          </div>
        </HudFrame>

        {p.achievements && (
          <HudFrame tone="violet" aria-label={t.achievements}>
            <h2 className="sx-title">{t.achievements} ({p.achievements.length}/{p.achievementTotal})</h2>
            <ul className="soc-ach">
              {p.achievements.map((a) => <li key={a.id} aria-label={a.id}><span aria-hidden="true">{a.icon}</span></li>)}
            </ul>
            {comparison && (
              <>
                <h3 className="soc-h3">{t.comparisonTitle}</h3>
                <dl className="soc-cmp">
                  <div><dt>{t.comparisonShared}</dt><dd>{comparison.shared}</dd></div>
                  <div><dt>{t.comparisonMine}</dt><dd>{comparison.onlyMine}</dd></div>
                  <div><dt>{t.comparisonTheirs}</dt><dd>{comparison.onlyTheirs}</dd></div>
                </dl>
              </>
            )}
          </HudFrame>
        )}

        {(reactions || p.allowFriendRequests) && (
          <HudFrame tone="mint" aria-label={t.reactionsTitle}>
            {reactions && (
              <div className="soc-react-bar" role="group" aria-label={t.reactionsTitle}>
                {REACTION_KINDS.map((k) => (
                  <button
                    key={k}
                    type="button"
                    className="sx-btn"
                    aria-pressed={v.myReactions.includes(k)}
                    disabled={busy || !v.canReact}
                    onClick={() => act(`${base}/reakce`, { kind: k },k)}
                  >
                    <span aria-hidden="true">{ICON[k]}</span> {t.reactionNames[k]} · {reactions[k]}
                  </button>
                ))}
              </div>
            )}
            {reactions&&encounter?.slug===slug&&<CompanionEncounter key={encounter.id} target={p.avatar} custom={p.custom} frame={p.frame} kind={encounter.kind} label={t.reactionNames[encounter.kind]}/>}
            {!v.signedIn && <p className="sx-muted">{t.signIn}</p>}
            {v.signedIn && !v.isOwner && p.allowFriendRequests && (
              <div className="soc-stack">
                {v.relationship === "none" && v.canRequestFriend && (
                  <button type="button" className="sx-btn" data-variant="primary" disabled={busy} onClick={() => act("/api/pratele", { action: "request", slug })}>{t.addFriend}</button>
                )}
                {v.needsOwnProfile && v.relationship === "none" && <p className="sx-notice">{t.enableOwnFirst}</p>}
                {v.relationship === "outgoing" && <p className="sx-chip">{t.requestSent}</p>}
                {v.relationship === "incoming" && <p className="sx-notice">{t.respondInSocial}</p>}
                {v.relationship === "friends" && <p className="sx-chip">{t.alreadyFriends}</p>}
              </div>
            )}
            {note && <p className="sx-notice" data-kind="error" role="alert">{note}</p>}
          </HudFrame>
        )}
      </>
    );
  }

  return <div className="profile-page sx soc-page"><main>{body}</main></div>;
}
