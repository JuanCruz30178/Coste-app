import { prisma } from "@/lib/db";
import { roundMoney } from "@/lib/parse/number";

export type CashResult = { ok: true } | { ok: false; error: string };

export async function getOpenSession(userId: string) {
  return prisma.cashSession.findFirst({ where: { userId, status: "open" } });
}

export async function openCashSession(userId: string, openingBalance: number): Promise<CashResult> {
  if (openingBalance < 0) return { ok: false, error: "El saldo inicial no puede ser negativo." };
  const existing = await getOpenSession(userId);
  if (existing) return { ok: false, error: "Ya tenés una caja abierta." };

  await prisma.cashSession.create({ data: { userId, openingBalance } });
  return { ok: true };
}

export type CashSummary = { income: number; expense: number; net: number };

export async function summarizeSession(sessionId: string): Promise<CashSummary> {
  const movements = await prisma.cashMovement.findMany({ where: { cashSessionId: sessionId } });
  const income = movements.filter((m) => m.type === "income").reduce((sum, m) => sum + m.amount.toNumber(), 0);
  const expense = movements.filter((m) => m.type === "expense").reduce((sum, m) => sum + m.amount.toNumber(), 0);
  return { income: roundMoney(income), expense: roundMoney(expense), net: roundMoney(income - expense) };
}

export async function addCashMovement(
  userId: string,
  type: "income" | "expense",
  amount: number,
  description: string,
): Promise<CashResult> {
  if (amount <= 0) return { ok: false, error: "El monto debe ser mayor a cero." };
  if (!description.trim()) return { ok: false, error: "Ingresá una descripción." };

  const session = await getOpenSession(userId);
  await prisma.cashMovement.create({
    data: { userId, cashSessionId: session?.id ?? null, type, amount, description: description.trim(), source: "manual" },
  });
  return { ok: true };
}

export async function closeCashSession(
  userId: string,
  sessionId: string,
  closingCounted: number,
): Promise<CashResult> {
  const session = await prisma.cashSession.findFirst({ where: { id: sessionId, userId, status: "open" } });
  if (!session) return { ok: false, error: "No se encontró una caja abierta con ese id." };

  await prisma.cashSession.update({
    where: { id: sessionId },
    data: { status: "closed", closingCounted, closedAt: new Date() },
  });
  return { ok: true };
}
