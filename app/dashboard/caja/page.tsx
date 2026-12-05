import { requireOwnerSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getOpenSession, summarizeSession } from "@/lib/cash";
import { formatCurrency, formatDate } from "@/lib/format";
import { SummaryCard } from "@/components/SummaryCard";
import { OpenCashForm } from "@/components/OpenCashForm";
import { AddMovementForm } from "@/components/AddMovementForm";
import { CloseCashForm } from "@/components/CloseCashForm";

export default async function CajaPage() {
  const session = await requireOwnerSession();
  const openSession = await getOpenSession(session.businessId);

  const closedSessionsRaw = await prisma.cashSession.findMany({
    where: { userId: session.businessId, status: "closed" },
    orderBy: { closedAt: "desc" },
    take: 10,
  });
  const closedSessions = await Promise.all(
    closedSessionsRaw.map(async (s) => {
      const summary = await summarizeSession(s.id);
      const expected = s.openingBalance.toNumber() + summary.income - summary.expense;
      const counted = s.closingCounted?.toNumber() ?? null;
      return { ...s, expected, difference: counted !== null ? counted - expected : null };
    }),
  );

  if (!openSession) {
    return (
      <div>
        <h1 className="font-display text-3xl text-ink">Caja</h1>
        <div className="mx-auto mt-10 max-w-sm rounded-2xl border border-line bg-surface p-6 shadow-sm">
          <h2 className="font-display text-xl text-ink">Abrir caja</h2>
          <p className="mt-1 text-sm text-ink-3">Ingresá con cuánto efectivo arrancás el día.</p>
          <div className="mt-4">
            <OpenCashForm />
          </div>
        </div>

        {closedSessions.length > 0 && (
          <ClosedSessionsTable sessions={closedSessions} />
        )}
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
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl text-ink">Caja</h1>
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
        <AddMovementForm />
      </div>

      <h2 className="font-display mt-8 text-xl text-ink">Movimientos de hoy</h2>
      {movements.length === 0 ? (
        <p className="mt-3 text-sm text-ink-3">Todavía no hay movimientos manuales ni ventas en esta caja.</p>
      ) : (
        <div className="mt-3 overflow-hidden rounded-2xl border border-line bg-surface">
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
      )}

      <h2 className="font-display mt-8 text-xl text-ink">Cerrar caja</h2>
      <div className="mt-3 max-w-sm rounded-2xl border border-line bg-surface p-5">
        <p className="mb-3 text-sm text-ink-3">Saldo esperado: {formatCurrency(expected)}</p>
        <CloseCashForm sessionId={openSession.id} />
      </div>

      {closedSessions.length > 0 && <ClosedSessionsTable sessions={closedSessions} />}
    </div>
  );
}

function ClosedSessionsTable({
  sessions,
}: {
  sessions: {
    id: string;
    openingBalance: { toNumber: () => number };
    closingCounted: { toNumber: () => number } | null;
    closedAt: Date | null;
    expected: number;
    difference: number | null;
  }[];
}) {
  return (
    <div className="mt-10">
      <h2 className="font-display text-xl text-ink">Cajas anteriores</h2>
      <div className="mt-3 overflow-hidden rounded-2xl border border-line bg-surface">
        <table className="w-full text-left text-sm">
          <thead className="bg-paper-2 text-xs uppercase tracking-wide text-ink-3">
            <tr>
              <th className="px-5 py-3 font-medium">Cerrada</th>
              <th className="px-5 py-3 text-right font-medium">Inicial</th>
              <th className="px-5 py-3 text-right font-medium">Esperado</th>
              <th className="px-5 py-3 text-right font-medium">Contado</th>
              <th className="px-5 py-3 text-right font-medium">Diferencia</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line-soft">
            {sessions.map((s) => (
              <tr key={s.id}>
                <td className="px-5 py-3 text-ink-2">{s.closedAt ? formatDate(s.closedAt) : "—"}</td>
                <td className="px-5 py-3 text-right text-ink-2 tabular-nums">
                  {formatCurrency(s.openingBalance.toNumber())}
                </td>
                <td className="px-5 py-3 text-right text-ink-2 tabular-nums">{formatCurrency(s.expected)}</td>
                <td className="px-5 py-3 text-right text-ink-2 tabular-nums">
                  {s.closingCounted ? formatCurrency(s.closingCounted.toNumber()) : "—"}
                </td>
                <td
                  className={`px-5 py-3 text-right tabular-nums ${
                    s.difference === null ? "text-ink-3" : s.difference === 0 ? "text-ink-2" : s.difference > 0 ? "text-profit" : "text-loss"
                  }`}
                >
                  {s.difference === null ? "—" : formatCurrency(s.difference)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
