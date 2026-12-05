import Link from "next/link";
import { requireOwnerSession } from "@/lib/auth";
import { ProductScanner } from "@/components/ProductScanner";

export default async function CargarProductoPage() {
  await requireOwnerSession();

  return (
    <div className="mx-auto max-w-lg">
      <Link href="/dashboard/stock" className="text-sm text-ink-3 hover:text-ink">
        ← Inventario
      </Link>
      <h1 className="font-display mt-3 text-2xl text-ink">Cargar producto</h1>
      <p className="mt-1 text-sm text-ink-3">
        Escaneá el código de barras con la cámara. Si el producto ya existe, le sumás stock; si es nuevo, lo creás.
      </p>
      <div className="mt-6">
        <ProductScanner />
      </div>
    </div>
  );
}
