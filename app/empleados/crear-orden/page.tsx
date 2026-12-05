import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatCurrency, formatDate } from "@/lib/format";
import { TicketForm } from "@/components/TicketForm";

export default async function CrearOrdenPage(props: PageProps<"/empleados/crear-orden">) {
  const session = await requireSession();
  const searchParams = await props.searchParams;
  const guardado = typeof searchParams.guardado === "string" ? searchParams.guardado : null;

  const myOrdersToday = await prisma.ticket.findMany({
    where: { userId: session.businessId, createdByName: session.name },
    orderBy: { createdAt: "desc" },
    take: 20,
  });
  const todayOrders = myOrdersToday.filter((t) => isToday(t.createdAt));

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="font-display text-3xl text-ink">Crear orden</h1>
      <p className="mt-2 text-sm text-ink-3">
        Anotá lo que se lleva el cliente y el precio. El total se calcula solo.
      </p>

      {guardado && (
        <p className="mt-4 rounded-lg border border-line bg-brand-soft px-4 py-3 text-sm text-brand-2">
          Orden #{guardado} guardada.
        </p>
      )}

      <div className="mt-6 rounded-2xl border border-line bg-surface p-6 shadow-sm">
        <TicketForm />
      </div>

      <h2 className="font-display mt-8 text-xl text-ink">Tus órdenes de hoy</h2>
      {todayOrders.length === 0 ? (
        <p className="mt-3 text-sm text-ink-3">Todavía no cargaste ninguna orden hoy.</p>
      ) : (
        <div className="mt-3 overflow-hidden rounded-2xl border border-line bg-surface">
          <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-paper-2 text-xs uppercase tracking-wide text-ink-3">
              <tr>
                <th className="px-5 py-3 font-medium">Orden</th>
                <th className="px-5 py-3 font-medium">Hora</th>
                <th className="px-5 py-3 text-right font-medium">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-soft">
              {todayOrders.map((t) => (
                <tr key={t.id}>
                  <td className="px-5 py-3 text-ink">Orden #{t.number}</td>
                  <td className="px-5 py-3 text-ink-3 tabular-nums">{formatDate(t.createdAt)}</td>
                  <td className="px-5 py-3 text-right text-ink tabular-nums">{formatCurrency(t.total.toNumber())}</td>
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
