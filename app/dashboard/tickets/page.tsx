import Link from "next/link";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatCurrency, formatDate } from "@/lib/format";
import { primaryButtonClass } from "@/lib/ui";
import { SummaryCard } from "@/components/SummaryCard";

export default async function TicketsPage() {
  const session = await requireSession();

  const tickets = await prisma.ticket.findMany({
    where: { userId: session.businessId },
    orderBy: { number: "desc" },
    include: { _count: { select: { items: true } } },
    take: 50,
  });

  const totalToday = tickets
    .filter((t) => isToday(t.createdAt))
    .reduce((sum, t) => sum + t.total.toNumber(), 0);
  const countToday = tickets.filter((t) => isToday(t.createdAt)).length;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl text-ink">Órdenes</h1>
        <Link href="/dashboard/tickets/new" className={`${primaryButtonClass} w-auto px-5`}>
          Nueva orden
        </Link>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
        <SummaryCard label="Órdenes de hoy" value={String(countToday)} tint="violet" />
        <SummaryCard label="Total de hoy" value={formatCurrency(totalToday)} tint="brand" />
      </div>

      {tickets.length === 0 ? (
        <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-surface px-6 py-20 text-center">
          <h2 className="font-display text-xl text-ink">Todavía no cargaste órdenes</h2>
          <p className="mt-2 max-w-sm text-sm text-ink-3">
            En vez de anotar las ventas en papel, cargá acá cada orden con lo que se llevó el cliente.
          </p>
          <Link href="/dashboard/tickets/new" className={`${primaryButtonClass} mt-6 w-auto px-6`}>
            Cargar mi primera orden
          </Link>
        </div>
      ) : (
        <div className="mt-8 overflow-hidden rounded-2xl border border-line bg-surface">
          <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-paper-2 text-xs uppercase tracking-wide text-ink-3">
              <tr>
                <th className="px-5 py-3 font-medium">Orden</th>
                <th className="px-5 py-3 font-medium">Hora</th>
                <th className="px-5 py-3 text-right font-medium">Productos</th>
                <th className="px-5 py-3 text-right font-medium">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-soft">
              {tickets.map((ticket) => (
                <tr key={ticket.id} className="hover:bg-paper-2/60">
                  <td className="px-5 py-3">
                    <Link href={`/dashboard/tickets/${ticket.id}`} className="font-medium text-brand hover:underline">
                      Orden #{ticket.number}
                    </Link>
                  </td>
                  <td className="px-5 py-3 text-ink-3 tabular-nums">{formatDate(ticket.createdAt)}</td>
                  <td className="px-5 py-3 text-right text-ink-2 tabular-nums">{ticket._count.items}</td>
                  <td className="px-5 py-3 text-right text-ink tabular-nums">{formatCurrency(ticket.total.toNumber())}</td>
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

function isToday(d: Date): boolean {
  const now = new Date();
  return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate();
}
