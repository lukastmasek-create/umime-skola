import type { Evidence, Mystery, Pillar, Statement } from "./types";

export const PILLARS: Pillar[] = ["means", "opportunity", "motive"];

export type Technique = "deduction" | "elimination" | "contradiction" | "confirmation";

export interface Issue {
  technique: Technique;
  severity: "mistake" | "tip";
  text: string;
}

export function fmtTime(min: number): string {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `${h}:${m.toString().padStart(2, "0")}`;
}

export const overlaps = (a: { from: number; to: number }, b: { from: number; to: number }) =>
  a.from < b.to && b.from < a.to;

export interface Conflict {
  a: Statement;
  b: Statement;
  /** lie: ověřený záznam vyvrací tvrzení; dispute: dvě tvrzení si odporují; impossible: dva záznamy (chyba dat). */
  kind: "lie" | "dispute" | "impossible";
  /** Kolik minut se překrývají. */
  minutes: number;
}

/** Dvě výpovědi o téže osobě na různých místech ve stejný čas se nemohou obě zakládat na pravdě. */
export function conflictBetween(a: Statement, b: Statement): Conflict | null {
  if (a.id === b.id || a.suspectId !== b.suspectId || a.placeId === b.placeId || !overlaps(a, b)) return null;
  const minutes = Math.min(a.to, b.to) - Math.max(a.from, b.from);
  const kind = a.verified && b.verified ? "impossible" : a.verified || b.verified ? "lie" : "dispute";
  return { a, b, kind, minutes };
}

export function findConflicts(statements: Statement[]): Conflict[] {
  const out: Conflict[] = [];
  for (let i = 0; i < statements.length; i++) {
    for (let j = i + 1; j < statements.length; j++) {
      const c = conflictBetween(statements[i], statements[j]);
      if (c) out.push(c);
    }
  }
  return out;
}

/** Minuty zločinu, ve kterých nelze vyloučit, že tam podezřelý byl: okno bez ověřené přítomnosti jinde. */
export function uncoveredMinutes(m: Mystery, suspectId: string): number {
  const { from, to, placeId } = m.crime;
  const spans = m.statements
    .filter((s) => s.verified && s.suspectId === suspectId && s.placeId !== placeId)
    .map((s) => [Math.max(from, s.from), Math.min(to, s.to)] as const)
    .filter(([a, b]) => b > a)
    .sort((x, y) => x[0] - y[0]);
  let covered = 0;
  let cursor = from;
  for (const [a, b] of spans) {
    const start = Math.max(a, cursor);
    if (b > start) {
      covered += b - start;
      cursor = b;
    }
  }
  return to - from - covered;
}

export const hasOpportunity = (m: Mystery, suspectId: string) => uncoveredMinutes(m, suspectId) > 0;

export function evidenceById(m: Mystery, id: string): Evidence | undefined {
  return m.evidence.find((e) => e.id === id);
}

/** Které opory má obvinění proti podezřelému z daných důkazů. Příležitost se navíc ověřuje podle časové osy. */
export function provenPillars(m: Mystery, suspectId: string, evidenceIds: string[]): Record<Pillar, string | null> {
  const out: Record<Pillar, string | null> = { means: null, opportunity: null, motive: null };
  for (const id of evidenceIds) {
    const e = evidenceById(m, id);
    if (!e) continue;
    for (const pr of e.proves ?? []) {
      if (pr.suspect !== suspectId) continue;
      if (pr.pillar === "opportunity" && !hasOpportunity(m, suspectId)) continue;
      out[pr.pillar] ??= id;
    }
  }
  return out;
}

/** Podezřelý je plně podložený, když má ze všech důkazů v případu všechny tři opory a není zbavený podezření. */
export function fullySupported(m: Mystery, suspectId: string): boolean {
  const all = m.evidence.map((e) => e.id);
  const p = provenPillars(m, suspectId, all);
  const cleared = m.evidence.some((e) => e.clears?.includes(suspectId));
  return !cleared && PILLARS.every((k) => p[k]) && hasOpportunity(m, suspectId);
}

