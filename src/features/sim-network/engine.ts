/**
 * Virtuální síť: čistý model bez jakýchkoli skutečných síťových volání.
 * Vrstva 2 (kabely, přepínače, ARP), vrstva 3 (směrovací tabulka s nejdelším prefixem, TTL),
 * ICMP echo (ping), traceroute, DHCP (Discover/Offer/Request/Ack) a DNS záznamy.
 */
import {
  addressKind,
  formatIPv4,
  inSubnet,
  isHostAddress,
  maskFromPrefix,
  networkOf,
  parseIPv4,
  parseMask,
  prefixFromMask,
  subnetInfo,
} from "./ip";
import { macOf, type Device, type Topology } from "./model";
import { ISS, LOG } from "./text";

export type EvKind = "route" | "arp" | "frame" | "icmp" | "dns" | "dhcp" | "deliver" | "drop" | "info";
export interface Ev {
  kind: EvKind;
  ok: boolean;
  text: string;
  /** Zařízení, kterými paket při animaci projde (sousední po kabelu). */
  path?: string[];
  phase?: "request" | "reply";
}

/** Proměnlivý stav: ARP cache zařízení (id -> IP -> MAC). Volající ho před voláním naklonuje. */
export interface NetState {
  arp: Record<string, Record<string, string>>;
}
export const newState = (): NetState => ({ arp: {} });

const dev = (t: Topology, id: string): Device => {
  const d = t.devices.find((x) => x.id === id);
  if (!d) throw new Error(`Neznámé zařízení ${id}`);
  return d;
};

export interface IfaceAddr {
  ip: number;
  prefix: number;
}

/** Platná adresa rozhraní, jen když je zapnuté a IP i maska dávají smysl. */
export function ifaceAddr(d: Device, i: number): IfaceAddr | null {
  const f = d.ifaces[i];
  if (!f || !f.up || d.kind === "switch") return null;
  const ip = parseIPv4(f.ip);
  const prefix = parseMask(f.mask);
  if (ip === null || prefix === null) return null;
  return { ip, prefix };
}

export function ownerIface(d: Device, ip: number): number {
  return d.ifaces.findIndex((_, i) => ifaceAddr(d, i)?.ip === ip);
}

export interface L2Reach {
  dev: Device;
  iface: number;
  /** Zařízení od zdroje po cíl včetně přepínačů. */
  path: string[];
}

export function peerOf(t: Topology, devId: string, iface: number): { dev: string; iface: number } | null {
  for (const c of t.cables) {
    if (c.a.dev === devId && c.a.iface === iface) return { ...c.b };
    if (c.b.dev === devId && c.b.iface === iface) return { ...c.a };
  }
  return null;
}

/** Všechna koncová zařízení (ne přepínače) ve stejné broadcastové doméně jako dané rozhraní. */
export function l2Reach(t: Topology, devId: string, iface: number): L2Reach[] {
  const src = t.devices.find((d) => d.id === devId);
  if (!src || !src.ifaces[iface]?.up) return [];
  const first = peerOf(t, devId, iface);
  if (!first) return [];
  const out: L2Reach[] = [];
  const seenSwitch = new Set<string>();
  const queue: { dev: string; iface: number; path: string[] }[] = [{ dev: first.dev, iface: first.iface, path: [devId, first.dev] }];
  for (let qi = 0; qi < queue.length; qi++) {
    const cur = queue[qi];
    const d = t.devices.find((x) => x.id === cur.dev);
    if (!d || !d.ifaces[cur.iface]?.up) continue;
    if (d.kind === "switch") {
      if (seenSwitch.has(d.id)) continue;
      seenSwitch.add(d.id);
      d.ifaces.forEach((f, j) => {
        if (j === cur.iface || !f.up) return;
        const p = peerOf(t, d.id, j);
        if (p) queue.push({ dev: p.dev, iface: p.iface, path: [...cur.path, p.dev] });
      });
    } else if (d.id !== devId) {
      out.push({ dev: d, iface: cur.iface, path: cur.path });
    }
  }
  return out;
}

export interface RouteEntry {
  network: number;
  prefix: number;
  via: number | null;
  iface: number;
  kind: "C" | "S" | "G";
  usable: boolean;
}

