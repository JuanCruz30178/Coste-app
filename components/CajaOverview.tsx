import Link from "next/link";
import { prisma } from "@/lib/db";
import { getOpenSession, summarizeSession, listCajaDaySummaries, type CajaDaySummary } from "@/lib/cash";
import { formatCurrency, formatDate } from "@/lib/format";
import { SummaryCard } from "@/components/SummaryCard";
import { OpenCashForm } from "@/components/OpenCashForm";
import { AddMovementForm } from "@/components/AddMovementForm";
import { CloseCashForm } from "@/components/CloseCashForm";
import { CajaCalendar } from "@/components/CajaCalendar";

export async function CajaOverview({
  userId,
  sucursalId,
  basePath,
  title,
  backLink,
}: {
  userId: string;
  sucursalId: string | null;
  basePath: string;
  title: string;
  backLink?: { href: string; label: string };
}) {
  const openSession = await getOpenSession(userId, sucursalId);
  const calendarDays = await listCajaDaySummaries(userId, sucursalId);

  const header = backLink && (
    <Link href={backLink.href} className="text-sm text-ink-3 hover:text-ink">
      ← {backLink.label}
    </Link>
  );

  if (!openSession) {
    return (
      <div>
        {header}
        <h1 className={`font-display text-3xl text-ink ${backLink ? "mt-3" : ""}`}>{title}</h1>
        <div className="mx-auto mt-10 max-w-sm rounded-2xl border border-line bg-surface p-6 shadow-sm">
          <h2 className="font-display text-xl text-ink">Abrir caja</h2>
          <p className="mt-1 text-sm text-ink-3">Ingresá con cuánto efectivo arrancás el día.</p>
          <div className="mt-4">
            <OpenCashForm sucursalId={sucursalId} />
          </div>
        </div>

        <CalendarSection basePath={basePath} days={calendarDays} />
      </div>
    );
  }

  const summary = await summarizeSession(openSession.id);
  const expected = openSession.openingBalance.toNumber() + summary.income - summary.expense;
  const movements = await prisma.cashMovement.findMany({
    where: { cashSessionId: openSession.id },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      {header}
      <div className={`flex flex-wrap items-center justify-between gap-3 ${backLink ? "mt-3" : ""}`}>
        <h1 className="font-display text-3xl text-ink">{title}</h1>
        <span className="text-sm text-ink-3">Abierta desde {formatDate(openSession.openedAt)}</span>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <SummaryCard label="Saldo inicial" value={formatCurrency(openSession.openingBalance.toNumber())} tint="violet" />
        <SummaryCard label="Ingresos" value={formatCurrency(summary.income)} tone="profit" tint="brand" />
        <SummaryCard label="Egresos" value={formatCurrency(summary.expense)} tone="loss" />
        <SummaryCard label="Saldo esperado" value={formatCurrency(expected)} tint="gold" />
      </div>

      <h2 className="font-display mt-8 text-xl text-ink">Agregar movimiento</h2>
      <div className="mt-3 rounded-2xl border border-line bg-surface p-5">
        <AddMovementForm sucursalId={sucursalId} />
      </div>

      <h2 className="font-display mt-8 text-xl text-ink">Movimientos de hoy</h2>
      {movements.length === 0 ? (
        <p className="mt-3 text-sm text-ink-3">Todavía no hay movimientos manuales ni ventas en esta caja.</p>
      ) : (
        <div className="mt-3 overflow-hidden rounded-2xl border border-line bg-surface">
          <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-paper-2 text-xs uppercase tracking-wide text-ink-3">
              <tr>
                <th className="px-5 py-3 font-medium">Descripción</th>
                <th className="px-5 py-3 font-medium">Hora</th>
                <th className="px-5 py-3 text-right font-medium">Monto</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-soft">
              {movements.map((m) => (
                <tr key={m.id}>
                  <td className="px-5 py-3 text-ink">{m.description}</td>
                  <td className="px-5 py-3 text-ink-3 tabular-nums">{formatDate(m.createdAt)}</td>
                  <td
                    className={`px-5 py-3 text-right tabular-nums ${
                      m.type === "income" ? "text-profit" : "text-loss"
                    }`}
                  >
                    {m.type === "income" ? "+" : "-"}
                    {formatCurrency(m.amount.toNumber())}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </div>
      )}

      <h2 className="font-display mt-8 text-xl text-ink">Cerrar caja</h2>
      <div className="mt-3 max-w-sm rounded-2xl border border-line bg-surface p-5">
        <p className="mb-3 text-sm text-ink-3">Saldo esperado: {formatCurrency(expected)}</p>
        <CloseCashForm sessionId={openSession.id} sucursalId={sucursalId} />
      </div>

      <CalendarSection basePath={basePath} days={calendarDays} />
    </div>
  );
}

function CalendarSection({ basePath, days }: { basePath: string; days: CajaDaySummary[] }) {
  return (
    <div className="mt-10">
      <h2 className="font-display text-xl text-ink">Historial por día</h2>
      <p className="mt-1 text-sm text-ink-3">Tocá un día para ver las órdenes que cargó cada empleado y cerrar esa caja.</p>
      <div className="mt-3">
        <CajaCalendar days={days} basePath={basePath} />
      </div>
    </div>
  );
}
