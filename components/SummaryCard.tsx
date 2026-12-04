export function SummaryCard({
  label,
  value,
  tone,
  tint = "neutral",
}: {
  label: string;
  value: string;
  tone?: "profit" | "loss";
  tint?: "violet" | "brand" | "gold" | "neutral";
}) {
  const toneClass = tone === "profit" ? "text-profit" : tone === "loss" ? "text-loss" : "text-ink";
  const bgClass =
    tint === "violet"
      ? "bg-violet-soft border-transparent"
      : tint === "brand"
        ? "bg-brand-soft border-transparent"
        : tint === "gold"
          ? "bg-gold-soft border-transparent"
          : "bg-surface border-line";

  return (
    <div className={`rounded-2xl border p-4 ${bgClass}`}>
      <p className="text-xs uppercase tracking-wide text-ink-3">{label}</p>
      <p className={`font-display mt-1 text-2xl tabular-nums ${toneClass}`}>{value}</p>
    </div>
  );
}
