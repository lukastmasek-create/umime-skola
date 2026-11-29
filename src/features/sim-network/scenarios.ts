import { emptyTopology, newDevice, type Device, type DeviceKind, type DnsRecord, type StaticRoute, type Topology } from "./model";

interface Cfg {
  ip?: string;
  mask?: string;
  gw?: string;
  dns?: string;
  dhcpClient?: boolean;
  /** Pro směrovače: rozhraní podle indexu. */
  ifs?: Record<number, { ip: string; mask?: string }>;
  routes?: StaticRoute[];
  dnsRecords?: DnsRecord[];
  dnsEnabled?: boolean;
  dhcp?: Partial<Device["dhcp"]>;
}

export function mk(kind: DeviceKind, id: string, name: string, x: number, y: number, cfg: Cfg = {}): Device {
  const d = newDevice(id, kind, name, x, y);
  if (cfg.ip !== undefined) d.ifaces[0].ip = cfg.ip;
  if (cfg.mask !== undefined) d.ifaces[0].mask = cfg.mask;
  if (cfg.dhcpClient) d.ifaces[0].dhcp = true;
  for (const [i, f] of Object.entries(cfg.ifs ?? {})) {
    d.ifaces[Number(i)].ip = f.ip;
    d.ifaces[Number(i)].mask = f.mask ?? "255.255.255.0";
  }
  d.gateway = cfg.gw ?? "";
  d.dnsServer = cfg.dns ?? "";
  d.routes = cfg.routes ?? [];
  d.dnsRecords = cfg.dnsRecords ?? [];
  d.dnsEnabled = cfg.dnsEnabled ?? false;
  if (cfg.dhcp) d.dhcp = { ...d.dhcp, ...cfg.dhcp };
  return d;
}

/** [zařízení, port, zařízení, port] */
export type CableSpec = [string, number, string, number];

export function topo(devices: Device[], cables: CableSpec[]): Topology {
  return {
    devices,
    cables: cables.map(([a, ai, b, bi], i) => ({ id: `c${i + 1}`, a: { dev: a, iface: ai }, b: { dev: b, iface: bi } })),
  };
}

const R = "255.255.255.0";

/** Dvě sítě 192.168.1.0/24 a 192.168.2.0/24 spojené směrovačem R1. */
export function twoLans(overrides: { pc1?: Cfg; pc2?: Cfg; srv?: Cfg; r1?: Cfg; pc3?: boolean } = {}): Topology {
  const devices = [
    mk("pc", "d1", "PC1", 90, 110, { ip: "192.168.1.10", mask: R, gw: "192.168.1.1", dns: "192.168.2.10", ...overrides.pc1 }),
    mk("pc", "d2", "PC2", 90, 300, { ip: "192.168.1.11", mask: R, gw: "192.168.1.1", dns: "192.168.2.10", ...overrides.pc2 }),
    mk("switch", "d3", "SW1", 270, 200),
    mk("router", "d4", "R1", 470, 200, {
      ifs: { 0: { ip: "192.168.1.1" }, 1: { ip: "192.168.2.1" } },
      ...overrides.r1,
    }),
    mk("switch", "d5", "SW2", 650, 200),
    mk("server", "d6", "SRV", 830, 200, {
      ip: "192.168.2.10",
      mask: R,
      gw: "192.168.2.1",
      dnsEnabled: true,
      dnsRecords: [
        { name: "www.skola.cz", type: "A", value: "192.168.2.10" },
        { name: "mail.skola.cz", type: "CNAME", value: "www.skola.cz" },
      ],
      ...overrides.srv,
    }),
  ];
  const cables: CableSpec[] = [
    ["d1", 0, "d3", 0],
    ["d2", 0, "d3", 1],
    ["d4", 0, "d3", 2],
    ["d4", 1, "d5", 0],
    ["d6", 0, "d5", 1],
  ];
  if (overrides.pc3) {
    devices.push(mk("pc", "d7", "PC3", 90, 450, { dhcpClient: true, mask: R }));
    cables.push(["d7", 0, "d3", 3]);
  }
  return topo(devices, cables);
}

/** Dva směrovače propojené sítí 10.0.0.0/30. */
export function routedLink(withRouteOnR1: boolean): Topology {
  const r1routes: StaticRoute[] = withRouteOnR1 ? [{ dest: "192.168.2.0", mask: R, via: "10.0.0.2" }] : [];
  return topo(
    [
      mk("pc", "d1", "PC1", 90, 200, { ip: "192.168.1.10", mask: R, gw: "192.168.1.1" }),
      mk("router", "d2", "R1", 330, 200, { ifs: { 0: { ip: "192.168.1.1" }, 1: { ip: "10.0.0.1", mask: "255.255.255.252" } }, routes: r1routes }),
      mk("router", "d3", "R2", 580, 200, {
        ifs: { 0: { ip: "10.0.0.2", mask: "255.255.255.252" }, 1: { ip: "192.168.2.1" } },
        routes: [{ dest: "192.168.1.0", mask: R, via: "10.0.0.1" }],
      }),
      mk("server", "d4", "SRV", 820, 200, { ip: "192.168.2.10", mask: R, gw: "192.168.2.1" }),
    ],
    [
      ["d1", 0, "d2", 0],
      ["d2", 1, "d3", 0],
      ["d3", 1, "d4", 0],
    ],
  );
}

export interface Example {
  id: string;
  title: string;
  build: () => Topology;
}

export const EXAMPLES: Example[] = [
  { id: "two-lans", title: "Dvě sítě a směrovač (funguje)", build: () => twoLans() },
  { id: "routed", title: "Dva směrovače se statickými trasami (funguje)", build: () => routedLink(true) },
  { id: "empty-lan", title: "Prázdná jedna síť", build: () => emptyTopology() },
];
