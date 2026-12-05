"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { createTicketAction, type TicketFormState } from "@/app/actions/tickets";
import { formatCurrency } from "@/lib/format";
import { inputClass, primaryButtonClass } from "@/lib/ui";

type Line = { id: number; description: string; unitPrice: string; note: string };

let nextId = 1;

export function TicketForm() {
  const [state, action, pending] = useActionState<TicketFormState, FormData>(createTicketAction, null);
  const [lines, setLines] = useState<Line[]>([]);
  const [description, setDescription] = useState("");
  const [unitPrice, setUnitPrice] = useState("");
  const [note, setNote] = useState("");
  const descRef = useRef<HTMLInputElement>(null);
  const wasPending = useRef(false);

  useEffect(() => {
    if (wasPending.current && !pending && state?.error) {
      // keep the committed lines so the user doesn't lose them on a validation error
    }
    wasPending.current = pending;
  }, [pending, state]);

  function addLine() {
    const desc = description.trim();
    if (!desc || !unitPrice.trim()) return;
    setLines((prev) => [...prev, { id: nextId++, description: desc, unitPrice, note: note.trim() }]);
    setDescription("");
    setUnitPrice("");
    setNote("");
    descRef.current?.focus();
  }

  function removeLine(id: number) {
    setLines((prev) => prev.filter((l) => l.id !== id));
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter") {
      e.preventDefault();
      addLine();
    }
  }

  const total = lines.reduce((sum, l) => sum + (Number(l.unitPrice) || 0), 0);

  return (
    <form action={action} className="space-y-5">
      <div className="space-y-2 rounded-xl border border-line-soft p-3">
        <div className="flex gap-2">
          <input
            ref={descRef}
            type="text"
            placeholder="¿Qué se lleva? Ej: 2 gaseosas 2L"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            onKeyDown={handleKeyDown}
            className={`${inputClass} flex-[2] py-3.5 text-base`}
          />
          <input
            type="number"
            min="0"
            step="any"
            placeholder="Precio"
            value={unitPrice}
            onChange={(e) => setUnitPrice(e.target.value)}
            onKeyDown={handleKeyDown}
            className={`${inputClass} flex-1 py-3.5 text-right text-base`}
          />
        </div>
        <input
          type="text"
          placeholder="Nota (opcional) — ej: le hice precio, dado como vuelto"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          onKeyDown={handleKeyDown}
          className={`${inputClass} text-sm`}
        />
        <button
          type="button"
          onClick={addLine}
          disabled={!description.trim() || !unitPrice.trim()}
          className={`${primaryButtonClass} w-auto px-5 disabled:opacity-40`}
        >
          + Agregar a la orden
        </button>
      </div>

      {lines.length > 0 && (
        <div className="divide-y divide-line-soft rounded-xl border border-line-soft">
          {lines.map((l) => (
            <div key={l.id} className="flex items-center justify-between gap-3 px-4 py-2.5">
              <div className="min-w-0">
                <p className="truncate text-sm text-ink">{l.description}</p>
                {l.note && <p className="truncate text-xs text-ink-3">{l.note}</p>}
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <span className="text-sm tabular-nums text-ink-2">{formatCurrency(Number(l.unitPrice) || 0)}</span>
                <button type="button" onClick={() => removeLine(l.id)} className="text-xs text-loss hover:underline">
                  Quitar
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {lines.map((l) => (
        <input type="hidden" key={`d-${l.id}`} name="description" value={l.description} />
      ))}
      {lines.map((l) => (
        <input type="hidden" key={`q-${l.id}`} name="quantity" value="1" />
      ))}
      {lines.map((l) => (
        <input type="hidden" key={`p-${l.id}`} name="unitPrice" value={l.unitPrice} />
      ))}
      {lines.map((l) => (
        <input type="hidden" key={`n-${l.id}`} name="note" value={l.note} />
      ))}

      <div className="flex items-center justify-between border-t border-line pt-4">
        <span className="font-display text-lg text-ink">Total</span>
        <span className="font-display text-lg tabular-nums text-ink">{formatCurrency(total)}</span>
      </div>

      {state?.error && <p className="text-sm text-loss">{state.error}</p>}

      <button type="submit" disabled={pending || lines.length === 0} className={`${primaryButtonClass} w-auto px-6`}>
        {pending ? "Guardando…" : "Guardar orden"}
      </button>
    </form>
  );
}
