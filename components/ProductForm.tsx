"use client";

import { useActionState } from "react";
import { updateProductAction, type ProductFormState } from "@/app/actions/products";
import { inputClass, labelClass, primaryButtonClass } from "@/lib/ui";

export function ProductForm({
  productId,
  defaultValues,
}: {
  productId: string;
  defaultValues: { name: string; barcode: string };
}) {
  const [state, formAction, pending] = useActionState<ProductFormState, FormData>(updateProductAction, null);

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="id" value={productId} />
      <div>
        <label htmlFor="name" className={labelClass}>
          Nombre
        </label>
        <input id="name" name="name" type="text" required defaultValue={defaultValues.name} className={inputClass} />
      </div>
      <div>
        <label htmlFor="barcode" className={labelClass}>
          Código de barras
        </label>
        <input
          id="barcode"
          name="barcode"
          type="text"
          defaultValue={defaultValues.barcode}
          placeholder="Escaneá o escribilo acá"
          className={inputClass}
        />
      </div>
      {state?.error && <p className="text-sm text-loss">{state.error}</p>}
      <button type="submit" disabled={pending} className={primaryButtonClass}>
        {pending ? "Guardando…" : "Guardar cambios"}
      </button>
    </form>
  );
}
