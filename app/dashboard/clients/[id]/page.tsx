import Link from "next/link";
import { notFound } from "next/navigation";
import { requireOwnerSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatCurrency, formatDate } from "@/lib/format";
import { deleteClientAction } from "@/app/actions/clients";
import { SummaryCard } from "@/components/SummaryCard";

export default async function ClientDetailPage(props: PageProps<"/dashboard/clients/[id]">) {
  const { id } = await props.params;
  const session = await requireOwnerSession();

  const client = await prisma.client.findFirst({
    where: { id, userId: session.businessId },
    include: { sales: { include: { product: true }, orderBy: { createdAt: "desc" } } },
  });
  if (!client) notFound();

  const totalSpent = client.sales.reduce((sum, s) => sum + s.unitPrice.toNumber() * s.quantity.toNumber(), 0);

  return (
    <div>
      <Link href="/dashboard/clients" className="text-sm text-ink-3 hover:text-ink">
        ← Proveedores
      </Link>

      <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl text-ink">{client.name}</h1>
          <p className="mt-1 text-sm text-ink-3">
            {[client.phone, client.email].filter(Boolean).join(" · ") || "Sin datos de contacto"}
          </p>
          {client.notes && <p className="mt-1 text-sm text-ink-3">{client.notes}</p>}
        </div>
        <div className="flex gap-4">
          <Link href={`/dashboard/clients/${client.id}/edit`} className="text-sm text-brand hover:underline">
            Editar
          </Link>
          <form action={deleteClientAction}>
            <input type="hidden" name="id" value={client.id} />
            <button type="submit" className="text-sm text-loss hover:underline">
              Eliminar
            </button>
          </form>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
        <SummaryCard label="Compras" value={String(client.sales.length)} />
        <SummaryCard label="Total comprado" value={formatCurrency(totalSpent)} />
        <SummaryCard label="Proveedor desde" value={formatDate(client.createdAt)} />
      </div>

      <h2 className="font-display mt-8 text-xl text-ink">Historial de compras</h2>
      {client.sales.length === 0 ? (
        <p className="mt-3 text-sm text-ink-3">Este proveedor todavía no tiene compras registradas.</p>
      ) : (
        <div className="mt-3 overflow-hidden rounded-2xl border border-line bg-surface">
          <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-paper-2 text-xs uppercase tracking-wide text-ink-3">
              <tr>
                <th className="px-5 py-3 font-medium">Producto</th>
                <th className="px-5 py-3 text-right font-medium">Cant.</th>
                <th className="px-5 py-3 text-right font-medium">Precio u.</th>
                <th className="px-5 py-3 text-right font-medium">Fecha</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-soft">
              {client.sales.map((sale) => (
                <tr key={sale.id}>
                  <td className="px-5 py-3 text-ink">{sale.product.name}</td>
                  <td className="px-5 py-3 text-right text-ink-2 tabular-nums">{sale.quantity.toString()}</td>
                  <td className="px-5 py-3 text-right text-ink-2 tabular-nums">
                    {formatCurrency(sale.unitPrice.toNumber())}
                  </td>
                  <td className="px-5 py-3 text-right text-ink-3 tabular-nums">{formatDate(sale.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </div>
      )}
    </div>
  );
}
