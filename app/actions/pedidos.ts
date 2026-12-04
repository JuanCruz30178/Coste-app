"use server";

import { revalidatePath } from "next/cache";
import { requireSession } from "@/lib/auth";
import { createPedido, togglePedidoStatus, deletePedido } from "@/lib/pedidos";

export type PedidoFormState = { error?: string } | null;

function paths(session: { role: "owner" | "employee" }) {
  return session.role === "employee" ? ["/empleados/pedidos"] : ["/dashboard/pedidos"];
}

export async function createPedidoAction(_prevState: PedidoFormState, formData: FormData): Promise<PedidoFormState> {
  const session = await requireSession();

  const customerName = String(formData.get("customerName") ?? "");
  const description = String(formData.get("description") ?? "");
  const dueDateRaw = String(formData.get("dueDate") ?? "");
  const dueDate = dueDateRaw ? new Date(`${dueDateRaw}T12:00:00`) : new Date(NaN);

  const result = await createPedido(session.businessId, { customerName, description, dueDate, createdByName: session.name });
  if (!result.ok) return { error: result.error };

  for (const path of paths(session)) revalidatePath(path);
  return null;
}

export async function togglePedidoStatusAction(id: string) {
  const session = await requireSession();
  await togglePedidoStatus(session.businessId, id);
  for (const path of paths(session)) revalidatePath(path);
}

export async function deletePedidoAction(id: string) {
  const session = await requireSession();
  await deletePedido(session.businessId, id);
  for (const path of paths(session)) revalidatePath(path);
}
