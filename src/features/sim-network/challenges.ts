import { findIssues, newState, ping, runDhcp, traceroute, type PingResult } from "./engine";
import { parseMask } from "./ip";
import type { Topology } from "./model";
import { NCHK } from "./text";
import { routedLink, twoLans } from "./scenarios";

export interface CheckItem {
  ok: boolean;
  text: string;
}
export interface CheckResult {
  ok: boolean;
  items: CheckItem[];
}
export interface NetChallenge {
  id: string;
  start: () => Topology;
  check: (t: Topology) => CheckResult;
}

const done = (items: CheckItem[]): CheckResult => ({ ok: items.length > 0 && items.every((i) => i.ok), items });
const byName = (t: Topology, name: string) => t.devices.find((d) => d.name.toLowerCase() === name.toLowerCase());
const reason = (p: PingResult) => NCHK.reasons[p.reason] ?? p.reason;

function pingItem(t: Topology, from: string, to: string, label?: string): { item: CheckItem; result: PingResult | null } {
  const src = byName(t, from);
  if (!src) return { item: { ok: false, text: NCHK.missing(from) }, result: null };
  const r = ping(t, newState(), src.id, to);
  return { item: { ok: r.ok, text: r.ok ? NCHK.pingOk(from, label ?? to) : NCHK.pingFail(from, label ?? to, reason(r)) }, result: r };
}

export const NET_CHALLENGES: NetChallenge[] = [
  {
    id: "mask",
    start: () => twoLans({ pc1: { mask: "255.255.0.0" } }),
    check: (t) => {
      const items: CheckItem[] = [];
      const pc1 = byName(t, "PC1");
      if (!pc1) return done([{ ok: false, text: NCHK.missing("PC1") }]);
      const p = parseMask(pc1.ifaces[0].mask);
      items.push({ ok: p === 24, text: p === 24 ? NCHK.maskOk : NCHK.maskBad(pc1.ifaces[0].mask) });
      items.push(pingItem(t, "PC1", "192.168.2.10").item);
      return done(items);
    },
  },
  {
    id: "gateway",
    start: () => twoLans({ pc1: { gw: "192.168.1.254" } }),
    check: (t) => {
      const pc1 = byName(t, "PC1");
      const r1 = byName(t, "R1");
      if (!pc1 || !r1) return done([{ ok: false, text: NCHK.missing(pc1 ? "R1" : "PC1") }]);
      const gwOk = r1.ifaces.some((f) => f.ip === pc1.gateway);
      return done([
        { ok: gwOk, text: gwOk ? NCHK.gwOk(pc1.gateway) : NCHK.gwBad(pc1.gateway || "–") },
        pingItem(t, "PC1", "192.168.2.10").item,
      ]);
    },
  },
  {
    id: "route",
    start: () => routedLink(false),
    check: (t) => {
      const p = pingItem(t, "PC1", "192.168.2.10");
      const items = [p.item];
      const src = byName(t, "PC1");
      if (src) {
        const tr = traceroute(t, newState(), src.id, "192.168.2.10");
        const names = tr.hops.filter((h) => h.deviceId).map((h) => h.name);
        const good = tr.ok && names.join(",") === "R1,R2,SRV";
        items.push({ ok: good, text: good ? NCHK.traceOk : NCHK.traceBad(names.join(" → ")) });
      }
      return done(items);
    },
  },
  {
    id: "duplicate",
    start: () => twoLans({ pc2: { ip: "192.168.1.10" } }),
    check: (t) => {
      const dups = findIssues(t).filter((i) => i.code === "dup-ip");
      const items: CheckItem[] = [{ ok: dups.length === 0, text: dups.length === 0 ? NCHK.noDup : NCHK.stillDup }];
      const pc2 = byName(t, "PC2");
      if (pc2) items.push(pingItem(t, "PC1", pc2.ifaces[0].ip, "PC2").item);
      else items.push({ ok: false, text: NCHK.missing("PC2") });
      return done(items);
    },
  },
  {
    id: "dns",
    start: () =>
      twoLans({
        srv: {
          dnsEnabled: true,
          dnsRecords: [{ name: "mail.skola.cz", type: "A", value: "192.168.2.10" }],
        },
      }),
    check: (t) => {
      const p = pingItem(t, "PC1", "www.skola.cz");
      const items = [p.item];
      if (p.result?.targetIp) {
        const good = p.result.targetIp === "192.168.2.10";
        items.push({ ok: good, text: good ? NCHK.dnsTarget(p.result.targetIp) : NCHK.dnsTargetBad(p.result.targetIp) });
      }
      return done(items);
    },
  },
  {
    id: "dhcp",
    start: () =>
      twoLans({
        pc3: true,
        r1: {
          ifs: { 0: { ip: "192.168.1.1" }, 1: { ip: "192.168.2.1" } },
          dhcp: { enabled: false, iface: 0, start: "192.168.1.100", end: "192.168.1.150", mask: "255.255.255.0", gateway: "192.168.1.1", dns: "192.168.2.10" },
        },
      }),
    check: (t) => {
      const pc3 = byName(t, "PC3");
      if (!pc3) return done([{ ok: false, text: NCHK.missing("PC3") }]);
      const d = runDhcp(t, pc3.id, 0);
      if (!d.ok) return done([{ ok: false, text: NCHK.dhcpFail }]);
      return done([{ ok: true, text: NCHK.dhcpOk(d.ip ?? "") }, pingItem(d.topo, "PC3", "192.168.2.10").item]);
    },
  },
];

