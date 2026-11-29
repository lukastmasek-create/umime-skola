/** Datový model virtuální sítě. Čistá data, žádné vedlejší účinky. */
export type DeviceKind = "pc" | "switch" | "router" | "server";

export interface Iface {
  name: string;
  /** Text z formuláře; prázdný řetězec = nenastaveno. */
  ip: string;
  /** „255.255.255.0“ nebo „/24“. */
  mask: string;
  up: boolean;
  dhcp: boolean;
}

export interface StaticRoute {
  dest: string;
  mask: string;
  via: string;
}

export interface DnsRecord {
  name: string;
  type: "A" | "CNAME";
  value: string;
}

export interface DhcpConfig {
  enabled: boolean;
  /** Index rozhraní, na kterém server odpovídá. */
  iface: number;
  start: string;
  end: string;
  mask: string;
  gateway: string;
  dns: string;
  /** MAC -> IP */
  leases: Record<string, string>;
}

export interface Device {
  id: string;
  kind: DeviceKind;
  name: string;
  x: number;
  y: number;
  ifaces: Iface[];
  gateway: string;
  dnsServer: string;
  routes: StaticRoute[];
  dnsEnabled: boolean;
  dnsRecords: DnsRecord[];
  dhcp: DhcpConfig;
}

export interface CableEnd {
  dev: string;
  iface: number;
}

export interface Cable {
  id: string;
  a: CableEnd;
  b: CableEnd;
}

export interface Topology {
  devices: Device[];
  cables: Cable[];
}

export const GRID_W = 960;
export const GRID_H = 560;

const defaultDhcp = (): DhcpConfig => ({ enabled: false, iface: 0, start: "", end: "", mask: "255.255.255.0", gateway: "", dns: "", leases: {} });

export function ifaceNames(kind: DeviceKind): string[] {
  if (kind === "switch") return Array.from({ length: 8 }, (_, i) => `Fa0/${i + 1}`);
  if (kind === "router") return ["Gi0/0", "Gi0/1", "Gi0/2"];
  return ["eth0"];
}

export function newDevice(id: string, kind: DeviceKind, name: string, x: number, y: number): Device {
  return {
    id,
    kind,
    name,
    x,
    y,
    ifaces: ifaceNames(kind).map((n) => ({ name: n, ip: "", mask: "255.255.255.0", up: true, dhcp: false })),
    gateway: "",
    dnsServer: "",
    routes: [],
    dnsEnabled: false,
    dnsRecords: [],
    dhcp: defaultDhcp(),
  };
}

export const emptyTopology = (): Topology => ({ devices: [], cables: [] });

export function nextId(prefix: string, ids: string[]): string {
  let max = 0;
  for (const id of ids) {
    if (id.startsWith(prefix)) {
      const n = Number(id.slice(prefix.length));
      if (Number.isInteger(n) && n > max) max = n;
    }
  }
  return `${prefix}${max + 1}`;
}

const DEFAULT_NAMES: Record<DeviceKind, string> = { pc: "PC", switch: "SW", router: "R", server: "SRV" };

export function addDevice(t: Topology, kind: DeviceKind, x: number, y: number): { topo: Topology; id: string } {
  const id = nextId("d", t.devices.map((d) => d.id));
  const same = t.devices.filter((d) => d.kind === kind).length;
  const dev = newDevice(id, kind, `${DEFAULT_NAMES[kind]}${same + 1}`, clamp(x, 40, GRID_W - 40), clamp(y, 40, GRID_H - 40));
  return { topo: { ...t, devices: [...t.devices, dev] }, id };
}

export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export function updateDevice(t: Topology, id: string, patch: (d: Device) => Device): Topology {
  return { ...t, devices: t.devices.map((d) => (d.id === id ? patch(d) : d)) };
}

export function moveDevice(t: Topology, id: string, x: number, y: number): Topology {
  return updateDevice(t, id, (d) => ({ ...d, x: clamp(Math.round(x), 40, GRID_W - 40), y: clamp(Math.round(y), 40, GRID_H - 40) }));
}

export function removeDevice(t: Topology, id: string): Topology {
  return { devices: t.devices.filter((d) => d.id !== id), cables: t.cables.filter((c) => c.a.dev !== id && c.b.dev !== id) };
}

export function portUsed(t: Topology, dev: string, iface: number): boolean {
  return t.cables.some((c) => (c.a.dev === dev && c.a.iface === iface) || (c.b.dev === dev && c.b.iface === iface));
}

export function firstFreePort(t: Topology, dev: Device): number {
  return dev.ifaces.findIndex((_, i) => !portUsed(t, dev.id, i));
}

/** Přidá kabel mezi dvěma porty; null při neplatném nebo duplicitním spojení. */
export function addCable(t: Topology, a: CableEnd, b: CableEnd): Topology | null {
  const da = t.devices.find((d) => d.id === a.dev);
  const db = t.devices.find((d) => d.id === b.dev);
  if (!da || !db) return null;
  if (a.dev === b.dev) return null;
  if (a.iface < 0 || a.iface >= da.ifaces.length || b.iface < 0 || b.iface >= db.ifaces.length) return null;
  if (portUsed(t, a.dev, a.iface) || portUsed(t, b.dev, b.iface)) return null;
  const id = nextId("c", t.cables.map((c) => c.id));
  return { ...t, cables: [...t.cables, { id, a: { ...a }, b: { ...b } }] };
}

