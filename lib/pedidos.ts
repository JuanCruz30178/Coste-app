import { prisma } from "@/lib/db";

export type PedidoInput = {
  customerName: string;
  description: string;
  dueDate: Date;
  createdByName?: string;
};

export type PedidoResult = { ok: true; id: string } | { ok: false; error: string };

export async function createPedido(businessId: string, input: PedidoInput): Promise<PedidoResult> {
  const customerName = input.customerName.trim();
  const description = input.description.trim();

  if (!customerName) return { ok: false, error: "Ingresá el nombre del cliente." };
  if (!description) return { ok: false, error: "Describí el pedido." };
  if (!input.dueDate || Number.isNaN(input.dueDate.getTime())) {
    return { ok: false, error: "Ingresá una fecha válida." };
  }

  const pedido = await prisma.pedido.create({
    data: {
      userId: businessId,
      customerName,
      description,
      dueDate: input.dueDate,
      createdByName: input.createdByName?.trim() || null,
    },
  });

  return { ok: true, id: pedido.id };
}

export async function listPedidos(businessId: string) {
  return prisma.pedido.findMany({
    where: { userId: businessId },
    orderBy: { dueDate: "asc" },
  });
}

export async function togglePedidoStatus(businessId: string, id: string) {
  const pedido = await prisma.pedido.findFirst({ where: { id, userId: businessId } });
  if (!pedido) return;
  await prisma.pedido.update({
    where: { id },
    data: { status: pedido.status === "done" ? "pending" : "done" },
  });
}

export async function deletePedido(businessId: string, id: string) {
  await prisma.pedido.deleteMany({ where: { id, userId: businessId } });
}

/** Days until due, negative if overdue. Used to flag items close to their due date. */
export function daysUntil(dueDate: Date): number {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const due = new Date(dueDate.getFullYear(), dueDate.getMonth(), dueDate.getDate());
  return Math.round((due.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
}

export const SOON_THRESHOLD_DAYS = 3;
