"use client";

import { useActionState, useRef, useEffect } from "react";
import { createEmployeeAction, type AuthState } from "@/app/actions/auth";
import { inputClass, labelClass, primaryButtonClass } from "@/lib/ui";

export function EmployeeForm() {
  const [state, action, pending] = useActionState<AuthState, FormData>(createEmployeeAction, null);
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
        <label htmlFor="name" className={labelClass}>
          Nombre
        </label>
        <input id="name" name="name" type="text" required className={inputClass} />
      </div>
      <div>
        <label htmlFor="username" className={labelClass}>
          Usuario
        </label>
        <input
          id="username"
          name="username"
          type="text"
          required
          placeholder="Ej: messicoti3"
          className={inputClass}
        />
      </div>
      <div>
        <label htmlFor="password" className={labelClass}>
          Contraseña
        </label>
        <input id="password" name="password" type="password" required minLength={8} className={inputClass} />
      </div>
      {state?.error && <p className="text-sm text-loss">{state.error}</p>}
      <button type="submit" disabled={pending} className={`${primaryButtonClass} w-auto px-6`}>
        {pending ? "Creando…" : "Crear acceso"}
      </button>
    </form>
  );
}
