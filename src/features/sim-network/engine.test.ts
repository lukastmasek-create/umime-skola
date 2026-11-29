import { test } from "node:test";
import assert from "node:assert/strict";
import { findIssues, l2Reach, lookupRoute, newState, ping, resolveName, routingTable, runDhcp, traceroute } from "./engine";
import { parseIPv4 } from "./ip";
import { NET_CHALLENGES } from "./challenges";
import { routedLink, twoLans } from "./scenarios";
import { addCable, addDevice, autoCable, emptyTopology, sanitizeTopology, updateDevice } from "./model";

const id = (t: ReturnType<typeof twoLans>, name: string) => t.devices.find((d) => d.name === name)!.id;
const ip = (s: string) => parseIPv4(s) as number;

test("ping v jedné síti a přes směrovač funguje", () => {
  const t = twoLans();
  const st = newState();
  assert.equal(ping(t, st, id(t, "PC1"), "192.168.1.11").ok, true);
  const r = ping(t, st, id(t, "PC1"), "192.168.2.10");
  assert.equal(r.ok, true);
  assert.equal(r.hops, 2);
  // ARP cache se naplnila
  assert.ok(st.arp[id(t, "PC1")]["192.168.1.1"]);
});

test("broadcastová doména prochází přepínači, ne směrovačem", () => {
  const t = twoLans();
  const names = l2Reach(t, id(t, "PC1"), 0).map((r) => r.dev.name).sort();
  assert.deepEqual(names, ["PC2", "R1"]);
});

test("směrovací tabulka: nejdelší prefix vyhrává a výchozí trasa je poslední", () => {
  const t = twoLans();
  const r1 = t.devices.find((d) => d.name === "R1")!;
  r1.routes = [
    { dest: "10.0.0.0", mask: "255.0.0.0", via: "192.168.2.50" },
    { dest: "10.1.0.0", mask: "255.255.0.0", via: "192.168.1.50" },
  ];
  r1.gateway = "192.168.2.99";
  const table = routingTable(r1);
  assert.equal(lookupRoute(table, ip("10.1.2.3"))?.prefix, 16);
  assert.equal(lookupRoute(table, ip("10.1.2.3"))?.via, ip("192.168.1.50"));
  assert.equal(lookupRoute(table, ip("10.9.9.9"))?.prefix, 8);
  assert.equal(lookupRoute(table, ip("8.8.8.8"))?.kind, "G");
  assert.equal(lookupRoute(table, ip("192.168.1.77"))?.kind, "C");
  // brána mimo připojené sítě není použitelná
  r1.gateway = "172.16.0.1";
  assert.equal(lookupRoute(routingTable(r1), ip("8.8.8.8")), null);
});

test("špatná maska na PC1: ARP selže, oprava pomůže", () => {
  const t = NET_CHALLENGES.find((c) => c.id === "mask")!.start();
  const r = ping(t, newState(), id(t, "PC1"), "192.168.2.10");
  assert.equal(r.ok, false);
  assert.equal(r.reason, "arp");
  const fixed = updateDevice(t, id(t, "PC1"), (d) => ({ ...d, ifaces: d.ifaces.map((f) => ({ ...f, mask: "/24" })) }));
  assert.equal(ping(fixed, newState(), id(t, "PC1"), "192.168.2.10").ok, true);
});

test("špatná brána: ARP na bránu selže", () => {
  const t = NET_CHALLENGES.find((c) => c.id === "gateway")!.start();
  const r = ping(t, newState(), id(t, "PC1"), "192.168.2.10");
  assert.equal(r.reason, "arp");
  assert.equal(ping(t, newState(), id(t, "PC1"), "192.168.1.11").ok, true);
});

test("chybějící trasa: žádost projde, odpověď ne, nebo naopak; traceroute ukáže hranici", () => {
  const broken = routedLink(false);
  const r = ping(broken, newState(), id(broken, "PC1"), "192.168.2.10");
  assert.equal(r.ok, false);
  assert.equal(r.reason, "noroute");
  const tr = traceroute(broken, newState(), id(broken, "PC1"), "192.168.2.10");
  assert.equal(tr.ok, false);
  assert.equal(tr.hops[0].name, "R1");
  const fixed = routedLink(true);
  const ok = traceroute(fixed, newState(), id(fixed, "PC1"), "192.168.2.10");
  assert.equal(ok.ok, true);
  assert.deepEqual(ok.hops.map((h) => h.name), ["R1", "R2", "SRV"]);
  assert.deepEqual(ok.hops.map((h) => h.ip), ["192.168.1.1", "10.0.0.2", "192.168.2.10"]);
});