export function routingTable(d: Device): RouteEntry[] {
  const out: RouteEntry[] = [];
  const addrs = d.ifaces.map((_, i) => ifaceAddr(d, i));
  addrs.forEach((a, i) => {
    if (a) out.push({ network: networkOf(a.ip, a.prefix), prefix: a.prefix, via: null, iface: i, kind: "C", usable: true });
  });
  const egress = (via: number) => addrs.findIndex((a) => a !== null && inSubnet(via, a.ip, a.prefix));
  for (const r of d.routes) {
    const dest = parseIPv4(r.dest);
    const prefix = parseMask(r.mask);
    const via = parseIPv4(r.via);
    if (dest === null || prefix === null || via === null) continue;
    const iface = egress(via);
    out.push({ network: networkOf(dest, prefix), prefix, via, iface, kind: "S", usable: iface >= 0 });
  }
  if (d.kind !== "switch" && d.gateway.trim() !== "") {
    const gw = parseIPv4(d.gateway);
    if (gw !== null) {
      const iface = egress(gw);
      out.push({ network: 0, prefix: 0, via: gw, iface, kind: "G", usable: iface >= 0 });
    }
  }
  return out;
}

const KIND_RANK = { C: 0, S: 1, G: 2 } as const;

/** Nejdelší shodný prefix; při shodě vyhrává připojená, pak statická, pak výchozí. */
export function lookupRoute(table: RouteEntry[], ip: number): RouteEntry | null {
  let best: RouteEntry | null = null;
  for (const r of table) {
    if (!r.usable || !inSubnet(ip, r.network, r.prefix)) continue;
    if (!best || r.prefix > best.prefix || (r.prefix === best.prefix && KIND_RANK[r.kind] < KIND_RANK[best.kind])) best = r;
  }
  return best;
}

export function routeText(r: RouteEntry): string {
  return `${formatIPv4(r.network)}/${r.prefix}`;
}

export type SendStatus = "delivered" | "ttl" | "noroute" | "arp" | "dropped" | "loop" | "nosrc";
export interface SendOutcome {
  status: SendStatus;
  /** Zařízení, kde cesta skončila (cíl, směrovač s vypršelým TTL, kde došlo k chybě). */
  at: string;
  /** Navštívená koncová zařízení a směrovače v pořadí. */
  hops: string[];
  /** IP rozhraní zdroje, ze kterého paket odešel (adresa pro odpověď). */
  srcIp: number | null;
  /** IP vstupního rozhraní zařízení, kde vypršel TTL. */
  ingressIp: number | null;
  dup: boolean;
}

interface SendOpts {
  ttl: number;
  label: string;
  phase: "request" | "reply";
  log: Ev[];
}

function arpResolve(
  t: Topology,
  st: NetState,
  from: Device,
  iface: number,
  nextHop: number,
  opts: SendOpts,
): { owner: L2Reach | null; dup: boolean } {
  const ipText = formatIPv4(nextHop);
  const reach = l2Reach(t, from.id, iface);
  const candidates = reach.filter((r) => ifaceAddr(r.dev, r.iface)?.ip === nextHop);
  const cache = (st.arp[from.id] ??= {});
  const cached = cache[ipText];
  if (cached) {
    const hit = candidates.find((c) => macOf(c.dev, c.iface) === cached);
    if (hit) {
      opts.log.push({ kind: "arp", ok: true, text: LOG.arpCache(from.name, ipText, cached), phase: opts.phase });
      return { owner: hit, dup: candidates.length > 1 };
    }
    delete cache[ipText];
  }
  const reachPath = candidates[0]?.path ?? reach[0]?.path;
  opts.log.push({ kind: "arp", ok: true, text: LOG.arpAsk(from.name, ipText), path: reachPath, phase: opts.phase });
  if (candidates.length === 0) {
    opts.log.push({ kind: "arp", ok: false, text: LOG.arpFail(from.name, ipText), phase: opts.phase });
    return { owner: null, dup: false };
  }
  const owner = candidates[0];
  const mac = macOf(owner.dev, owner.iface);
  opts.log.push({ kind: "arp", ok: true, text: LOG.arpReply(owner.dev.name, ipText, mac), path: [...owner.path].reverse(), phase: opts.phase });
  if (candidates.length > 1) {
    opts.log.push({ kind: "arp", ok: false, text: LOG.arpDup(ipText, candidates.map((c) => c.dev.name).join(", ")), phase: opts.phase });
  }
  cache[ipText] = mac;
  return { owner, dup: candidates.length > 1 };
}

