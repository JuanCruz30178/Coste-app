import { prisma } from "@/lib/db";
import { roundMoney } from "@/lib/parse/number";
import { toDateKey, parseDateKey } from "@/lib/format";

export type CashResult = { ok: true } | { ok: false; error: string };

export async function getOpenSession(userId: string, sucursalId: string | null = null) {
  return prisma.cashSession.findFirst({ where: { userId, status: "open", sucursalId } });
}

export async function openCashSession(
  userId: string,
  openingBalance: number,
  sucursalId: string | null = null,
): Promise<CashResult> {
  if (openingBalance < 0) return { ok: false, error: "El saldo inicial no puede ser negativo." };
  const existing = await getOpenSession(userId, sucursalId);
  if (existing) return { ok: false, error: "Ya tenés una caja abierta." };

  await prisma.cashSession.create({ data: { userId, openingBalance, sucursalId } });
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
  sucursalId: string | null = null,
): Promise<CashResult> {
  if (amount <= 0) return { ok: false, error: "El monto debe ser mayor a cero." };
  if (!description.trim()) return { ok: false, error: "Ingresá una descripción." };

  const session = await getOpenSession(userId, sucursalId);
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

export type CajaDaySummary = {
  date: string; // YYYY-MM-DD
  total: number;
  ticketCount: number;
  sessionStatus: "open" | "closed" | "none";
  cashSessionId: string | null;
};

/** Per-day aggregates (last ~6 months) feeding the Caja calendar. */
export async function listCajaDaySummaries(userId: string, sucursalId: string | null = null): Promise<CajaDaySummary[]> {
  const since = new Date();
  since.setDate(since.getDate() - 180);

  const [tickets, sessions] = await Promise.all([
    prisma.ticket.findMany({
      where: { userId, sucursalId, createdAt: { gte: since } },
      select: { createdAt: true, total: true },
    }),
    prisma.cashSession.findMany({
      where: { userId, sucursalId, openedAt: { gte: since } },
      select: { id: true, openedAt: true, status: true },
    }),
  ]);

  const byDate = new Map<string, { total: number; count: number }>();
  for (const t of tickets) {
    const key = toDateKey(t.createdAt);
    const entry = byDate.get(key) ?? { total: 0, count: 0 };
    entry.total += t.total.toNumber();
    entry.count += 1;
    byDate.set(key, entry);
  }

  const sessionByDate = new Map<string, { id: string; status: string }>();
  for (const s of sessions) {
    sessionByDate.set(toDateKey(s.openedAt), { id: s.id, status: s.status });
  }

  const allDates = new Set([...byDate.keys(), ...sessionByDate.keys()]);
  return [...allDates].map((date) => {
    const t = byDate.get(date);
    const s = sessionByDate.get(date);
    return {
      date,
      total: roundMoney(t?.total ?? 0),
      ticketCount: t?.count ?? 0,
      sessionStatus: s ? (s.status === "open" ? "open" : "closed") : "none",
      cashSessionId: s?.id ?? null,
    };
  });
}

export type CajaDayEmployeeSummary = { name: string; count: number; total: number };

export type CajaDayDetail = {
  date: Date;
  tickets: {
    id: string;
    number: number;
    total: number;
    createdByName: string | null;
    createdAt: Date;
  }[];
  session: { id: string; status: string; openingBalance: number; closingCounted: number | null } | null;
  employeeSummary: CajaDayEmployeeSummary[];
  dayTotal: number;
};

/** All orders + per-employee breakdown for a single calendar day, used by the Caja-by-day page. */
export async function getCajaDay(
  userId: string,
  dateKey: string,
  sucursalId: string | null = null,
): Promise<CajaDayDetail> {
  const day = parseDateKey(dateKey);
  const start = new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, 0, 0, 0);
  const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);

  const [tickets, session] = await Promise.all([
    prisma.ticket.findMany({
      where: { userId, sucursalId, createdAt: { gte: start, lt: end } },
      orderBy: { createdAt: "asc" },
    }),
    prisma.cashSession.findFirst({
      where: { userId, sucursalId, openedAt: { gte: start, lt: end } },
    }),
  ]);

  const byEmployee = new Map<string, { count: number; total: number }>();
  for (const t of tickets) {
    const name = t.createdByName ?? "Sin nombre";
    const entry = byEmployee.get(name) ?? { count: 0, total: 0 };
    entry.count += 1;
    entry.total += t.total.toNumber();
    byEmployee.set(name, entry);
  }

  const employeeSummary = [...byEmployee.entries()]
    .map(([name, v]) => ({ name, count: v.count, total: roundMoney(v.total) }))
    .sort((a, b) => b.total - a.total);

  const dayTotal = roundMoney(tickets.reduce((sum, t) => sum + t.total.toNumber(), 0));

  return {
    date: start,
    tickets: tickets.map((t) => ({
      id: t.id,
      number: t.number,
      total: t.total.toNumber(),
      createdByName: t.createdByName,
      createdAt: t.createdAt,
    })),
    session: session
      ? {
          id: session.id,
          status: session.status,
          openingBalance: session.openingBalance.toNumber(),
          closingCounted: session.closingCounted?.toNumber() ?? null,
        }
      : null,
    employeeSummary,
    dayTotal,
  };
}
