"use client";

import { useMemo, useState, useTransition } from "react";
import { togglePedidoStatusAction, deletePedidoAction } from "@/app/actions/pedidos";

export type PedidoRow = {
  id: string;
  customerName: string;
  description: string;
  dueDate: string; // ISO date
  status: string;
  createdByName: string | null;
};

const WEEKDAYS = ["Lu", "Ma", "Mi", "Ju", "Vi", "Sá", "Do"];
const MONTH_NAMES = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
];

function toDateKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function daysUntil(due: Date) {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const target = new Date(due.getFullYear(), due.getMonth(), due.getDate());
  return Math.round((target.getTime() - start.getTime()) / 86400000);
}

export function PedidoBoard({ pedidos }: { pedidos: PedidoRow[] }) {
  const [cursor, setCursor] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [isPending, startTransition] = useTransition();

  const byDate = useMemo(() => {
    const map = new Map<string, PedidoRow[]>();
    for (const p of pedidos) {
      const key = toDateKey(new Date(p.dueDate));
      map.set(key, [...(map.get(key) ?? []), p]);
    }
    return map;
  }, [pedidos]);

  const pending = pedidos.filter((p) => p.status === "pending");
  const soon = pending.filter((p) => {
    const d = daysUntil(new Date(p.dueDate));
    return d <= 3;
  });
  const sortedSoon = [...soon].sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());

  const gridCells = useMemo(() => {
    const year = cursor.getFullYear();
    const month = cursor.getMonth();
    const firstDay = new Date(year, month, 1);
    const startOffset = (firstDay.getDay() + 6) % 7; // Monday-first
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: { date: Date | null }[] = [];
    for (let i = 0; i < startOffset; i++) cells.push({ date: null });
    for (let d = 1; d <= daysInMonth; d++) cells.push({ date: new Date(year, month, d) });
    while (cells.length % 7 !== 0) cells.push({ date: null });
    return cells;
  }, [cursor]);

  function toggle(id: string) {
    startTransition(async () => {
      await togglePedidoStatusAction(id);
    });
  }

  function remove(id: string) {
    startTransition(async () => {
      await deletePedidoAction(id);
    });
  }

  const todayKey = toDateKey(new Date());

  return (
    <div>
      {sortedSoon.length > 0 && (
        <div className="mb-6 rounded-2xl border border-gold/40 bg-gold-soft px-4 py-3">
          <p className="text-sm font-medium text-ink">Pedidos próximos a vencer</p>
          <ul className="mt-2 space-y-1 text-sm text-ink-2">
            {sortedSoon.map((p) => {
              const d = daysUntil(new Date(p.dueDate));
              return (
                <li key={p.id}>
                  <span className={d < 0 ? "font-medium text-loss" : "font-medium text-ink"}>
                    {d < 0 ? `Venció hace ${Math.abs(d)} día(s)` : d === 0 ? "Hoy" : d === 1 ? "Mañana" : `En ${d} días`}
                  </span>
                  {" — "}
                  {p.customerName}: {p.description}
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <div className="rounded-2xl border border-line bg-surface p-4">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))}
            className="rounded-full px-2 py-1 text-ink-2 hover:bg-paper-2"
            aria-label="Mes anterior"
          >
            ←
          </button>
          <p className="font-display text-lg text-ink">
            {MONTH_NAMES[cursor.getMonth()]} {cursor.getFullYear()}
          </p>
          <button
            type="button"
            onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))}
            className="rounded-full px-2 py-1 text-ink-2 hover:bg-paper-2"
            aria-label="Mes siguiente"
          >
            →
          </button>
        </div>

        <div className="mt-3 grid grid-cols-7 gap-1 text-center text-xs text-ink-3">
          {WEEKDAYS.map((w) => (
            <div key={w} className="py-1">{w}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {gridCells.map((cell, i) => {
            if (!cell.date) return <div key={i} className="aspect-square" />;
            const key = toDateKey(cell.date);
            const items = byDate.get(key) ?? [];
            const isToday = key === todayKey;
            const hasPendingNear = items.some((p) => p.status === "pending" && daysUntil(new Date(p.dueDate)) <= 3);
            return (
              <div
                key={i}
                className={`aspect-square rounded-lg border p-1 text-left text-xs ${
                  hasPendingNear
                    ? "border-gold/50 bg-gold-soft"
                    : items.length > 0
                      ? "border-brand/30 bg-brand-soft"
                      : "border-line-soft"
                } ${isToday ? "ring-2 ring-brand" : ""}`}
              >
                <div className="text-ink-3">{cell.date.getDate()}</div>
                {items.slice(0, 2).map((p) => (
                  <div key={p.id} className={`truncate ${p.status === "done" ? "text-ink-3 line-through" : "text-ink-2"}`}>
                    {p.customerName}
                  </div>
                ))}
                {items.length > 2 && <div className="text-ink-3">+{items.length - 2}</div>}
              </div>
            );
          })}
        </div>
      </div>

      <h2 className="font-display mt-8 text-xl text-ink">Todos los pedidos</h2>
      {pedidos.length === 0 ? (
        <p className="mt-3 text-sm text-ink-3">Todavía no hay pedidos cargados.</p>
      ) : (
        <div className="mt-3 overflow-hidden rounded-2xl border border-line bg-surface">
          <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-paper-2 text-xs uppercase tracking-wide text-ink-3">
              <tr>
                <th className="px-5 py-3 font-medium">Cliente</th>
                <th className="px-5 py-3 font-medium">Pedido</th>
                <th className="px-5 py-3 font-medium">Para el día</th>
                <th className="px-5 py-3 font-medium"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-soft">
              {[...pedidos]
                .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
                .map((p) => {
                  const d = daysUntil(new Date(p.dueDate));
                  const near = p.status === "pending" && d <= 3;
                  return (
                    <tr key={p.id} className={p.status === "done" ? "opacity-50" : ""}>
                      <td className="px-5 py-3 text-ink">{p.customerName}</td>
                      <td className={`px-5 py-3 ${p.status === "done" ? "text-ink-3 line-through" : "text-ink-2"}`}>
                        {p.description}
                        {p.createdByName && <p className="mt-0.5 text-xs text-ink-3">Cargado por {p.createdByName}</p>}
                      </td>
                      <td className={`px-5 py-3 tabular-nums ${near ? "font-medium text-loss" : "text-ink-2"}`}>
                        {new Date(p.dueDate).toLocaleDateString("es-AR")}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => toggle(p.id)}
                          className="mr-3 text-brand hover:underline"
                        >
                          {p.status === "done" ? "Marcar pendiente" : "Marcar listo"}
                        </button>
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => remove(p.id)}
                          className="text-loss hover:underline"
                        >
                          Eliminar
                        </button>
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