/** Pošle IP paket od zařízení k cílové adrese a zapíše průběh do opts.log. */
export function sendIp(t: Topology, st: NetState, srcId: string, dst: number, opts: SendOpts): SendOutcome {
  const dstText = formatIPv4(dst);
  const first = dev(t, srcId);
  const out: SendOutcome = { status: "dropped", at: srcId, hops: [srcId], srcIp: null, ingressIp: null, dup: false };
  if (first.kind === "switch" || first.ifaces.every((_, i) => !ifaceAddr(first, i))) {
    opts.log.push({ kind: "drop", ok: false, text: LOG.noIp(first.name), phase: opts.phase });
    out.status = "nosrc";
    return out;
  }
  let cur = first;
  let ttl = opts.ttl;
  for (let step = 0; step < 32; step++) {
    out.at = cur.id;
    const own = ownerIface(cur, dst);
    if (own >= 0) {
      if (cur.id === srcId) {
        out.srcIp = dst;
        opts.log.push({ kind: "deliver", ok: true, text: LOG.selfDeliver(cur.name, dstText), phase: opts.phase });
      } else {
        opts.log.push({ kind: "deliver", ok: true, text: LOG.delivered(cur.name, dstText), phase: opts.phase });
      }
      out.status = "delivered";
      return out;
    }
    if (cur.id !== srcId) {
      if (cur.kind !== "router") {
        opts.log.push({ kind: "drop", ok: false, text: LOG.hostDrop(cur.name, dstText), phase: opts.phase });
        out.status = "dropped";
        return out;
      }
      ttl -= 1;
      if (ttl <= 0) {
        opts.log.push({ kind: "drop", ok: false, text: LOG.ttlExpired(cur.name, out.ingressIp !== null ? formatIPv4(out.ingressIp) : "?"), phase: opts.phase });
        out.status = "ttl";
        return out;
      }
    }
    const route = lookupRoute(routingTable(cur), dst);
    if (!route) {
      opts.log.push({ kind: "drop", ok: false, text: LOG.noRoute(cur.name, dstText), phase: opts.phase });
      out.status = "noroute";
      return out;
    }
    const addr = ifaceAddr(cur, route.iface) as IfaceAddr;
    if (cur.id === srcId && out.srcIp === null) out.srcIp = addr.ip;
    const nextHop = route.via ?? dst;
    opts.log.push({
      kind: "route",
      ok: true,
      text: LOG.route(cur.name, `${routeText(route)}${route.kind === "G" ? " (výchozí)" : ""}`, formatIPv4(nextHop), route.via === null),
      phase: opts.phase,
    });
    const arp = arpResolve(t, st, cur, route.iface, nextHop, opts);
    if (arp.dup) out.dup = true;
    if (!arp.owner) {
      out.status = "arp";
      return out;
    }
    const nextDev = arp.owner.dev;
    for (const id of arp.owner.path.slice(1, -1)) {
      opts.log.push({ kind: "frame", ok: true, text: LOG.switchHop(dev(t, id).name), phase: opts.phase });
    }
    opts.log.push({
      kind: "frame",
      ok: true,
      text: LOG.frame(cur.name, nextDev.name, opts.label),
      path: arp.owner.path,
      phase: opts.phase,
    });
    out.ingressIp = ifaceAddr(nextDev, arp.owner.iface)?.ip ?? null;
    out.hops.push(nextDev.id);
    cur = nextDev;
  }
  opts.log.push({ kind: "drop", ok: false, text: LOG.loop, phase: opts.phase });
  out.status = "loop";
  return out;
}

export type DnsCode = "ok" | "no-server" | "unreachable" | "refused" | "nxdomain" | "loop" | "bad-record";
export interface DnsResult {
  ok: boolean;
  code: DnsCode;
  ip: string | null;
  chain: string[];
}

const normName = (s: string) => s.trim().toLowerCase().replace(/\.$/, "");

