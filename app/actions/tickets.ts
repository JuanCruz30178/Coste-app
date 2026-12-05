"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { createTicket } from "@/lib/tickets";

export type TicketFormState = { error?: string } | null;

export async function createTicketAction(_prevState: TicketFormState, formData: FormData): Promise<TicketFormState> {
  const session = await requireSession();

  const descriptions = formData.getAll("description").map(String);
  const quantities = formData.getAll("quantity").map(Number);
  const prices = formData.getAll("unitPrice").map(Number);
  const notes = formData.getAll("note").map(String);

  const lines = descriptions
    .map((description, i) => ({ description, quantity: quantities[i], unitPrice: prices[i], note: notes[i] }))
    .filter((l) => l.description.trim() !== "");

  const creator = await prisma.user.findUnique({ where: { id: session.userId }, select: { sucursalId: true } });
  const result = await createTicket(session.businessId, lines, session.name, creator?.sucursalId ?? null);
  if (!result.ok) return { error: result.error };

  revalidatePath("/dashboard/tickets");
  revalidatePath("/empleados/crear-orden");

  if (session.role === "employee") {
    redirect(`/empleados/crear-orden?guardado=${result.number}`);
  }
  redirect(`/dashboard/tickets/${result.ticketId}`);
}
