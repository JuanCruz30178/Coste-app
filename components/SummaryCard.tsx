export function SummaryCard({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: "profit" | "loss";
}) {
  const toneClass = tone === "profit" ? "text-profit" : tone === "loss" ? "text-loss" : "text-ink";
  return (
    <div className="rounded-2xl border border-line bg-surface p-4">
      <p className="text-xs uppercase tracking-wide text-ink-3">{label}</p>
      <p className={`font-display mt-1 text-2xl tabular-nums ${toneClass}`}>{value}</p>
    </div>
  );
}
