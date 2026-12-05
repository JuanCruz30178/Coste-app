"use client";

import { useActionState } from "react";
import { closeSessionAction, type CashFormState } from "@/app/actions/cash";
import { inputClass, labelClass } from "@/lib/ui";

export function CloseCashForm({ sessionId, sucursalId }: { sessionId: string; sucursalId?: string | null }) {
  const [state, action, pending] = useActionState<CashFormState, FormData>(closeSessionAction, null);

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="sessionId" value={sessionId} />
      <input type="hidden" name="sucursalId" value={sucursalId ?? ""} />
      <div>
        <label htmlFor="closingCounted" className={labelClass}>
          Efectivo contado al cerrar
        </label>
        <input
          id="closingCounted"
          name="closingCounted"
          type="number"
          min="0"
          step="any"
          required
          className={inputClass}
        />
      </div>
      {state?.error && <p className="text-sm text-loss">{state.error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="inline-flex w-auto items-center justify-center rounded-lg border border-loss px-4 py-2 text-sm font-semibold text-loss transition hover:bg-loss hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Cerrando…" : "Cerrar caja"}
      </button>
    </form>
  );
}
