import Link from "next/link";
import { notFound } from "next/navigation";
import { requireOwnerSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { summarizeSession } from "@/lib/cash";
import { findPriceAnomalies } from "@/lib/tickets";
import { formatCurrency, formatDate } from "@/lib/format";
import { SummaryCard } from "@/components/SummaryCard";
import { primaryButtonClass } from "@/lib/ui";

export default async function ClosedSessionPage(props: PageProps<"/dashboard/caja/closed/[id]">) {
  const { id } = await props.params;
  const session = await requireOwnerSession();

  const cashSession = await prisma.cashSession.findFirst({ where: { id, userId: session.businessId } });
  if (!cashSession) notFound();

  const summary = await summarizeSession(cashSession.id);
  const expected = cashSession.openingBalance.toNumber() + summary.income - summary.expense;
  const counted = cashSession.closingCounted?.toNumber() ?? expected;
  const difference = counted - expected;

  const anomalies = await findPriceAnomalies(cashSession.id);
  const unexplained = anomalies.filter((a) => !a.note);
  const explained = anomalies.filter((a) => a.note);

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="font-display text-3xl text-ink">Caja cerrada</h1>
      <p className="mt-1 text-sm text-ink-3">
        {formatDate(cashSession.openedAt)} — {cashSession.closedAt ? formatDate(cashSession.closedAt) : ""}
      </p>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <SummaryCard label="Esperado" value={formatCurrency(expected)} tint="violet" />
        <SummaryCard label="Contado" value={formatCurrency(counted)} tint="brand" />
        <SummaryCard
          label="Diferencia"
          value={formatCurrency(difference)}
          tone={difference === 0 ? undefined : difference > 0 ? "profit" : "loss"}
          tint="gold"
        />
      </div>

      {difference !== 0 && (
        <p className="mt-4 rounded-lg border border-line bg-paper-2 px-4 py-3 text-sm text-ink-2">
          {difference > 0
            ? `Sobran ${formatCurrency(difference)} respecto de lo esperado.`
            : `Faltan ${formatCurrency(Math.abs(difference))} respecto de lo esperado.`}
        </p>
      )}

      <h2 className="font-display mt-8 text-xl text-ink">Revisión de precios</h2>
      {anomalies.length === 0 ? (
        <p className="mt-3 rounded-lg border border-line bg-brand-soft px-4 py-3 text-sm text-brand-2">
          No encontramos precios cargados distintos a los de lista. Todo parece estar bien.
        </p>
      ) : (
        <>
          {unexplained.length > 0 && (
            <div className="mt-3">
              <p className="text-sm font-medium text-loss">Sin aclarar — revisá si fue un error</p>
              <AnomalyTable anomalies={unexplained} />
            </div>
          )}
          {explained.length > 0 && (
            <div className="mt-6">
              <p className="text-sm font-medium text-ink-2">Aclarado por quien cargó la orden</p>
              <AnomalyTable anomalies={explained} />
            </div>
          )}
        </>
      )}

      <Link href="/dashboard/caja" className={`${primaryButtonClass} mt-8 w-auto px-6`}>
        Volver a Caja
      </Link>
    </div>
  );
}

function AnomalyTable({
  anomalies,
}: {
  anomalies: { ticketId: string; ticketNumber: number; description: string; enteredPrice: number; listPrice: number; note: string | null }[];
}) {
  return (
    <div className="mt-2 overflow-hidden rounded-2xl border border-line bg-surface">
      <table className="w-full text-left text-sm">
        <thead className="bg-paper-2 text-xs uppercase tracking-wide text-ink-3">
          <tr>
            <th className="px-5 py-3 font-medium">Orden</th>
            <th className="px-5 py-3 font-medium">Producto</th>
            <th className="px-5 py-3 text-right font-medium">Precio cargado</th>
            <th className="px-5 py-3 text-right font-medium">Precio de lista</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line-soft">
          {anomalies.map((a, i) => (
            <tr key={i}>
              <td className="px-5 py-3">
                <Link href={`/dashboard/tickets/${a.ticketId}`} className="text-brand hover:underline">
                  #{a.ticketNumber}
                </Link>
              </td>
              <td className="px-5 py-3 text-ink">
                {a.description}
                {a.note && <p className="mt-0.5 text-xs text-ink-3">{a.note}</p>}
              </td>
              <td className="px-5 py-3 text-right text-loss tabular-nums">{formatCurrency(a.enteredPrice)}</td>
              <td className="px-5 py-3 text-right text-ink-2 tabular-nums">{formatCurrency(a.listPrice)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
