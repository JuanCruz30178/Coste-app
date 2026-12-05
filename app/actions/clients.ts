"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireOwnerSession } from "@/lib/auth";

export type ClientFormState = { error?: string } | null;

const clientSchema = z.object({
  name: z.string().trim().min(2, "Ingresá el nombre del proveedor."),
  phone: z.string().trim().optional(),
  email: z.union([z.literal(""), z.string().trim().email("El email no es válido.")]).optional(),
  notes: z.string().trim().optional(),
});

export async function createClientAction(_prevState: ClientFormState, formData: FormData): Promise<ClientFormState> {
  const session = await requireOwnerSession();
  const parsed = clientSchema.safeParse({
    name: formData.get("name"),
    phone: formData.get("phone"),
    email: formData.get("email"),
    notes: formData.get("notes"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Datos inválidos." };
  }

  const client = await prisma.client.create({
    data: {
      userId: session.businessId,
      name: parsed.data.name,
      phone: parsed.data.phone || null,
      email: parsed.data.email || null,
      notes: parsed.data.notes || null,
    },
  });

  revalidatePath("/dashboard/clients");
  redirect(`/dashboard/clients/${client.id}`);
}

export async function updateClientAction(_prevState: ClientFormState, formData: FormData): Promise<ClientFormState> {
  const session = await requireOwnerSession();
  const id = String(formData.get("id") ?? "");
  const parsed = clientSchema.safeParse({
    name: formData.get("name"),
    phone: formData.get("phone"),
    email: formData.get("email"),
    notes: formData.get("notes"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Datos inválidos." };
  }

  const result = await prisma.client.updateMany({
    where: { id, userId: session.businessId },
    data: {
      name: parsed.data.name,
      phone: parsed.data.phone || null,
      email: parsed.data.email || null,
      notes: parsed.data.notes || null,
    },
  });
  if (result.count === 0) return { error: "Proveedor no encontrado." };

  revalidatePath("/dashboard/clients");
  redirect(`/dashboard/clients/${id}`);
}

export async function deleteClientAction(formData: FormData) {
  const session = await requireOwnerSession();
  const id = String(formData.get("id") ?? "");
  if (!id) return;

  await prisma.client.deleteMany({ where: { id, userId: session.businessId } });
  revalidatePath("/dashboard/clients");
  redirect("/dashboard/clients");
}
