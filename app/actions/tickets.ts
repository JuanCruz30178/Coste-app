"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireSession } from "@/lib/auth";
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

  const result = await createTicket(session.userId, lines);
  if (!result.ok) return { error: result.error };

  revalidatePath("/dashboard/tickets");
  redirect(`/dashboard/tickets/${result.ticketId}`);
}
