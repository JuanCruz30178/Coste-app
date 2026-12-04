import Link from "next/link";
import { notFound } from "next/navigation";
import { requireOwnerSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatCurrency, formatDate, formatPercent } from "@/lib/format";
import { deletePriceListAction } from "@/app/actions/priceLists";
import { SummaryCard } from "@/components/SummaryCard";

export default async function PriceListDetailPage(props: PageProps<"/dashboard/lists/[id]">) {
  const { id } = await props.params;
  const session = await requireOwnerSession();

  const list = await prisma.priceList.findFirst({
    where: { id, userId: session.businessId },
    include: { items: { orderBy: { rowIndex: "asc" } } },
  });

  if (!list) notFound();

  return (
    <div>
      <Link href="/dashboard" className="text-sm text-ink-3 hover:text-ink">
        ← Mis listas
      </Link>

      <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl text-ink break-all">{list.fileName}</h1>
          <p className="mt-1 text-sm text-ink-3">Subido el {formatDate(list.createdAt)}</p>
        </div>
        <form action={deletePriceListAction}>
          <input type="hidden" name="id" value={list.id} />
          <button type="submit" className="text-sm text-loss hover:underline">
            Eliminar lista
          </button>
        </form>
      </div>

      {list.errorMessage && (
        <p className="mt-4 rounded-lg border border-line bg-paper-2 px-4 py-3 text-sm text-ink-2">
          {list.errorMessage}
        </p>
      )}

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <SummaryCard label="Facturación" value={formatCurrency(list.totalRevenue.toNumber())} />
        <SummaryCard label="Costo" value={formatCurrency(list.totalCost.toNumber())} />
        <SummaryCard
          label="Ganancia"
          value={formatCurrency(list.totalProfit.toNumber())}
          tone={list.totalProfit.toNumber() >= 0 ? "profit" : "loss"}
        />
        <SummaryCard label="Margen" value={formatPercent(list.marginPercent.toNumber())} />
      </div>

      <div className="mt-8 overflow-x-auto rounded-2xl border border-line bg-surface">
        <table className="w-full text-left text-sm">
          <thead className="bg-paper-2 text-xs uppercase tracking-wide text-ink-3">
            <tr>
              <th className="px-5 py-3 font-medium">Producto</th>
              <th className="px-5 py-3 text-right font-medium">Cant.</th>
              <th className="px-5 py-3 text-right font-medium">Costo u.</th>
              <th className="px-5 py-3 text-right font-medium">Precio u.</th>
              <th className="px-5 py-3 text-right font-medium">Ganancia</th>
              <th className="px-5 py-3 text-right font-medium">Margen</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line-soft">
            {list.items.map((item) => (
              <tr key={item.id} className="hover:bg-paper-2/60">
                <td className="px-5 py-3 text-ink">{item.productName}</td>
                <td className="px-5 py-3 text-right text-ink-2 tabular-nums">{item.quantity.toString()}</td>
                <td className="px-5 py-3 text-right text-ink-2 tabular-nums">
                  {formatCurrency(item.unitCost.toNumber())}
                </td>
                <td className="px-5 py-3 text-right text-ink-2 tabular-nums">
                  {formatCurrency(item.unitPrice.toNumber())}
                </td>
                <td
                  className={`px-5 py-3 text-right tabular-nums ${
                    item.lineProfit.toNumber() >= 0 ? "text-profit" : "text-loss"
                  }`}
                >
                  {formatCurrency(item.lineProfit.toNumber())}
                </td>
                <td className="px-5 py-3 text-right text-ink-2 tabular-nums">
                  {formatPercent(item.marginPercent.toNumber())}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