export function solve(m: Mystery): string[] {
  return m.suspects.filter((s) => fullySupported(m, s.id)).map((s) => s.id);
}

/** Kontrola konzistence datového popisu případu; vrací seznam problémů (prázdný = v pořádku). */
export function validateMystery(m: Mystery): string[] {
  const problems: string[] = [];
  const suspects = new Set(m.suspects.map((s) => s.id));
  const places = new Set(m.places.map((p) => p.id));
  const evidence = new Set(m.evidence.map((e) => e.id));
  const statements = new Set(m.statements.map((s) => s.id));
  const unique = (ids: string[], what: string) => {
    if (new Set(ids).size !== ids.length) problems.push(`duplicitní id: ${what}`);
  };
  unique(m.suspects.map((s) => s.id), "podezřelí");
  unique(m.places.map((p) => p.id), "místa");
  unique(m.evidence.map((e) => e.id), "důkazy");
  unique(m.statements.map((s) => s.id), "výpovědi");
  if (!places.has(m.crime.placeId)) problems.push("místo činu neexistuje");
  if (m.crime.to <= m.crime.from) problems.push("okno činu je prázdné");
  for (const s of m.statements) {
    if (!suspects.has(s.suspectId)) problems.push(`výpověď ${s.id}: neznámý podezřelý`);
    if (!places.has(s.placeId)) problems.push(`výpověď ${s.id}: neznámé místo`);
    if (s.to <= s.from) problems.push(`výpověď ${s.id}: prázdný interval`);
  }
  for (const e of m.evidence) {
    for (const pr of e.proves ?? []) if (!suspects.has(pr.suspect)) problems.push(`důkaz ${e.id}: neznámý podezřelý`);
    for (const c of e.clears ?? []) if (!suspects.has(c)) problems.push(`důkaz ${e.id}: neznámý zbavený`);
    for (const st of e.statements ?? []) if (!statements.has(st)) problems.push(`důkaz ${e.id}: neznámá výpověď ${st}`);
  }
  // dosažitelnost: každý důkaz leží na nějakém místě nebo ho předá svědek
  const given = new Set<string>();
  const spotEvidence = new Set<string>();
  for (const p of m.places) {
    for (const sp of p.spots) {
      if (sp.evidenceId) {
        if (!evidence.has(sp.evidenceId)) problems.push(`místo ${sp.id}: neznámý důkaz`);
        spotEvidence.add(sp.evidenceId);
      }
    }
  }
  const revealed = new Set<string>();
  for (const w of m.witnesses) {
    if (w.suspectId && !suspects.has(w.suspectId)) problems.push(`svědek ${w.id}: neznámý podezřelý`);
    if (!w.nodes.start) problems.push(`svědek ${w.id}: chybí úvodní uzel`);
    for (const [nid, node] of Object.entries(w.nodes)) {
      for (const c of node.choices) {
        if (c.next !== null && !w.nodes[c.next]) problems.push(`svědek ${w.id}/${nid}: neexistující uzel ${c.next}`);
        if (c.requires && !evidence.has(c.requires)) problems.push(`svědek ${w.id}/${nid}: neznámá podmínka ${c.requires}`);
        for (const g of c.gives ?? []) {
          if (!evidence.has(g)) problems.push(`svědek ${w.id}/${nid}: neznámý důkaz ${g}`);
          given.add(g);
        }
        for (const r of c.reveals ?? []) {
          if (!statements.has(r)) problems.push(`svědek ${w.id}/${nid}: neznámá výpověď ${r}`);
          revealed.add(r);
        }
      }
    }
  }
  for (const e of m.evidence) {
    if (!spotEvidence.has(e.id) && !given.has(e.id)) problems.push(`důkaz ${e.id} nejde získat`);
    for (const st of e.statements ?? []) revealed.add(st);
  }
  for (const s of m.statements) {
    if (!revealed.has(s.id)) problems.push(`výpověď ${s.id} nejde odkrýt`);
    if (s.verified && !m.evidence.some((e) => e.statements?.includes(s.id))) problems.push(`ověřený záznam ${s.id} nemá důkaz`);
  }
  // právě jedno plně podložené řešení
  const solved = solve(m);
  if (solved.length !== 1) problems.push(`plně podložených řešení je ${solved.length}`);
  else if (solved[0] !== m.solution.culpritId) problems.push("plně podložené řešení se liší od deklarovaného viníka");
  if (!m.motives.some((o) => o.id === m.solution.motiveId)) problems.push("správný motiv není mezi možnostmi");
  for (const s of m.suspects) {
    if (s.id !== m.solution.culpritId && !m.wrong[s.id]) problems.push(`chybí vysvětlení, proč není vinen ${s.id}`);
  }
  if (!m.wrong.accident) problems.push("chybí vysvětlení, proč nejde o náhodu");
  // viník musí být usvědčitelný rozporem; žádný ověřený záznam nesmí být v rozporu s jiným ověřeným
  const conflicts = findConflicts(m.statements);
  if (conflicts.some((c) => c.kind === "impossible")) problems.push("dva ověřené záznamy si odporují");
  if (!conflicts.some((c) => c.kind === "lie" && (c.a.suspectId === m.solution.culpritId))) {
    problems.push("viník není usvědčitelný z rozporu s ověřeným záznamem");
  }
  if (!conflicts.some((c) => c.kind === "dispute")) problems.push("chybí rozpor mezi dvěma svědky");
  return problems;
}

