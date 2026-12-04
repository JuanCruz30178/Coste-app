import { requireOwnerSession } from "@/lib/auth";
import { getDailySales, getMonthlySales, getTopProducts, getPeriodTotals } from "@/lib/stats";
import { formatCurrency } from "@/lib/format";
import { SummaryCard } from "@/components/SummaryCard";
import { ColumnChart } from "@/components/charts/ColumnChart";
import { RankedBars } from "@/components/charts/RankedBars";

export default async function StatsPage() {
  const session = await requireOwnerSession();

  const [totals, daily, monthly, topProducts] = await Promise.all([
    getPeriodTotals(session.businessId, 30),
    getDailySales(session.businessId, 14),
    getMonthlySales(session.businessId, 6),
    getTopProducts(session.businessId, 5),
  ]);

  const hasAnySales = daily.some((p) => p.revenue > 0) || monthly.some((p) => p.revenue > 0);

  return (
    <div>
      <h1 className="font-display text-3xl text-ink">Estadísticas</h1>
      <p className="mt-1 text-sm text-ink-3">Últimos 30 días</p>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
        <SummaryCard label="Facturación" value={formatCurrency(totals.revenue)} tint="violet" />
        <SummaryCard label="Ganancia" value={formatCurrency(totals.profit)} tone="profit" tint="brand" />
        <SummaryCard label="Unidades vendidas" value={String(totals.unitsSold)} tint="gold" />
      </div>

      {!hasAnySales ? (
        <p className="mt-10 text-center text-sm text-ink-3">
          Todavía no hay ventas registradas para mostrar en los gráficos.
        </p>
      ) : (
        <>
          <h2 className="font-display mt-8 text-xl text-ink">Ventas por día</h2>
          <div className="mt-3">
            <ColumnChart points={daily} />
          </div>

          <h2 className="font-display mt-8 text-xl text-ink">Ventas por mes</h2>
          <div className="mt-3">
            <ColumnChart points={monthly} />
          </div>

          {topProducts.length > 0 && (
            <>
              <h2 className="font-display mt-8 text-xl text-ink">Productos más vendidos</h2>
              <div className="mt-3">
                <RankedBars
                  rows={topProducts.map((p) => ({ id: p.id, label: p.name, value: p.quantity }))}
                  formatValue={(v) => `${v} unidad(es)`}
                />
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
