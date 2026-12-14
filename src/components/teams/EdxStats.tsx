export type Stat = { value: string; label: string };

/** Compact, wrapping pairs keep the full label next to its value. */
export function EdxStats({ stats, label }: { stats: Stat[]; label: string }) {
  return (
    <section className="card edx-stats" aria-label={label}>
      {stats.map((s) => (
        <div key={s.label}>
          <b>{s.value}</b>
          <span>{s.label}</span>
        </div>
      ))}
    </section>
  );
}
