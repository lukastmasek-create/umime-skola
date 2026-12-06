"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { Locale } from "@/i18n/config";
import type { StageEntry } from "@/components/LeaderboardStage3D";
import { LeaderboardStage } from "@/components/LeaderboardStage";
import { ArenaEmblemFallback } from "@/components/LeaderboardRankList";

type Phase = "draft" | "scheduled" | "registration" | "waiting" | "active" | "awaiting-finalization" | "archived";
type Season = { slug: string; title: string; registrationOpensAt: string; registrationClosesAt: string; startsAt: string; endsAt: string; maxPlayers: number; phase: Phase; finalizedAt: string | null; canFinalize: boolean };
type Detail = Season & { participants: number; joined: boolean; myRank: number | null; myXp: number | null; rows: { id: string; alias: string; rank: number; xp: number; me: boolean }[] };
type Data = { loggedIn: boolean; admin: boolean; seasons: Season[]; hasMore: boolean; detail: Detail | null };
const PHASES: Record<Phase, [string, string]> = {
  draft: ["Koncept", "Draft"], scheduled: ["Plánováno", "Scheduled"], registration: ["Registrace", "Registration"],
  waiting: ["Čeká na start", "Waiting for start"], active: ["Probíhá", "In progress"],
  "awaiting-finalization": ["Čeká na uzavření", "Awaiting finalization"], archived: ["Archiv", "Archive"],
};
const ERRORS: Record<string, [string, string]> = {
  "login-required": ["Přihlas se.", "Sign in first."], "registration-closed": ["Registrace je uzavřena.", "Registration is closed."],
  full: ["Kapacita je naplněna.", "This tournament is full."], "not-ready": ["Turnaj ještě nelze uzavřít.", "The tournament is not ready to finalize."],
  "invalid-draft": ["Zkontroluj název, identifikátor, časová okna a kapacitu.", "Check the title, slug, date windows, and capacity."],
  "already-exists": ["Identifikátor už existuje.", "That slug already exists."], forbidden: ["Nemáš oprávnění.", "You do not have permission."],
  unavailable: ["Turnaje nejsou dostupné.", "Tournaments are unavailable."],
};

