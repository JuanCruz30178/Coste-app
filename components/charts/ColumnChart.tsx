import { formatCurrency } from "@/lib/format";

export function ColumnChart({ points }: { points: { key: string; label: string; revenue: number }[] }) {
  const max = Math.max(1, ...points.map((p) => p.revenue));
  const maxIndex = points.reduce((best, p, i) => (p.revenue > points[best].revenue ? i : best), 0);

  return (
    <div className="rounded-2xl border border-line bg-surface p-5">
      <div className="flex h-40 items-end gap-1.5 border-b border-line-soft">
        {points.map((p, i) => {
          const heightPct = Math.max(2, (p.revenue / max) * 100);
          return (
            <div key={p.key} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
              {i === maxIndex && p.revenue > 0 && (
                <span className="text-[11px] font-medium tabular-nums text-ink-2">{formatCurrency(p.revenue)}</span>
              )}
              <div
                className="w-full max-w-6 rounded-t bg-brand"
                style={{ height: `${heightPct}%` }}
                title={`${p.label}: ${formatCurrency(p.revenue)}`}
              />
            </div>
          );
        })}
      </div>
      <div className="mt-1.5 flex gap-1.5">
        {points.map((p) => (
          <span key={p.key} className="flex-1 text-center text-[10px] text-ink-3">
            {p.label}
          </span>
        ))}
      </div>
    </div>
  );
}
