import Link from "next/link";
import { notFound } from "next/navigation";
import { getCajaDay } from "@/lib/cash";
import { formatCurrency, formatDate } from "@/lib/format";
import { SummaryCard } from "@/components/SummaryCard";
import { CloseCashForm } from "@/components/CloseCashForm";
import { primaryButtonClass } from "@/lib/ui";

const WEEKDAY_NAMES = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const MONTH_NAMES = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
];

function formatDayTitle(d: Date): string {
  const weekday = WEEKDAY_NAMES[d.getDay()];
  const month = MONTH_NAMES[d.getMonth()];
  return `${weekday.charAt(0).toUpperCase()}${weekday.slice(1)} ${d.getDate()} de ${month}`;
}

export async function CajaDayView({
  userId,
  dateKey,
  sucursalId,
  basePath,
}: {
  userId: string;
  dateKey: string;
  sucursalId: string | null;
  basePath: string;
}) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) notFound();

  const detail = await getCajaDay(userId, dateKey, sucursalId);

  return (
    <div className="mx-auto max-w-2xl">
      <Link href={basePath} className="text-sm text-ink-3 hover:text-ink">
        ← Caja
      </Link>
      <h1 className="font-display mt-3 text-2xl text-ink">{formatDayTitle(detail.date)}</h1>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
        <SummaryCard label="Órdenes" value={String(detail.tickets.length)} tint="violet" />
        <SummaryCard label="Total del día" value={formatCurrency(detail.dayTotal)} tint="brand" />
        <SummaryCard
          label="Caja"
          value={detail.session ? (detail.session.status === "open" ? "Abierta" : "Cerrada") : "No se abrió"}
          tint="gold"
        />
      </div>

      <h2 className="font-display mt-8 text-xl text-ink">Ventas por empleado</h2>
      {detail.employeeSummary.length === 0 ? (
        <p className="mt-3 text-sm text-ink-3">No se cargaron órdenes este día.</p>
      ) : (
        <div className="mt-3 overflow-hidden rounded-2xl border border-line bg-surface">
          <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-paper-2 text-xs uppercase tracking-wide text-ink-3">
              <tr>
                <th className="px-5 py-3 font-medium">Empleado</th>
                <th className="px-5 py-3 text-right font-medium">Órdenes</th>
                <th className="px-5 py-3 text-right font-medium">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-soft">
              {detail.employeeSummary.map((e) => (
                <tr key={e.name}>
                  <td className="px-5 py-3 text-ink">{e.name}</td>
                  <td className="px-5 py-3 text-right text-ink-2 tabular-nums">{e.count}</td>
                  <td className="px-5 py-3 text-right text-ink tabular-nums">{formatCurrency(e.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </div>
      )}

      <h2 className="font-display mt-8 text-xl text-ink">Órdenes del día</h2>
      {detail.tickets.length === 0 ? (
        <p className="mt-3 text-sm text-ink-3">No hay órdenes para mostrar.</p>
      ) : (
        <div className="mt-3 overflow-hidden rounded-2xl border border-line bg-surface">
          <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-paper-2 text-xs uppercase tracking-wide text-ink-3">
              <tr>
                <th className="px-5 py-3 font-medium">Orden</th>
                <th className="px-5 py-3 font-medium">Hora</th>
                <th className="px-5 py-3 font-medium">Empleado</th>
                <th className="px-5 py-3 text-right font-medium">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-soft">
              {detail.tickets.map((t) => (
                <tr key={t.id}>
                  <td className="px-5 py-3">
                    <Link href={`/dashboard/tickets/${t.id}`} className="font-medium text-brand hover:underline">
                      Orden #{t.number}
                    </Link>
                  </td>
                  <td className="px-5 py-3 text-ink-3 tabular-nums">{formatDate(t.createdAt)}</td>
                  <td className="px-5 py-3 text-ink-2">{t.createdByName ?? "Sin nombre"}</td>
                  <td className="px-5 py-3 text-right text-ink tabular-nums">{formatCurrency(t.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </div>
      )}

      {detail.session?.status === "open" && (
        <>
          <h2 className="font-display mt-8 text-xl text-ink">Cerrar caja de este día</h2>
          <div className="mt-3 max-w-sm rounded-2xl border border-line bg-surface p-5">
            <CloseCashForm sessionId={detail.session.id} sucursalId={sucursalId} />
          </div>
        </>
      )}

      {detail.session?.status === "closed" && (
        <Link href={`${basePath}/closed/${detail.session.id}`} className={`${primaryButtonClass} mt-8 w-auto px-6`}>
          Ver cierre y revisión de precios
        </Link>
      )}
    </div>
  );
}