/** Spojí dvě zařízení na prvních volných portech. */
export function autoCable(t: Topology, devA: string, devB: string): Topology | null {
  const da = t.devices.find((d) => d.id === devA);
  const db = t.devices.find((d) => d.id === devB);
  if (!da || !db) return null;
  const ia = firstFreePort(t, da);
  const ib = firstFreePort(t, db);
  if (ia < 0 || ib < 0) return null;
  return addCable(t, { dev: devA, iface: ia }, { dev: devB, iface: ib });
}

export function removeCable(t: Topology, id: string): Topology {
  return { ...t, cables: t.cables.filter((c) => c.id !== id) };
}

export function macOf(dev: Device, iface: number): string {
  const n = Number(dev.id.replace(/\D/g, "")) || 0;
  const hex = (v: number) => v.toString(16).padStart(2, "0");
  return `02:00:00:${hex(n >> 8 & 255)}:${hex(n & 255)}:${hex(iface)}`;
}

export function findDevice(t: Topology, id: string): Device | undefined {
  return t.devices.find((d) => d.id === id);
}

/** Kontrola dat z úložiště. */
export function sanitizeTopology(raw: unknown): Topology | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as { devices?: unknown; cables?: unknown };
  if (!Array.isArray(r.devices) || !Array.isArray(r.cables)) return null;
  if (r.devices.length > 60 || r.cables.length > 200) return null;
  const kinds: DeviceKind[] = ["pc", "switch", "router", "server"];
  const str = (v: unknown, max = 80) => (typeof v === "string" ? v.slice(0, max) : "");
  const devices: Device[] = [];
  const ids = new Set<string>();
  for (const item of r.devices) {
    if (!item || typeof item !== "object") return null;
    const d = item as Record<string, unknown>;
    if (typeof d.id !== "string" || ids.has(d.id) || !kinds.includes(d.kind as DeviceKind)) return null;
    if (typeof d.x !== "number" || typeof d.y !== "number" || !Number.isFinite(d.x) || !Number.isFinite(d.y)) return null;
    ids.add(d.id);
    const kind = d.kind as DeviceKind;
    const base = newDevice(d.id, kind, str(d.name, 24) || d.id, clamp(d.x, 40, GRID_W - 40), clamp(d.y, 40, GRID_H - 40));
    const ifs = Array.isArray(d.ifaces) ? d.ifaces : [];
    base.ifaces = base.ifaces.map((def, i) => {
      const f = (ifs[i] ?? {}) as Record<string, unknown>;
      return { name: def.name, ip: str(f.ip, 20), mask: str(f.mask, 20) || def.mask, up: f.up !== false, dhcp: f.dhcp === true };
    });
    base.gateway = str(d.gateway, 20);
    base.dnsServer = str(d.dnsServer, 20);
    base.dnsEnabled = d.dnsEnabled === true;
    base.routes = (Array.isArray(d.routes) ? d.routes : []).slice(0, 30).map((x) => {
      const q = (x ?? {}) as Record<string, unknown>;
      return { dest: str(q.dest, 20), mask: str(q.mask, 20), via: str(q.via, 20) };
    });
    base.dnsRecords = (Array.isArray(d.dnsRecords) ? d.dnsRecords : []).slice(0, 60).map((x) => {
      const q = (x ?? {}) as Record<string, unknown>;
      return { name: str(q.name, 60), type: q.type === "CNAME" ? "CNAME" : "A", value: str(q.value, 60) } as DnsRecord;
    });
    const dh = (d.dhcp ?? {}) as Record<string, unknown>;
    const leases: Record<string, string> = {};
    if (dh.leases && typeof dh.leases === "object") {
      for (const [k, v] of Object.entries(dh.leases as Record<string, unknown>).slice(0, 100)) if (typeof v === "string") leases[k.slice(0, 20)] = v.slice(0, 20);
    }
    base.dhcp = {
      enabled: dh.enabled === true,
      iface: typeof dh.iface === "number" && dh.iface >= 0 && dh.iface < base.ifaces.length ? Math.floor(dh.iface) : 0,
      start: str(dh.start, 20),
      end: str(dh.end, 20),
      mask: str(dh.mask, 20) || "255.255.255.0",
      gateway: str(dh.gateway, 20),
      dns: str(dh.dns, 20),
      leases,
    };
    devices.push(base);
  }
  const topo: Topology = { devices, cables: [] };
  for (const item of r.cables) {
    if (!item || typeof item !== "object") return null;
    const c = item as { a?: CableEnd; b?: CableEnd };
    if (!c.a || !c.b || typeof c.a.dev !== "string" || typeof c.b.dev !== "string") continue;
    const next = addCable(topo, { dev: c.a.dev, iface: Number(c.a.iface) }, { dev: c.b.dev, iface: Number(c.b.iface) });
    if (next) topo.cables = next.cables;
  }
  return topo;
}
