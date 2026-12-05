"use client";

import { useActionState } from "react";
import { addMovementAction, type CashFormState } from "@/app/actions/cash";
import { inputClass, labelClass, primaryButtonClass } from "@/lib/ui";

export function AddMovementForm({ sucursalId }: { sucursalId?: string | null } = {}) {
  const [state, action, pending] = useActionState<CashFormState, FormData>(addMovementAction, null);

  return (
    <form action={action} className="grid gap-3 sm:grid-cols-[auto_1fr_auto_auto] sm:items-end">
      <input type="hidden" name="sucursalId" value={sucursalId ?? ""} />
      <div>
        <label htmlFor="type" className={labelClass}>
          Tipo
        </label>
        <select id="type" name="type" defaultValue="expense" className={inputClass}>
          <option value="income">Ingreso</option>
          <option value="expense">Egreso</option>
        </select>
      </div>
      <div>
        <label htmlFor="description" className={labelClass}>
          Descripción
        </label>
        <input id="description" name="description" type="text" required className={inputClass} />
      </div>
      <div>
        <label htmlFor="amount" className={labelClass}>
          Monto
        </label>
        <input id="amount" name="amount" type="number" min="0.01" step="any" required className={inputClass} />
      </div>
      <button type="submit" disabled={pending} className={`${primaryButtonClass} w-auto px-5`}>
        {pending ? "Agregando…" : "Agregar"}
      </button>
      {state?.error && <p className="sm:col-span-4 text-sm text-loss">{state.error}</p>}
    </form>
  );
}