export function LeaderboardSeasons({ locale, admin }: { locale: Locale; admin: boolean }) {
  const cs = locale === "cs";
  const [data, setData] = useState<Data | null>(null);
  const [slug, setSlug] = useState("");
  const [page, setPage] = useState(1);
  const [version, setVersion] = useState(0);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const phaseLabel = (phase: Phase) => PHASES[phase][cs ? 0 : 1];
  const format = (raw: string) => new Date(raw).toLocaleString(locale, { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" }) + " UTC";
  useEffect(() => {
    const controller = new AbortController();
    const query = new URLSearchParams({ page: String(page) });
    if (slug) query.set("season", slug);
    if (admin) query.set("admin", "1");
    fetch("/api/zebricky/sezony?" + query, { signal: controller.signal, cache: "no-store" }).then(async res => {
      if (!res.ok) throw new Error("seasons");
      const next = await res.json();
      if (!controller.signal.aborted) { setData(next); setFailed(false); }
    }).catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, [slug, page, version, admin]);
  useEffect(() => {
    const timer = window.setInterval(() => { if (!document.hidden) setVersion(v => v + 1); }, 75_000);
    return () => window.clearInterval(timer);
  }, []);
  const act = async (body: Record<string, unknown>) => {
    if (busy) return;
    setBusy(true); setMessage("");
    try {
      const res = await fetch("/api/zebricky/sezony", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const result = await res.json();
      if (!res.ok) { setMessage((ERRORS[result.error] ?? ERRORS.unavailable)[cs ? 0 : 1]); return; }
      if (result.slug) { setSlug(result.slug); setPage(1); }
      setMessage(cs ? "Uloženo." : "Saved.");
      setVersion(v => v + 1);
    } catch { setMessage(ERRORS.unavailable[cs ? 0 : 1]); }
    finally { setBusy(false); }
  };
  const create = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const iso = (name: string) => new Date(String(form.get(name))).toISOString();
    try {
      void act({ action: "create", title: String(form.get("title")), slug: String(form.get("slug")), maxPlayers: Number(form.get("maxPlayers")),
        registrationOpensAt: iso("registrationOpensAt"), registrationClosesAt: iso("registrationClosesAt"), startsAt: iso("startsAt"), endsAt: iso("endsAt") });
    } catch { setMessage(ERRORS["invalid-draft"][cs ? 0 : 1]); }
  };
  const detail = data?.detail ?? null;
  const entries: StageEntry[] = (detail?.rows ?? []).map(row => ({ id: row.id, name: row.alias, value: row.xp + " XP", avatar: null, kind: "emblem" as const, detail: cs ? "Turnaj používá anonymní přezdívky a ověřené XP." : "This tournament uses anonymous aliases and verified XP." }));
  return <section className="arena-league arena-season">
    <div className="arena-league-hero">
      <p className="arena-kicker">{cs ? "Sezónní turnaje" : "Seasonal tournaments"}</p>
      <h2>{cs ? "Turnajová síň" : "Tournament hall"}</h2>
      <p>{cs ? "Samostatná soutěž o ověřené XP. Tvé běžné body zůstávají beze změny." : "A separate competition for verified XP. Your regular points stay unchanged."}</p>
      <button type="button" className="arena-control" onClick={() => setVersion(v => v + 1)}>{cs ? "Obnovit" : "Refresh"}</button>
      {failed && <p role="status">{ERRORS.unavailable[cs ? 0 : 1]}</p>}
      {!data && !failed && <p role="status">{cs ? "Načítám turnaje…" : "Loading tournaments…"}</p>}
      {data && data.seasons.length === 0 && !detail && <p>{cs ? "Žádné zveřejněné turnaje zatím nejsou." : "No published tournaments yet."}</p>}
      {data && (data.seasons.length > 0 || detail) && <label className="arena-field">{cs ? "Vybrat turnaj" : "Select tournament"}
        <select value={detail?.slug ?? ""} onChange={e => setSlug(e.target.value)}>
          {!detail && <option value="">{cs ? "Vyber turnaj" : "Select tournament"}</option>}
          {detail && !data.seasons.some(s => s.slug === detail.slug) && <option value={detail.slug}>{detail.title}</option>}
          {data.seasons.map(s => <option key={s.slug} value={s.slug}>{s.title} · {phaseLabel(s.phase)}</option>)}
        </select>
      </label>}
      {data && (page > 1 || data.hasMore) && <div className="arena-toolbar">
        <button type="button" className="arena-control" disabled={page === 1} onClick={() => { setSlug(""); setPage(p => p - 1); }}>{cs ? "Předchozí" : "Previous"}</button>
        <span>{page}</span>
        <button type="button" className="arena-control" disabled={!data.hasMore} onClick={() => { setSlug(""); setPage(p => p + 1); }}>{cs ? "Další" : "Next"}</button>
      </div>}
      {message && <p role="status">{message}</p>}
    </div>
    {detail && <div className="arena-season-body">
      <div className="arena-season-banner">
        <div><p className="arena-kicker">{phaseLabel(detail.phase)}</p><h2>{detail.title}</h2><p>{format(detail.startsAt)} – {format(detail.endsAt)}</p></div>
        <div className="arena-season-medallion" aria-hidden="true">★</div>
      </div>
      <div className="arena-season-stats">
        <div><small>{cs ? "Účastníci" : "Participants"}</small><strong>{detail.participants} / {detail.maxPlayers}</strong></div>
        <div><small>{cs ? "Tvé pořadí" : "Your rank"}</small><strong>{detail.myRank === null ? "—" : "#" + detail.myRank}</strong></div>
        <div><small>{cs ? "Tvé turnajové XP" : "Your tournament XP"}</small><strong>{detail.myXp ?? "—"}</strong></div>
      </div>
      <p className="arena-inspector-note">{cs ? "Registrace" : "Registration"}: {format(detail.registrationOpensAt)} – {format(detail.registrationClosesAt)}</p>
      {detail.phase === "registration" && !detail.joined && <div>
        <p>{cs ? "Účast je dobrovolná. V žebříčku se zobrazí tvá turnajová přezdívka a ověřené XP." : "Participation is optional. Your tournament alias and verified XP will appear in the standings."}</p>
        <button type="button" className="arena-control" disabled={busy || !data?.loggedIn || detail.participants >= detail.maxPlayers} onClick={() => void act({ action: "join", slug: detail.slug })}>{data?.loggedIn ? (cs ? "Přihlásit se do turnaje" : "Join tournament") : (cs ? "Nejprve se přihlas" : "Sign in first")}</button>
      </div>}
      {detail.joined && <p className="arena-inspector-note">{cs ? "Jsi přihlášen/a do turnaje." : "You are enrolled in this tournament."}</p>}
      {detail.phase === "awaiting-finalization" && <p role="status">{cs ? "Výsledky jsou předběžné, dokud správce turnaj neuzavře." : "Results remain provisional until an administrator finalizes the tournament."}</p>}
      {detail.phase === "archived" && detail.finalizedAt && <p>{cs ? "Uzavřeno" : "Finalized"}: {format(detail.finalizedAt)}</p>}
      {entries.length > 0 && <div className="arena-competition-stage"><LeaderboardStage key={detail.slug + ":" + (detail.phase === "archived" ? "archive" : "current")} entries={entries} locale={locale} highlightId={detail.rows.find(r => r.me)?.id} label={detail.title} transformLabel={cs ? "Prohlédnout" : "Inspect"} fallback={<ArenaEmblemFallback entries={entries}/>}/></div>}
      {detail.rows.length > 0 && <ol className="arena-league-list">
        {detail.rows.map(r => <li key={r.id} data-self={r.me || undefined} data-medal={r.rank <= 3 ? r.rank : undefined}><span className="arena-league-rank">#{r.rank}</span><span>{r.alias}</span><strong>{r.xp} XP</strong></li>)}
      </ol>}
      {(detail.phase === "active" || detail.phase === "awaiting-finalization" || detail.phase === "archived") && detail.rows.length === 0 && <p>{cs ? "Zatím žádné výsledky." : "No results yet."}</p>}
      {data?.admin && <div className="arena-toolbar">
        {detail.phase === "draft" && <button type="button" className="arena-control" disabled={busy} onClick={() => void act({ action: "publish", slug: detail.slug })}>{cs ? "Zveřejnit turnaj" : "Publish tournament"}</button>}
        {detail.canFinalize && <button type="button" className="arena-control" disabled={busy} onClick={() => { if (window.confirm(cs ? "Uzavřít výsledky natrvalo?" : "Finalize the standings permanently?")) void act({ action: "finalize", slug: detail.slug }); }}>{cs ? "Uzavřít výsledky" : "Finalize standings"}</button>}
      </div>}
    </div>}
    {data?.admin && <details className="arena-season-admin">
      <summary>{cs ? "Správa: vytvořit koncept" : "Administration: create a draft"}</summary>
      <form className="arena-season-form" onSubmit={create}>
        <p className="arena-inspector-note">{cs ? "Časy zadej v místním časovém pásmu. Na serveru se ukládají v UTC. Koncept musíš zveřejnit zvlášť." : "Enter times in your local timezone; the server stores UTC. Publishing a draft is a separate action."}</p>
        <label className="arena-field">{cs ? "Název" : "Title"}<input name="title" required maxLength={80}/></label>
        <label className="arena-field">Slug<input name="slug" required minLength={3} maxLength={48} pattern="[a-z0-9]+(-[a-z0-9]+)*"/></label>
        {([["registrationOpensAt", cs ? "Otevření registrace" : "Registration opens"], ["registrationClosesAt", cs ? "Uzavření registrace" : "Registration closes"], ["startsAt", cs ? "Začátek turnaje" : "Tournament starts"], ["endsAt", cs ? "Konec turnaje" : "Tournament ends"]] as const).map(([name,label]) => <label key={name} className="arena-field">{label}<input type="datetime-local" name={name} required/></label>)}
        <label className="arena-field">{cs ? "Kapacita" : "Capacity"}<input type="number" name="maxPlayers" defaultValue={100} min={2} max={2000} required/></label>
        <button type="submit" className="arena-control" disabled={busy}>{cs ? "Vytvořit koncept" : "Create draft"}</button>
      </form>
    </details>}
  </section>;
}
