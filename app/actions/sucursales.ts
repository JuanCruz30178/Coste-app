"use server";

import { revalidatePath } from "next/cache";
import { requireOwnerSession } from "@/lib/auth";
import { createSucursal, deleteSucursal, assignEmployeeToSucursal } from "@/lib/sucursales";

export type SucursalFormState = { error?: string } | null;

export async function createSucursalAction(
  _prevState: SucursalFormState,
  formData: FormData,
): Promise<SucursalFormState> {
  const session = await requireOwnerSession();
  const name = String(formData.get("name") ?? "");

  const result = await createSucursal(session.businessId, name);
  if (!result.ok) return { error: result.error };

  revalidatePath("/dashboard/sucursales");
  return null;
}

export async function deleteSucursalAction(id: string) {
  const session = await requireOwnerSession();
  await deleteSucursal(session.businessId, id);
  revalidatePath("/dashboard/sucursales");
  revalidatePath("/dashboard/empleados");
}

export async function assignEmployeeAction(employeeId: string, sucursalId: string | null) {
  const session = await requireOwnerSession();
  await assignEmployeeToSucursal(session.businessId, employeeId, sucursalId);
  revalidatePath("/dashboard/sucursales");
  revalidatePath("/dashboard/empleados");
}
