import Link from "next/link";
import { requireOwnerSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatCurrency, formatDate } from "@/lib/format";
import { primaryButtonClass } from "@/lib/ui";

export default async function ClientsPage() {
  const session = await requireOwnerSession();

  const clients = await prisma.client.findMany({
    where: { userId: session.businessId },
    orderBy: { name: "asc" },
    include: { sales: true },
  });

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl text-ink">Proveedores</h1>
        <Link href="/dashboard/clients/new" className={`${primaryButtonClass} w-auto px-5`}>
          Nuevo proveedor
        </Link>
      </div>

      {clients.length === 0 ? (
        <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-surface px-6 py-20 text-center">
          <h2 className="font-display text-xl text-ink">Todavía no cargaste proveedores</h2>
          <p className="mt-2 max-w-sm text-sm text-ink-3">
            Creá tu primer proveedor para empezar a asociarle compras y ver su historial.
          </p>
          <Link href="/dashboard/clients/new" className={`${primaryButtonClass} mt-6 w-auto px-6`}>
            Nuevo proveedor
          </Link>
        </div>
      ) : (
        <div className="mt-6 overflow-hidden rounded-2xl border border-line bg-surface">
          <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-paper-2 text-xs uppercase tracking-wide text-ink-3">
              <tr>
                <th className="px-5 py-3 font-medium">Nombre</th>
                <th className="px-5 py-3 font-medium">Contacto</th>
                <th className="px-5 py-3 text-right font-medium">Compras</th>
                <th className="px-5 py-3 text-right font-medium">Total comprado</th>
                <th className="px-5 py-3 text-right font-medium">Desde</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-soft">
              {clients.map((client) => {
                const totalSpent = client.sales.reduce((sum, s) => sum + s.unitPrice.toNumber() * s.quantity.toNumber(), 0);
                return (
                  <tr key={client.id} className="hover:bg-paper-2/60">
                    <td className="px-5 py-3">
                      <Link href={`/dashboard/clients/${client.id}`} className="font-medium text-brand hover:underline">
                        {client.name}
                      </Link>
                    </td>
                    <td className="px-5 py-3 text-ink-2">{client.phone || client.email || "—"}</td>
                    <td className="px-5 py-3 text-right text-ink-2 tabular-nums">{client.sales.length}</td>
                    <td className="px-5 py-3 text-right text-ink-2 tabular-nums">{formatCurrency(totalSpent)}</td>
                    <td className="px-5 py-3 text-right text-ink-3 tabular-nums">{formatDate(client.createdAt)}</td>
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
