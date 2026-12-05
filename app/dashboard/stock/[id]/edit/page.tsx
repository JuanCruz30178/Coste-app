import Link from "next/link";
import { notFound } from "next/navigation";
import { requireOwnerSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { ProductForm } from "@/components/ProductForm";

export default async function EditProductPage(props: PageProps<"/dashboard/stock/[id]/edit">) {
  const { id } = await props.params;
  const session = await requireOwnerSession();

  const product = await prisma.product.findFirst({ where: { id, userId: session.businessId } });
  if (!product) notFound();

  return (
    <div className="mx-auto max-w-md">
      <Link href="/dashboard/stock" className="text-sm text-ink-3 hover:text-ink">
        ← Inventario
      </Link>
      <h1 className="font-display mt-3 text-2xl text-ink">Editar producto</h1>
      <div className="mt-6 rounded-2xl border border-line bg-surface p-6 shadow-sm">
        <ProductForm
          productId={product.id}
          defaultValues={{
            name: product.name,
            barcode: product.barcode ?? "",
            unitCost: product.lastUnitCost.toNumber(),
            unitPrice: product.lastUnitPrice.toNumber(),
          }}
        />
      </div>
    </div>
  );
}
