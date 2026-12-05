import Link from "next/link";
import { notFound } from "next/navigation";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatCurrency, formatDate } from "@/lib/format";

export default async function TicketDetailPage(props: PageProps<"/dashboard/tickets/[id]">) {
  const { id } = await props.params;
  const session = await requireSession();

  const ticket = await prisma.ticket.findFirst({
    where: { id, userId: session.businessId },
    include: { items: { orderBy: { rowIndex: "asc" } } },
  });
  if (!ticket) notFound();

  return (
    <div className="mx-auto max-w-lg">
      <Link href="/dashboard/tickets" className="text-sm text-ink-3 hover:text-ink">
        ← Órdenes
      </Link>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <h1 className="font-display text-2xl text-ink">Orden #{ticket.number}</h1>
        <span className="text-sm text-ink-3">{formatDate(ticket.createdAt)}</span>
      </div>
      {ticket.createdByName && (
        <p className="mt-1 text-sm text-ink-3">Cargada por {ticket.createdByName}</p>
      )}

      <div className="mt-6 overflow-hidden rounded-2xl border border-line bg-surface">
        <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-paper-2 text-xs uppercase tracking-wide text-ink-3">
            <tr>
              <th className="px-5 py-3 font-medium">Producto</th>
              <th className="px-5 py-3 text-right font-medium">Cant.</th>
              <th className="px-5 py-3 text-right font-medium">Precio</th>
              <th className="px-5 py-3 text-right font-medium">Subtotal</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line-soft">
            {ticket.items.map((item) => (
              <tr key={item.id}>
                <td className="px-5 py-3 text-ink">
                  {item.description}
                  {item.note && <p className="mt-0.5 text-xs text-ink-3">{item.note}</p>}
                </td>
                <td className="px-5 py-3 text-right text-ink-2 tabular-nums">{item.quantity.toString()}</td>
                <td className="px-5 py-3 text-right text-ink-2 tabular-nums">
                  {formatCurrency(item.unitPrice.toNumber())}
                </td>
                <td className="px-5 py-3 text-right text-ink tabular-nums">
                  {formatCurrency(item.subtotal.toNumber())}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
        <div className="flex items-center justify-between border-t border-line px-5 py-4">
          <span className="font-display text-lg text-ink">Total</span>
          <span className="font-display text-lg tabular-nums text-ink">{formatCurrency(ticket.total.toNumber())}</span>
        </div>
      </div>
    </div>
  );
}