export function resolveName(t: Topology, st: NetState, srcId: string, name: string, log: Ev[]): DnsResult {
  const src = dev(t, srcId);
  const n = normName(name);
  const serverIp = parseIPv4(src.dnsServer);
  if (serverIp === null) {
    log.push({ kind: "dns", ok: false, text: LOG.dnsNoServer(src.name) });
    return { ok: false, code: "no-server", ip: null, chain: [] };
  }
  log.push({ kind: "dns", ok: true, text: LOG.dnsQuery(src.name, n, formatIPv4(serverIp)) });
  const q = sendIp(t, st, srcId, serverIp, { ttl: 64, label: "DNS dotaz (UDP 53)", phase: "request", log });
  const unreachable = (): DnsResult => {
    log.push({ kind: "dns", ok: false, text: LOG.dnsUnreachable(formatIPv4(serverIp)) });
    return { ok: false, code: "unreachable", ip: null, chain: [] };
  };
  if (q.status !== "delivered" || q.srcIp === null) return unreachable();
  const serverDev = dev(t, q.at);
  const back = sendIp(t, st, q.at, q.srcIp, { ttl: 64, label: "DNS odpověď", phase: "reply", log });
  if (back.status !== "delivered") return unreachable();
  if (!serverDev.dnsEnabled) {
    log.push({ kind: "dns", ok: false, text: LOG.dnsNotServer(formatIPv4(serverIp)) });
    return { ok: false, code: "refused", ip: null, chain: [] };
  }
  let cur = n;
  const chain = [n];
  for (let i = 0; i < 6; i++) {
    const rec = serverDev.dnsRecords.find((r) => normName(r.name) === cur);
    if (!rec) {
      log.push({ kind: "dns", ok: false, text: LOG.dnsNx(cur) });
      return { ok: false, code: "nxdomain", ip: null, chain };
    }
    if (rec.type === "A") {
      const ip = parseIPv4(rec.value);
      if (ip === null) {
        log.push({ kind: "dns", ok: false, text: LOG.dnsBadTarget(cur, rec.value) });
        return { ok: false, code: "bad-record", ip: null, chain };
      }
      log.push({ kind: "dns", ok: true, text: LOG.dnsAnswer(n, formatIPv4(ip)) });
      return { ok: true, code: "ok", ip: formatIPv4(ip), chain };
    }
    const next = normName(rec.value);
    log.push({ kind: "dns", ok: true, text: LOG.dnsCname(cur, next) });
    cur = next;
    chain.push(cur);
  }
  log.push({ kind: "dns", ok: false, text: LOG.dnsLoop(n) });
  return { ok: false, code: "loop", ip: null, chain };
}

export type PingReason = "ok" | "dns" | "noroute" | "arp" | "ttl" | "dropped" | "loop" | "noreply" | "nosrc" | "badtarget";
export interface PingResult {
  ok: boolean;
  reason: PingReason;
  targetIp: string | null;
  /** Počet přeskoků po vrstvě 3 (směrovače + cíl). */
  hops: number;
  events: Ev[];
  dup: boolean;
  dns?: DnsResult;
}

const routerCount = (t: Topology, hops: string[]) => hops.filter((h) => dev(t, h).kind === "router").length;

export function ping(t: Topology, st: NetState, srcId: string, target: string, ttl = 64): PingResult {
  const events: Ev[] = [];
  const res: PingResult = { ok: false, reason: "badtarget", targetIp: null, hops: 0, events, dup: false };
  const text = target.trim();
  let ipNum = parseIPv4(text);
  if (ipNum === null) {
    if (text === "" || /^[\d.]+$/.test(text)) return res;
    const r = resolveName(t, st, srcId, text, events);
    res.dns = r;
    if (!r.ok || !r.ip) {
      res.reason = "dns";
      return res;
    }
    ipNum = parseIPv4(r.ip);
  }
  if (ipNum === null) return res;
  res.targetIp = formatIPv4(ipNum);
  const fwd = sendIp(t, st, srcId, ipNum, { ttl, label: "ICMP echo request", phase: "request", log: events });
  res.dup = fwd.dup;
  if (fwd.status !== "delivered" || fwd.srcIp === null) {
    res.reason = fwd.status === "delivered" ? "nosrc" : (fwd.status as PingReason);
    events.push({ kind: "icmp", ok: false, text: LOG.echoFail(res.targetIp) });
    return res;
  }
  const dstDev = dev(t, fwd.at);
  if (fwd.at !== srcId) events.push({ kind: "icmp", ok: true, text: LOG.replyBack(dstDev.name), phase: "reply" });
  const back = sendIp(t, st, fwd.at, fwd.srcIp, { ttl: 64, label: "ICMP echo reply", phase: "reply", log: events });
  res.dup = res.dup || back.dup;
  if (back.status !== "delivered") {
    res.reason = "noreply";
    events.push({ kind: "icmp", ok: false, text: LOG.replyLost(dstDev.name, dev(t, srcId).name) });
    events.push({ kind: "icmp", ok: false, text: LOG.echoFail(res.targetIp) });
    return res;
  }
  res.ok = true;
  res.reason = "ok";
  res.hops = routerCount(t, fwd.hops) + 1;
  const ms = Math.max(1, fwd.hops.length + back.hops.length - 2) * 0.4;
  events.push({ kind: "icmp", ok: true, text: LOG.echoOk(res.targetIp, res.hops, `${ms.toFixed(1).replace(".", ",")} ms`) });
  return res;
}