test("chybějící trasa zpět: žádost dojde, odpověď se nevrátí", () => {
  const t = routedLink(true);
  const r2 = t.devices.find((d) => d.name === "R2")!;
  r2.routes = [];
  const r = ping(t, newState(), id(t, "PC1"), "192.168.2.10");
  assert.equal(r.ok, false);
  assert.equal(r.reason, "noreply");
});

test("TTL: ping s TTL 1 skončí na prvním směrovači", () => {
  const t = routedLink(true);
  const r = ping(t, newState(), id(t, "PC1"), "192.168.2.10", 1);
  assert.equal(r.ok, false);
  assert.equal(r.reason, "ttl");
});

test("duplicitní IP se najde a ARP to nahlásí", () => {
  const t = NET_CHALLENGES.find((c) => c.id === "duplicate")!.start();
  const issues = findIssues(t).filter((i) => i.code === "dup-ip");
  assert.equal(issues.length, 1);
  const r = ping(t, newState(), id(t, "R1"), "192.168.1.10");
  assert.equal(r.dup, true);
  assert.ok(r.events.some((e) => e.text.includes("Duplicitní")));
  const fixed = updateDevice(t, id(t, "PC2"), (d) => ({ ...d, ifaces: [{ ...d.ifaces[0], ip: "192.168.1.12" }] }));
  assert.equal(findIssues(fixed).filter((i) => i.code === "dup-ip").length, 0);
});

test("DNS: chybějící záznam, CNAME, nedostupný server", () => {
  const t = twoLans();
  const log: never[] = [];
  const pc1 = id(t, "PC1");
  const r = resolveName(t, newState(), pc1, "www.skola.cz", log);
  assert.equal(r.ok, true);
  assert.equal(r.ip, "192.168.2.10");
  const cname = resolveName(t, newState(), pc1, "MAIL.skola.cz.", log);
  assert.equal(cname.ip, "192.168.2.10");
  assert.deepEqual(cname.chain, ["mail.skola.cz", "www.skola.cz"]);
  assert.equal(resolveName(t, newState(), pc1, "neni.skola.cz", log).code, "nxdomain");
  const noDns = updateDevice(t, pc1, (d) => ({ ...d, dnsServer: "" }));
  assert.equal(resolveName(noDns, newState(), pc1, "www.skola.cz", log).code, "no-server");
  const wrong = updateDevice(t, pc1, (d) => ({ ...d, dnsServer: "192.168.2.77" }));
  assert.equal(resolveName(wrong, newState(), pc1, "www.skola.cz", log).code, "unreachable");
  const notServer = updateDevice(t, id(t, "SRV"), (d) => ({ ...d, dnsEnabled: false }));
  assert.equal(resolveName(notServer, newState(), pc1, "www.skola.cz", log).code, "refused");
  assert.equal(ping(t, newState(), pc1, "www.skola.cz").ok, true);
  assert.equal(ping(t, newState(), pc1, "nope.skola.cz").reason, "dns");
});

test("DHCP: vypnutý server nic nedá, zapnutý přidělí první volnou adresu a nastaví bránu a DNS", () => {
  const t = NET_CHALLENGES.find((c) => c.id === "dhcp")!.start();
  const pc3 = id(t, "PC3");
  const off = runDhcp(t, pc3, 0);
  assert.equal(off.ok, false);
  const r1 = id(t, "R1");
  const on = updateDevice(t, r1, (d) => ({ ...d, dhcp: { ...d.dhcp, enabled: true } }));
  const got = runDhcp(on, pc3, 0);
  assert.equal(got.ok, true);
  assert.equal(got.ip, "192.168.1.100");
  const client = got.topo.devices.find((d) => d.id === pc3)!;
  assert.equal(client.gateway, "192.168.1.1");
  assert.equal(client.dnsServer, "192.168.2.10");
  assert.equal(ping(got.topo, newState(), pc3, "www.skola.cz").ok, true);
  // druhé zjištění dá stejnou adresu (pronájem)
  assert.equal(runDhcp(got.topo, pc3, 0).ip, "192.168.1.100");
  // rozsah vyčerpán
  const tiny = updateDevice(on, r1, (d) => ({ ...d, dhcp: { ...d.dhcp, start: "192.168.1.100", end: "192.168.1.100", leases: { "02:de:ad:be:ef:00": "192.168.1.100" } } }));
  assert.equal(runDhcp(tiny, pc3, 0).ok, false);
  // vytvořený DHCP server s IP mimo rozsah
  const bad = updateDevice(on, r1, (d) => ({ ...d, dhcp: { ...d.dhcp, start: "10.0.0.5", end: "10.0.0.9" } }));
  assert.equal(runDhcp(bad, pc3, 0).ok, false);
});

