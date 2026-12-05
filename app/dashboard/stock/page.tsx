import Link from "next/link";
import { requireOwnerSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatCurrency } from "@/lib/format";
import { primaryButtonClass, secondaryButtonClass } from "@/lib/ui";
import { SummaryCard } from "@/components/SummaryCard";

export default async function StockPage() {
  const session = await requireOwnerSession();

  const products = await prisma.product.findMany({
    where: { userId: session.businessId },
    orderBy: { name: "asc" },
  });

  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-surface px-6 py-20 text-center">
        <h1 className="font-display text-2xl text-ink">Todavía no cargaste stock</h1>
        <p className="mt-2 max-w-sm text-sm text-ink-3">
          Subí un archivo con lo que te llegó (de un proveedor, por ejemplo) y acá vas a ver cuánto tenés de
          cada producto, cuánto vendiste y cuánto ganaste.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link href="/dashboard/stock/upload" className={`${primaryButtonClass} w-auto px-6`}>
            Subir stock recibido
          </Link>
          <Link href="/dashboard/stock/cargar" className={`${secondaryButtonClass} w-auto px-6`}>
            📷 Cargar producto
          </Link>
        </div>
      </div>
    );
  }

  const totalStockValue = products.reduce((sum, p) => sum + p.currentStock.toNumber() * p.lastUnitCost.toNumber(), 0);
  const totalProfit = products.reduce((sum, p) => sum + p.totalSaleRevenue.toNumber() - p.totalSaleCost.toNumber(), 0);
  const totalSold = products.reduce((sum, p) => sum + p.totalSold.toNumber(), 0);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl text-ink">Inventario</h1>
        <div className="flex flex-wrap items-center gap-3">
          <Link href="/dashboard/stock/cargar" className={`${secondaryButtonClass} w-auto px-5`}>
            📷 Cargar producto
          </Link>
          <Link href="/dashboard/stock/upload" className={`${primaryButtonClass} w-auto px-5`}>
            Subir stock recibido
          </Link>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
        <SummaryCard label="Valor del stock (a costo)" value={formatCurrency(totalStockValue)} tint="violet" />
        <SummaryCard label="Ganancia acumulada" value={formatCurrency(totalProfit)} tone="profit" tint="brand" />
        <SummaryCard label="Unidades vendidas" value={String(totalSold)} tint="gold" />
      </div>

      <div className="mt-8 overflow-hidden rounded-2xl border border-line bg-surface">
        <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-paper-2 text-xs uppercase tracking-wide text-ink-3">
            <tr>
              <th className="px-5 py-3 font-medium">Producto</th>
              <th className="px-5 py-3 text-right font-medium">Stock actual</th>
              <th className="px-5 py-3 text-right font-medium">Vendido</th>
              <th className="px-5 py-3 text-right font-medium">Ganancia</th>
              <th className="px-5 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line-soft">
            {products.map((product) => {
              const stock = product.currentStock.toNumber();
              const profit = product.totalSaleRevenue.toNumber() - product.totalSaleCost.toNumber();
              return (
                <tr key={product.id} className="hover:bg-paper-2/60">
                  <td className="px-5 py-3 text-ink">{product.name}</td>
                  <td className={`px-5 py-3 text-right tabular-nums ${stock <= 0 ? "text-loss" : "text-ink-2"}`}>
                    {stock}
                  </td>
                  <td className="px-5 py-3 text-right text-ink-2 tabular-nums">{product.totalSold.toNumber()}</td>
                  <td
                    className={`px-5 py-3 text-right tabular-nums ${profit >= 0 ? "text-profit" : "text-loss"}`}
                  >
                    {formatCurrency(profit)}
                  </td>
                  <td className="px-5 py-3 text-right">
                    <div className="flex justify-end gap-3">
                      {stock > 0 ? (
                        <Link href={`/dashboard/stock/${product.id}/sell`} className="text-brand hover:underline">
                          Registrar venta
                        </Link>
                      ) : (
                        <span className="text-ink-3">Sin stock</span>
                      )}
                      <Link href={`/dashboard/stock/${product.id}/edit`} className="text-ink-3 hover:text-ink hover:underline">
                        Editar
                      </Link>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        </div>
      </div>
    </div>
  );
}
