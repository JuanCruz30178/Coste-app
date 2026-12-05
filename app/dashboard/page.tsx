import Link from "next/link";
import { requireOwnerSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatCurrency, formatDate, formatPercent } from "@/lib/format";
import { primaryButtonClass } from "@/lib/ui";
import { SummaryCard } from "@/components/SummaryCard";
import { deletePriceListAction } from "@/app/actions/priceLists";

export default async function DashboardPage() {
  const session = await requireOwnerSession();

  const lists = await prisma.priceList.findMany({
    where: { userId: session.businessId },
    orderBy: { createdAt: "desc" },
  });

  const processed = lists.filter((l) => l.status === "processed");
  const totalRevenue = processed.reduce((sum, l) => sum + l.totalRevenue.toNumber(), 0);
  const totalCost = processed.reduce((sum, l) => sum + l.totalCost.toNumber(), 0);
  const totalProfit = totalRevenue - totalCost;
  const marginPercent = totalRevenue !== 0 ? (totalProfit / totalRevenue) * 100 : 0;

  if (lists.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-surface px-6 py-20 text-center">
        <h1 className="font-display text-2xl text-ink">Todavía no subiste ninguna lista</h1>
        <p className="mt-2 max-w-sm text-sm text-ink-3">
          Subí tu primera lista de precios en Excel, CSV o PDF y vas a ver tu ganancia calculada al instante.
        </p>
        <Link href="/dashboard/upload" className={`${primaryButtonClass} mt-6 w-auto px-6`}>
          Subir mi primera lista
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl text-ink">Mis listas</h1>
        <Link href="/dashboard/upload" className={`${primaryButtonClass} w-auto px-5`}>
          Subir lista
        </Link>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <SummaryCard label="Facturación" value={formatCurrency(totalRevenue)} tint="violet" />
        <SummaryCard label="Costo" value={formatCurrency(totalCost)} />
        <SummaryCard
          label="Ganancia"
          value={formatCurrency(totalProfit)}
          tone={totalProfit >= 0 ? "profit" : "loss"}
          tint="brand"
        />
        <SummaryCard label="Margen promedio" value={formatPercent(marginPercent)} tint="gold" />
      </div>

      <div className="mt-8 overflow-hidden rounded-2xl border border-line bg-surface">
        <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-paper-2 text-xs uppercase tracking-wide text-ink-3">
            <tr>
              <th className="px-5 py-3 font-medium">Archivo</th>
              <th className="px-5 py-3 font-medium">Fecha</th>
              <th className="px-5 py-3 font-medium">Productos</th>
              <th className="px-5 py-3 text-right font-medium">Ganancia</th>
              <th className="px-5 py-3 text-right font-medium">Margen</th>
              <th className="px-5 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line-soft">
            {lists.map((list) => (
              <tr key={list.id} className="hover:bg-paper-2/60">
                <td className="px-5 py-3">
                  {list.status === "processed" ? (
                    <Link href={`/dashboard/lists/${list.id}`} className="font-medium text-brand hover:underline">
                      {list.fileName}
                    </Link>
                  ) : (
                    <span className="text-ink-2">{list.fileName}</span>
                  )}
                  {list.status === "error" && (
                    <p className="mt-0.5 text-xs text-loss">{list.errorMessage}</p>
                  )}
                </td>
                <td className="px-5 py-3 text-ink-3 tabular-nums">{formatDate(list.createdAt)}</td>
                <td className="px-5 py-3 text-ink-2 tabular-nums">
                  {list.status === "processed" ? list.itemCount : "—"}
                </td>
                <td
                  className={`px-5 py-3 text-right tabular-nums ${
                    list.status === "processed"
                      ? list.totalProfit.toNumber() >= 0
                        ? "text-profit"
                        : "text-loss"
                      : "text-ink-3"
                  }`}
                >
                  {list.status === "processed" ? formatCurrency(list.totalProfit.toNumber()) : "—"}
                </td>
                <td className="px-5 py-3 text-right text-ink-2 tabular-nums">
                  {list.status === "processed" ? formatPercent(list.marginPercent.toNumber()) : "—"}
                </td>
                <td className="px-5 py-3 text-right">
                  <form action={deletePriceListAction}>
                    <input type="hidden" name="id" value={list.id} />
                    <button type="submit" className="text-sm text-loss hover:underline">
                      Eliminar
                    </button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      </div>
    </div>
  );
}
