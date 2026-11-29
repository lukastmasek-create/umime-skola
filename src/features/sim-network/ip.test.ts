import { test } from "node:test";
import assert from "node:assert/strict";
import {
  addressKind,
  broadcastOf,
  formatIPv4,
  formatMask,
  inSubnet,
  isHostAddress,
  maskFromPrefix,
  networkOf,
  parseCidr,
  parseIPv4,
  parseMask,
  prefixForHosts,
  prefixFromMask,
  splitSubnets,
  subnetInfo,
} from "./ip";

test("parseIPv4 přijímá jen platné čtveřice", () => {
  assert.equal(parseIPv4("192.168.1.10"), 3232235786);
  assert.equal(formatIPv4(3232235786), "192.168.1.10");
  assert.equal(parseIPv4("0.0.0.0"), 0);
  assert.equal(parseIPv4("255.255.255.255"), 0xffffffff);
  for (const bad of ["256.1.1.1", "1.2.3", "1.2.3.4.5", "a.b.c.d", "01.2.3.4", "", "1.2.3.-4", " 1.2.3.4x"]) {
    assert.equal(parseIPv4(bad), null, bad);
  }
});

test("masky: prefix <-> maska, nesouvislé se odmítnou", () => {
  assert.equal(formatMask(24), "255.255.255.0");
  assert.equal(formatMask(0), "0.0.0.0");
  assert.equal(formatMask(32), "255.255.255.255");
  assert.equal(formatMask(19), "255.255.224.0");
  assert.equal(prefixFromMask(parseIPv4("255.255.252.0") as number), 22);
  assert.equal(prefixFromMask(parseIPv4("255.0.255.0") as number), null);
  assert.equal(prefixFromMask(parseIPv4("0.255.255.255") as number), null);
  assert.equal(parseMask("/26"), 26);
  assert.equal(parseMask("26"), 26);
  assert.equal(parseMask("255.255.255.192"), 26);
  assert.equal(parseMask("255.255.0.255"), null);
  assert.equal(parseMask("33"), null);
  assert.ok(Number.isNaN(maskFromPrefix(33)));
});

test("CIDR: parsování", () => {
  assert.deepEqual(parseCidr("10.1.2.3/8"), { ip: parseIPv4("10.1.2.3"), prefix: 8 });
  assert.equal(parseCidr("10.1.2.3"), null);
  assert.equal(parseCidr("10.1.2.3/33"), null);
  assert.equal(parseCidr("10.1.2/24"), null);
});

test("podsíť 192.168.1.130/25: síť, broadcast, rozsah, počet", () => {
  const info = subnetInfo(parseIPv4("192.168.1.130") as number, 25);
  assert.equal(formatIPv4(info.network), "192.168.1.128");
  assert.equal(formatIPv4(info.broadcast), "192.168.1.255");
  assert.equal(formatIPv4(info.firstHost as number), "192.168.1.129");
  assert.equal(formatIPv4(info.lastHost as number), "192.168.1.254");
  assert.equal(info.hosts, 126);
  assert.equal(formatIPv4(info.wildcard), "0.0.0.127");
  assert.equal(info.kind, "private");
});

test("/30, /31, /32 a /24 mají správný počet adres", () => {
  assert.equal(subnetInfo(parseIPv4("10.0.0.1") as number, 30).hosts, 2);
  assert.equal(subnetInfo(parseIPv4("10.0.0.1") as number, 24).hosts, 254);
  const p2p = subnetInfo(parseIPv4("10.0.0.0") as number, 31);
  assert.equal(p2p.hosts, 2);
  assert.equal(formatIPv4(p2p.firstHost as number), "10.0.0.0");
  const single = subnetInfo(parseIPv4("10.0.0.7") as number, 32);
  assert.equal(single.hosts, 1);
  assert.equal(subnetInfo(0, 0).total, 2 ** 32);
  assert.equal(formatIPv4(broadcastOf(parseIPv4("172.16.5.5") as number, 12)), "172.31.255.255");
  assert.equal(formatIPv4(networkOf(parseIPv4("172.31.5.5") as number, 12)), "172.16.0.0");
});

test("sdílení podsítě a hostitelské adresy", () => {
  const a = parseIPv4("192.168.1.10") as number;
  const b = parseIPv4("192.168.1.200") as number;
  assert.equal(inSubnet(a, b, 24), true);
  assert.equal(inSubnet(a, b, 25), false);
  assert.equal(isHostAddress(parseIPv4("192.168.1.255") as number, 24), false);
  assert.equal(isHostAddress(parseIPv4("192.168.1.0") as number, 24), false);
  assert.equal(isHostAddress(a, 24), true);
});

test("druhy adres", () => {
  const k = (s: string) => addressKind(parseIPv4(s) as number);
  assert.equal(k("10.0.0.1"), "private");
  assert.equal(k("172.16.0.1"), "private");
  assert.equal(k("172.32.0.1"), "public");
  assert.equal(k("192.168.0.1"), "private");
  assert.equal(k("127.0.0.1"), "loopback");
  assert.equal(k("169.254.1.1"), "link-local");
  assert.equal(k("224.0.0.1"), "multicast");
  assert.equal(k("8.8.8.8"), "public");
});

test("dělení sítě a velikost podle počtu zařízení", () => {
  const subs = splitSubnets(parseIPv4("192.168.10.0") as number, 24, 26);
  assert.deepEqual(subs.map((s) => formatIPv4(s.network)), ["192.168.10.0", "192.168.10.64", "192.168.10.128", "192.168.10.192"]);
  assert.equal(splitSubnets(parseIPv4("10.0.0.0") as number, 24, 16).length, 0);
  assert.equal(splitSubnets(parseIPv4("10.0.0.0") as number, 8, 24, 5).length, 5);
  assert.equal(prefixForHosts(2), 30);
  assert.equal(prefixForHosts(3), 29);
  assert.equal(prefixForHosts(50), 26);
  assert.equal(prefixForHosts(254), 24);
  assert.equal(prefixForHosts(255), 23);
});