// ---------- tabule: kontrola umístění a spojení ----------

export type ItemKey = `e:${string}` | `s:${string}`;

export function statementsOf(m: Mystery, key: ItemKey): Statement[] {
  const id = key.slice(2);
  if (key.startsWith("s:")) return m.statements.filter((s) => s.id === id);
  const e = evidenceById(m, id);
  return (e?.statements ?? []).map((sid) => m.statements.find((s) => s.id === sid)).filter((s): s is Statement => !!s);
}

export function suspectsOf(m: Mystery, key: ItemKey): Set<string> {
  const out = new Set<string>();
  for (const s of statementsOf(m, key)) out.add(s.suspectId);
  if (key.startsWith("e:")) {
    const e = evidenceById(m, key.slice(2));
    for (const pr of e?.proves ?? []) out.add(pr.suspect);
    for (const c of e?.clears ?? []) out.add(c);
  }
  return out;
}

export function itemTitle(m: Mystery, key: ItemKey): string {
  const id = key.slice(2);
  if (key.startsWith("e:")) return evidenceById(m, id)?.title ?? id;
  const s = m.statements.find((x) => x.id === id);
  return s ? `${m.suspects.find((p) => p.id === s.suspectId)?.name ?? ""}: ${s.text}` : id;
}

export interface Check {
  ok: boolean;
  text: string;
  technique?: Technique;
}

export type LinkKind = "contradicts" | "supports";

export function checkLink(m: Mystery, a: ItemKey, b: ItemKey, kind: LinkKind, msg: LinkMessages): Check {
  const sa = statementsOf(m, a);
  const sb = statementsOf(m, b);
  let found: Conflict | null = null;
  for (const x of sa) for (const y of sb) found ??= conflictBetween(x, y);
  const name = (id: string) => m.suspects.find((s) => s.id === id)?.name ?? id;
  if (kind === "contradicts") {
    if (found) {
      const who = name(found.a.suspectId);
      return {
        ok: true,
        technique: "contradiction",
        text: found.kind === "lie" ? msg.contradictLie(who, fmtTime(Math.max(found.a.from, found.b.from)), found.minutes) : msg.contradictDispute(who, found.minutes),
      };
    }
    return { ok: false, technique: "contradiction", text: msg.noContradiction };
  }
  if (found) return { ok: false, technique: "contradiction", text: msg.supportButConflict };
  const common = [...suspectsOf(m, a)].filter((x) => suspectsOf(m, b).has(x));
  if (common.length === 0) return { ok: false, technique: "deduction", text: msg.supportNoCommon };
  const sus = common[0];
  const ea = a.startsWith("e:") ? evidenceById(m, a.slice(2)) : undefined;
  const eb = b.startsWith("e:") ? evidenceById(m, b.slice(2)) : undefined;
  const dir = (e: Evidence | undefined) => (e?.clears?.includes(sus) ? "clears" : e?.proves?.some((p) => p.suspect === sus) ? "proves" : "none");
  if ((dir(ea) === "clears" && dir(eb) === "proves") || (dir(ea) === "proves" && dir(eb) === "clears")) {
    return { ok: false, technique: "elimination", text: msg.supportOpposite(name(sus)) };
  }
  return { ok: true, technique: "deduction", text: msg.supportOk(name(sus)) };
}

