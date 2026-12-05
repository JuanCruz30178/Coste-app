"use client";

import { useActionState, useRef, useEffect } from "react";
import { createSucursalAction, type SucursalFormState } from "@/app/actions/sucursales";
import { inputClass, labelClass, primaryButtonClass } from "@/lib/ui";

export function SucursalForm() {
  const [state, action, pending] = useActionState<SucursalFormState, FormData>(createSucursalAction, null);
  const formRef = useRef<HTMLFormElement>(null);
  const wasPending = useRef(false);

  useEffect(() => {
    if (wasPending.current && !pending && !state?.error) {
      formRef.current?.reset();
    }
    wasPending.current = pending;
  }, [pending, state]);

  return (
    <form ref={formRef} action={action} className="flex flex-wrap items-end gap-3">
      <div className="min-w-[200px] flex-1">
        <label htmlFor="name" className={labelClass}>
          Nombre de la sucursal
        </label>
        <input id="name" name="name" type="text" required placeholder="Ej: Sucursal Centro" className={inputClass} />
      </div>
      <button type="submit" disabled={pending} className={`${primaryButtonClass} w-auto px-5`}>
        {pending ? "Creando…" : "Crear sucursal"}
      </button>
      {state?.error && <p className="w-full text-sm text-loss">{state.error}</p>}
    </form>
  );
}
