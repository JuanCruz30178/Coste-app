import Link from "next/link";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatCurrency } from "@/lib/format";
import { secondaryButtonClass } from "@/lib/ui";

export default async function ProductosEmpleadoPage() {
  const session = await requireSession();

  const products = await prisma.product.findMany({
    where: { userId: session.businessId },
    orderBy: { name: "asc" },
  });

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl text-ink">Productos</h1>
        <Link href="/empleados/productos/cargar" className={`${secondaryButtonClass} w-auto px-5`}>
          📷 Cargar producto
        </Link>
      </div>
      <p className="mt-1 text-sm text-ink-3">Stock actual de cada producto.</p>

      {products.length === 0 ? (
        <p className="mt-6 text-sm text-ink-3">Todavía no hay productos cargados.</p>
      ) : (
        <div className="mt-6 overflow-hidden rounded-2xl border border-line bg-surface">
          <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-paper-2 text-xs uppercase tracking-wide text-ink-3">
              <tr>
                <th className="px-5 py-3 font-medium">Producto</th>
                <th className="px-5 py-3 text-right font-medium">Stock</th>
                <th className="px-5 py-3 text-right font-medium">Precio</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-soft">
              {products.map((p) => {
                const stock = p.currentStock.toNumber();
                return (
                  <tr key={p.id}>
                    <td className="px-5 py-3 text-ink">{p.name}</td>
                    <td className={`px-5 py-3 text-right tabular-nums ${stock <= 0 ? "text-loss" : "text-ink-2"}`}>
                      {stock}
                    </td>
                    <td className="px-5 py-3 text-right text-ink-2 tabular-nums">
                      {formatCurrency(p.lastUnitPrice.toNumber())}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          </div>
        </div>
      )}
    </div>
  );
}