export interface LinkMessages {
  contradictLie: (who: string, time: string, minutes: number) => string;
  contradictDispute: (who: string, minutes: number) => string;
  noContradiction: string;
  supportButConflict: string;
  supportNoCommon: string;
  supportOpposite: (who: string) => string;
  supportOk: (who: string) => string;
}

export type Slot = `suspect:${string}` | `pillar:${Pillar}`;

export interface PlacementMessages {
  suspectOk: (who: string) => string;
  suspectClears: (who: string) => string;
  suspectNo: (who: string) => string;
  pillarOk: (pillar: string) => string;
  pillarNo: (pillar: string) => string;
}

export function checkPlacement(m: Mystery, key: ItemKey, slot: Slot, msg: PlacementMessages, pillarName: (p: Pillar) => string): Check {
  const id = key.slice(2);
  const e = key.startsWith("e:") ? evidenceById(m, id) : undefined;
  if (slot.startsWith("suspect:")) {
    const sid = slot.slice(8);
    const who = m.suspects.find((s) => s.id === sid)?.name ?? sid;
    if (e?.clears?.includes(sid)) return { ok: true, technique: "elimination", text: msg.suspectClears(who) };
    if (suspectsOf(m, key).has(sid)) return { ok: true, technique: "deduction", text: msg.suspectOk(who) };
    return { ok: false, technique: "deduction", text: msg.suspectNo(who) };
  }
  const p = slot.slice(7) as Pillar;
  const ok = key.startsWith("e:") ? !!e?.proves?.some((x) => x.pillar === p) : p === "opportunity";
  return { ok, technique: "deduction", text: ok ? msg.pillarOk(pillarName(p)) : msg.pillarNo(pillarName(p)) };
}

// ---------- obvinění ----------

export type Grade = "A" | "B" | "C" | "D";

export interface Accusation {
  /** Id podezřelého, nebo null pro "šlo o náhodu". */
  suspectId: string | null;
  motiveId: string | null;
  evidenceIds: string[];
}

export interface Verdict {
  grade: Grade;
  stars: 0 | 1 | 2 | 3;
  culpritCorrect: boolean;
  motiveCorrect: boolean;
  pillars: Record<Pillar, string | null>;
  provenCount: number;
  issues: Issue[];
}

export interface AccuseMessages {
  confirmation: (who: string, titles: string) => string;
  confirmationSelected: (titles: string) => string;
  eliminationWrong: (names: string) => string;
  eliminationTip: (names: string) => string;
  contradictionOther: (who: string) => string;
  contradictionNone: (who: string) => string;
  contradictionUnused: (who: string) => string;
  deductionMissing: Record<Pillar, string>;
  deductionWrong: string;
  motiveWrong: string;
  accident: string;
  noMotive: string;
  strayEvidence: (titles: string) => string;
}

