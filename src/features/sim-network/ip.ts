/** Matematika IPv4: čistě číselná, bez sítě. Adresy jsou 32bitová čísla bez znaménka. */

export function parseIPv4(text: string): number | null {
  const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(text.trim());
  if (!m) return null;
  let n = 0;
  for (let i = 1; i <= 4; i++) {
    const part = m[i];
    if (part.length > 1 && part.startsWith("0")) return null; // 010 je nejednoznačné
    const v = Number(part);
    if (v > 255) return null;
    n = n * 256 + v;
  }
  return n >>> 0;
}

export function formatIPv4(n: number): string {
  return [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join(".");
}

export function maskFromPrefix(prefix: number): number {
  if (!Number.isInteger(prefix) || prefix < 0 || prefix > 32) return NaN;
  return prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
}

/** Počet jedniček, když je maska souvislá; jinak null (např. 255.0.255.0). */
export function prefixFromMask(mask: number): number | null {
  const m = mask >>> 0;
  let prefix = 0;
  let seenZero = false;
  for (let bit = 31; bit >= 0; bit--) {
    const one = ((m >>> bit) & 1) === 1;
    if (one) {
      if (seenZero) return null;
      prefix++;
    } else seenZero = true;
  }
  return prefix;
}

/** Přijme „24“, „/24“ nebo „255.255.255.0“. Vrací délku prefixu nebo null. */
export function parseMask(text: string): number | null {
  const t = text.trim();
  const slash = /^\/?(\d{1,2})$/.exec(t);
  if (slash) {
    const p = Number(slash[1]);
    return p <= 32 ? p : null;
  }
  const n = parseIPv4(t);
  return n === null ? null : prefixFromMask(n);
}

export interface Cidr {
  ip: number;
  prefix: number;
}

export function parseCidr(text: string): Cidr | null {
  const m = /^\s*([\d.]+)\s*\/\s*(\d{1,2})\s*$/.exec(text);
  if (!m) return null;
  const ip = parseIPv4(m[1]);
  const prefix = Number(m[2]);
  if (ip === null || prefix > 32) return null;
  return { ip, prefix };
}

export function networkOf(ip: number, prefix: number): number {
  return (ip & maskFromPrefix(prefix)) >>> 0;
}

export function broadcastOf(ip: number, prefix: number): number {
  return (networkOf(ip, prefix) | (~maskFromPrefix(prefix) >>> 0)) >>> 0;
}

export function inSubnet(ip: number, network: number, prefix: number): boolean {
  return networkOf(ip, prefix) === networkOf(network, prefix);
}

export type AddressKind = "private" | "loopback" | "link-local" | "multicast" | "reserved" | "public";

export function addressKind(ip: number): AddressKind {
  const a = ip >>> 24;
  const b = (ip >>> 16) & 255;
  if (a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168)) return "private";
  if (a === 127) return "loopback";
  if (a === 169 && b === 254) return "link-local";
  if (a >= 224 && a <= 239) return "multicast";
  if (a >= 240 || a === 0) return "reserved";
  return "public";
}

export interface SubnetInfo {
  ip: number;
  prefix: number;
  mask: number;
  wildcard: number;
  network: number;
  broadcast: number;
  firstHost: number | null;
  lastHost: number | null;
  /** Počet použitelných adres pro zařízení. */
  hosts: number;
  total: number;
  kind: AddressKind;
}

export function subnetInfo(ip: number, prefix: number): SubnetInfo {
  const mask = maskFromPrefix(prefix);
  const network = networkOf(ip, prefix);
  const broadcast = broadcastOf(ip, prefix);
  const total = 2 ** (32 - prefix);
  let first: number | null;
  let last: number | null;
  let hosts: number;
  if (prefix === 32) {
    first = last = network;
    hosts = 1;
  } else if (prefix === 31) {
    // RFC 3021: spoj dvou zařízení bez broadcastu
    first = network;
    last = broadcast;
    hosts = 2;
  } else {
    first = (network + 1) >>> 0;
    last = (broadcast - 1) >>> 0;
    hosts = total - 2;
  }
  return { ip, prefix, mask, wildcard: (~mask) >>> 0, network, broadcast, firstHost: first, lastHost: last, hosts, total, kind: addressKind(ip) };
}

export function isHostAddress(ip: number, prefix: number): boolean {
  const info = subnetInfo(ip, prefix);
  if (prefix >= 31) return true;
  return ip !== info.network && ip !== info.broadcast;
}

/** Rozdělí síť na podsítě dané délky prefixu (nejvýš limit). */
export function splitSubnets(network: number, prefix: number, newPrefix: number, limit = 64): SubnetInfo[] {
  if (newPrefix < prefix || newPrefix > 32) return [];
  const count = 2 ** (newPrefix - prefix);
  const step = 2 ** (32 - newPrefix);
  const base = networkOf(network, prefix);
  const out: SubnetInfo[] = [];
  for (let i = 0; i < Math.min(count, limit); i++) out.push(subnetInfo((base + i * step) >>> 0, newPrefix));
  return out;
}

/** Nejmenší prefix, do kterého se vejde daný počet zařízení (bez sítě a broadcastu). */
export function prefixForHosts(hosts: number): number {
  if (hosts <= 1) return 32;
  for (let p = 30; p >= 0; p--) if (2 ** (32 - p) - 2 >= hosts) return p;
  return 0;
}

export function formatMask(prefix: number): string {
  return formatIPv4(maskFromPrefix(prefix));
}
