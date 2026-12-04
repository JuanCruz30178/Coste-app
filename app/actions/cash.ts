"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireOwnerSession } from "@/lib/auth";
import { openCashSession, closeCashSession, addCashMovement } from "@/lib/cash";

export type CashFormState = { error?: string } | null;

export async function openSessionAction(_prevState: CashFormState, formData: FormData): Promise<CashFormState> {
  const session = await requireOwnerSession();
  const openingBalance = Number(formData.get("openingBalance"));
  if (!Number.isFinite(openingBalance)) return { error: "Ingresá un saldo inicial válido." };

  const result = await openCashSession(session.businessId, openingBalance);
  if (!result.ok) return { error: result.error };

  revalidatePath("/dashboard/caja");
  return null;
}

export async function closeSessionAction(_prevState: CashFormState, formData: FormData): Promise<CashFormState> {
  const session = await requireOwnerSession();
  const sessionId = String(formData.get("sessionId") ?? "");
  const closingCounted = Number(formData.get("closingCounted"));
  if (!Number.isFinite(closingCounted)) return { error: "Ingresá el monto contado." };

  const result = await closeCashSession(session.businessId, sessionId, closingCounted);
  if (!result.ok) return { error: result.error };

  revalidatePath("/dashboard/caja");
  redirect(`/dashboard/caja/closed/${sessionId}`);
}

export async function addMovementAction(_prevState: CashFormState, formData: FormData): Promise<CashFormState> {
  const session = await requireOwnerSession();
  const type = String(formData.get("type") ?? "");
  const amount = Number(formData.get("amount"));
  const description = String(formData.get("description") ?? "");

  if (type !== "income" && type !== "expense") return { error: "Tipo de movimiento inválido." };
  if (!Number.isFinite(amount)) return { error: "Ingresá un monto válido." };

  const result = await addCashMovement(session.businessId, type, amount, description);
  if (!result.ok) return { error: result.error };

  revalidatePath("/dashboard/caja");
  return null;
}