export interface TraceHop {
  ttl: number;
  deviceId: string | null;
  name: string;
  ip: string | null;
  /** Cíl je dosažen. */
  reached: boolean;
  text: string;
}
export interface TraceResult {
  ok: boolean;
  targetIp: string | null;
  hops: TraceHop[];
  events: Ev[];
  dns?: DnsResult;
}

export function traceroute(t: Topology, st: NetState, srcId: string, target: string, maxHops = 16): TraceResult {
  const events: Ev[] = [];
  const res: TraceResult = { ok: false, targetIp: null, hops: [], events };
  const text = target.trim();
  let ipNum = parseIPv4(text);
  if (ipNum === null) {
    if (text === "" || /^[\d.]+$/.test(text)) return res;
    const r = resolveName(t, st, srcId, text, events);
    res.dns = r;
    if (!r.ok || !r.ip) return res;
    ipNum = parseIPv4(r.ip);
  }
  if (ipNum === null) return res;
  res.targetIp = formatIPv4(ipNum);
  events.push({ kind: "info", ok: true, text: LOG.traceHeader(res.targetIp) });
  for (let ttl = 1; ttl <= maxHops; ttl++) {
    events.push({ kind: "info", ok: true, text: LOG.traceProbe(ttl) });
    const o = sendIp(t, st, srcId, ipNum, { ttl, label: `sonda TTL ${ttl}`, phase: "request", log: events });
    const replied = (): boolean => {
      if (o.srcIp === null) return false;
      const back = sendIp(t, st, o.at, o.srcIp, { ttl: 64, label: ttl === 1 || o.status === "ttl" ? "ICMP Time Exceeded" : "ICMP echo reply", phase: "reply", log: events });
      return back.status === "delivered";
    };
    if (o.status === "delivered" || o.status === "ttl") {
      const d = dev(t, o.at);
      const ok = replied();
      const ip = o.status === "delivered" ? res.targetIp : o.ingressIp !== null ? formatIPv4(o.ingressIp) : "?";
      if (ok) {
        res.hops.push({ ttl, deviceId: d.id, name: d.name, ip, reached: o.status === "delivered", text: LOG.traceHop(ttl, d.name, ip) });
        if (o.status === "delivered") {
          res.ok = true;
          events.push({ kind: "info", ok: true, text: LOG.traceDone });
          return res;
        }
        continue;
      }
      res.hops.push({ ttl, deviceId: null, name: "*", ip: null, reached: false, text: LOG.traceStar(ttl, LOG.replyLost(d.name, dev(t, srcId).name)) });
      continue;
    }
    const where = dev(t, o.at).name;
    res.hops.push({ ttl, deviceId: null, name: "*", ip: null, reached: false, text: LOG.traceStar(ttl, `${where}: ${o.status === "noroute" ? "chybí trasa" : o.status === "arp" ? "nikdo neodpověděl na ARP" : "paket zahozen"}`) });
    break;
  }
  events.push({ kind: "info", ok: false, text: LOG.traceFail });
  return res;
}

export interface DhcpResult {
  ok: boolean;
  topo: Topology;
  events: Ev[];
  ip: string | null;
}

