import { prisma } from "@/lib/db";
import { Prisma } from "@/app/generated/prisma/client";
import { normalizeName } from "@/lib/normalizeName";
import { roundMoney } from "@/lib/parse/number";
import type { ParsedRow } from "@/lib/parse/types";
import { getOpenSession } from "@/lib/cash";

/** Finds or creates the user's Product for a given name, inside an existing transaction. */
async function findOrCreateProduct(
  tx: Prisma.TransactionClient,
  userId: string,
  name: string,
  barcode?: string,
) {
  const normalizedName = normalizeName(name);
  const existing = await tx.product.findUnique({
    where: { userId_normalizedName: { userId, normalizedName } },
  });
  if (existing) {
    if (barcode && !existing.barcode) {
      return tx.product.update({ where: { id: existing.id }, data: { barcode } });
    }
    return existing;
  }
  return tx.product.create({
    data: { userId, name: name.trim(), normalizedName, barcode: barcode || null },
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
      const product = await findOrCreateProduct(tx, userId, row.productName, row.barcode);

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

export async function findProductByBarcode(userId: string, barcode: string) {
  return prisma.product.findFirst({ where: { userId, barcode } });
}

export type ScanProductResult = { ok: true; productId: string; productName: string } | { ok: false; error: string };

/**
 * Loads a product scanned by its barcode: adds stock to it if it already exists
 * (matched by barcode, or by name as a fallback so we don't create a duplicate),
 * or creates it from scratch with the given name.
 */
export async function createOrRestockProduct(
  userId: string,
  input: { barcode: string; name?: string; quantity: number; unitCost: number; unitPrice: number },
): Promise<ScanProductResult> {
  const barcode = input.barcode.trim();
  if (!barcode) return { ok: false, error: "Falta el código de barras." };
  if (!Number.isFinite(input.quantity) || input.quantity <= 0) {
    return { ok: false, error: "La cantidad debe ser mayor a cero." };
  }
  if (!Number.isFinite(input.unitCost) || !Number.isFinite(input.unitPrice) || input.unitCost < 0 || input.unitPrice < 0) {
    return { ok: false, error: "El costo y el precio no pueden ser negativos." };
  }

  const existing = await prisma.product.findFirst({ where: { userId, barcode } });
  if (existing) {
    await prisma.product.update({
      where: { id: existing.id },
      data: {
        currentStock: { increment: input.quantity },
        totalReceived: { increment: input.quantity },
        lastUnitCost: input.unitCost,
        lastUnitPrice: input.unitPrice,
      },
    });
    return { ok: true, productId: existing.id, productName: existing.name };
  }

  const name = input.name?.trim();
  if (!name) return { ok: false, error: "Ese código no está registrado todavía — ingresá el nombre del producto." };

  const normalizedName = normalizeName(name);
  const nameConflict = await prisma.product.findFirst({ where: { userId, normalizedName } });
  if (nameConflict) {
    await prisma.product.update({
      where: { id: nameConflict.id },
      data: {
        barcode,
        currentStock: { increment: input.quantity },
        totalReceived: { increment: input.quantity },
        lastUnitCost: input.unitCost,
        lastUnitPrice: input.unitPrice,
      },
    });
    return { ok: true, productId: nameConflict.id, productName: nameConflict.name };
  }

  const created = await prisma.product.create({
    data: {
      userId,
      name,
      normalizedName,
      barcode,
      currentStock: input.quantity,
      totalReceived: input.quantity,
      lastUnitCost: input.unitCost,
      lastUnitPrice: input.unitPrice,
    },
  });
  return { ok: true, productId: created.id, productName: created.name };
}

export async function searchProducts(userId: string, query: string, limit = 8) {
  const normalized = normalizeName(query);
  if (!normalized) return [];
  return prisma.product.findMany({
    where: { userId, normalizedName: { contains: normalized } },
    orderBy: { name: "asc" },
    take: limit,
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
  const openSession = await getOpenSession(userId);

  await prisma.$transaction(async (tx) => {
    const sale = await tx.sale.create({
      data: { userId, productId, clientId: clientId || null, quantity, unitCost, unitPrice, profit },
    });
    await tx.product.update({
      where: { id: productId },
      data: {
        currentStock: { decrement: quantity },
        totalSold: { increment: quantity },
        totalSaleRevenue: { increment: revenue },
        totalSaleCost: { increment: cost },
      },
    });
    await tx.cashMovement.create({
      data: {
        userId,
        cashSessionId: openSession?.id ?? null,
        type: "income",
        amount: revenue,
        description: `Venta: ${product.name}`,
        source: "sale",
        saleId: sale.id,
      },
    });
  });

  return { ok: true };
}

export type QuickSaleLine = { productId: string; quantity: number; unitPrice: number };

/** Registers several sale lines (a cart) as one atomic operation: all succeed or none do. */
export async function registerQuickSale(
  userId: string,
  clientId: string | null,
  lines: QuickSaleLine[],
): Promise<SaleResult> {
  if (lines.length === 0) return { ok: false, error: "El carrito está vacío." };

  for (const line of lines) {
    if (line.quantity <= 0) return { ok: false, error: "Las cantidades deben ser mayores a cero." };
    if (line.unitPrice < 0) return { ok: false, error: "Los precios no pueden ser negativos." };
  }

  if (clientId) {
    const client = await prisma.client.findFirst({ where: { id: clientId, userId } });
    if (!client) return { ok: false, error: "Cliente no encontrado." };
  }

  const productIds = [...new Set(lines.map((l) => l.productId))];
  const products = await prisma.product.findMany({ where: { id: { in: productIds }, userId } });
  const productMap = new Map(products.map((p) => [p.id, p]));

  const requestedByProduct = new Map<string, number>();
  for (const line of lines) {
    requestedByProduct.set(line.productId, (requestedByProduct.get(line.productId) ?? 0) + line.quantity);
  }

  for (const [productId, requested] of requestedByProduct) {
    const product = productMap.get(productId);
    if (!product) return { ok: false, error: "Uno de los productos no existe." };
    const stock = product.currentStock.toNumber();
    if (requested > stock) {
      return { ok: false, error: `No hay suficiente stock de "${product.name}" (quedan ${stock}).` };
    }
  }

  const openSession = await getOpenSession(userId);

  await prisma.$transaction(async (tx) => {
    for (const line of lines) {
      const product = productMap.get(line.productId)!;
      const unitCost = product.lastUnitCost.toNumber();
      const revenue = roundMoney(line.unitPrice * line.quantity);
      const cost = roundMoney(unitCost * line.quantity);
      const profit = roundMoney(revenue - cost);

      const sale = await tx.sale.create({
        data: {
          userId,
          productId: line.productId,
          clientId,
          quantity: line.quantity,
          unitCost,
          unitPrice: line.unitPrice,
          profit,
        },
      });
      await tx.product.update({
        where: { id: line.productId },
        data: {
          currentStock: { decrement: line.quantity },
          totalSold: { increment: line.quantity },
          totalSaleRevenue: { increment: revenue },
          totalSaleCost: { increment: cost },
        },
      });
      await tx.cashMovement.create({
        data: {
          userId,
          cashSessionId: openSession?.id ?? null,
          type: "income",
          amount: revenue,
          description: `Venta: ${product.name}`,
          source: "sale",
          saleId: sale.id,
        },
      });
    }
  });

  return { ok: true };
}
