import { UploadForm } from "@/components/UploadForm";

export default function StockUploadPage() {
  return (
    <div className="mx-auto max-w-xl">
      <h1 className="font-display text-3xl text-ink">Subí stock recibido</h1>
      <p className="mt-2 text-sm text-ink-3">
        Subí el remito o la lista de lo que te llegó. Las cantidades se suman al stock acumulado de cada
        producto — si el producto ya existe (por nombre), se junta con lo que ya tenías.
      </p>
      <div className="mt-8 rounded-2xl border border-line bg-surface p-6 shadow-sm">
        <UploadForm
          mode="stock"
          endpoint="/api/stock-upload"
          resultsHref="/dashboard/stock"
          resultsLabel="Ver inventario actualizado"
        />
      </div>
    </div>
  );
}