export function runDhcp(t: Topology, devId: string, iface = 0): DhcpResult {
  const events: Ev[] = [];
  const client = dev(t, devId);
  const fail = (): DhcpResult => ({ ok: false, topo: t, events, ip: null });
  if (!client.ifaces[iface]?.up || !peerOf(t, devId, iface)) {
    events.push({ kind: "dhcp", ok: false, text: LOG.dhcpNoLink(client.name) });
    return fail();
  }
  const reach = l2Reach(t, devId, iface);
  const servers = reach.filter((r) => r.dev.dhcp.enabled && r.dev.dhcp.iface === r.iface && r.dev.kind !== "pc");
  events.push({ kind: "dhcp", ok: true, text: LOG.dhcpDiscover(client.name), path: servers[0]?.path ?? reach[0]?.path, phase: "request" });
  if (servers.length === 0) {
    events.push({ kind: "dhcp", ok: false, text: LOG.dhcpNone(client.name) });
    return fail();
  }
  if (servers.length > 1) events.push({ kind: "dhcp", ok: true, text: LOG.dhcpMany(servers.length) });
  const srv = servers[0];
  const cfg = srv.dev.dhcp;
  const srvAddr = ifaceAddr(srv.dev, srv.iface);
  const start = parseIPv4(cfg.start);
  const end = parseIPv4(cfg.end);
  const prefix = parseMask(cfg.mask);
  if (!srvAddr || start === null || end === null || prefix === null || start > end || !inSubnet(start, srvAddr.ip, prefix) || !inSubnet(end, srvAddr.ip, prefix)) {
    events.push({ kind: "dhcp", ok: false, text: LOG.dhcpBadPool(srv.dev.name) });
    return fail();
  }
  const mac = macOf(client, iface);
  const used = new Set<number>();
  for (const [m, ipText] of Object.entries(cfg.leases)) {
    const n = parseIPv4(ipText);
    if (n !== null && m !== mac) used.add(n);
  }
  used.add(srvAddr.ip);
  for (const r of reach) {
    const a = ifaceAddr(r.dev, r.iface);
    if (a) used.add(a.ip);
  }
  let chosen: number | null = null;
  const prev = parseIPv4(cfg.leases[mac] ?? "");
  if (prev !== null && prev >= start && prev <= end && !used.has(prev)) chosen = prev;
  for (let n = start; chosen === null && n <= end && n - start < 4096; n++) {
    if (!used.has(n) && isHostAddress(n, prefix)) chosen = n;
  }
  if (chosen === null) {
    events.push({ kind: "dhcp", ok: false, text: LOG.dhcpExhausted(srv.dev.name) });
    return fail();
  }
  const ipText = formatIPv4(chosen);
  events.push({ kind: "dhcp", ok: true, text: LOG.dhcpOffer(srv.dev.name, ipText), path: [...srv.path].reverse(), phase: "reply" });
  events.push({ kind: "dhcp", ok: true, text: LOG.dhcpRequest(client.name, ipText), path: srv.path, phase: "request" });
  events.push({
    kind: "dhcp",
    ok: true,
    text: LOG.dhcpAck(srv.dev.name, ipText, formatIPv4(maskFromPrefix(prefix)), cfg.gateway, cfg.dns),
    path: [...srv.path].reverse(),
    phase: "reply",
  });
  const next: Topology = structuredClone(t);
  const c = next.devices.find((d) => d.id === devId) as Device;
  c.ifaces[iface].ip = ipText;
  c.ifaces[iface].mask = formatIPv4(maskFromPrefix(prefix));
  if (c.ifaces.length === 1 || iface === 0) {
    c.gateway = cfg.gateway;
    c.dnsServer = cfg.dns;
  }
  const s = next.devices.find((d) => d.id === srv.dev.id) as Device;
  s.dhcp.leases[mac] = ipText;
  events.push({ kind: "dhcp", ok: true, text: LOG.dhcpApplied(client.name, ipText) });
  return { ok: true, topo: next, events, ip: ipText };
}

export type IssueSeverity = "error" | "warn" | "info";
export interface Issue {
  code: string;
  severity: IssueSeverity;
  device: string;
  text: string;
}