test("všechny úkoly začínají nesplněné a opravy je splní", () => {
  for (const ch of NET_CHALLENGES) assert.equal(ch.check(ch.start()).ok, false, ch.id);
  const fix = (id: string, f: (t: ReturnType<typeof twoLans>) => ReturnType<typeof twoLans>) => {
    const ch = NET_CHALLENGES.find((c) => c.id === id)!;
    return ch.check(f(ch.start()));
  };
  assert.equal(
    fix("mask", (t) => updateDevice(t, "d1", (d) => ({ ...d, ifaces: [{ ...d.ifaces[0], mask: "255.255.255.0" }] }))).ok,
    true,
  );
  assert.equal(fix("gateway", (t) => updateDevice(t, "d1", (d) => ({ ...d, gateway: "192.168.1.1" }))).ok, true);
  assert.equal(
    fix("route", (t) => updateDevice(t, "d2", (d) => ({ ...d, routes: [{ dest: "192.168.2.0", mask: "/24", via: "10.0.0.2" }] }))).ok,
    true,
  );
  assert.equal(fix("duplicate", (t) => updateDevice(t, "d2", (d) => ({ ...d, ifaces: [{ ...d.ifaces[0], ip: "192.168.1.12" }] }))).ok, true);
  assert.equal(
    fix("dns", (t) => updateDevice(t, "d6", (d) => ({ ...d, dnsRecords: [...d.dnsRecords, { name: "www.skola.cz", type: "A", value: "192.168.2.10" }] }))).ok,
    true,
  );
  assert.equal(fix("dhcp", (t) => updateDevice(t, "d4", (d) => ({ ...d, dhcp: { ...d.dhcp, enabled: true } }))).ok, true);
});

test("kabely: duplicitní port, stejné zařízení a automatické propojení", () => {
  let t = emptyTopology();
  const a = addDevice(t, "pc", 100, 100);
  t = addDevice(a.topo, "pc", 300, 100).topo;
  const [p1, p2] = t.devices;
  assert.equal(addCable(t, { dev: p1.id, iface: 0 }, { dev: p1.id, iface: 0 }), null);
  const c = autoCable(t, p1.id, p2.id);
  assert.ok(c);
  assert.equal(autoCable(c, p1.id, p2.id), null);
  assert.equal(ping(c, newState(), p1.id, "1.2.3.4").ok, false);
  assert.equal(sanitizeTopology(null), null);
  assert.equal(sanitizeTopology({ devices: [{ id: "x", kind: "nope", x: 1, y: 1 }], cables: [] }), null);
  assert.ok(sanitizeTopology(JSON.parse(JSON.stringify(c))));
});

test("přímé spojení dvou PC s adresami ve stejné síti funguje", () => {
  let t = emptyTopology();
  t = addDevice(t, "pc", 100, 100).topo;
  t = addDevice(t, "pc", 300, 100).topo;
  t = updateDevice(t, "d1", (d) => ({ ...d, ifaces: [{ ...d.ifaces[0], ip: "10.0.0.1", mask: "/30" }] }));
  t = updateDevice(t, "d2", (d) => ({ ...d, ifaces: [{ ...d.ifaces[0], ip: "10.0.0.2", mask: "/30" }] }));
  t = autoCable(t, "d1", "d2") as typeof t;
  assert.equal(ping(t, newState(), "d1", "10.0.0.2").ok, true);
  assert.equal(ping(t, newState(), "d1", "10.0.0.3").reason, "arp");
});

test("neplatné cíle a kontrola nastavení", () => {
  const t = twoLans();
  assert.equal(ping(t, newState(), id(t, "PC1"), "300.1.1.1").reason, "badtarget");
  assert.equal(ping(t, newState(), id(t, "PC1"), "").reason, "badtarget");
  const broken = updateDevice(t, id(t, "PC1"), (d) => ({ ...d, gateway: "10.9.9.9", ifaces: [{ ...d.ifaces[0], ip: "192.168.1.0" }] }));
  const codes = findIssues(broken).map((i) => i.code);
  assert.ok(codes.includes("net-addr"));
  assert.ok(codes.includes("gw-outside"));
  assert.equal(findIssues(twoLans()).filter((i) => i.severity === "error").length, 0);
});
