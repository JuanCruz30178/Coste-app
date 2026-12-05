"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { resetEmployeePasswordAction, type PasswordResetState } from "@/app/actions/auth";
import { inputClass, primaryButtonClass } from "@/lib/ui";

export function ResetEmployeePasswordButton({ employeeId }: { employeeId: string }) {
  const [open, setOpen] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const [state, action, pending] = useActionState<PasswordResetState, FormData>(resetEmployeePasswordAction, null);
  const formRef = useRef<HTMLFormElement>(null);
  const wasPending = useRef(false);

  useEffect(() => {
    if (wasPending.current && !pending && state?.success) {
      formRef.current?.reset();
      setOpen(false);
      setJustSaved(true);
    }
    wasPending.current = pending;
  }, [pending, state]);

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => {
          setJustSaved(false);
          setOpen(true);
        }}
        className="text-sm text-brand hover:underline"
      >
        {justSaved ? "✓ Contraseña actualizada" : "Restablecer contraseña"}
      </button>
    );
  }

  return (
    <form ref={formRef} action={action} className="flex items-center justify-end gap-2">
      <input type="hidden" name="employeeId" value={employeeId} />
      <input
        name="password"
        type="password"
        required
        minLength={8}
        placeholder="Nueva contraseña"
        className={`${inputClass} w-40 py-1.5 text-sm`}
      />
      <button type="submit" disabled={pending} className={`${primaryButtonClass} w-auto px-3 py-1.5 text-xs`}>
        {pending ? "…" : "Guardar"}
      </button>
      <button type="button" onClick={() => setOpen(false)} className="text-xs text-ink-3 hover:text-ink">
        Cancelar
      </button>
      {state?.error && <span className="text-xs text-loss">{state.error}</span>}
    </form>
  );
}
