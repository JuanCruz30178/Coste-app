"use client";

import { useActionState } from "react";
import type { ClientFormState } from "@/app/actions/clients";
import { inputClass, labelClass, primaryButtonClass } from "@/lib/ui";

export function ClientForm({
  action,
  submitLabel,
  defaultValues,
  clientId,
}: {
  action: (prevState: ClientFormState, formData: FormData) => Promise<ClientFormState>;
  submitLabel: string;
  defaultValues?: { name: string; phone: string; email: string; notes: string };
  clientId?: string;
}) {
  const [state, formAction, pending] = useActionState<ClientFormState, FormData>(action, null);

  return (
    <form action={formAction} className="space-y-4">
      {clientId && <input type="hidden" name="id" value={clientId} />}
      <div>
        <label htmlFor="name" className={labelClass}>
          Nombre
        </label>
        <input
          id="name"
          name="name"
          type="text"
          required
          defaultValue={defaultValues?.name}
          className={inputClass}
        />
      </div>
      <div>
        <label htmlFor="phone" className={labelClass}>
          Teléfono
        </label>
        <input id="phone" name="phone" type="text" defaultValue={defaultValues?.phone} className={inputClass} />
      </div>
      <div>
        <label htmlFor="email" className={labelClass}>
          Email
        </label>
        <input id="email" name="email" type="email" defaultValue={defaultValues?.email} className={inputClass} />
      </div>
      <div>
        <label htmlFor="notes" className={labelClass}>
          Notas
        </label>
        <textarea id="notes" name="notes" rows={3} defaultValue={defaultValues?.notes} className={inputClass} />
      </div>
      {state?.error && <p className="text-sm text-loss">{state.error}</p>}
      <button type="submit" disabled={pending} className={primaryButtonClass}>
        {pending ? "Guardando…" : submitLabel}
      </button>
    </form>
  );
}
