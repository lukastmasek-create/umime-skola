"use client";

import { deferInitialRead } from "@/lib/defer-initial-read";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { Locale } from "@/i18n/config";
import { getSocialText } from "@/i18n/sanctuary-social";
import { HudFrame } from "@/components/sanctuary/HudFrame";
import { Avatar } from "@/components/Avatar";
import { isFrameId } from "@/lib/cosmetics";
import { getTitle } from "@/lib/titles";
import { REACTION_KINDS, type ReactionCounts } from "@/lib/social/reactions";
import type { PublicSettings } from "@/lib/social/settings";
import type { PublicCard } from "@/lib/social/projection";
import "./social.css";

type Owner = { slug: string | null; settings: PublicSettings; reactions: ReactionCounts; friends: number; incoming: number };
type FriendItem = { id: string; since: string; card: PublicCard | null };
type Friends = { friends: FriendItem[]; incoming: FriendItem[]; outgoing: FriendItem[] };
type Load<T> = { state: "loading" } | { state: "error" } | { state: "ready"; data: T };

async function call<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, { ...init, headers: init?.body ? { "Content-Type": "application/json" } : undefined, cache: "no-store" });
  const json = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) throw new Error(json.error ?? "error");
  return json;
}

export function SocialSection({ locale }: { locale: Locale }) {
  const t = getSocialText(locale);
  const [owner, setOwner] = useState<Load<Owner>>({ state: "loading" });
  const [friends, setFriends] = useState<Load<Friends>>({ state: "loading" });
  const [origin, setOrigin] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const uid = useId();
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (copyTimer.current !== null) clearTimeout(copyTimer.current); }, []);

  const loadOwner = useCallback(async () => {
    try {
      setOwner({ state: "ready", data: await call<Owner>("/api/verejny-profil") });
    } catch {
      setOwner({ state: "error" });
    }
  }, []);
  const loadFriends = useCallback(async () => {
    try {
      setFriends({ state: "ready", data: await call<Friends>("/api/pratele") });
    } catch {
      setFriends({ state: "error" });
    }
  }, []);

  useEffect(() => deferInitialRead(() => {
    setOrigin(window.location.origin);
    void loadOwner();
    void loadFriends();
  }), [loadOwner, loadFriends]);

  // Jedna akce = jeden požadavek; po ní se stav načte znovu ze serveru (server je zdroj pravdy).
  async function run(fn: () => Promise<unknown>) {
    setBusy(true);
    setMessage(null);
    try {
      await fn();
      await Promise.all([loadOwner(), loadFriends()]);
    } catch (error) {
      setMessage(error instanceof Error && error.message !== "error" ? error.message : t.actionError);
    } finally {
      setBusy(false);
    }
  }

  const post = (url: string, body: unknown) => call(url, { method: "POST", body: JSON.stringify(body) });
  const save = (body: unknown) => run(() => post("/api/verejny-profil", body));
  const respond = (action: "accept" | "decline" | "cancel" | "remove", id: string) => run(() => post("/api/pratele", { action, id }));

  const o = owner.state === "ready" ? owner.data : null;
  const url = o?.slug && origin ? `${origin}/${locale}/hrac/${o.slug}` : null;

  async function copy() {
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      if (copyTimer.current !== null) clearTimeout(copyTimer.current);
      copyTimer.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      setMessage(t.actionError);
    }
  }

  const toggle = (id: string, label: string, checked: boolean, onChange: (v: boolean) => void, disabled = false) => (
    <label className="soc-toggle" htmlFor={`${uid}-${id}`} key={id}>
      <input id={`${uid}-${id}`} type="checkbox" checked={checked} disabled={busy || disabled} onChange={(e) => onChange(e.target.checked)} />
      <span>{label}</span>
    </label>
  );

  const retry = (reload: () => void) => (
    <div className="soc-state">
      <p className="sx-notice" data-kind="error" role="alert">{t.loadError}</p>
      <button type="button" className="sx-btn" onClick={reload}>{t.retry}</button>
    </div>
  );
  const loading = <p className="sx-muted soc-state" role="status">{t.loading}</p>;

  return (
    <div className="soc" aria-busy={busy}>
      <p className="soc-live sx-notice" data-kind="error" role="alert" hidden={!message}>{message}</p>

      <HudFrame tone="violet" className="soc-privacy-panel" aria-labelledby={`${uid}-pub`}>
        <h2 id={`${uid}-pub`} className="sx-title">{t.publicTitle}</h2>
        {owner.state === "loading" && loading}
        {owner.state === "error" && retry(loadOwner)}
        {o && (
          <div className="soc-stack">
            <p className="sx-muted">{t.publicIntro}</p>
            <div className="soc-visibility">
              {toggle("enabled", t.enableLabel, o.settings.enabled, (v) => save({ enabled: v }))}
              <p className="soc-fine" role="note">{o.settings.enabled ? t.enableOnWarning : t.neverVisible}</p>
            </div>
            {o.settings.enabled && (
              <>
                <div className="soc-privacy-notes">
                  <p className="soc-fine">{t.alwaysVisible}</p>
                  <p className="soc-fine">{t.neverVisible}</p>
                </div>
                <fieldset className="soc-fieldset">
                  <legend className="sr-only">{t.publicTitle}</legend>
                  {toggle("name", t.showName, o.settings.show.name, (v) => save({ show: { name: v } }))}
                  {toggle("level", t.showLevel, o.settings.show.level, (v) => save({ show: { level: v } }))}
                  {toggle("rank", t.showRank, o.settings.show.rank, (v) => save({ show: { rank: v } }))}
                  {toggle("ach", t.showAchievements, o.settings.show.achievements, (v) => save({ show: { achievements: v } }))}
                  {toggle("friends", t.allowFriendRequests, o.settings.allowFriendRequests, (v) => save({ allowFriendRequests: v }))}
                  {toggle("react", t.allowReactions, o.settings.allowReactions, (v) => save({ allowReactions: v }))}
                </fieldset>
              </>
            )}
            {o.slug && (
              <div className="soc-link">
                <label htmlFor={`${uid}-url`} className="soc-label">{t.shareLink}</label>
                <div className="soc-row">
                  <span className="soc-input-shell">
                    <input id={`${uid}-url`} className="soc-input" readOnly value={url ?? ""} onFocus={(e) => e.currentTarget.select()} />
                  </span>
                  <button type="button" className="sx-btn" data-variant="primary" onClick={copy} disabled={!url}>{t.copy}</button>
                </div>
                <span className={copied ? "soc-fine" : "sr-only"} role="status">{copied ? t.copied : ""}</span>
                {!o.settings.enabled && <p className="soc-fine">{t.disabledHint}</p>}
                <div className="soc-row">
                  <button
                    type="button"
                    className="sx-btn"
                    data-variant="ghost"
                    disabled={busy}
                    onClick={() => {
                      if (window.confirm(t.regenerateConfirm)) void save({ action: "regenerate-slug" });
                    }}
                  >
                    {t.regenerate}
                  </button>
                  <span className="soc-fine">{t.regenerateHint}</span>
                </div>
              </div>
            )}
            {busy && <p className="soc-fine" role="status">{t.saving}</p>}
          </div>
        )}
      </HudFrame>

      <HudFrame tone="mint" aria-labelledby={`${uid}-fr`}>
        <h2 id={`${uid}-fr`} className="sx-title">{t.friendsTitle}</h2>
        {friends.state === "loading" && loading}
        {friends.state === "error" && retry(loadFriends)}
        {friends.state === "ready" && (
          <div className="soc-stack">
            {o && !o.settings.enabled && <p className="sx-notice">{t.needPublic}</p>}
            {friends.data.incoming.length > 0 && (
              <section aria-label={t.incomingTitle}>
                <h3 className="soc-h3">{t.incomingTitle}</h3>
                <ul className="soc-list">
                  {friends.data.incoming.map((f) => (
                    <FriendRow key={f.id} item={f} locale={locale} t={t}>
                      <button type="button" className="sx-btn" data-variant="primary" disabled={busy || !f.card} onClick={() => respond("accept", f.id)}>{t.accept}</button>
                      <button type="button" className="sx-btn" disabled={busy} onClick={() => respond("decline", f.id)}>{t.decline}</button>
                    </FriendRow>
                  ))}
                </ul>
              </section>
            )}
            {friends.data.outgoing.length > 0 && (
              <section aria-label={t.outgoingTitle}>
                <h3 className="soc-h3">{t.outgoingTitle}</h3>
                <ul className="soc-list">
                  {friends.data.outgoing.map((f) => (
                    <FriendRow key={f.id} item={f} locale={locale} t={t}>
                      <button type="button" className="sx-btn" disabled={busy} onClick={() => respond("cancel", f.id)}>{t.cancel}</button>
                    </FriendRow>
                  ))}
                </ul>
              </section>
            )}
            {friends.data.friends.length === 0 && friends.data.incoming.length === 0 && friends.data.outgoing.length === 0 ? (
              <p className="sx-muted">{t.friendsEmpty}</p>
            ) : (
              friends.data.friends.length > 0 && (
                <ul className="soc-list">
                  {friends.data.friends.map((f) => (
                    <FriendRow key={f.id} item={f} locale={locale} t={t}>
                      <button
                        type="button"
                        className="sx-btn"
                        data-variant="ghost"
                        disabled={busy}
                        onClick={() => {
                          if (window.confirm(t.removeConfirm)) void respond("remove", f.id);
                        }}
                      >
                        {t.remove}
                      </button>
                    </FriendRow>
                  ))}
                </ul>
              )
            )}
          </div>
        )}
      </HudFrame>

      <HudFrame tone="gold" aria-labelledby={`${uid}-re`}>
        <h2 id={`${uid}-re`} className="sx-title">{t.reactionsTitle}</h2>
        {owner.state === "loading" && loading}
        {owner.state === "error" && retry(loadOwner)}
        {o && (
          <div className="soc-stack">
            {!o.settings.allowReactions && <p className="sx-muted">{t.reactionsOff}</p>}
            {Object.values(o.reactions).every((n) => n === 0) ? (
              <p className="sx-muted">{t.reactionsEmpty}</p>
            ) : (
              <ul className="soc-reactions">
                {REACTION_KINDS.map((k) => (
                  <li key={k} className="soc-reaction">
                    <span>{t.reactionNames[k]}</span> <strong>{o.reactions[k]}</strong>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </HudFrame>
    </div>
  );
}

function FriendRow({ item, locale, t, children }: { item: FriendItem; locale: Locale; t: ReturnType<typeof getSocialText>; children: React.ReactNode }) {
  const card = item.card;
  const title = card?.title ? getTitle(card.title)?.names[locale] : null;
  return (
    <li className="soc-friend">
      {card ? (
        <>
          <Avatar id={card.avatar} size={44} frame={isFrameId(card.frame) ? card.frame : null} />
          <div className="soc-friend-text">
            <a className="soc-friend-name" href={`/${locale}/hrac/${card.slug}`}>{card.name ?? t.noName}</a>
            {title && <span className="soc-fine">{title}</span>}
          </div>
        </>
      ) : (
        <>
          <span className="soc-ghost" aria-hidden="true">?</span>
          <div className="soc-friend-text">
            <span className="sx-muted">{t.unavailableFriend}</span>
          </div>
        </>
      )}
      <div className="soc-actions">{children}</div>
    </li>
  );
}
