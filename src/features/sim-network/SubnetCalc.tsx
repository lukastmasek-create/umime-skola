"use client";
import { useId, useMemo, useState } from "react";
import { card, field } from "../sim-shared/ui";
import { formatIPv4, formatMask, parseCidr, prefixForHosts, splitSubnets, subnetInfo } from "./ip";
import { NT } from "./text";

export function SubnetCalc() {
  const [text, setText] = useState("192.168.1.130/25");
  const [splitTo, setSplitTo] = useState("27");
  const [hosts, setHosts] = useState("50");
  const id = useId();
  const cidr = useMemo(() => parseCidr(text), [text]);
  const info = cidr ? subnetInfo(cidr.ip, cidr.prefix) : null;
  const target = Number(splitTo);
  const subs = cidr && Number.isInteger(target) ? splitSubnets(cidr.ip, cidr.prefix, target, 16) : [];
  const need = Number(hosts);
  const rows: [string, string][] = info
    ? [
        [NT.rNetwork, `${formatIPv4(info.network)}/${info.prefix}`],
        [NT.rMask, `${formatMask(info.prefix)} (/${info.prefix})`],
        [NT.rWildcard, formatIPv4(info.wildcard)],
        [NT.rBroadcast, info.prefix >= 31 ? "–" : formatIPv4(info.broadcast)],
        [NT.rFirst, info.firstHost === null ? "–" : formatIPv4(info.firstHost)],
        [NT.rLast, info.lastHost === null ? "–" : formatIPv4(info.lastHost)],
        [NT.rHosts, String(info.hosts)],
        [NT.rKind, NT.kinds2[info.kind] ?? info.kind],
      ]
    : [];
  return (
    <section className={card} aria-labelledby={`${id}-h`}>
      <h2 id={`${id}-h`} className="text-lg font-bold">
        {NT.calc}
      </h2>
      <p className="mt-1 text-sm text-[var(--muted)]">{NT.calcHelp}</p>
      <div className="mt-3 flex flex-wrap items-end gap-3">
        <label className="flex flex-col gap-1 text-sm font-bold">
          {NT.calcInput}
          <input className={field} value={text} onChange={(e) => setText(e.target.value)} inputMode="text" aria-invalid={!cidr} aria-describedby={`${id}-err`} />
        </label>
        <label className="flex flex-col gap-1 text-sm font-bold">
          {NT.calcSplit}
          <input className={`${field} w-20`} value={splitTo} onChange={(e) => setSplitTo(e.target.value)} inputMode="numeric" />
        </label>
        <label className="flex flex-col gap-1 text-sm font-bold">
          {NT.calcHosts}
          <input className={`${field} w-24`} value={hosts} onChange={(e) => setHosts(e.target.value)} inputMode="numeric" />
        </label>
      </div>
      <p id={`${id}-err`} className="mt-2 text-sm font-bold text-[var(--danger)]" role="status">
        {cidr ? "" : NT.calcInvalid}
      </p>
      {info && (
        <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
          {rows.map(([k, v]) => (
            <div key={k} className="contents">
              <dt className="font-bold">{k}</dt>
              <dd className="tabular-nums">{v}</dd>
            </div>
          ))}
        </dl>
      )}
      {Number.isInteger(need) && need > 0 && need < 2 ** 31 && (
        <p className="mt-2 text-sm">{NT.rNeedPrefix(need, prefixForHosts(need))}</p>
      )}
      {subs.length > 0 && (
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b-2 border-[var(--edge)]">
                <th className="py-1 pr-3">{NT.rNetwork}</th>
                <th className="py-1 pr-3">{NT.rFirst}</th>
                <th className="py-1 pr-3">{NT.rLast}</th>
                <th className="py-1">{NT.rBroadcast}</th>
              </tr>
            </thead>
            <tbody className="tabular-nums">
              {subs.map((s) => (
                <tr key={s.network} className="border-b border-[var(--border-soft)]">
                  <td className="py-1 pr-3">
                    {formatIPv4(s.network)}/{s.prefix}
                  </td>
                  <td className="py-1 pr-3">{s.firstHost === null ? "–" : formatIPv4(s.firstHost)}</td>
                  <td className="py-1 pr-3">{s.lastHost === null ? "–" : formatIPv4(s.lastHost)}</td>
                  <td className="py-1">{s.prefix >= 31 ? "–" : formatIPv4(s.broadcast)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
