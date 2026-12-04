"use client";

import { useActionState, useState } from "react";
import { createTicketAction, type TicketFormState } from "@/app/actions/tickets";
import { formatCurrency } from "@/lib/format";
import { inputClass, primaryButtonClass } from "@/lib/ui";

type Row = { id: number; description: string; quantity: string; unitPrice: string; note: string };

let nextId = 1;
function emptyRow(): Row {
  return { id: nextId++, description: "", quantity: "1", unitPrice: "", note: "" };
}

export function TicketForm() {
  const [state, action, pending] = useActionState<TicketFormState, FormData>(createTicketAction, null);
  const [rows, setRows] = useState<Row[]>([emptyRow(), emptyRow()]);

  function updateRow(id: number, changes: Partial<Row>) {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...changes } : r)));
  }

  function addRow() {
    setRows((prev) => [...prev, emptyRow()]);
  }

  function removeRow(id: number) {
    setRows((prev) => (prev.length > 1 ? prev.filter((r) => r.id !== id) : prev));
  }

  const total = rows.reduce((sum, r) => sum + (Number(r.quantity) || 0) * (Number(r.unitPrice) || 0), 0);

  return (
    <form action={action} className="space-y-5">
      <div className="space-y-4">
        {rows.map((row) => (
          <div key={row.id} className="rounded-xl border border-line-soft p-3">
            <div className="grid grid-cols-[1fr_5rem_7rem_auto] items-center gap-2">
              <input
                name="description"
                type="text"
                placeholder="Producto"
                value={row.description}
                onChange={(e) => updateRow(row.id, { description: e.target.value })}
                className={inputClass}
              />
              <input
                name="quantity"
                type="number"
                min="0.01"
                step="any"
                placeholder="Cant."
                value={row.quantity}
                onChange={(e) => updateRow(row.id, { quantity: e.target.value })}
                className={`${inputClass} text-right`}
              />
              <input
                name="unitPrice"
                type="number"
                min="0"
                step="any"
                placeholder="Precio"
                value={row.unitPrice}
                onChange={(e) => updateRow(row.id, { unitPrice: e.target.value })}
                className={`${inputClass} text-right`}
              />
              <button
                type="button"
                onClick={() => removeRow(row.id)}
                className="text-xs text-loss hover:underline"
                aria-label="Quitar producto"
              >
                Quitar
              </button>
            </div>
            <input
              name="note"
              type="text"
              placeholder="Nota (opcional) — ej: le hice precio, dado como vuelto"
              value={row.note}
              onChange={(e) => updateRow(row.id, { note: e.target.value })}
              className={`${inputClass} mt-2 text-sm`}
            />
          </div>
        ))}
      </div>

      <button type="button" onClick={addRow} className="text-sm font-medium text-brand hover:text-brand-2">
        + Agregar producto
      </button>

      <div className="flex items-center justify-between border-t border-line pt-4">
        <span className="font-display text-lg text-ink">Total</span>
        <span className="font-display text-lg tabular-nums text-ink">{formatCurrency(total)}</span>
      </div>

      {state?.error && <p className="text-sm text-loss">{state.error}</p>}

      <button type="submit" disabled={pending} className={`${primaryButtonClass} w-auto px-6`}>
        {pending ? "Guardando…" : "Guardar ticket"}
      </button>
    </form>
  );
}
