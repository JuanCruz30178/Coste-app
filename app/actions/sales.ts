"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireOwnerSession } from "@/lib/auth";
import { registerSale } from "@/lib/inventory";

export type SaleState = { error?: string } | null;

export async function registerSaleAction(_prevState: SaleState, formData: FormData): Promise<SaleState> {
  const session = await requireOwnerSession();
  const productId = String(formData.get("productId") ?? "");
  const clientId = String(formData.get("clientId") ?? "") || null;
  const quantity = Number(formData.get("quantity"));
  const unitPrice = Number(formData.get("unitPrice"));

  if (!productId) return { error: "Producto inválido." };
  if (!Number.isFinite(quantity) || !Number.isFinite(unitPrice)) {
    return { error: "Ingresá cantidad y precio válidos." };
  }

  const result = await registerSale(session.businessId, productId, quantity, unitPrice, clientId);
  if (!result.ok) return { error: result.error };

  revalidatePath("/dashboard/stock");
  redirect("/dashboard/stock");
}
