"use client";

import { useActionState } from "react";
import { openSessionAction, type CashFormState } from "@/app/actions/cash";
import { inputClass, labelClass, primaryButtonClass } from "@/lib/ui";

export function OpenCashForm({ sucursalId }: { sucursalId?: string | null } = {}) {
  const [state, action, pending] = useActionState<CashFormState, FormData>(openSessionAction, null);

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="sucursalId" value={sucursalId ?? ""} />
      <div>
        <label htmlFor="openingBalance" className={labelClass}>
          Saldo inicial en caja
        </label>
        <input
          id="openingBalance"
          name="openingBalance"
          type="number"
          min="0"
          step="any"
          required
          defaultValue={0}
          className={inputClass}
        />
      </div>
      {state?.error && <p className="text-sm text-loss">{state.error}</p>}
      <button type="submit" disabled={pending} className={primaryButtonClass}>
        {pending ? "Abriendo…" : "Abrir caja"}
      </button>
    </form>
  );
}
