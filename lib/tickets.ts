import { prisma } from "@/lib/db";
import { normalizeName } from "@/lib/normalizeName";
import { roundMoney } from "@/lib/parse/number";
import { getOpenSession } from "@/lib/cash";

export type TicketLineInput = { description: string; quantity: number; unitPrice: number; note?: string };
export type TicketResult = { ok: true; ticketId: string; number: number } | { ok: false; error: string };

/** Creates a manually-typed order (no product search required): one row per item the customer took. */
export async function createTicket(
  userId: string,
  lines: TicketLineInput[],
  createdByName?: string,
  sucursalId: string | null = null,
): Promise<TicketResult> {
  const cleanLines = lines
    .map((l) => ({ ...l, description: l.description.trim() }))
    .filter((l) => l.description);

  if (cleanLines.length === 0) return { ok: false, error: "Agregá al menos un producto." };
  for (const line of cleanLines) {
    if (!Number.isFinite(line.quantity) || line.quantity <= 0) {
      return { ok: false, error: `Cantidad inválida para "${line.description}".` };
    }
    if (!Number.isFinite(line.unitPrice) || line.unitPrice < 0) {
      return { ok: false, error: `Precio inválido para "${line.description}".` };
    }
  }

  const openSession = await getOpenSession(userId, sucursalId);
  const products = await prisma.product.findMany({ where: { userId } });
  const productByName = new Map(products.map((p) => [p.normalizedName, p]));

  const total = roundMoney(cleanLines.reduce((sum, l) => sum + l.quantity * l.unitPrice, 0));

  const ticket = await prisma.$transaction(async (tx) => {
    const last = await tx.ticket.findFirst({ where: { userId }, orderBy: { number: "desc" } });
    const number = (last?.number ?? 0) + 1;

    const created = await tx.ticket.create({
      data: {
        userId,
        number,
        total,
        cashSessionId: openSession?.id ?? null,
        createdByName: createdByName?.trim() || null,
        sucursalId,
      },
    });

    for (let i = 0; i < cleanLines.length; i++) {
      const line = cleanLines[i];
      const matched = productByName.get(normalizeName(line.description));
      const subtotal = roundMoney(line.quantity * line.unitPrice);

      await tx.ticketItem.create({
        data: {
          ticketId: created.id,
          rowIndex: i,
          description: line.description,
          quantity: line.quantity,
          unitPrice: line.unitPrice,
          subtotal,
          note: line.note?.trim() || null,
          matchedProductId: matched?.id ?? null,
        },
      });

      if (matched) {
        await tx.product.update({
          where: { id: matched.id },
          data: {
            currentStock: { decrement: line.quantity },
            totalSold: { increment: line.quantity },
            totalSaleRevenue: { increment: subtotal },
            totalSaleCost: { increment: roundMoney(matched.lastUnitCost.toNumber() * line.quantity) },
          },
        });
      }
    }

    await tx.cashMovement.create({
      data: {
        userId,
        cashSessionId: openSession?.id ?? null,
        type: "income",
        amount: total,
        description: `Ticket #${number}`,
        source: "ticket",
        ticketId: created.id,
      },
    });

    return created;
  });

  return { ok: true, ticketId: ticket.id, number: ticket.number };
}

export type PriceAnomaly = {
  ticketNumber: number;
  ticketId: string;
  description: string;
  enteredPrice: number;
  listPrice: number;
  note: string | null;
};

/** Flags ticket lines (within a cash session) whose price doesn't match the product's current list price. */
export async function findPriceAnomalies(cashSessionId: string): Promise<PriceAnomaly[]> {
  const items = await prisma.ticketItem.findMany({
    where: { ticket: { cashSessionId }, matchedProductId: { not: null } },
    include: { matchedProduct: true, ticket: true },
  });

  const anomalies: PriceAnomaly[] = [];
  for (const item of items) {
    if (!item.matchedProduct) continue;
    const listPrice = item.matchedProduct.lastUnitPrice.toNumber();
    const entered = item.unitPrice.toNumber();
    if (Math.abs(entered - listPrice) > 0.01) {
      anomalies.push({
        ticketNumber: item.ticket.number,
        ticketId: item.ticketId,
        description: item.description,
        enteredPrice: entered,
        listPrice,
        note: item.note,
      });
    }
  }
  return anomalies;
}
