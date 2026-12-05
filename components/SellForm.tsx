"use client";

import { useActionState } from "react";
import { registerSaleAction, type SaleState } from "@/app/actions/sales";
import { inputClass, labelClass, primaryButtonClass } from "@/lib/ui";

export function SellForm({
  productId,
  currentStock,
  suggestedPrice,
  clients = [],
}: {
  productId: string;
  currentStock: number;
  suggestedPrice: number;
  clients?: { id: string; name: string }[];
}) {
  const [state, action, pending] = useActionState<SaleState, FormData>(registerSaleAction, null);

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="productId" value={productId} />
      {clients.length > 0 && (
        <div>
          <label htmlFor="clientId" className={labelClass}>
            Proveedor (opcional)
          </label>
          <select id="clientId" name="clientId" defaultValue="" className={inputClass}>
            <option value="">Sin proveedor</option>
            {clients.map((client) => (
              <option key={client.id} value={client.id}>
                {client.name}
              </option>
            ))}
          </select>
        </div>
      )}
      <div>
        <label htmlFor="quantity" className={labelClass}>
          Cantidad vendida
        </label>
        <input
          id="quantity"
          name="quantity"
          type="number"
          step="any"
          min="0.01"
          max={currentStock}
          required
          className={inputClass}
        />
        <p className="mt-1 text-xs text-ink-3">Stock disponible: {currentStock}</p>
      </div>
      <div>
        <label htmlFor="unitPrice" className={labelClass}>
          Precio de venta (por unidad)
        </label>
        <input
          id="unitPrice"
          name="unitPrice"
          type="number"
          step="any"
          min="0"
          required
          defaultValue={suggestedPrice || undefined}
          className={inputClass}
        />
      </div>
      {state?.error && <p className="text-sm text-loss">{state.error}</p>}
      <button type="submit" disabled={pending || currentStock <= 0} className={primaryButtonClass}>
        {pending ? "Registrando…" : "Registrar venta"}
      </button>
    </form>
  );
}
