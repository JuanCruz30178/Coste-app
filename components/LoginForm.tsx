"use client";

import { useActionState } from "react";
import { loginAction, type AuthState } from "@/app/actions/auth";
import { inputClass, labelClass, primaryButtonClass } from "@/lib/ui";

export function LoginForm({ expectedRole }: { expectedRole?: "owner" | "employee" }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(loginAction, null);

  return (
    <form action={action} className="space-y-4">
      {expectedRole && <input type="hidden" name="expectedRole" value={expectedRole} />}
      <div>
        <label htmlFor="email" className={labelClass}>
          Email
        </label>
        <input id="email" name="email" type="email" required autoComplete="email" className={inputClass} />
      </div>
      <div>
        <label htmlFor="password" className={labelClass}>
          Contraseña
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className={inputClass}
        />
      </div>
      {state?.error && <p className="text-sm text-loss">{state.error}</p>}
      <button type="submit" disabled={pending} className={primaryButtonClass}>
        {pending ? "Ingresando…" : "Ingresar"}
      </button>
    </form>
  );
}
