"use server";

import { requireSession } from "@/lib/auth";
import { registerQuickSale, type QuickSaleLine } from "@/lib/inventory";

export type QuickSaleResponse = { ok: true } | { ok: false; error: string };

export async function submitQuickSale(clientId: string | null, lines: QuickSaleLine[]): Promise<QuickSaleResponse> {
  const session = await requireSession();
  return registerQuickSale(session.userId, clientId, lines);
}
