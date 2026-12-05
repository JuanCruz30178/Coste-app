"use client";

import { useActionState } from "react";
import { requestPasswordResetAction, type PasswordResetState } from "@/app/actions/auth";
import { inputClass, labelClass, primaryButtonClass } from "@/lib/ui";

export function RequestResetForm() {
  const [state, action, pending] = useActionState<PasswordResetState, FormData>(requestPasswordResetAction, null);

  if (state?.success) {
    return <p className="text-sm text-profit">{state.success}</p>;
  }

  return (
    <form action={action} className="space-y-4">
      <div>
        <label htmlFor="email" className={labelClass}>
          Email
        </label>
        <input id="email" name="email" type="email" required autoComplete="email" className={inputClass} />
      </div>
      {state?.error && <p className="text-sm text-loss">{state.error}</p>}
      <button type="submit" disabled={pending} className={primaryButtonClass}>
        {pending ? "Enviando…" : "Mandar link de recuperación"}
      </button>
    </form>
  );
}
