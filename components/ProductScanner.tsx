"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { scanProductAction, type ScanProductState } from "@/app/actions/products";
import { inputClass, labelClass, primaryButtonClass, secondaryButtonClass } from "@/lib/ui";
import { BarcodeScannerModal } from "@/components/BarcodeScannerModal";

type Lookup =
  | { state: "idle" }
  | { state: "loading" }
  | { state: "found"; product: { name: string; currentStock: number; lastUnitPrice: number } }
  | { state: "notfound" };

export function ProductScanner() {
  const [formState, formAction, pending] = useActionState<ScanProductState, FormData>(scanProductAction, null);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [barcode, setBarcode] = useState("");
  const [lookup, setLookup] = useState<Lookup>({ state: "idle" });
  const formRef = useRef<HTMLFormElement>(null);
  const barcodeInputRef = useRef<HTMLInputElement>(null);
  const wasPending = useRef(false);

  useEffect(() => {
    if (wasPending.current && !pending && formState?.success) {
      setBarcode("");
      setLookup({ state: "idle" });
      formRef.current?.reset();
      barcodeInputRef.current?.focus();
    }
    wasPending.current = pending;
  }, [pending, formState]);

  async function lookupBarcode(code: string) {
    setBarcode(code);
    setLookup({ state: "loading" });
    const res = await fetch(`/api/products/search?barcode=${encodeURIComponent(code)}`);
    const data = await res.json();
    if (data.ok && data.products.length === 1) {
      const p = data.products[0];
      setLookup({ state: "found", product: { name: p.name, currentStock: p.currentStock, lastUnitPrice: p.lastUnitPrice } });
    } else {
      setLookup({ state: "notfound" });
    }
  }

  function handleDetected(code: string) {
    setScannerOpen(false);
    lookupBarcode(code);
  }

  return (
    <div className="space-y-5">
      <div>
        <label htmlFor="scanBarcode" className={labelClass}>
          Código de barras
        </label>
        <div className="flex gap-2">
          <input
            ref={barcodeInputRef}
            id="scanBarcode"
            type="text"
            autoComplete="off"
            value={barcode}
            onChange={(e) => setBarcode(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== "Enter") return;
              e.preventDefault();
              if (barcode.trim()) lookupBarcode(barcode.trim());
            }}
            placeholder="Escaneá con la cámara o escribilo y Enter"
            className={`${inputClass} flex-1`}
          />
          <button
            type="button"
            onClick={() => setScannerOpen(true)}
            className={`${secondaryButtonClass} w-auto shrink-0 whitespace-nowrap`}
          >
            📷 Cámara
          </button>
        </div>
      </div>

      {scannerOpen && <BarcodeScannerModal onDetected={handleDetected} onClose={() => setScannerOpen(false)} />}

      {lookup.state === "loading" && <p className="text-sm text-ink-3">Buscando…</p>}

      {(lookup.state === "found" || lookup.state === "notfound") && (
        <form key={barcode} ref={formRef} action={formAction} className="space-y-4 rounded-2xl border border-line bg-surface p-5">
          <input type="hidden" name="barcode" value={barcode} />

          {lookup.state === "found" ? (
            <p className="text-sm text-ink-2">
              Ya existe: <span className="font-medium text-ink">{lookup.product.name}</span> — stock actual{" "}
              {lookup.product.currentStock}
            </p>
          ) : (
            <div>
              <label htmlFor="name" className={labelClass}>
                Nombre del producto
              </label>
              <input
                id="name"
                name="name"
                type="text"
                required
                className={inputClass}
                placeholder="Es un código nuevo — ¿cómo se llama?"
              />
            </div>
          )}

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label htmlFor="quantity" className={labelClass}>
                Cantidad
              </label>
              <input id="quantity" name="quantity" type="number" min="0.01" step="any" required defaultValue="1" className={inputClass} />
            </div>
            <div>
              <label htmlFor="unitCost" className={labelClass}>
                Costo u.
              </label>
              <input id="unitCost" name="unitCost" type="number" min="0" step="any" required className={inputClass} />
            </div>
            <div>
              <label htmlFor="unitPrice" className={labelClass}>
                Precio u.
              </label>
              <input
                id="unitPrice"
                name="unitPrice"
                type="number"
                min="0"
                step="any"
                required
                defaultValue={lookup.state === "found" ? lookup.product.lastUnitPrice : undefined}
                className={inputClass}
              />
            </div>
          </div>

          {formState?.error && <p className="text-sm text-loss">{formState.error}</p>}

          <button type="submit" disabled={pending} className={`${primaryButtonClass} w-auto px-6`}>
            {pending ? "Guardando…" : lookup.state === "found" ? "Sumar stock" : "Crear producto"}
          </button>
        </form>
      )}

      {lookup.state === "idle" && formState?.success && <p className="text-sm text-profit">{formState.success}</p>}
    </div>
  );
}