/** Vyhodnocení obvinění. `known` jsou důkazy, které hráč při vyšetřování opravdu získal; `seen` výpovědi na časové ose. */
export function evaluateAccusation(
  m: Mystery,
  acc: Accusation,
  known: { evidence: string[]; statements: string[] },
  msg: AccuseMessages,
): Verdict {
  const issues: Issue[] = [];
  const names = (ids: string[]) => ids.map((id) => m.suspects.find((s) => s.id === id)?.name ?? id).join(", ");
  const title = (id: string) => evidenceById(m, id)?.title ?? id;
  const sel = acc.evidenceIds.filter((id) => known.evidence.includes(id));
  const empty: Record<Pillar, string | null> = { means: null, opportunity: null, motive: null };

  if (acc.suspectId === null) {
    issues.push({ technique: "deduction", severity: "mistake", text: msg.accident });
    return { grade: "D", stars: 0, culpritCorrect: false, motiveCorrect: false, pillars: empty, provenCount: 0, issues };
  }

  const sid = acc.suspectId;
  const culpritCorrect = sid === m.solution.culpritId;
  const pillars = provenPillars(m, sid, sel);
  const provenCount = PILLARS.filter((p) => pillars[p]).length;
  const motiveCorrect = acc.motiveId === m.solution.motiveId;
  const who = m.suspects.find((s) => s.id === sid)?.name ?? sid;

  // důkazy, které si hráč vybral, ale které se obviněného netýkají nebo ho dokonce zbavují
  const stray = sel.filter((id) => {
    const e = evidenceById(m, id);
    return !e?.proves?.some((p) => p.suspect === sid) && (e?.clears?.includes(sid) || (e?.proves?.length ?? 0) > 0 || (e?.clears?.length ?? 0) > 0);
  });

  const others = m.suspects.filter((s) => s.id !== sid).map((s) => s.id);
  const eliminated = others.filter((o) => known.evidence.some((id) => evidenceById(m, id)?.clears?.includes(o)));

  if (!culpritCorrect) {
    const clearing = known.evidence.filter((id) => evidenceById(m, id)?.clears?.includes(sid));
    if (clearing.length) {
      issues.push({ technique: "confirmation", severity: "mistake", text: msg.confirmation(who, clearing.map(title).join(", ")) });
    }
    if (stray.some((id) => evidenceById(m, id)?.clears?.includes(sid))) {
      issues.push({ technique: "confirmation", severity: "mistake", text: msg.confirmationSelected(stray.map(title).join(", ")) });
    }
    const supporting = m.statements.filter((s) => known.statements.includes(s.id));
    const hasLie = findConflicts(supporting).some((c) => c.kind === "lie" && c.a.suspectId === sid);
    issues.push({
      technique: "contradiction",
      severity: "mistake",
      text: hasLie ? msg.contradictionOther(who) : msg.contradictionNone(who),
    });
    for (const p of PILLARS) if (!pillars[p]) issues.push({ technique: "deduction", severity: "mistake", text: msg.deductionMissing[p] });
    issues.push({ technique: "elimination", severity: "mistake", text: msg.eliminationWrong(names(others.filter((o) => !eliminated.includes(o)))) });
    return { grade: "D", stars: 0, culpritCorrect, motiveCorrect, pillars, provenCount, issues };
  }

  // správný viník: hodnotí se, jak dobře je podložený
  for (const p of PILLARS) if (!pillars[p]) issues.push({ technique: "deduction", severity: "mistake", text: msg.deductionMissing[p] });
  if (!motiveCorrect) issues.push({ technique: "deduction", severity: "mistake", text: acc.motiveId ? msg.motiveWrong : msg.noMotive });
  if (stray.length) issues.push({ technique: "confirmation", severity: "tip", text: msg.strayEvidence(stray.map(title).join(", ")) });
  const lieEvidence = known.statements.length
    ? findConflicts(m.statements.filter((s) => known.statements.includes(s.id))).find((c) => c.kind === "lie" && c.a.suspectId === sid)
    : undefined;
  if (lieEvidence) {
    const verifier = lieEvidence.a.verified ? lieEvidence.a : lieEvidence.b;
    const ev = m.evidence.find((e) => e.statements?.includes(verifier.id));
    if (ev && !sel.includes(ev.id)) issues.push({ technique: "contradiction", severity: "tip", text: msg.contradictionUnused(who) });
  }
  if (eliminated.length < Math.min(2, others.length)) {
    issues.push({ technique: "elimination", severity: "tip", text: msg.eliminationTip(names(others.filter((o) => !eliminated.includes(o)))) });
  }

  let grade: Grade;
  if (provenCount === 3 && motiveCorrect && stray.length === 0) grade = "A";
  else if (provenCount >= 2) grade = "B";
  else grade = "C";
  const stars = grade === "A" ? 3 : grade === "B" ? 2 : 1;
  return { grade, stars, culpritCorrect, motiveCorrect, pillars, provenCount, issues };
}
