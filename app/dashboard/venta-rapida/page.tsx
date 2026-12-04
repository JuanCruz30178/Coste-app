import { requireOwnerSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { QuickSale } from "@/components/QuickSale";

export default async function QuickSalePage() {
  const session = await requireOwnerSession();

  const clients = await prisma.client.findMany({
    where: { userId: session.businessId },
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });

  return (
    <div>
      <h1 className="font-display text-3xl text-ink">Venta rápida</h1>
      <p className="mt-2 text-sm text-ink-3">
        Escaneá el código de barras del producto (o buscalo por nombre) para armar la venta. El stock se
        descuenta al confirmar.
      </p>
      <div className="mt-6">
        <QuickSale clients={clients} />
      </div>
    </div>
  );
}
