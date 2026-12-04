import { prisma } from "@/lib/db";
import { Prisma } from "@/app/generated/prisma/client";
import { normalizeName } from "@/lib/normalizeName";
import { roundMoney } from "@/lib/parse/number";
import type { ParsedRow } from "@/lib/parse/types";

/** Finds or creates the user's Product for a given name, inside an existing transaction. */
async function findOrCreateProduct(tx: Prisma.TransactionClient, userId: string, name: string) {
  const normalizedName = normalizeName(name);
  const existing = await tx.product.findUnique({
    where: { userId_normalizedName: { userId, normalizedName } },
  });
  if (existing) return existing;
  return tx.product.create({
    data: { userId, name: name.trim(), normalizedName },
  });
}

/** Adds a parsed stock receipt (from an uploaded file) to the user's running inventory. */
export async function applyStockReceipt(userId: string, fileName: string, sourceFormat: string, rows: ParsedRow[]) {
  return prisma.$transaction(async (tx) => {
    const receipt = await tx.stockReceipt.create({
      data: { userId, fileName, sourceFormat, status: "processed", itemCount: rows.length },
    });

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const product = await findOrCreateProduct(tx, userId, row.productName);

      await tx.product.update({
        where: { id: product.id },
        data: {
          currentStock: { increment: row.quantity },
          totalReceived: { increment: row.quantity },
          lastUnitCost: row.unitCost,
          lastUnitPrice: row.unitPrice,
        },
      });

      await tx.stockReceiptItem.create({
        data: {
          stockReceiptId: receipt.id,
          productId: product.id,
          rowIndex: i,
          quantity: row.quantity,
          unitCost: row.unitCost,
          unitPrice: row.unitPrice,
        },
      });
    }

    return receipt;
  });
}

export type SaleResult = { ok: true } | { ok: false; error: string };

/** Registers a manual sale against a product, decrementing stock. */
export async function registerSale(
  userId: string,
  productId: string,
  quantity: number,
  unitPrice: number,
  clientId?: string | null,
): Promise<SaleResult> {
  if (quantity <= 0) return { ok: false, error: "La cantidad debe ser mayor a cero." };
  if (unitPrice < 0) return { ok: false, error: "El precio no puede ser negativo." };

  const product = await prisma.product.findFirst({ where: { id: productId, userId } });
  if (!product) return { ok: false, error: "Producto no encontrado." };

  if (clientId) {
    const client = await prisma.client.findFirst({ where: { id: clientId, userId } });
    if (!client) return { ok: false, error: "Cliente no encontrado." };
  }

  const currentStock = product.currentStock.toNumber();
  if (quantity > currentStock) {
    return { ok: false, error: `Solo tenés ${currentStock} unidad(es) en stock.` };
  }

  const unitCost = product.lastUnitCost.toNumber();
  const revenue = roundMoney(unitPrice * quantity);
  const cost = roundMoney(unitCost * quantity);
  const profit = roundMoney(revenue - cost);

  await prisma.$transaction([
    prisma.sale.create({
      data: { userId, productId, clientId: clientId || null, quantity, unitCost, unitPrice, profit },
    }),
    prisma.product.update({
      where: { id: productId },
      data: {
        currentStock: { decrement: quantity },
        totalSold: { increment: quantity },
        totalSaleRevenue: { increment: revenue },
        totalSaleCost: { increment: cost },
      },
    }),
  ]);

  return { ok: true };
}
