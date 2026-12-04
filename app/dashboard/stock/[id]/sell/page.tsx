import Link from "next/link";
import { notFound } from "next/navigation";
import { requireOwnerSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatCurrency } from "@/lib/format";
import { SellForm } from "@/components/SellForm";

export default async function SellProductPage(props: PageProps<"/dashboard/stock/[id]/sell">) {
  const { id } = await props.params;
  const session = await requireOwnerSession();

  const [product, clients] = await Promise.all([
    prisma.product.findFirst({ where: { id, userId: session.businessId } }),
    prisma.client.findMany({ where: { userId: session.businessId }, orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  if (!product) notFound();

  return (
    <div className="mx-auto max-w-md">
      <Link href="/dashboard/stock" className="text-sm text-ink-3 hover:text-ink">
        ← Inventario
      </Link>
      <h1 className="font-display mt-3 text-2xl text-ink">{product.name}</h1>
      <p className="mt-1 text-sm text-ink-3">
        Último costo registrado: {formatCurrency(product.lastUnitCost.toNumber())}
      </p>
      <div className="mt-6 rounded-2xl border border-line bg-surface p-6 shadow-sm">
        <SellForm
          productId={product.id}
          currentStock={product.currentStock.toNumber()}
          suggestedPrice={product.lastUnitPrice.toNumber()}
          clients={clients}
        />
      </div>
    </div>
  );
}
