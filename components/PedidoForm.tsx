"use client";

import { useActionState, useRef, useEffect } from "react";
import { createPedidoAction, type PedidoFormState } from "@/app/actions/pedidos";
import { inputClass, labelClass, primaryButtonClass } from "@/lib/ui";

export function PedidoForm() {
  const [state, action, pending] = useActionState<PedidoFormState, FormData>(createPedidoAction, null);
  const formRef = useRef<HTMLFormElement>(null);
  const wasPending = useRef(false);

  useEffect(() => {
    if (wasPending.current && !pending && !state?.error) {
      formRef.current?.reset();
    }
    wasPending.current = pending;
  }, [pending, state]);

  return (
    <form ref={formRef} action={action} className="space-y-4">
      <div>
        <label htmlFor="customerName" className={labelClass}>
          Cliente
        </label>
        <input id="customerName" name="customerName" type="text" required placeholder="Ej: Mariana" className={inputClass} />
      </div>
      <div>
        <label htmlFor="description" className={labelClass}>
          Pedido
        </label>
        <textarea
          id="description"
          name="description"
          rows={3}
          required
          placeholder="Ej: torta de 2kg con relleno de dulce de leche"
          className={inputClass}
        />
      </div>
      <div>
        <label htmlFor="dueDate" className={labelClass}>
          Para el día
        </label>
        <input id="dueDate" name="dueDate" type="date" required className={inputClass} />
      </div>
      {state?.error && <p className="text-sm text-loss">{state.error}</p>}
      <button type="submit" disabled={pending} className={`${primaryButtonClass} w-auto px-6`}>
        {pending ? "Guardando…" : "Agregar pedido"}
      </button>
    </form>
  );
}