export function findIssues(t: Topology): Issue[] {
  const out: Issue[] = [];
  const dupSeen = new Set<string>();
  for (const d of t.devices) {
    if (d.kind === "switch") continue;
    d.ifaces.forEach((f, i) => {
      if (f.ip.trim() !== "" && parseIPv4(f.ip) === null) out.push({ code: "bad-ip", severity: "error", device: d.id, text: ISS.badIp(d.name, f.name, f.ip) });
      if (f.ip.trim() !== "" && parseMask(f.mask) === null) out.push({ code: "bad-mask", severity: "error", device: d.id, text: ISS.badMask(d.name, f.name, f.mask) });
      const a = ifaceAddr(d, i);
      if (!a) return;
      if (a.prefix < 31) {
        const info = subnetInfo(a.ip, a.prefix);
        if (a.ip === info.network) out.push({ code: "net-addr", severity: "error", device: d.id, text: ISS.netOrBc(d.name, f.ip, ISS.network) });
        if (a.ip === info.broadcast) out.push({ code: "bc-addr", severity: "error", device: d.id, text: ISS.netOrBc(d.name, f.ip, ISS.broadcast) });
      }
      for (const r of l2Reach(t, d.id, i)) {
        const o = ifaceAddr(r.dev, r.iface);
        if (o && o.ip === a.ip) {
          const key = [d.id, r.dev.id].sort().join("|") + formatIPv4(a.ip);
          if (!dupSeen.has(key)) {
            dupSeen.add(key);
            out.push({ code: "dup-ip", severity: "error", device: d.id, text: ISS.dup(formatIPv4(a.ip), d.name, r.dev.name) });
          }
        }
      }
    });
    if (d.gateway.trim() !== "") {
      const gw = parseIPv4(d.gateway);
      if (gw === null) out.push({ code: "bad-gw", severity: "error", device: d.id, text: ISS.gwBad(d.name, d.gateway) });
      else {
        const addrs = d.ifaces.map((_, i) => ifaceAddr(d, i)).filter((a): a is IfaceAddr => a !== null);
        if (addrs.length > 0 && !addrs.some((a) => inSubnet(gw, a.ip, a.prefix))) {
          const a = addrs[0];
          out.push({ code: "gw-outside", severity: "error", device: d.id, text: ISS.gwOutside(d.name, d.gateway, `${formatIPv4(a.ip)}/${a.prefix}`) });
        }
      }
    }
    for (const r of d.routes) {
      const dest = parseIPv4(r.dest);
      const prefix = parseMask(r.mask);
      const via = parseIPv4(r.via);
      if (dest === null || prefix === null || via === null) {
        out.push({ code: "route-invalid", severity: "error", device: d.id, text: ISS.routeInvalid(d.name, `${r.dest} ${r.mask} via ${r.via}`) });
        continue;
      }
      const ok = d.ifaces.some((_, i) => {
        const a = ifaceAddr(d, i);
        return a !== null && inSubnet(via, a.ip, a.prefix);
      });
      if (!ok) out.push({ code: "route-unusable", severity: "warn", device: d.id, text: ISS.routeBad(d.name, `${formatIPv4(dest)}/${prefix}`) });
    }
    // Překrývající se sítě na jednom směrovači.
    const addrs = d.ifaces.map((_, i) => ({ i, a: ifaceAddr(d, i) })).filter((x) => x.a !== null) as { i: number; a: IfaceAddr }[];
    for (let x = 0; x < addrs.length; x++) {
      for (let y = x + 1; y < addrs.length; y++) {
        const p = Math.min(addrs[x].a.prefix, addrs[y].a.prefix);
        if (networkOf(addrs[x].a.ip, p) === networkOf(addrs[y].a.ip, p)) {
          out.push({ code: "overlap", severity: "warn", device: d.id, text: ISS.overlap(d.name, d.ifaces[addrs[x].i].name, d.ifaces[addrs[y].i].name) });
        }
      }
    }
  }
  for (const d of t.devices) {
    if (!t.cables.some((c) => c.a.dev === d.id || c.b.dev === d.id)) out.push({ code: "no-cable", severity: "info", device: d.id, text: ISS.noCable(d.name) });
  }
  return out;
}

/** Zařízení, které vlastní adresu (první nalezené). */
export function findOwner(t: Topology, ip: number): Device | null {
  return t.devices.find((d) => ownerIface(d, ip) >= 0) ?? null;
}

export { addressKind, prefixFromMask };
