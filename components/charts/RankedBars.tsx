export function RankedBars({
  rows,
  formatValue,
}: {
  rows: { id: string; label: string; value: number }[];
  formatValue: (value: number) => string;
}) {
  const max = Math.max(1, ...rows.map((r) => r.value));

  return (
    <div className="space-y-3 rounded-2xl border border-line bg-surface p-5">
      {rows.map((row) => {
        const widthPct = Math.max(4, (row.value / max) * 100);
        return (
          <div key={row.id}>
            <div className="mb-1 flex items-center justify-between text-sm">
              <span className="text-ink">{row.label}</span>
              <span className="tabular-nums text-ink-2">{formatValue(row.value)}</span>
            </div>
            <div className="h-2 rounded-full bg-paper-2">
              <div className="h-2 rounded-full bg-brand" style={{ width: `${widthPct}%` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
