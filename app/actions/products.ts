"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireOwnerSession, requireSession } from "@/lib/auth";
import { createOrRestockProduct } from "@/lib/inventory";

export type ProductFormState = { error?: string } | null;

export type ScanProductState = { error?: string; needsName?: boolean; success?: string } | null;

export async function scanProductAction(_prevState: ScanProductState, formData: FormData): Promise<ScanProductState> {
  const session = await requireSession();

  const barcode = String(formData.get("barcode") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();
  const quantity = Number(formData.get("quantity"));
  const unitCost = Number(formData.get("unitCost"));
  const unitPrice = Number(formData.get("unitPrice"));

  const result = await createOrRestockProduct(session.businessId, { barcode, name, quantity, unitCost, unitPrice });

  if (!result.ok) {
    return { error: result.error, needsName: !name };
  }

  revalidatePath("/dashboard/stock");
  revalidatePath("/empleados/productos");
  return { success: `"${result.productName}" cargado — stock sumado.` };
}

export async function updateProductAction(_prevState: ProductFormState, formData: FormData): Promise<ProductFormState> {
  const session = await requireOwnerSession();
  const id = String(formData.get("id") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const barcode = String(formData.get("barcode") ?? "").trim();
  const unitCost = Number(formData.get("unitCost"));
  const unitPrice = Number(formData.get("unitPrice"));

  if (!name) return { error: "Ingresá el nombre del producto." };
  if (!Number.isFinite(unitCost) || unitCost < 0) return { error: "Ingresá un costo válido." };
  if (!Number.isFinite(unitPrice) || unitPrice < 0) return { error: "Ingresá un precio de venta válido." };

  if (barcode) {
    const conflict = await prisma.product.findFirst({
      where: { userId: session.businessId, barcode, NOT: { id } },
    });
    if (conflict) return { error: `Ese código de barras ya está asignado a "${conflict.name}".` };
  }

  const result = await prisma.product.updateMany({
    where: { id, userId: session.businessId },
    data: { name, barcode: barcode || null, lastUnitCost: unitCost, lastUnitPrice: unitPrice },
  });
  if (result.count === 0) return { error: "Producto no encontrado." };

  revalidatePath("/dashboard/stock");
  redirect("/dashboard/stock");
}
