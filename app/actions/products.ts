"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireOwnerSession } from "@/lib/auth";

export type ProductFormState = { error?: string } | null;

export async function updateProductAction(_prevState: ProductFormState, formData: FormData): Promise<ProductFormState> {
  const session = await requireOwnerSession();
  const id = String(formData.get("id") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const barcode = String(formData.get("barcode") ?? "").trim();

  if (!name) return { error: "Ingresá el nombre del producto." };

  if (barcode) {
    const conflict = await prisma.product.findFirst({
      where: { userId: session.businessId, barcode, NOT: { id } },
    });
    if (conflict) return { error: `Ese código de barras ya está asignado a "${conflict.name}".` };
  }

  const result = await prisma.product.updateMany({
    where: { id, userId: session.businessId },
    data: { name, barcode: barcode || null },
  });
  if (result.count === 0) return { error: "Producto no encontrado." };

  revalidatePath("/dashboard/stock");
  redirect("/dashboard/stock");
}
