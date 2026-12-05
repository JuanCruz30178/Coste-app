"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { submitQuickSale } from "@/app/actions/quickSale";
import { formatCurrency } from "@/lib/format";
import { inputClass, labelClass, primaryButtonClass } from "@/lib/ui";

type ProductHit = { id: string; name: string; barcode: string | null; currentStock: number; lastUnitPrice: number };
type CartLine = { productId: string; name: string; quantity: number; unitPrice: number; maxStock: number };

export function QuickSale({ clients }: { clients: { id: string; name: string }[] }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<ProductHit[]>([]);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [clientId, setClientId] = useState("");
  const [status, setStatus] = useState<{ type: "idle" | "error" | "success"; message?: string }>({ type: "idle" });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!query.trim()) {
      setSuggestions([]);
      return;
    }
    const handle = setTimeout(async () => {
      const res = await fetch(`/api/products/search?q=${encodeURIComponent(query.trim())}`);
      const data = await res.json();
      if (data.ok) setSuggestions(data.products as ProductHit[]);
    }, 200);
    return () => clearTimeout(handle);
  }, [query]);

  function addToCart(product: ProductHit) {
    setCart((prev) => {
      const existing = prev.find((l) => l.productId === product.id);
      if (existing) {
        return prev.map((l) => (l.productId === product.id ? { ...l, quantity: l.quantity + 1 } : l));
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          quantity: 1,
          unitPrice: product.lastUnitPrice,
          maxStock: product.currentStock,
        },
      ];
    });
    setQuery("");
    setSuggestions([]);
    setStatus({ type: "idle" });
    inputRef.current?.focus();
  }

  async function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key !== "Enter") return;
    e.preventDefault();
    const code = query.trim();
    if (!code) return;

    const byBarcode = await fetch(`/api/products/search?barcode=${encodeURIComponent(code)}`);
    const barcodeData = await byBarcode.json();
    if (barcodeData.ok && barcodeData.products.length === 1) {
      addToCart(barcodeData.products[0]);
      return;
    }

    if (suggestions.length === 1) {
      addToCart(suggestions[0]);
      return;
    }

    setStatus({ type: "error", message: `No encontré ningún producto para "${code}".` });
  }

  function updateLine(productId: string, changes: Partial<Pick<CartLine, "quantity" | "unitPrice">>) {
    setCart((prev) => prev.map((l) => (l.productId === productId ? { ...l, ...changes } : l)));
  }

  function removeLine(productId: string) {
    setCart((prev) => prev.filter((l) => l.productId !== productId));
  }

  const total = cart.reduce((sum, l) => sum + l.quantity * l.unitPrice, 0);

  async function handleCheckout() {
    if (cart.length === 0) return;
    setSubmitting(true);
    setStatus({ type: "idle" });
    const result = await submitQuickSale(
      clientId || null,
      cart.map((l) => ({ productId: l.productId, quantity: l.quantity, unitPrice: l.unitPrice })),
    );
    setSubmitting(false);
    if (result.ok) {
      setStatus({ type: "success", message: "Venta registrada." });
      setCart([]);
      setClientId("");
      router.refresh();
      inputRef.current?.focus();
    } else {
      setStatus({ type: "error", message: result.error });
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
      <div>
        <label htmlFor="scan" className={labelClass}>
          Escanear código de barras o buscar por nombre
        </label>
        <input
          ref={inputRef}
          id="scan"
          type="text"
          autoComplete="off"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Escaneá o escribí el nombre del producto…"
          className={inputClass}
        />

        {suggestions.length > 0 && (
          <ul className="mt-2 divide-y divide-line-soft rounded-xl border border-line bg-surface">
            {suggestions.map((product) => (
              <li key={product.id}>
                <button
                  type="button"
                  onClick={() => addToCart(product)}
                  className="flex w-full items-center justify-between px-4 py-2.5 text-left text-sm hover:bg-paper-2"
                >
                  <span className="text-ink">{product.name}</span>
                  <span className="text-ink-3">
                    Stock {product.currentStock} · {formatCurrency(product.lastUnitPrice)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}

        {status.type === "error" && <p className="mt-2 text-sm text-loss">{status.message}</p>}
        {status.type === "success" && <p className="mt-2 text-sm text-profit">{status.message}</p>}
      </div>

      <div>
        <label htmlFor="client" className={labelClass}>
          Proveedor (opcional)
        </label>
        <select
          id="client"
          value={clientId}
          onChange={(e) => setClientId(e.target.value)}
          className={inputClass}
        >
          <option value="">Sin proveedor</option>
          {clients.map((client) => (
            <option key={client.id} value={client.id}>
              {client.name}
            </option>
          ))}
        </select>
      </div>

      <div className="lg:col-span-2">
        {cart.length === 0 ? (
          <p className="rounded-xl border border-dashed border-line bg-surface px-4 py-8 text-center text-sm text-ink-3">
            El carrito está vacío. Escaneá o buscá un producto para agregarlo.
          </p>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-line bg-surface">
            <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-paper-2 text-xs uppercase tracking-wide text-ink-3">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Producto</th>
                  <th className="px-4 py-2.5 text-right font-medium">Cant.</th>
                  <th className="px-4 py-2.5 text-right font-medium">Precio u.</th>
                  <th className="px-4 py-2.5 text-right font-medium">Subtotal</th>
                  <th className="px-4 py-2.5"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line-soft">
                {cart.map((line) => (
                  <tr key={line.productId}>
                    <td className="px-4 py-2.5 text-ink">{line.name}</td>
                    <td className="px-4 py-2.5 text-right">
                      <input
                        type="number"
                        min="0.01"
                        max={line.maxStock}
                        step="any"
                        value={line.quantity}
                        onChange={(e) => updateLine(line.productId, { quantity: Number(e.target.value) })}
                        className="w-20 rounded border border-line px-2 py-1 text-right tabular-nums"
                      />
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <input
                        type="number"
                        min="0"
                        step="any"
                        value={line.unitPrice}
                        onChange={(e) => updateLine(line.productId, { unitPrice: Number(e.target.value) })}
                        className="w-24 rounded border border-line px-2 py-1 text-right tabular-nums"
                      />
                    </td>
                    <td className="px-4 py-2.5 text-right text-ink-2 tabular-nums">
                      {formatCurrency(line.quantity * line.unitPrice)}
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => removeLine(line.productId)}
                        className="text-xs text-loss hover:underline"
                      >
                        Quitar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
            <div className="flex items-center justify-between border-t border-line px-4 py-4">
              <span className="font-display text-lg text-ink">Total</span>
              <span className="font-display text-lg tabular-nums text-ink">{formatCurrency(total)}</span>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={handleCheckout}
          disabled={cart.length === 0 || submitting}
          className={`${primaryButtonClass} mt-4 w-auto px-6`}
        >
          {submitting ? "Registrando…" : "Finalizar venta"}
        </button>
      </div>
    </div>
  );
}
